'use client';
import { useEffect, useState } from 'react';
import ModerationActions from './ModerationActions';
type User = {
  id: string;
  username: string | null;
  avatar_url: string | null;
  parplay_player_number: string | null;
  membership: string;
  status: string;
  reason: string | null;
  started_at: string | null;
  expires_at: string | null;
};
export default function ModerationUsers() {
  const [users, setUsers] = useState<User[]>([]);
  const [query, setQuery] = useState('');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [offset, setOffset] = useState(0);
  const [revision, setRevision] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [history, setHistory] = useState<unknown[]>([]);
  const [error, setError] = useState('');
  function reload() {
    setUsers([]);
    setHistory([]);
    setError('');
    setRevision((v) => v + 1);
  }
  useEffect(() => {
    const controller = new AbortController();
    void fetch(
      '/api/admin/moderation?kind=users&' +
        new URLSearchParams({ query: search, status, offset: String(offset) }),
      { cache: 'no-store', signal: controller.signal },
    )
      .then(async (r) => {
        const p = await r.json();
        if (!r.ok) throw Error(p.error);
        if (!controller.signal.aborted) setUsers(p.data);
      })
      .catch((e) => {
        if (!controller.signal.aborted) setError(e.message);
      });
    return () => controller.abort();
  }, [search, status, offset, revision]);
  useEffect(() => {
    if (!selected) return;
    const controller = new AbortController();
    void fetch('/api/admin/moderation?kind=history&user=' + selected, {
      cache: 'no-store',
      signal: controller.signal,
    })
      .then(async (r) => {
        const p = await r.json();
        if (!r.ok) throw Error(p.error);
        if (!controller.signal.aborted) setHistory(p.data);
      })
      .catch((e) => {
        if (!controller.signal.aborted) setError(e.message);
      });
    return () => controller.abort();
  }, [selected, revision]);
  return (
    <section className="space-y-4">
      <h2 className="text-xl text-[#E6C477]">User administration</h2>
      <form
        className="flex flex-wrap gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          reload();
          setSearch(query);
          setOffset(0);
        }}
      >
        <input
          className="rounded bg-black/30 p-2"
          aria-label="Username, UUID or Player ID"
          placeholder="Username, UUID or Player ID"
          maxLength={100}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <select
          className="bg-gray-900 p-2"
          aria-label="Account status"
          value={status}
          onChange={(e) => {
            reload();
            setStatus(e.target.value);
            setOffset(0);
          }}
        >
          {['all', 'active', 'suspended', 'banned'].map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <button>Search</button>
      </form>
      {error && (
        <p role="alert" className="text-red-300">
          {error}
        </p>
      )}
      {users.map((u) => (
        <article
          key={u.id}
          className="space-y-3 rounded-xl border border-white/15 p-4"
        >
          <div className="flex items-center gap-3">
            {u.avatar_url && (
              // eslint-disable-next-line @next/next/no-img-element -- Existing public avatars include external providers.
              <img
                src={u.avatar_url}
                alt=""
                className="h-10 w-10 rounded-full object-cover"
              />
            )}
            <h3 className="text-[#B7C9E3]">
              {u.username ?? 'Unnamed'} · {u.status}
            </h3>
          </div>
          <p className="text-sm">
            Player ID: {u.parplay_player_number ?? '—'} · {u.id}
          </p>
          <p className="whitespace-pre-wrap">{u.reason}</p>
          {u.started_at && (
            <p>
              From {new Date(u.started_at).toLocaleString()}
              {u.expires_at
                ? ' until ' + new Date(u.expires_at).toLocaleString()
                : ''}
            </p>
          )}
          <button
            className="text-[#E6C477] underline"
            onClick={() => {
              setHistory([]);
              setError('');
              setSelected(selected === u.id ? null : u.id);
            }}
          >
            Actions and administrative history
          </button>
          {selected === u.id && (
            <>
              {u.membership === 'admin' ? (
                <p>
                  Administrator account protected from ordinary suspension/ban.
                </p>
              ) : (
                <ModerationActions user={u.id} onSaved={reload} />
              )}
              <pre className="max-h-96 overflow-auto whitespace-pre-wrap break-words text-sm">
                {JSON.stringify(history, null, 2)}
              </pre>
            </>
          )}
        </article>
      ))}
      <div className="flex gap-4">
        <button
          disabled={!offset}
          onClick={() => {
            reload();
            setOffset((v) => Math.max(0, v - 50));
          }}
        >
          Previous
        </button>
        <span>Page {offset / 50 + 1}</span>
        <button
          disabled={users.length < 50 || offset >= 10000}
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
