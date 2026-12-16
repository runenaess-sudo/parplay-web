import type { DomainTranslations, TranslationNode } from '../types';
import english from './legal.en';
import norwegian from './legal.nb';

export type LegalDocumentId = keyof typeof english;
export const legalDocumentIds: LegalDocumentId[] = ['privacy', 'terms', 'community'];
export const legalMetadata = {
  version: '1.0',
  lastUpdated: '2026-12-16',
  effectiveDate: '2026-12-16',
  status: 'final',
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
      },
    },
  },
  nb: {
    legal: {
      ...documents(norwegian),
      labels: {
        privacy: 'Personvernerklæring', terms: 'Brukervilkår', community: 'Retningslinjer for fellesskapet',
        back: 'Tilbake', version: 'Versjon', lastUpdated: 'Sist oppdatert', effectiveDate: 'Ikrafttredelsesdato',
      },
    },
  },
};
export default legal;
