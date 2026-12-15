import type { DomainTranslations, TranslationNode } from '../types';
import english from './legal.en';
import norwegian from './legal.nb';

export type LegalDocumentId = keyof typeof english;
export const legalDocumentIds: LegalDocumentId[] = ['privacy', 'terms', 'community'];
export const legalMetadata = {
  version: '1.0',
  lastUpdated: '2026-12-14',
  effectiveDate: null,
  status: 'draft',
} as const;

// Only the numbered section headings are structural. Paragraphs, subheadings,
// emphasis and lists remain complete content in the existing t() catalogue.
function documentKeys(source: string): TranslationNode {
  const sections: TranslationNode = {};
  const matches = [...source.matchAll(/^## (\d+)\. (.+)$/gm)];
  matches.forEach((match, index) => {
    sections[match[1]] = {
      title: match[2],
      body: source.slice(match.index! + match[0].length, matches[index + 1]?.index ?? source.length).trim(),
    };
  });
  return { title: source.split('\n')[0].replace(/^# /, ''), sections };
}

export function legalSectionNumbers(id: LegalDocumentId): string[] {
  return [...english[id].matchAll(/^## (\d+)\./gm)].map(match => match[1]);
}

function documents(source: Record<LegalDocumentId, string>): TranslationNode {
  return Object.fromEntries(legalDocumentIds.map(id => [id, documentKeys(source[id])]));
}

const legal: DomainTranslations = {
  en: {
    legal: {
      ...documents(english),
      labels: {
        privacy: 'Privacy Policy', terms: 'Terms of Service', community: 'Community Guidelines',
        back: 'Back', version: 'Version', lastUpdated: 'Last Updated', effectiveDate: 'Effective Date',
        pendingDate: 'Pending approval — not yet effective', draft: 'Draft — not approved for publication',
        draftNotice: 'This Version 1.0 draft is provided for review. Separate AI consent and withdrawal, reporting, blocking and moderation functionality are not yet fully implemented. The corresponding provisions describe planned principles. This document has not received final approval, is not ready for publication and has not taken effect.',
      },
    },
  },
  nb: {
    legal: {
      ...documents(norwegian),
      labels: {
        privacy: 'Personvernerklæring', terms: 'Brukervilkår', community: 'Retningslinjer for fellesskapet',
        back: 'Tilbake', version: 'Versjon', lastUpdated: 'Sist oppdatert', effectiveDate: 'Ikrafttredelsesdato',
        pendingDate: 'Avventer godkjenning — har ikke trådt i kraft', draft: 'Utkast — ikke godkjent for publisering',
        draftNotice: 'Dette utkastet til versjon 1.0 er tilgjengelig for gjennomgang. Separat KI-samtykke og tilbaketrekking, rapportering, blokkering og moderering er ennå ikke fullt implementert. De tilhørende bestemmelsene beskriver planlagte prinsipper. Dokumentet er ikke endelig godkjent, er ikke klart for publisering og har ikke trådt i kraft.',
      },
    },
  },
};
export default legal;
