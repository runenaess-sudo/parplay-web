'use client';
import { usePublicLanguage } from '@/legal/usePublicLanguage';
import { legalMetadata, legalSectionNumbers, type LegalDocumentId } from '@/legal/translations/legal';
import PublicPageShell from './PublicPageShell';
import DocumentBody from './DocumentBody';
export default function LegalDocument({ document }: { document: LegalDocumentId }) {
  const { t } = usePublicLanguage();
  const prefix = 'legal.' + document;
  return <PublicPageShell title={t(prefix + '.title')}>
    <dl className="mb-7 space-y-2 text-sm leading-6 text-slate-300">
      <div><dt className="inline font-semibold">{t('legal.labels.version')}: </dt><dd className="inline">{legalMetadata.version}</dd></div>
      <div><dt className="inline font-semibold">{t('legal.labels.lastUpdated')}: </dt><dd className="inline"><time dateTime={legalMetadata.lastUpdated}>{legalMetadata.lastUpdated}</time></dd></div>
      <div><dt className="inline font-semibold">{t('legal.labels.effectiveDate')}: </dt><dd className="inline"><time dateTime={legalMetadata.effectiveDate}>{legalMetadata.effectiveDate}</time></dd></div>
    </dl>
    <article className="space-y-10">{legalSectionNumbers(document).map(number => <section key={number} aria-labelledby={document + '-section-' + number}>
      <h2 id={document + '-section-' + number} className="mb-5 text-xl leading-8 font-semibold text-[#B7C9E3] sm:text-2xl">{number}. {t(prefix + '.sections.' + number + '.title')}</h2>
      <DocumentBody text={t(prefix + '.sections.' + number + '.body')}/>
    </section>)}</article>
  </PublicPageShell>;
}
