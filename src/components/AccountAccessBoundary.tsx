'use client';
import { useEffect, useState, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { supabaseBrowser } from '@/lib/supabase-browser';
import { ownAccountStatus } from '@/lib/account-status';
const allowed = [
  '/account-restricted',
  '/accept-terms',
  '/privacy',
  '/terms',
  '/community-guidelines',
  '/privacy-choices',
  '/delete-account',
  '/support',
];
export default function AccountAccessBoundary({
  children,
}: {
  children: ReactNode;
}) {
  const pathname = usePathname();
  const [checkedPath, setCheckedPath] = useState<string | null>(null);
  const [error, setError] = useState(false);
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    let alive = true;
    let serial = 0;
    const controller = new AbortController();
    async function check() {
      const current = ++serial;
      try {
        const { data, error: authError } =
          await supabaseBrowser.auth.getSession();
        if (authError) throw authError;
        const token = data.session?.access_token;
        const status = token
          ? await ownAccountStatus(token, controller.signal)
          : null;
        if (!alive || current !== serial) return;
        if (
          status &&
          status.status !== 'active' &&
          !allowed.includes(window.location.pathname)
        ) {
          setCheckedPath(null);
          window.location.replace(status.status === 'legal_required' ? '/accept-terms' : '/account-restricted');
          return;
        }
        setCheckedPath(pathname);
        setError(false);
      } catch {
        if (alive && current === serial) {
          setCheckedPath(null);
          setError(true);
        }
      }
    }
    // Auth callbacks never perform awaited network work under the Auth lock.
    const defer = () => {
      setTimeout(() => {
        if (alive) void check();
      }, 0);
    };
    const visibility = () => {
      if (document.visibilityState === 'visible') defer();
    };
    const { data: subscription } =
      supabaseBrowser.auth.onAuthStateChange(defer);
    window.addEventListener('parplay-account-unavailable', defer);
    document.addEventListener('visibilitychange', visibility);
    if (!allowed.includes(pathname)) void check();
    return () => {
      alive = false;
      controller.abort();
      subscription.subscription.unsubscribe();
      window.removeEventListener('parplay-account-unavailable', defer);
      document.removeEventListener('visibilitychange', visibility);
    };
  }, [pathname, revision]);
  if (allowed.includes(pathname)) return <>{children}</>;
  if (checkedPath !== pathname)
    return (
      <main className="min-h-screen bg-[#202328] p-8 text-[#B7C9E3]">
        {error ? (
          <>
            <p>Account status is temporarily unavailable.</p>
            <button
              onClick={() => setRevision((v) => v + 1)}
              className="mt-4 text-[#E6C477]"
            >
              Retry
            </button>
          </>
        ) : (
          <p>Checking account access…</p>
        )}
      </main>
    );
  return <>{children}</>;
}
