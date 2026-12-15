import { AdminAuthError, requireServerAdmin } from '@/lib/admin-auth';
import { NextRequest, NextResponse } from 'next/server';
export async function GET(request: NextRequest) {
  try {
    const { supabase } = await requireServerAdmin();
    const offset = Number(request.nextUrl.searchParams.get('offset') ?? 0);
    const { data, error } = await supabase.rpc(
      'admin_playtv_moderation_queue_v1',
      { p_offset: offset },
    );
    if (error)
      return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json(
      { videos: data },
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
    const { data, error } = await supabase.rpc(
      'admin_decide_playtv_moderation_v1',
      {
        p_request: body.requestId,
        p_video: body.videoId,
        p_revision: body.revision,
        p_action: body.action,
        p_reason: body.reason ?? '',
      },
    );
    if (error)
      return NextResponse.json(
        { error: error.message },
        { status: error.code === '40001' ? 409 : 400 },
      );
    return NextResponse.json(data, {
      headers: { 'Cache-Control': 'private, no-store' },
    });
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
