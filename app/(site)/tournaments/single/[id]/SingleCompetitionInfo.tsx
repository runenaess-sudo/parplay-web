import type { ReactNode } from 'react';
import { COUNTRIES } from '../../countries';

export type RegistrationStatus = 'unpublished' | 'scheduled' | 'open' | 'closed' | 'full';
export type CompetitionInfo = {
  name: string; description: string; location: string; address: string; country: string;
  timezone: string; starts_at: string | null; local_start?: string | null;
  start_method: string; start_interval_minutes?: number;
  rounds: number; holes_per_round: number; putts_per_hole: number;
  player_count: number; capacity: number; players_per_group?: number;
  registration_opens_at: string | null; registration_deadline: string | null;
  registration_state?: { status: RegistrationStatus }; groups_published_at?: string | null;
  classes: { id: string; name: string }[];
};
export type PublicInfoDetails = {
  logo_url?: string | null;
  contacts: { name: string; role: string; email?: string; phone?: string }[];
};
const statusLabels: Record<RegistrationStatus, string> = {
  unpublished: 'Unpublished', scheduled: 'Scheduled', open: 'Registration Open',
  closed: 'Registration Closed', full: 'Registration Full',
};
const roles: Record<string, string> = {
  tournament_director: 'Tournament Director', tournament_staff: 'Tournament Staff', helper: 'Helper',
};
export function infoDate(value: string | null, zone: string, local?: string | null) {
  const date = value ? new Date(value) : null;
  if (!date || !Number.isFinite(date.getTime())) return local?.replace('T', ' ') ?? '';
  const options = { timeZone: zone || 'UTC' };
  return new Intl.DateTimeFormat('en-GB', { ...options, day: 'numeric', month: 'short', year: 'numeric' }).format(date)
    + ' · ' + new Intl.DateTimeFormat('en-GB', { ...options, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(date);
}
export function placeLines(c: Pick<CompetitionInfo, 'location' | 'address' | 'country'>) {
  const lines = [c.location?.trim(), c.address?.trim()].filter((v, i, list): v is string => !!v && list.indexOf(v) === i);
  const code = c.country?.trim().toUpperCase();
  const aliases = [code, COUNTRIES.find(item => item.code === code)?.name, ...(code === 'NO' ? ['Norge', 'Noreg'] : [])].filter(Boolean) as string[];
  const tokens = lines.join(' ').toLocaleLowerCase().split(/[\s,.;·]+/);
  const present = aliases.some(name => {
    const parts = name.toLocaleLowerCase().split(/\s+/);
    return tokens.some((_, index) => parts.every((part, offset) => tokens[index + offset] === part));
  });
  if (code && !present) lines.push(code);
  return lines;
}
const icons = {
  about: 'M12 17v-5m0-4h.01M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',
  place: 'M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0ZM15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  calendar: 'M8 3v4m8-4v4M4 10h16M5 5h14a1 1 0 0 1 1 1v14H4V6a1 1 0 0 1 1-1Z',
  people: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m20 0v-2a4 4 0 0 0-3-3.87M13 3a4 4 0 0 1 0 8M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
  registration: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Zm6 1v6m-3-3h6',
  time: 'M12 8v4l3 2m6-2a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',
  contact: 'M4 5h16v14H4V5Zm0 1 8 7 8-7',
};
function Section({ title, icon, children }: { title: string; icon: keyof typeof icons; children: ReactNode }) {
  return <section className="py-5 first:pt-0 last:pb-0">
    <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-[#B7C9E3]">
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5 shrink-0 text-[#E6C477]"><path d={icons[icon]} /></svg>
      {title}
    </h2>
    <div className="space-y-2 text-sm leading-relaxed text-white sm:text-base">{children}</div>
  </section>;
}
export function SingleCompetitionHeader({ competition: c, details, className }: { competition: CompetitionInfo; details: PublicInfoDetails | null; className: string }) {
  const date = infoDate(c.starts_at, c.timezone, c.local_start), state = c.registration_state?.status;
  return <header className={className}>
    <p className="font-semibold text-[#E6C477]">Single Competition</p>
    <h1 className="mt-3 break-words text-3xl font-bold text-white">{c.name}</h1>
    {!!date && <p className="mt-3 text-white">{date}</p>}
    {!!placeLines(c).length && <p className="mt-1 text-white">{placeLines(c).join(' · ')}</p>}
    {!!details?.logo_url && <img src={details.logo_url} alt={c.name + ' event image'} className="mt-5 block aspect-video w-full rounded-xl object-cover" />}
    {!!state && <div className="mt-5 border-t border-slate-700/70 pt-4"><span className="inline-flex items-center gap-2 text-sm font-semibold text-[#B7C9E3]">
      <span aria-hidden="true" className={'h-2 w-2 rounded-full ' + (state === 'open' ? 'bg-emerald-400' : state === 'scheduled' ? 'bg-[#E6C477]' : 'bg-slate-400')} />
      {statusLabels[state]}
    </span></div>}
  </header>;
}
export default function SingleCompetitionInfo({ competition: c, details, detailsError }: { competition: CompetitionInfo; details: PublicInfoDetails | null; detailsError: string }) {
  const date = infoDate(c.starts_at, c.timezone, c.local_start), state = c.registration_state?.status;
  const opens = infoDate(c.registration_opens_at, c.timezone), deadline = infoDate(c.registration_deadline, c.timezone);
  return <div className="divide-y divide-slate-700/70">
    {!!detailsError && <p role="alert" className="pb-4 text-sm text-rose-300">{detailsError}</p>}
    {!!c.description && <Section title="About Competition" icon="about"><p className="whitespace-pre-wrap break-words">{c.description}</p></Section>}
    <Section title="Places" icon="place">{placeLines(c).map((line, index) => <p key={index}>{line}</p>)}</Section>
    <Section title="Competition Schedule" icon="calendar">
      {!!date && <p>{date}</p>}
      <p>{c.start_method === 'GOLF' ? 'Golf Start' + (Number.isFinite(c.start_interval_minutes) ? ' · ' + c.start_interval_minutes + ' minute intervals' : '') : 'Shotgun Start'}</p>
    </Section>
    <Section title="Classes" icon="people">{c.classes.map(cl => <p key={cl.id}>{cl.name}</p>)}</Section>
    <Section title="Capacity" icon="people"><p>{c.player_count}/{c.capacity} players{Number.isFinite(c.players_per_group) ? ' · ' + c.players_per_group + ' players per group' : ''}</p></Section>
    <Section title="Registration" icon="registration">
      {!!opens && <p>Registration opens: {opens}</p>}
      {!!deadline && <p>Registration deadline: {deadline}</p>}
      {!!state && <p>{statusLabels[state]}</p>}
      {!!c.groups_published_at && <p>Registration changes are locked because groups are published.</p>}
    </Section>
    <Section title="Round Schedule" icon="time">
      <p>{c.rounds} rounds · {c.holes_per_round} holes per round · {c.putts_per_hole} putts per hole</p>
      <p>Same groups play all rounds consecutively.</p>
      <p>Total holes: {c.rounds * c.holes_per_round} · Maximum hits per player: {c.rounds * c.holes_per_round * c.putts_per_hole}</p>
      <p>One hit = one point. Most total hits wins within each class.</p>
    </Section>
    {!!details?.contacts.length && <Section title="Contact Info" icon="contact">{details.contacts.map((contact, index) => <div key={index} className="space-y-1 break-words [&:not(:last-child)]:pb-3">
      {!!contact.name && <p className="font-semibold">{contact.name}</p>}
      {!!roles[contact.role] && <p>{roles[contact.role]}</p>}
      {!!contact.email && <p>{contact.email}</p>}
      {!!contact.phone && <p>{contact.phone}</p>}
    </div>)}</Section>}
  </div>;
}
