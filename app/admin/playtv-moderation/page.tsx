'use client';
import { useEffect, useRef, useState } from 'react';
import { PlayTVVideo } from '@/components/playtv/PlayTVMedia';
type Video = {
  id: string;
  user_id: string;
  username: string | null;
  video_url: string | null;
  thumbnail_url: string | null;
  created_at: string;
  revision: number;
  reasons: string[] | null;
};
const labels: Record<string, string> = {
  sexual: 'Sexual content or nudity',
  violence: 'Violence or fighting',
  animal_abuse: 'Animal abuse',
  weapons: 'Weapons',
  political: 'Political content',
  religious_propaganda: 'Religious propaganda',
  hate_harassment: 'Hate, discrimination or harassment',
  inappropriate: 'Potentially inappropriate content',
  not_sports: 'No clear sports relationship',
  uncertain: 'Uncertain assessment',
  technical_error: 'Automatic review unavailable',
};
export default function PlayTVModeration() {
  const [videos, setVideos] = useState<Video[]>([]);
  const [error, setError] = useState('');
  const [offset, setOffset] = useState(0);
  const [revision, setRevision] = useState(0);
  const [busy, setBusy] = useState(false);
  const locked = useRef(false);
  const request = useRef<{ body: string; id: string } | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    void fetch('/api/admin/playtv-moderation?offset=' + offset, {
      cache: 'no-store',
      signal: controller.signal,
    })
      .then(async (r) => {
        const p = await r.json();
        if (!r.ok) throw Error(p.error);
        if (!controller.signal.aborted) {
          setVideos(p.videos);
          setError('');
        }
      })
      .catch((e) => {
        if (!controller.signal.aborted) setError(e.message);
      });
    const focus = () => setRevision((v) => v + 1);
    window.addEventListener('focus', focus);
    return () => {
      controller.abort();
      window.removeEventListener('focus', focus);
    };
  }, [offset, revision]);
  async function decide(video: Video, action: string) {
    if (locked.current) return;
    let reason = '';
    if (action !== 'approve') {
      const entered = window.prompt(
        'Rejection reason (required; shown to the uploader). Do not include reporter identities or internal evidence.',
      );
      if (!entered?.trim()) return;
      reason = entered.trim();
      if (reason.length > 2000) {
        setError('Reason must be at most 2000 characters.');
        return;
      }
    }
    locked.current = true;
    setBusy(true);
    setError('');
    try {
      const payload = {
        videoId: video.id,
        revision: video.revision,
        action,
        reason,
      };
      const body = JSON.stringify(payload);
      if (request.current?.body !== body)
        request.current = { body, id: crypto.randomUUID() };
      const response = await fetch('/api/admin/playtv-moderation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...payload, requestId: request.current!.id }),
      });
      const result = await response.json();
      if (!response.ok || result.ok !== true)
        throw Error(result.error ?? 'Decision failed.');
      request.current = null;
      setVideos((rows) => rows.filter((row) => row.id !== video.id));
      setRevision((v) => v + 1);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Decision failed.');
    } finally {
      locked.current = false;
      setBusy(false);
    }
  }
  return (
    <main className="space-y-5">
      <h1 className="text-2xl font-semibold text-[#E6C477]">
        Play-TV Moderation
      </h1>
      <p className="text-[#B7C9E3]">
        Only videos requiring manual review. Approving publishes through the
        existing XP receipt; rejecting does not award XP.
      </p>
      {error && (
        <p role="alert" className="text-red-300">
          {error}
        </p>
      )}
      <button
        disabled={busy}
        className="rounded border border-white/20 px-3 py-2"
        onClick={() => setRevision((v) => v + 1)}
      >
        Refresh
      </button>
      {videos.map((video) => (
        <article
          key={video.id}
          className="space-y-3 rounded-xl border border-white/15 p-4"
        >
          <h2 className="text-lg text-[#B7C9E3]">
            {video.username ?? video.user_id}
          </h2>
          <p>{new Date(video.created_at).toLocaleString()}</p>
          <p>
            {(video.reasons ?? ['uncertain'])
              .map((reason) => labels[reason] ?? labels.uncertain)
              .join(' · ')}
          </p>
          {video.video_url ? (
            <PlayTVVideo
              controls
              playsInline
              preload="none"
              src={video.video_url}
              poster={video.thumbnail_url ?? undefined}
              className="max-h-[60vh] max-w-full"
            />
          ) : (
            <p>Media unavailable. Refresh or contact support.</p>
          )}
          <div className="flex flex-wrap gap-3">
            {[
              ['approve', 'Approve'],
              ['reject', 'Reject'],
              ['reject_warn', 'Reject & Warn'],
            ].map(([action, label]) => (
              <button
                key={action}
                disabled={busy}
                onClick={() => void decide(video, action)}
                className={
                  'rounded border px-4 py-2 disabled:opacity-40 ' +
                  (action === 'approve'
                    ? 'border-[#E6C477] text-[#E6C477]'
                    : 'border-red-300 text-red-200')
                }
              >
                {label}
              </button>
            ))}
          </div>
        </article>
      ))}
      {!videos.length && !error && <p>No videos waiting for manual review.</p>}
      <div className="flex gap-4">
        <button
          disabled={busy || !offset}
          onClick={() => setOffset((v) => Math.max(0, v - 25))}
        >
          Previous
        </button>
        <span>Page {offset / 25 + 1}</span>
        <button
          disabled={busy || videos.length < 25 || offset >= 10000}
          onClick={() => setOffset((v) => v + 25)}
        >
          Next
        </button>
      </div>
    </main>
  );
}
