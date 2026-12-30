export type PlayerClubMetadata = { club_name?: string | null; club_lock_state?: string | null };

export default function PlayerClub({ player }: { player: PlayerClubMetadata }) {
  const name = player.club_name?.trim();
  if (!name || ['UNKNOWN_HISTORY', 'LOCKED_UNKNOWN', 'LOCKED_NO_CLUB'].includes(player.club_lock_state ?? '')) return null;
  return <span style={{ display: 'block', color: '#B7C9E3', fontSize: '0.75rem', fontWeight: 400, textAlign: 'left', marginTop: 2 }}>{name}</span>;
}
