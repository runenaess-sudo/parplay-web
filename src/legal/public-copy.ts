// Copy for public information pages and footer only. Other web UI is unchanged.
const publicCopy = {
  en: {
    language: 'Language', navigation: 'Information navigation', footer: 'Footer navigation',
    nav: { home: 'Home', support: 'Contact & Support', privacy: 'Privacy Policy', terms: 'Terms of Service', community: 'Community Guidelines', choices: 'Privacy Choices', deletion: 'Delete Account' },
    footerGroups: { explore: 'Explore', support: 'Support', legal: 'Legal' },
    tagline: 'Your game. Your journey.', courses: 'Courses', events: 'Events', community: 'Community', rights: 'All rights reserved.',
    email: 'Email support', deletionRequest: 'Request Account Deletion',
    pages: {
      choices: {
        title: 'Privacy Choices', intro: 'Choose what you share in ParPlay and learn how to exercise your privacy rights.',
        sections: {
          advertising: { title: 'Your information and advertising', body: 'ParPlay does not sell personal information. Any advertising or commercial partnerships will be related to disc golf. ParPlay does not use personal player profiles for advertising tracking across services or contexts.' },
          settings: { title: 'Manage sharing in the app', body: 'Open Settings → Privacy in the ParPlay app to manage the existing visibility controls.\n\n- Home: choose whether your username is shown in the Home view.\n- Friends: control visibility of XP, level, streak, best result, rounds, Battle, MatchPlay, Friend League, putting sessions and badges.\n- Play-TV: control visibility of your level, XP and Battle ladder information.\n\nThese controls apply to the information they describe. Shared scorecards, public competitions and community contributions can have separate visibility rules.' },
          rights: { title: 'Your privacy rights', body: 'Depending on applicable law, you may request access, correction or deletion of personal information, restriction of processing, data portability, or object to certain processing. You may also complain to a competent data protection authority.\n\nEmail support@parplay.no to submit a request. We may need to verify your identity. Do not send your password or login codes.' },
          ai: { title: 'External AI processing', body: 'Separate AI consent and withdrawal controls are planned and are not available yet. The legal documents remain drafts pending these and other required functions and final approval.' },
          learn: { title: 'Further information', body: 'Read the Privacy Policy for the complete draft description of processing and retention. Visit Delete Account for deletion instructions or contact support@parplay.no for help.' },
        },
      },
      deletion: {
        title: 'Delete Account', intro: 'You can request permanent deletion of your ParPlay account in the app or by contacting support.',
        sections: {
          app: { title: 'Delete your account in the app', body: '1. Sign in to the ParPlay app.\n2. Open Settings → Delete Account.\n3. Review the information, enter the requested confirmation and submit the deletion request.\n\nDeletion is permanent when completed. A pending or interrupted request is not confirmation that deletion is complete. If an ongoing activity prevents deletion or you cannot resume a request, contact support@parplay.no.' },
          removed: { title: 'Information deleted', body: 'Deletion removes access to the account and deletes or clears associated personal information, including:\n\n- Personal profile information, including the username and profile picture.\n- Personal media, including Play-TV videos.\n- Personal discs and bags.\n- Caddy data and My Journal entries.\n- Personal GPS tracking information and account-related local app data.\n- Personal messages, social relationships and other personal content covered by account deletion.\n\nYour login account is removed. Your permanent Player Number and a minimal historical player record can remain for retained shared results.' },
          retained: { title: 'Information that may be retained', body: 'Historical shared gameplay results and public competition records may be retained where justified. Shared courses, layouts, course photographs and contributions to the shared course database may remain available. Existing published competition records may retain published names.\n\nDeleted usernames are reserved for 12 months to prevent impersonation and misuse. Limited information may also be retained where there is a valid legal basis, including legal obligations, security or legal claims.\n\nBackup copies may remain temporarily until removed through ordinary backup retention procedures.' },
          support: { title: 'Request deletion without the app', body: 'If you cannot access the app, use Request Account Deletion below or email support@parplay.no with the subject “ParPlay account deletion request”.\n\nWe must verify your identity before processing a support request. Never send your password or login codes. Sending an email does not itself confirm that the account has been deleted.' },
        },
      },
      support: {
        title: 'Contact & Support', intro: 'Contact ParPlay at support@parplay.no. Include enough information to explain the issue, but never send passwords or login codes.',
        sections: {
          account: { title: 'Account & Login', body: 'For account access, email verification or login issues, describe what happened and the message shown. If you cannot access an account with a pending deletion request, tell support so the existing request can be investigated.' },
          gameplay: { title: 'Gameplay & Technical Issues', body: 'Describe the game or feature involved, what you expected and what happened. Include the app version and device type when relevant. Share a round or event reference if available, without disclosing other players’ private information.' },
          memberships: { title: 'Memberships', body: 'Contact support with questions about membership access or the Free Pro campaign. Paid Pro and Premium subscriptions are not available at the initial launch. The Free Pro campaign expires on April 1, 2027 at 00:00 Europe/Oslo and does not automatically become a paid subscription.' },
          privacy: { title: 'Privacy & Personal Data', body: 'Email support@parplay.no for privacy questions and requests for access, correction, deletion or other applicable privacy rights. Identity verification may be required. See Privacy Choices and the Privacy Policy for more information.' },
          report: { title: 'Report a Problem', body: 'For inappropriate content, harassment, suspected cheating or another problem, contact support@parplay.no. Describe the issue and where it occurred. Include a link or reference if available. Do not share sensitive information unnecessarily.\n\nRead the Community Guidelines for the planned community principles.' },
          deletion: { title: 'Account Deletion', body: 'Open Settings → Delete Account in the app, or contact support if you cannot access the app. Visit the Delete Account page for details about verification, deleted information and retained shared records.' },
        },
      },
    },
  },
  nb: {
    language: 'Språk', navigation: 'Informasjonsnavigasjon', footer: 'Navigasjon i bunnteksten',
    nav: { home: 'Hjem', support: 'Kontakt og støtte', privacy: 'Personvernerklæring', terms: 'Brukervilkår', community: 'Retningslinjer for fellesskapet', choices: 'Personvernvalg', deletion: 'Slett konto' },
    footerGroups: { explore: 'Utforsk', support: 'Støtte', legal: 'Juridisk' },
    tagline: 'Ditt spill. Din reise.', courses: 'Baner', events: 'Arrangementer', community: 'Fellesskapet', rights: 'Alle rettigheter forbeholdt.',
    email: 'Send e-post til support', deletionRequest: 'Be om kontosletting',
    pages: {
      choices: {
        title: 'Personvernvalg', intro: 'Velg hva du deler i ParPlay, og les hvordan du kan utøve personvernrettighetene dine.',
        sections: {
          advertising: { title: 'Opplysningene dine og reklame', body: 'ParPlay selger ikke personopplysninger. Eventuell reklame og kommersielle samarbeid vil være knyttet til diskgolf. ParPlay bruker ikke personlige spillerprofiler til reklamesporing på tvers av tjenester eller sammenhenger.' },
          settings: { title: 'Administrer deling i appen', body: 'Åpne Innstillinger → Personvern i ParPlay-appen for å administrere de eksisterende synlighetsvalgene.\n\n- Home: velg om brukernavnet ditt vises i Home-visningen.\n- Friends: styr synligheten av XP, nivå, streak, beste resultat, runder, Battle, MatchPlay, Friend League, putteøkter og merker.\n- Play-TV: styr synligheten av nivået ditt, XP og informasjon om Battle-rangering.\n\nValgene gjelder opplysningene de beskriver. Felles scorekort, offentlige konkurranser og bidrag til fellesskapet kan ha egne regler for synlighet.' },
          rights: { title: 'Dine personvernrettigheter', body: 'Avhengig av gjeldende lovgivning kan du be om innsyn, retting eller sletting av personopplysninger, begrensning av behandling og dataportabilitet, eller protestere mot visse typer behandling. Du kan også klage til en kompetent personvernmyndighet.\n\nSend en forespørsel til support@parplay.no. Vi kan måtte bekrefte identiteten din. Ikke send passord eller innloggingskoder.' },
          ai: { title: 'Ekstern KI-behandling', body: 'Separate kontroller for KI-samtykke og tilbaketrekking er planlagt og er ikke tilgjengelige ennå. De juridiske dokumentene er fortsatt utkast i påvente av disse og andre nødvendige funksjoner og endelig godkjenning.' },
          learn: { title: 'Mer informasjon', body: 'Les personvernerklæringen for den fullstendige utkastbeskrivelsen av behandling og lagringstid. Se Slett konto for veiledning om sletting, eller kontakt support@parplay.no for hjelp.' },
        },
      },
      deletion: {
        title: 'Slett konto', intro: 'Du kan be om permanent sletting av ParPlay-kontoen din i appen eller ved å kontakte support.',
        sections: {
          app: { title: 'Slett kontoen din i appen', body: '1. Logg inn i ParPlay-appen.\n2. Åpne Innstillinger → Slett konto.\n3. Les informasjonen, skriv inn den forespurte bekreftelsen og send sletteforespørselen.\n\nSlettingen er permanent når den er fullført. En ventende eller avbrutt forespørsel bekrefter ikke at slettingen er fullført. Kontakt support@parplay.no hvis pågående aktivitet hindrer sletting, eller hvis du ikke kan gjenoppta en forespørsel.' },
          removed: { title: 'Opplysninger som slettes', body: 'Sletting fjerner tilgangen til kontoen og sletter eller tømmer tilknyttede personopplysninger, inkludert:\n\n- Personlige profilopplysninger, inkludert brukernavn og profilbilde.\n- Personlige medier, inkludert Play-TV-videoer.\n- Personlige disker og bags.\n- Caddy-data og My Journal-notater.\n- Personlige GPS-sporingsopplysninger og kontorelaterte lokale appdata.\n- Personlige meldinger, sosiale relasjoner og annet personlig innhold som omfattes av kontosletting.\n\nInnloggingskontoen fjernes. Det permanente spillernummeret og en begrenset historisk spillerregistrering kan bestå for felles resultater som beholdes.' },
          retained: { title: 'Opplysninger som kan beholdes', body: 'Historiske resultater fra felles spill og offentlige konkurranseregistreringer kan oppbevares der det er berettiget. Felles baner, oppsett, banebilder og bidrag til den felles banedatabasen kan forbli tilgjengelige. Eksisterende publiserte konkurranseregistreringer kan beholde publiserte navn.\n\nSlettede brukernavn reserveres i 12 måneder for å forebygge identitetsmisbruk og annet misbruk. Begrensede opplysninger kan også oppbevares der det finnes et gyldig rettslig grunnlag, inkludert rettslige forpliktelser, sikkerhet eller rettskrav.\n\nSikkerhetskopier kan bestå midlertidig til de fjernes gjennom ordinære rutiner for oppbevaring av sikkerhetskopier.' },
          support: { title: 'Be om sletting uten appen', body: 'Hvis du ikke har tilgang til appen, bruk Be om kontosletting nedenfor eller send e-post til support@parplay.no med emnet «Forespørsel om sletting av ParPlay-konto».\n\nVi må bekrefte identiteten din før en henvendelse til support kan behandles. Send aldri passord eller innloggingskoder. En sendt e-post bekrefter ikke i seg selv at kontoen er slettet.' },
        },
      },
      support: {
        title: 'Kontakt og støtte', intro: 'Kontakt ParPlay på support@parplay.no. Oppgi nok informasjon til å forklare problemet, men send aldri passord eller innloggingskoder.',
        sections: {
          account: { title: 'Konto og innlogging', body: 'Ved problemer med kontotilgang, e-postbekreftelse eller innlogging, beskriv hva som skjedde og meldingen som ble vist. Hvis du ikke har tilgang til en konto med en ventende sletteforespørsel, opplys support om dette slik at den eksisterende forespørselen kan undersøkes.' },
          gameplay: { title: 'Spill og tekniske problemer', body: 'Beskriv hvilket spill eller hvilken funksjon det gjelder, hva du forventet, og hva som skjedde. Oppgi appversjon og enhetstype der det er relevant. Del en runde- eller arrangementsreferanse hvis den er tilgjengelig, uten å dele andre spilleres private opplysninger.' },
          memberships: { title: 'Medlemskap', body: 'Kontakt support ved spørsmål om medlemstilgang eller Free Pro-kampanjen. Betalte Pro- og Premium-abonnementer er ikke tilgjengelige ved første lansering. Free Pro-kampanjen utløper 1. april 2027 kl. 00.00 Europe/Oslo og går ikke automatisk over til et betalt abonnement.' },
          privacy: { title: 'Personvern og personopplysninger', body: 'Send e-post til support@parplay.no for personvernspørsmål og forespørsler om innsyn, retting, sletting eller andre gjeldende personvernrettigheter. Bekreftelse av identitet kan være nødvendig. Se Personvernvalg og personvernerklæringen for mer informasjon.' },
          report: { title: 'Rapporter et problem', body: 'Kontakt support@parplay.no ved upassende innhold, trakassering, mistanke om juks eller andre problemer. Beskriv problemet og hvor det oppstod. Ta med en lenke eller referanse hvis den finnes. Ikke del sensitive opplysninger unødvendig.\n\nLes retningslinjene for fellesskapet for de planlagte prinsippene.' },
          deletion: { title: 'Sletting av konto', body: 'Åpne Innstillinger → Slett konto i appen, eller kontakt support hvis du ikke har tilgang til appen. Se siden Slett konto for informasjon om identitetskontroll, opplysninger som slettes, og felles historiske registreringer som beholdes.' },
        },
      },
    },
  },
} as const;
export type InformationPageId = keyof typeof publicCopy.en.pages;
export default publicCopy;
