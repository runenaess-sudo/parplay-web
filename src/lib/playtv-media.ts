// Only Play-TV Storage URLs are signed. Other responses, buckets and media are untouched.
// This module has no Supabase/auth dependency, so it is safe inside SDK fetch adapters.
const buckets = new Set([
  'playtv-raw',
  'playtv-transcoded',
  'playtv-thumbnails',
]);
const lifetime = 600;
const mediaFields = new Set([
  'video_url',
  'transcoded_url',
  'thumbnail_url',
  'url',
  'thumbnail',
]);
type Cached = { url: string; until: number };
const cache = new Map<string, Cached>();
const pending = new Map<string, Promise<string>>();

export function playtvObject(value: string, base: string) {
  try {
    const url = new URL(value, base);
    if (url.origin !== new URL(base).origin) return null;
    const match = url.pathname.match(
      /^\/storage\/v1\/object\/(?:public|sign|authenticated)\/([^/]+)\/(.+)$/,
    );
    if (!match || !buckets.has(match[1])) return null;
    return { bucket: match[1], path: decodeURIComponent(match[2]) };
  } catch {
    return null;
  }
}
type ObjectPath = { bucket: string; path: string };
const objectKey = (object: ObjectPath) => `${object.bucket}/${object.path}`;
const cacheKey = (base: string, authorization: string, object: ObjectPath) =>
  `${base}\n${authorization}\n${objectKey(object)}`;

async function sign(
  objects: ObjectPath[],
  base: string,
  headers: Headers,
  force = false,
): Promise<Map<string, string>> {
  const authorization = headers.get('authorization') ?? '';
  const result = new Map<string, string>();
  const batches = new Map<string, ObjectPath[]>();
  const waiting: Promise<void>[] = [];
  for (const object of new Map(
    objects.map((item) => [objectKey(item), item]),
  ).values()) {
    const key = cacheKey(base, authorization, object);
    const existing = cache.get(key);
    if (!force && existing && existing.until > Date.now()) {
      result.set(objectKey(object), existing.url);
      continue;
    }
    const running = pending.get(key);
    if (running) {
      waiting.push(
        running.then((url) => {
          result.set(objectKey(object), url);
        }),
      );
      continue;
    }
    batches.set(object.bucket, [...(batches.get(object.bucket) ?? []), object]);
  }
  for (const [bucket, entries] of batches) {
    const batch = (async () => {
      try {
        const response = await fetch(
          `${base}/storage/v1/object/sign/${bucket}`,
          {
            method: 'POST',
            headers: {
              apikey: headers.get('apikey') ?? '',
              Authorization: authorization,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              paths: entries.map((entry) => entry.path),
              expiresIn: lifetime,
            }),
          },
        );
        const rows: {
          path?: string;
          signedURL?: string;
          signedUrl?: string;
          error?: unknown;
        }[] = response.ok ? await response.json() : [];
        return entries.map((entry) => {
          const row = Array.isArray(rows)
            ? rows.find((item) => item.path === entry.path && !item.error)
            : null;
          const signed = row?.signedURL ?? row?.signedUrl;
          if (!signed) return '';
          const url = signed.startsWith('https://')
            ? signed
            : `${base}/storage/v1${signed}`;
          if (new URL(url).origin !== new URL(base).origin) return '';
          return new URL(url).toString();
        });
      } catch {
        return entries.map(() => '');
      }
    })();
    entries.forEach((entry, index) => {
      const key = cacheKey(base, authorization, entry);
      const promise = batch
        .then((urls) => {
          const url = urls[index];
          if (url) {
            if (cache.size > 1500) cache.delete(cache.keys().next().value!);
            cache.set(key, { url, until: Date.now() + (lifetime - 90) * 1000 });
          }
          return url;
        })
        .finally(() => {
          pending.delete(key);
        });
      pending.set(key, promise);
      waiting.push(
        promise.then((url) => {
          result.set(objectKey(entry), url);
        }),
      );
    });
  }
  await Promise.all(waiting);
  return result;
}

export async function resolvePlayTVMedia(
  value: string,
  base: string,
  key: string,
  token: string,
  force = false,
) {
  const object = playtvObject(value, base);
  if (!object) return value;
  const urls = await sign(
    [object],
    base,
    new Headers({ apikey: key, Authorization: `Bearer ${token}` }),
    force,
  );
  return urls.get(objectKey(object)) ?? '';
}

export async function authorizePlayTVResponse(
  response: Response,
  input: RequestInfo | URL,
  init?: RequestInit,
): Promise<Response> {
  const requested =
    typeof input === 'string' || input instanceof URL
      ? String(input)
      : input.url;
  const target = new URL(requested);
  if (
    !response.ok ||
    !target.pathname.startsWith('/rest/v1/') ||
    !response.headers.get('content-type')?.includes('json')
  )
    return response;
  const raw = await response.clone().text();
  if (!raw.includes('playtv-') && !raw.includes('raw_filename'))
    return response;
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return response;
  }
  const objects: ObjectPath[] = [];
  function collect(node: unknown) {
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node)) {
      node.forEach(collect);
      return;
    }
    const record = node as Record<string, unknown>;
    // Older records may contain paths but no URL. Preserve their canonical paths.
    if ('raw_filename' in record) {
      if (
        !record.transcoded_url &&
        typeof record.transcoded_filename === 'string'
      )
        record.transcoded_url = `${target.origin}/storage/v1/object/public/playtv-transcoded/${record.transcoded_filename}`;
      if (!record.video_url) {
        if (record.transcoded_url) record.video_url = record.transcoded_url;
        else if (typeof record.raw_filename === 'string')
          record.video_url = `${target.origin}/storage/v1/object/public/playtv-raw/${record.raw_filename}`;
      }
    }
    for (const [key, value] of Object.entries(record)) {
      if (typeof value === 'string' && mediaFields.has(key)) {
        const object = playtvObject(value, target.origin);
        if (object) objects.push(object);
      } else collect(value);
    }
  }
  collect(body);
  if (!objects.length) return response;
  const headers = new Headers(
    typeof input === 'object' && 'headers' in input ? input.headers : undefined,
  );
  new Headers(init?.headers).forEach((value, name) => headers.set(name, value));
  const urls = await sign(objects, target.origin, headers);
  function replace(node: unknown, field = ''): unknown {
    if (typeof node === 'string' && mediaFields.has(field)) {
      const object = playtvObject(node, target.origin);
      return object ? (urls.get(objectKey(object)) ?? '') : node;
    }
    if (Array.isArray(node)) return node.map((item) => replace(item));
    if (node && typeof node === 'object')
      return Object.fromEntries(
        Object.entries(node).map(([key, value]) => [key, replace(value, key)]),
      );
    return node;
  }
  const outputHeaders = new Headers(response.headers);
  outputHeaders.delete('content-length');
  outputHeaders.delete('content-encoding');
  return new Response(JSON.stringify(replace(body)), {
    status: response.status,
    statusText: response.statusText,
    headers: outputHeaders,
  });
}
