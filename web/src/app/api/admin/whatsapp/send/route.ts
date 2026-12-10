import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { createServerSupabase } from '@/lib/supabase/server';
import { getDemoState, isDemoMode } from '@/lib/demo-store';
import { callWorker } from '@/lib/whatsapp';

async function requireAdmin() {
  if (isDemoMode()) {
    const cookieStore = await cookies();
    const demoUserId = cookieStore.get('infinity_demo_user')?.value;
    const state = getDemoState();
    const profile = state.profiles.find((p) => p.id === demoUserId);
    return Boolean(profile && profile.role === 'admin');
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

export async function POST(req: Request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = (await req.json().catch(() => ({}))) as {
    phone?: string;
    message?: string;
    userId?: string | null;
    messageType?: string;
  };

  const rawPhone = String(body.phone || '').replace(/\D/g, '');
  const phone = rawPhone.length === 10 ? `91${rawPhone}` : rawPhone;
  const message = String(body.message || '').trim();

  if (phone.length < 10 || !message) {
    return NextResponse.json(
      { error: 'Valid phone number and message text are required.' },
      { status: 400 }
    );
  }

  if (isDemoMode()) {
    return NextResponse.json({ ok: true, demo: true });
  }

  const res = await callWorker('/send', {
    method: 'POST',
    body: JSON.stringify({
      phone,
      message,
      messageType: body.messageType || 'admin_manual',
      userId: body.userId || null,
    }),
  });

  if (!res.ok) {
    return NextResponse.json(
      { error: res.error || 'Failed to send WhatsApp message' },
      { status: 502 }
    );
  }

  return NextResponse.json({ ok: true });
}
