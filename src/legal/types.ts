// Minimal catalogue types reused by the copied mobile legal domain.
export type TranslationNode = { [key: string]: string | TranslationNode };
export type DomainTranslations = { en: TranslationNode; nb: TranslationNode };
