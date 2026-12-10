import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { createServerSupabase } from '@/lib/supabase/server';
import { callWorker } from '@/lib/whatsapp';
import { getDemoState, isDemoMode } from '@/lib/demo-store';

async function requireAdmin() {
  if (isDemoMode()) {
    const cookieStore = await cookies();
    const demoUserId = cookieStore.get('infinity_demo_user')?.value;
    const profile = getDemoState().profiles.find((p) => p.id === demoUserId);
    return profile?.role === 'admin';
  }
  const supabase = await createServerSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return false;
  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single();
  return profile?.role === 'admin';
}

export async function GET() {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  const res = await callWorker('/status');
  if (!res.ok) {
    return NextResponse.json({ connected: false, qrDataUrl: null, error: res.error });
  }
  return NextResponse.json(res.data);
}

export async function POST(req: Request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  const body = (await req.json().catch(() => ({}))) as { action?: 'reconnect' | 'logout' };
  const endpoint = body.action === 'logout' ? '/logout' : '/reconnect';
  const res = await callWorker(endpoint, { method: 'POST' });
  if (!res.ok) {
    return NextResponse.json({ error: res.error }, { status: 502 });
  }
  return NextResponse.json(res.data);
}
