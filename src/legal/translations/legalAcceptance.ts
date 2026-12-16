import type { DomainTranslations } from "../types";
const legalAcceptance: DomainTranslations = {
  en: {
    legalAcceptance: {
      title: "Review and accept",
      body: "Before continuing, please read the documents and confirm both statements. This is separate from optional AI consent for Caddy and My Journal.",
      age: "I confirm that I am at least 13 years old, meet applicable local age requirements, and have permission from a parent or guardian where required.",
      documents:
        "I accept the Terms of Service and Community Guidelines and confirm that I have read the Privacy Policy.",
      accept: "Accept and continue",
      required: "Please confirm both statements before continuing.",
      error:
        "Could not confirm acceptance. Please retry. If the documents have changed, update ParPlay before accepting.",
      loading: "Checking document versions…",
      retry: "Retry",
      logout: "Log Out",
      support: "Contact Support",
      delete: "Delete Account",
    },
  },
  nb: {
    legalAcceptance: {
      title: "Les og aksepter",
      body: "Les dokumentene og bekreft begge utsagnene før du fortsetter. Dette er adskilt fra frivillig AI-samtykke for Caddy og My Journal.",
      age: "Jeg bekrefter at jeg er minst 13 år, oppfyller gjeldende lokale alderskrav og har tillatelse fra foreldre eller foresatte der dette kreves.",
      documents:
        "Jeg aksepterer Brukervilkårene og Retningslinjene for fellesskapet og bekrefter at jeg har lest Personvernerklæringen.",
      accept: "Aksepter og fortsett",
      required: "Bekreft begge utsagnene før du fortsetter.",
      error:
        "Kunne ikke bekrefte aksepten. Prøv igjen. Hvis dokumentene er endret, må du oppdatere ParPlay før du aksepterer.",
      loading: "Kontrollerer dokumentversjoner…",
      retry: "Prøv igjen",
      logout: "Logg ut",
      support: "Kontakt support",
      delete: "Slett konto",
    },
  },
};
export default legalAcceptance;
