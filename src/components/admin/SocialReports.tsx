'use client';
import { useEffect, useState } from 'react';
import { reportsCountEvent } from './ReportsLink';
import { PlayTVVideo } from '@/components/playtv/PlayTVMedia';
import ModerationActions, { type Report } from './ModerationActions';
function ReportContent({ content }: { content: unknown }) {
  if (content === null) return <p>Loading reported content…</p>;
  if (typeof content !== 'object') return <p>{String(content)}</p>;
  return (
    <div className="space-y-3 rounded bg-black/30 p-3">
      {Object.entries(content).map(([key, value]) => {
        const url =
          key === 'video_url' &&
          typeof value === 'string' &&
          /^https:\/\//.test(value)
            ? value
            : null;
        return (
          <div key={key}>
            <h4 className="text-sm font-semibold text-[#B7C9E3]">
              {key.replaceAll('_', ' ')}
            </h4>
            {url ? (
              <PlayTVVideo
                controls
                preload="metadata"
                src={url}
                className="max-h-96 max-w-full"
              />
            ) : (
              <p className="whitespace-pre-wrap break-words">
                {value === null ? '—' : String(value)}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}
export default function SocialReports() {
  const [status, setStatus] = useState('pending');
  const [offset, setOffset] = useState(0);
  const [revision, setRevision] = useState(0);
  const [reports, setReports] = useState<Report[]>([]);
  const [pending, setPending] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [content, setContent] = useState<unknown>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  function reload() {
    setLoading(true);
    setError('');
    setReports([]);
    setSelected(null);
    setContent(null);
    setRevision((v) => v + 1);
  }
  useEffect(() => {
    const controller = new AbortController();
    void fetch('/api/admin/moderation?status=' + status + '&offset=' + offset, {
      signal: controller.signal,
      cache: 'no-store',
    })
      .then(async (r) => {
        const p = await r.json();
        if (!r.ok) throw Error(p.error);
        if (!controller.signal.aborted) {
          setReports(p.data.reports);
          setPending(p.data.pending_count);
          window.dispatchEvent(new CustomEvent(reportsCountEvent, { detail: p.data.pending_count }));
        }
      })
      .catch((e) => {
        if (!controller.signal.aborted) setError(e.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [status, offset, revision]);
  useEffect(() => {
    if (!selected) return;
    const controller = new AbortController();
    void fetch('/api/admin/moderation?kind=content&report=' + selected, {
      cache: 'no-store',
      signal: controller.signal,
    })
      .then(async (r) => {
        const p = await r.json();
        if (!r.ok) throw Error(p.error);
        if (!controller.signal.aborted)
          setContent(p.data.content ?? 'Content is no longer available.');
      })
      .catch((e) => {
        if (!controller.signal.aborted) setError(e.message);
      });
    return () => controller.abort();
  }, [selected]);
  return (
    <section className="space-y-4">
      <h2 className="text-xl text-[#E6C477]">
        Social reports · {pending} pending
      </h2>
      <div className="flex flex-wrap gap-2">
        {['pending', 'under_review', 'resolved', 'dismissed'].map((s) => (
          <button
            key={s}
            aria-pressed={status === s}
            className="rounded border border-white/20 p-2 capitalize"
            onClick={() => {
              reload();
              setStatus(s);
              setOffset(0);
            }}
          >
            {s.replace('_', ' ')}
          </button>
        ))}
      </div>
      {error && (
        <p role="alert" className="text-red-300">
          {error} <button onClick={reload}>Reload</button>
        </p>
      )}
      {loading && <p>Loading…</p>}
      {reports.map((r) => (
        <article
          key={r.id}
          className="space-y-3 rounded-xl border border-white/15 p-4"
        >
          <h3 className="font-semibold text-[#B7C9E3]">
            {r.target_type} ·{' '}
            {r.reported_username ?? r.reported_user_id ?? 'Deleted/legacy user'}
          </h3>
          <p className="text-sm">
            Reported by {r.reporter_username ?? r.reporter_user_id} ·{' '}
            {new Date(r.created_at).toLocaleString()} · {r.review_status}
          </p>
          <p>{r.reason}</p>
          <p className="whitespace-pre-wrap">{r.description}</p>
          {r.hold_until && (
            <p className="text-sm text-amber-200">
              Evidence hold: {new Date(r.hold_until).toLocaleString()} ·{' '}
              {r.hold_reason}
            </p>
          )}
          <button
            className="text-[#E6C477] underline"
            onClick={() => {
              setContent(null);
              setError('');
              setSelected(selected === r.id ? null : r.id);
            }}
          >
            {selected === r.id ? 'Close report' : 'Open report'}
          </button>
          {selected === r.id && (
            <>
              <ReportContent content={content} />
              <ModerationActions
                key={r.id + ':' + r.revision}
                report={r}
                onSaved={reload}
              />
            </>
          )}
        </article>
      ))}
      {!loading && !reports.length && <p>No reports in this queue.</p>}
      <div className="flex gap-4">
        <button
          disabled={!offset || loading}
          onClick={() => {
            reload();
            setOffset((v) => Math.max(0, v - 50));
          }}
        >
          Previous
        </button>
        <span>Page {offset / 50 + 1}</span>
        <button
          disabled={reports.length < 50 || loading || offset >= 10000}
          onClick={() => {
            reload();
            setOffset((v) => v + 50);
          }}
        >
          Next
        </button>
      </div>
    </section>
  );
}
