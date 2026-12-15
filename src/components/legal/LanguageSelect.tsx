'use client';
import { usePublicLanguage } from '@/legal/usePublicLanguage';
export default function LanguageSelect() {
  const { language, setLanguage, t } = usePublicLanguage();
  return <label className="inline-flex items-center gap-3 text-sm text-[#B7C9E3]">
    {t('public.language')}
    <select value={language} onChange={event => setLanguage(event.target.value === 'nb' ? 'nb' : 'en')}
      className="min-h-11 rounded-lg border border-white/20 bg-[#2C323A] px-3 py-2 text-white focus-visible:outline-2 focus-visible:outline-[#E6C477]">
      <option value="en" lang="en">English</option><option value="nb" lang="nb">Norsk</option>
    </select>
  </label>;
}
