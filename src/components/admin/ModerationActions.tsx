'use client';
import { useRef, useState } from 'react';
export type Report = {
  id: string;
  revision: number;
  target_type: string;
  target_id: string;
  reported_user_id: string | null;
  reporter_user_id: string;
  reporter_username: string | null;
  reported_username: string | null;
  reason: string;
  description: string | null;
  created_at: string;
  review_status: string;
  internal_note: string | null;
  hold_until: string | null;
  hold_reason: string | null;
};
const button =
  'rounded-lg border border-white/20 px-3 py-2 disabled:opacity-40';
export default function ModerationActions({
  user,
  report,
  onSaved,
}: {
  user?: string;
  report?: Report;
  onSaved: () => void;
}) {
  const [action, setAction] = useState(report ? 'review' : 'warning');
  const [reason, setReason] = useState('');
  const [note, setNote] = useState(report?.internal_note ?? '');
  const [hours, setHours] = useState('24');
  const [until, setUntil] = useState('');
  const [holdUntil, setHoldUntil] = useState('');
  const [holdReason, setHoldReason] = useState('');
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const [error, setError] = useState('');
  const request = useRef<{ fingerprint: string; id: string } | null>(null);
  const actions = [
    ...(report ? ['review', 'dismiss', 'resolve', 'hold'] : []),
    'warning',
    'suspend',
    'ban',
    'lift',
    ...(report && !['profile', 'behavior'].includes(report.target_type) ? ['remove'] : []),
  ];
  const labels: Record<string, string> = {
    review: 'Mark as Under Review',
    dismiss: 'Dismiss Report',
    resolve: 'Resolve Report',
    warning: 'Send Warning',
    remove: 'Remove Content',
    suspend: 'Suspend User',
    ban: 'Ban User',
    lift: 'Lift restriction',
    hold: 'Preserve case evidence (max 180 days)',
  };
  async function submit() {
    if (lock.current) return;
    if (
      action === 'ban' &&
      !window.confirm(
        'Permanently ban this account? This restricts access without deleting history or changing membership.',
      )
    )
      return;
    if (
      action === 'remove' &&
      !window.confirm('Remove this reported content from public access?')
    )
      return;
    lock.current = true;
    setBusy(true);
    setError('');
    try {
      const payload = {
        p_action: action,
        p_user: report ? null : user,
        p_report: report?.id ?? null,
        p_revision: report?.revision ?? null,
        p_reason: reason,
        p_note: note,
        p_confirm_ban: action === 'ban',
        p_hours:
          action === 'suspend' && hours !== 'custom' ? Number(hours) : null,
        p_until:
          action === 'suspend' && hours === 'custom'
            ? new Date(until).toISOString()
            : null,
        p_hold_until:
          action === 'hold' ? new Date(holdUntil).toISOString() : null,
        p_hold_reason: action === 'hold' ? holdReason : null,
      };
      const fingerprint = JSON.stringify(payload);
      if (request.current?.fingerprint !== fingerprint)
        request.current = { fingerprint, id: crypto.randomUUID() };
      const response = await fetch('/api/admin/moderation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...payload, p_request: request.current!.id }),
      });
      const result = await response.json();
      if (!response.ok || result.data?.ok !== true)
        throw Error(result.error ?? 'Action failed.');
      setReason('');
      request.current = null;
      onSaved();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Action failed.');
    } finally {
      setBusy(false);
      lock.current = false;
    }
  }
  return (
    <fieldset
      disabled={busy}
      className="space-y-3 rounded-xl border border-white/15 p-4"
    >
      <legend>Moderation action</legend>
      <select
        aria-label="Action"
        className="rounded bg-gray-900 p-2"
        value={action}
        onChange={(e) => setAction(e.target.value)}
      >
        {actions.map((a) => (
          <option key={a} value={a}>
            {labels[a]}
          </option>
        ))}
      </select>
      <label className="block">
        Reason (required; warnings and restrictions are shown to the user)
        <textarea
          maxLength={2000}
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          className="mt-1 block w-full rounded bg-black/30 p-2"
        />
      </label>
      <label className="block">
        Internal note (administrators only)
        <textarea
          maxLength={4000}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          className="mt-1 block w-full rounded bg-black/30 p-2"
        />
      </label>
      {action === 'suspend' && (
        <div className="flex flex-wrap gap-3">
          <select
            aria-label="Suspension period"
            value={hours}
            onChange={(e) => setHours(e.target.value)}
            className="bg-gray-900 p-2"
          >
            {[
              ['24', '24 hours'],
              ['72', '3 days'],
              ['168', '7 days'],
              ['336', '14 days'],
              ['720', '30 days'],
              ['custom', 'Custom end time'],
            ].map(([v, l]) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
          </select>
          {hours === 'custom' && (
            <input
              aria-label="Suspension end (local time)"
              type="datetime-local"
              value={until}
              onChange={(e) => setUntil(e.target.value)}
            />
          )}
        </div>
      )}
      {action === 'hold' && (
        <>
          <label className="block">
            Preserve until (local time)
            <input
              type="datetime-local"
              value={holdUntil}
              onChange={(e) => setHoldUntil(e.target.value)}
              className="ml-2 bg-gray-900"
            />
          </label>
          <label className="block">
            Specific retention justification
            <textarea
              maxLength={2000}
              value={holdReason}
              onChange={(e) => setHoldReason(e.target.value)}
              className="block w-full bg-black/30 p-2"
            />
          </label>
          <p className="text-sm text-gray-400">
            Set an explicit deadline for an open case or evidence needed for a
            ban. Review before expiry; no indefinite evidence retention.
          </p>
        </>
      )}
      {error && (
        <p role="alert" className="text-red-300">
          {error}
        </p>
      )}
      <button
        className={
          button +
          (action === 'ban' || action === 'remove'
            ? ' border-red-400 text-red-200'
            : ' text-[#E6C477]')
        }
        disabled={busy || !reason.trim()}
        onClick={() => void submit()}
      >
        {busy ? 'Saving…' : labels[action]}
      </button>
    </fieldset>
  );
}
