'use client';
import Link from 'next/link';
import { usePublicLanguage } from '@/legal/usePublicLanguage';
import copy, { type InformationPageId } from '@/legal/public-copy';
import PublicPageShell from './PublicPageShell';
import DocumentBody from './DocumentBody';
export default function InformationPage({ page }: { page: InformationPageId }) {
  const { language, t } = usePublicLanguage();
  const prefix = 'public.pages.' + page;
  const requestSubject = language === 'nb' ? 'Forespørsel om sletting av ParPlay-konto' : 'ParPlay account deletion request';
  const contact = 'mailto:support@parplay.no' + (page === 'deletion' ? '?subject=' + encodeURIComponent(requestSubject) : '');
  return <PublicPageShell title={t(prefix + '.title')}>
    <p className="mb-9 text-lg leading-8 text-slate-200">{t(prefix + '.intro')}</p>
    <a href={contact} className="mb-10 inline-flex min-h-12 items-center justify-center rounded-xl bg-[#E6C477] px-6 py-3 font-semibold text-[#202328] hover:bg-[#f1d598] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E6C477]">
      {t(page === 'deletion' ? 'public.deletionRequest' : 'public.email')}
    </a>
    <div className="space-y-9">{Object.keys(copy.en.pages[page].sections).map(id => <section key={id}>
      <h2 className="mb-4 text-xl font-semibold text-[#B7C9E3]">{t(prefix + '.sections.' + id + '.title')}</h2>
      <DocumentBody text={t(prefix + '.sections.' + id + '.body')}/>
    </section>)}</div>
    <nav aria-label={t('public.navigation')} className="mt-12 flex flex-wrap gap-x-6 gap-y-3 border-t border-white/10 pt-7 text-[#B7C9E3]">
      {Object.entries({ privacy: '/privacy', terms: '/terms', community: '/community-guidelines', choices: '/privacy-choices', deletion: '/delete-account', support: '/support' }).map(([id, href]) => <Link key={id} href={href} className="py-2 underline decoration-white/20 underline-offset-4 hover:text-[#E6C477]">{t('public.nav.' + id)}</Link>)}
    </nav>
  </PublicPageShell>;
}
