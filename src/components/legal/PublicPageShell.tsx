'use client';
import Image from 'next/image';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { usePublicLanguage } from '@/legal/usePublicLanguage';
import LanguageSelect from './LanguageSelect';
export default function PublicPageShell({ title, children }: { title: string; children: ReactNode }) {
  const { language, t } = usePublicLanguage();
  return <main lang={language} className="flex-1 bg-[#202328] px-5 py-8 text-slate-100 sm:px-8 sm:py-12 [overflow-wrap:anywhere]">
    <div className="mx-auto max-w-3xl">
      <div className="mb-10 flex flex-wrap items-center justify-between gap-6 border-b border-white/10 pb-6">
        <Link href="/" aria-label={'ParPlay — ' + t('public.nav.home')}><Image src="/pp_logo.png" alt="ParPlay" width={150} height={60} className="h-auto max-w-36"/></Link>
        <LanguageSelect/>
        <nav aria-label={t('public.navigation')} className="flex w-full flex-wrap gap-x-6 gap-y-2 text-sm text-[#B7C9E3]">
          <Link className="py-2 hover:text-[#E6C477]" href="/">{t('public.nav.home')}</Link>
          <Link className="py-2 hover:text-[#E6C477]" href="/privacy-choices">{t('public.nav.choices')}</Link>
          <Link className="py-2 hover:text-[#E6C477]" href="/support">{t('public.nav.support')}</Link>
        </nav>
      </div>
      <h1 className="mb-7 text-3xl leading-tight font-bold text-[#E6C477] sm:text-4xl">{title}</h1>
      {children}
    </div>
  </main>;
}
