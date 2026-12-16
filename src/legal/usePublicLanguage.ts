'use client';
import legalAcceptance from './translations/legalAcceptance';
import { useSyncExternalStore } from 'react';
import legal from './translations/legal';
import copy from './public-copy';
import type { TranslationNode } from './types';
export type PublicLanguage = 'en' | 'nb';
const key = 'parplay-public-language';
const changed = 'parplay-public-language-changed';
let memory: PublicLanguage = 'en';
function read(): PublicLanguage {
  try { return window.localStorage.getItem(key) === 'nb' ? 'nb' : 'en'; }
  catch { return memory; }
}
function subscribe(notify: () => void) {
  window.addEventListener('storage', notify);
  window.addEventListener(changed, notify);
  return () => { window.removeEventListener('storage', notify); window.removeEventListener(changed, notify); };
}
const serverLanguage = (): PublicLanguage => 'en';
const catalogue = { en: { ...legal.en, ...legalAcceptance.en, public: copy.en }, nb: { ...legal.nb, ...legalAcceptance.nb, public: copy.nb } };
function lookup(node: TranslationNode, path: string): string | undefined {
  let value: string | TranslationNode | undefined = node;
  for (const part of path.split('.')) value = value && typeof value === 'object' ? value[part] : undefined;
  return typeof value === 'string' ? value : undefined;
}
export function usePublicLanguage() {
  const language = useSyncExternalStore(subscribe, read, serverLanguage);
  const setLanguage = (next: PublicLanguage) => {
    memory = next;
    try { window.localStorage.setItem(key, next); } catch { /* Keep this tab usable without storage. */ }
    window.dispatchEvent(new Event(changed));
  };
  return { language, setLanguage, t: (path: string) => lookup(catalogue[language], path) ?? lookup(catalogue.en, path) ?? path };
}
