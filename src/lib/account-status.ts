export type AccountStatus = {
  status: 'active' | 'legal_required' | 'suspended' | 'banned' | 'deleting' | 'unavailable';
  reason: string | null;
  started_at: string | null;
  expires_at: string | null;
  server_now: string;
};
export async function ownAccountStatus(
  token: string,
  signal?: AbortSignal,
): Promise<AccountStatus> {
  const response = await fetch(
    process.env.NEXT_PUBLIC_SUPABASE_URL + '/functions/v1/account-status',
    {
      method: 'POST',
      cache: 'no-store',
      headers: {
        apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        Authorization: 'Bearer ' + token,
        'Content-Type': 'application/json',
      },
      body: '{}',
      signal,
    },
  );
  if (!response.ok) throw Error('Account status is temporarily unavailable.');
  const data = await response.json();
  if (
    !['active', 'legal_required', 'suspended', 'banned', 'deleting', 'unavailable'].includes(
      data?.status,
    ) ||
    !Number.isFinite(Date.parse(data.server_now))
  )
    throw Error('Account status is temporarily unavailable.');
  return data;
}
