export const reportReasons = ['harassment','hate','inappropriate','child_safety','spam','cheating','copyright','privacy','other'] as const;
const socialSafety = {
 en: { safety: {
  menu:'More options', report:'Report', block:'Block User', cancel:'Cancel', submit:'Submit Report',
  description:'Description (optional)', guidelines:'Community Guidelines', reason:'Reason',
  success:'Thank you for your report. ParPlay will review it and take appropriate action.',
  error:'Could not complete this action. Check your connection and try again.',
  rateLimit:'You have submitted several reports recently. Please try again later.',
  blockTitle:'Block this user?', blockBody:'This stops new messages, friend requests and follows between you. Previous messages and shared game results are kept.',
  blocked:'User blocked.', blockedUsers:'Blocked Users', unblock:'Unblock', unblockTitle:'Unblock this user?',
  unblockBody:'Previous friendships and follows will not be restored. Other existing blocks may still apply.',
  empty:'You have not blocked any users.', loading:'Loading…', retry:'Retry', player:'Deleted Player',
  legacy:'Older blocks without a verified owner cannot be managed here. Contact support@parplay.no for help.',
  legacyPair:'An older block with unknown ownership still applies to this pair.',
  reasons:{harassment:'Harassment or Bullying',hate:'Hate Speech or Discrimination',inappropriate:'Inappropriate Content',child_safety:'Child Safety',spam:'Spam or Scam',cheating:'Cheating or Manipulation',copyright:'Copyright Violation',privacy:'Privacy Violation',other:'Other'},
 } },
 nb: { safety: {
  menu:'Flere valg', report:'Rapporter', block:'Blokker bruker', cancel:'Avbryt', submit:'Send rapport',
  description:'Beskrivelse (valgfritt)', guidelines:'Retningslinjer for fellesskapet', reason:'Årsak',
  success:'Takk for rapporten. ParPlay vil gjennomgå den og iverksette passende tiltak.',
  error:'Handlingen kunne ikke fullføres. Kontroller tilkoblingen og prøv igjen.',
  rateLimit:'Du har sendt flere rapporter den siste tiden. Prøv igjen senere.',
  blockTitle:'Blokkere denne brukeren?', blockBody:'Dette hindrer nye meldinger, venneforespørsler og følgerrelasjoner mellom dere. Tidligere meldinger og felles spillresultater beholdes.',
  blocked:'Brukeren er blokkert.', blockedUsers:'Blokkerte brukere', unblock:'Opphev blokkering', unblockTitle:'Oppheve blokkeringen av denne brukeren?',
  unblockBody:'Tidligere vennskap og følgerrelasjoner gjenopprettes ikke. Andre eksisterende blokkeringer kan fortsatt gjelde.',
  empty:'Du har ikke blokkert noen brukere.', loading:'Laster …', retry:'Prøv igjen', player:'Slettet spiller',
  legacy:'Eldre blokkeringer uten bekreftet eier kan ikke administreres her. Kontakt support@parplay.no for hjelp.',
  legacyPair:'En eldre blokkering med ukjent eier gjelder fortsatt mellom dere.',
  reasons:{harassment:'Trakassering eller mobbing',hate:'Hatefulle ytringer eller diskriminering',inappropriate:'Upassende innhold',child_safety:'Barns sikkerhet',spam:'Søppelinnhold eller svindel',cheating:'Juks eller manipulasjon',copyright:'Brudd på opphavsrett',privacy:'Brudd på personvernet',other:'Annet'},
 } },
};
export default socialSafety;
