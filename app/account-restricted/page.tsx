'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { supabaseBrowser } from '@/lib/supabase-browser';
import { ownAccountStatus, type AccountStatus } from '@/lib/account-status';
import { usePublicLanguage } from '@/legal/usePublicLanguage';
const copy = {
  en: {
    suspended: 'Account Suspended',
    banned: 'Account Banned',
    suspendedBody: 'Your ParPlay account has been temporarily suspended.',
    bannedBody: 'Your ParPlay account has been permanently banned.',
    reason: 'Reason',
    expires: 'Suspension ends',
    appeal: 'Contact support@parplay.no to request a review of this decision.',
    guidelines: 'Community Guidelines',
    terms: 'Terms of Service',
    privacy: 'Privacy Policy',
    support: 'Contact Support',
    delete: 'Delete Account',
    logout: 'Log Out',
    retry: 'Check account status',
    error: 'Could not check account status. Please try again.',
    pending:
      'Your account deletion is pending. Retry deletion or contact support.',
    confirm:
      'Permanently delete your account? Shared competition history may be retained. This cannot be undone.',
    complete: 'The backend has confirmed that your account has been deleted.',
    failed: 'Deletion has not been confirmed. Retry or contact support.',
    loading: 'Checking account status…',
  },
  nb: {
    suspended: 'Kontoen er suspendert',
    banned: 'Kontoen er utestengt',
    suspendedBody: 'ParPlay-kontoen din er midlertidig suspendert.',
    bannedBody: 'ParPlay-kontoen din er permanent utestengt.',
    reason: 'Begrunnelse',
    expires: 'Suspensjonen utløper',
    appeal:
      'Kontakt support@parplay.no for å be om en ny vurdering av avgjørelsen.',
    guidelines: 'Retningslinjer for fellesskapet',
    terms: 'Brukervilkår',
    privacy: 'Personvernerklæring',
    support: 'Kontakt support',
    delete: 'Slett konto',
    logout: 'Logg ut',
    retry: 'Kontroller kontostatus',
    error: 'Kunne ikke kontrollere kontostatus. Prøv igjen.',
    pending:
      'Kontoslettingen venter på fullføring. Prøv igjen eller kontakt support.',
    confirm:
      'Vil du slette kontoen permanent? Felles konkurransehistorikk kan bli bevart. Dette kan ikke angres.',
    complete: 'Backend har bekreftet at kontoen din er slettet.',
    failed: 'Slettingen er ikke bekreftet. Prøv igjen eller kontakt support.',
    loading: 'Kontrollerer kontostatus…',
  },
};
export default function AccountRestricted() {
  const { language, setLanguage } = usePublicLanguage();
  const t = copy[language];
  const [status, setStatus] = useState<AccountStatus | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [complete, setComplete] = useState(false);
  const check = useCallback(
    async (signal?: AbortSignal) => {
      try {
        const { data } = await supabaseBrowser.auth.getSession();
        if (signal?.aborted) return;
        setError('');
        if (!data.session) {
          window.location.replace('/login');
          return;
        }
        const next = await ownAccountStatus(data.session.access_token, signal);
        if (signal?.aborted) return;
        if (next.status === 'legal_required') { window.location.replace('/accept-terms'); return; }
        setStatus(next);
        if (next.status === 'active') window.location.replace('/');
      } catch {
        if (!signal?.aborted) setError(copy[language].error);
      }
    },
    [language],
  );
  useEffect(() => {
    const c = new AbortController();
    // One initial load after hydration; no periodic status polling.
    const task = window.setTimeout(() => { void check(c.signal); }, 0);
    return () => { window.clearTimeout(task); c.abort(); };
  }, [check]);
  useEffect(() => {
    if (!status?.expires_at) return;
    const delay =
      Date.parse(status.expires_at) - Date.parse(status.server_now) + 500;
    let remaining = Math.max(0, delay);
    let timer: ReturnType<typeof setTimeout>;
    const arm = () => {
      const chunk = Math.min(remaining, 2147483647);
      timer = setTimeout(() => {
        remaining -= chunk;
        if (remaining > 0) arm();
        else void check();
      }, chunk);
    };
    arm();
    return () => clearTimeout(timer);
  }, [status, check]);
  async function remove() {
    if (busy || !window.confirm(t.confirm)) return;
    setBusy(true);
    setError('');
    try {
      const { data } = await supabaseBrowser.auth.getSession();
      if (!data.session) throw Error();
      const response = await fetch(
        process.env.NEXT_PUBLIC_SUPABASE_URL + '/functions/v1/delete-account',
        {
          method: 'POST',
          headers: {
            apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
            Authorization: 'Bearer ' + data.session.access_token,
            'Content-Type': 'application/json',
          },
          body: '{}',
        },
      );
      const result = await response.json();
      if (response.ok && result.complete === true) {
        setComplete(true);
        await supabaseBrowser.auth.signOut({ scope: 'local' });
      } else {
        setError(t.failed);
        await check();
      }
    } catch {
      setError(t.failed);
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="mx-auto w-full max-w-2xl space-y-6 bg-[#202328] p-6 text-white">
      <select
        aria-label="Language"
        className="bg-gray-900 p-2"
        value={language}
        onChange={(e) => setLanguage(e.target.value === 'nb' ? 'nb' : 'en')}
      >
        <option value="en">English</option>
        <option value="nb">Norsk</option>
      </select>
      {complete ? (
        <p role="status">{t.complete}</p>
      ) : (
        <>
          <h1 className="text-3xl font-semibold text-[#E6C477]">
            {status?.status === 'banned'
              ? t.banned
              : status?.status === 'suspended'
                ? t.suspended
                : status
                  ? t.delete
                  : t.loading}
          </h1>
          {status &&
            (status.status === 'banned' || status.status === 'suspended') && (
              <>
                <p>
                  {status.status === 'banned' ? t.bannedBody : t.suspendedBody}
                </p>
                <h2 className="text-[#B7C9E3]">{t.reason}</h2>
                <p className="whitespace-pre-wrap">{status.reason}</p>
                {status.expires_at && (
                  <p>
                    {t.expires}:{' '}
                    {new Date(status.expires_at).toLocaleString(
                      language === 'nb' ? 'nb-NO' : 'en-GB',
                    )}
                  </p>
                )}
              </>
            )}
          {status?.status === 'deleting' && <p>{t.pending}</p>}
          <p>{t.appeal}</p>
          <nav className="flex flex-col gap-4 text-[#B7C9E3]">
            <Link href="/community-guidelines">{t.guidelines}</Link>
            <Link href="/terms">{t.terms}</Link>
            <Link href="/privacy">{t.privacy}</Link>
            <a href="mailto:support@parplay.no">{t.support}</a>
          </nav>
          <div className="flex flex-wrap gap-4">
            <button
              disabled={busy}
              onClick={() => void remove()}
              className="rounded border border-red-300 p-3 text-red-200"
            >
              {t.delete}
            </button>
            <button disabled={busy} onClick={() => void check()}>
              {t.retry}
            </button>
            <button
              disabled={busy}
              onClick={() =>
                void supabaseBrowser.auth
                  .signOut({ scope: 'local' })
                  .then(() => window.location.replace('/login'))
              }
            >
              {t.logout}
            </button>
          </div>
        </>
      )}
      {error && (
        <p role="alert" className="text-red-300">
          {error}
        </p>
      )}
    </main>
  );
}
