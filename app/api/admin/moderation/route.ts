import { AdminAuthError, requireServerAdmin } from '@/lib/admin-auth';
import { NextRequest, NextResponse } from 'next/server';
export async function GET(request: NextRequest) {
  try {
    const { supabase } = await requireServerAdmin();
    const q = request.nextUrl.searchParams;
    const kind = q.get('kind') ?? 'reports';
    const call =
      kind === 'content'
        ? ['admin_moderation_content_v1', { p_report: q.get('report') }]
        : kind === 'history'
          ? ['admin_moderation_history_v1', { p_user: q.get('user') }]
          : kind === 'users'
            ? [
                'admin_moderation_users_v1',
                {
                  p_query: q.get('query') ?? '',
                  p_status: q.get('status') ?? 'all',
                  p_offset: Number(q.get('offset') ?? 0),
                },
              ]
            : [
                'admin_moderation_queue_v1',
                {
                  p_status: q.get('status') ?? 'pending',
                  p_offset: Number(q.get('offset') ?? 0),
                },
              ];
    const { data, error } = await supabase.rpc(
      call[0] as string,
      call[1] as Record<string, unknown>,
    );
    if (error)
      return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json(
      { data },
      { headers: { 'Cache-Control': 'private, no-store' } },
    );
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof AdminAuthError
            ? error.message
            : 'Moderation unavailable.',
      },
      { status: error instanceof AdminAuthError ? error.status : 503 },
    );
  }
}
export async function POST(request: NextRequest) {
  try {
    if (request.headers.get('origin') !== request.nextUrl.origin)
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    const { supabase } = await requireServerAdmin();
    const body = await request.json();
    const keys = [
      'p_request',
      'p_action',
      'p_user',
      'p_report',
      'p_reason',
      'p_note',
      'p_hours',
      'p_until',
      'p_confirm_ban',
      'p_revision',
      'p_hold_until',
      'p_hold_reason',
    ];
    const args = Object.fromEntries(
      keys.filter((k) => Object.hasOwn(body, k)).map((k) => [k, body[k]]),
    );
    const { data, error } = await supabase.rpc(
      'admin_moderation_action_v1',
      args,
    );
    if (error)
      return NextResponse.json(
        { error: error.message },
        { status: error.code === '40001' ? 409 : 400 },
      );
    return NextResponse.json(
      { data },
      { headers: { 'Cache-Control': 'private, no-store' } },
    );
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof AdminAuthError
            ? error.message
            : 'Moderation unavailable.',
      },
      { status: error instanceof AdminAuthError ? error.status : 503 },
    );
  }
}
