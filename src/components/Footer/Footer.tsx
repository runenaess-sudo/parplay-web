'use client';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { usePublicLanguage } from '@/legal/usePublicLanguage';
import LanguageSelect from '@/components/legal/LanguageSelect';
// Explicit content routes only: never opt live, fullscreen, editor or admin routes in.
export function showFooter(pathname: string): boolean {
  return ['/', '/courses', '/tournaments', '/community', '/status-updates', '/privacy', '/terms', '/community-guidelines', '/privacy-choices', '/delete-account', '/support'].includes(pathname)
    || /^\/courses\/[^/]+\/?$/.test(pathname)
    || /^\/tournaments\/(?:putting\/)?[^/]+\/?$/.test(pathname)
    || /^\/status-updates\/[^/]+\/?$/.test(pathname);
}
export default function Footer() {
  const pathname = usePathname();
  const { language, t } = usePublicLanguage();
  if (!showFooter(pathname)) return null;
  const groups = [
    { title: 'explore', links: [['/courses', 'public.courses'], ['/tournaments', 'public.events'], ['/community', 'public.community']] },
    { title: 'support', links: [['/support', 'public.nav.support'], ['/delete-account', 'public.nav.deletion']] },
    { title: 'legal', links: [['/privacy', 'public.nav.privacy'], ['/terms', 'public.nav.terms'], ['/community-guidelines', 'public.nav.community'], ['/privacy-choices', 'public.nav.choices']] },
  ];
  return <footer lang={language} className="mt-auto shrink-0 border-t border-white/10 bg-[#202328] px-5 py-12 text-slate-200 sm:px-8">
    <div className="mx-auto max-w-7xl">
      <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1.3fr]">
        <div><Link href="/" aria-label={'ParPlay — ' + t('public.nav.home')}><Image src="/pp_logo.png" alt="ParPlay" width={160} height={64} className="h-auto max-w-40"/></Link><p className="mt-5 text-sm text-slate-300">{t('public.tagline')}</p></div>
        {groups.map(group => <nav key={group.title} aria-label={t('public.footerGroups.' + group.title)}>
          <h2 className="mb-4 text-base font-semibold text-[#B7C9E3]">{t('public.footerGroups.' + group.title)}</h2>
          <ul className="space-y-1">{group.links.map(([href, key]) => <li key={href}><Link href={href} className="inline-block py-2 text-sm leading-6 hover:text-[#E6C477] focus-visible:outline-2 focus-visible:outline-[#E6C477]">{t(key)}</Link></li>)}</ul>
        </nav>)}
      </div>
      <div className="mt-10 flex flex-col gap-5 border-t border-white/10 pt-6 text-sm text-slate-300 sm:flex-row sm:items-center sm:justify-between">
        <p>© {new Date().getFullYear()} ParPlay. {t('public.rights')}</p><LanguageSelect/>
      </div>
    </div>
  </footer>;
}
