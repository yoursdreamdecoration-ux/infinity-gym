import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { createServerSupabase, createAdminSupabase } from '@/lib/supabase/server';
import { getMembershipStatus } from '@/lib/subscription';
import { getDemoState, isDemoMode } from '@/lib/demo-store';

export async function POST(req: Request) {
  if (isDemoMode()) {
    const cookieStore = await cookies();
    const demoUserId = cookieStore.get('infinity_demo_user')?.value;
    const state = getDemoState();
    const profile = state.profiles.find((p) => p.id === demoUserId);
    if (!profile) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = (await req.json().catch(() => ({}))) as { token?: string };
    if (body.token && body.token !== state.settings.desk_qr_token) {
      return NextResponse.json(
        { error: 'Invalid Gym Desk QR code. Please scan the QR at the Infinity Gym desk.' },
        { status: 400 }
      );
    }

    const sub = state.subscriptions.find((s) => s.user_id === profile.id) || null;
    const statusInfo = getMembershipStatus(sub);
    if (!statusInfo.canCheckIn) {
      return NextResponse.json(
        {
          allowed: false,
          status: statusInfo,
          memberName: profile.full_name,
          expiryDate: sub?.expiry_date || null,
          message:
            statusInfo.code === 'pending'
              ? 'Your membership is pending admin approval.'
              : 'Your membership has expired beyond the 7-day grace period. Please renew to check in.',
        },
        { status: 403 }
      );
    }

    const checkin = {
      id: `chk-${Date.now()}`,
      user_id: profile.id,
      checkin_time: new Date().toISOString(),
      status_at_checkin: (statusInfo.code === 'grace_period' ? 'grace_period' : 'active') as
        | 'active'
        | 'grace_period',
      profiles: profile,
    };
    state.checkins.unshift(checkin);

    return NextResponse.json({
      allowed: true,
      checkin,
      status: statusInfo,
      memberName: profile.full_name,
      packageName: sub?.packages?.name || 'Active Plan',
      expiryDate: sub?.expiry_date || null,
    });
  }

  const supabase = await createServerSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = (await req.json().catch(() => ({}))) as { token?: string };
  const adminDb = createAdminSupabase();

  const { data: settings } = await adminDb
    .from('gym_settings')
    .select('desk_qr_token')
    .eq('id', 1)
    .single();

  if (body.token && settings?.desk_qr_token && body.token !== settings.desk_qr_token) {
    return NextResponse.json(
      { error: 'Invalid Gym Desk QR code. Please scan the QR at the Infinity Gym desk.' },
      { status: 400 }
    );
  }

  const [{ data: profile }, { data: subscription }] = await Promise.all([
    adminDb.from('profiles').select('*').eq('id', user.id).single(),
    adminDb.from('subscriptions').select('*, packages(*)').eq('user_id', user.id).maybeSingle(),
  ]);

  const statusInfo = getMembershipStatus(subscription);

  if (!statusInfo.canCheckIn) {
    return NextResponse.json(
      {
        allowed: false,
        status: statusInfo,
        memberName: profile?.full_name || 'Member',
        expiryDate: subscription?.expiry_date || null,
        message:
          statusInfo.code === 'pending'
            ? 'Your membership is pending admin approval.'
            : 'Your membership has expired beyond the 7-day grace period. Please renew to check in.',
      },
      { status: 403 }
    );
  }

  const checkinStatus = statusInfo.code === 'grace_period' ? 'grace_period' : 'active';

  const { data: checkin, error: checkinErr } = await adminDb
    .from('checkins')
    .insert({
      user_id: user.id,
      status_at_checkin: checkinStatus,
    })
    .select()
    .single();

  if (checkinErr) {
    return NextResponse.json({ error: checkinErr.message }, { status: 500 });
  }

  return NextResponse.json({
    allowed: true,
    checkin,
    status: statusInfo,
    memberName: profile?.full_name || 'Member',
    packageName: subscription?.packages?.name || 'Active Plan',
    expiryDate: subscription?.expiry_date || null,
  });
}
