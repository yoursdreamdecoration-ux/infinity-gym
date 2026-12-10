import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { createServerSupabase, createAdminSupabase } from '@/lib/supabase/server';
import { generateShortCode } from '@/lib/subscription';
import { notifyAdminPaymentSubmitted } from '@/lib/whatsapp';
import { demoSubmitPayment, getDemoState, isDemoMode } from '@/lib/demo-store';

export async function POST(req: Request) {
  if (isDemoMode()) {
    const cookieStore = await cookies();
    const demoUserId = cookieStore.get('infinity_demo_user')?.value;
    if (!demoUserId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const body = (await req.json().catch(() => ({}))) as {
      packageId?: string;
      utrNumber?: string;
      screenshotUrl?: string;
    };
    if (!body.packageId) {
      return NextResponse.json({ error: 'Package is required' }, { status: 400 });
    }
    if (!body.screenshotUrl?.trim()) {
      return NextResponse.json(
        { error: 'Payment screenshot is mandatory.' },
        { status: 400 }
      );
    }
    const payment = demoSubmitPayment({
      userId: demoUserId,
      packageId: body.packageId,
      utrNumber: body.utrNumber?.trim(),
      screenshotUrl: body.screenshotUrl?.trim(),
    });
    const state = getDemoState();
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    const waResult = await notifyAdminPaymentSubmitted({
      adminPhone: state.settings.admin_whatsapp_number,
      shortCode: payment.short_code,
      memberName: payment.profiles?.full_name || 'Member',
      memberPhone: payment.profiles?.phone_whatsapp || '',
      packageName: payment.packages?.name || 'Plan',
      amountInr: payment.amount_inr,
      utrNumber: payment.utr_number,
      screenshotUrl: payment.screenshot_url,
      approvalUrl: `${appUrl}/admin?tab=approvals&code=${payment.short_code}`,
    });
    return NextResponse.json({
      payment,
      whatsappNotified: waResult.ok,
      whatsappError: waResult.error || null,
    });
  }

  const supabase = await createServerSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = (await req.json().catch(() => ({}))) as {
    packageId?: string;
    utrNumber?: string;
    screenshotUrl?: string;
  };

  if (!body.packageId) {
    return NextResponse.json({ error: 'Package is required' }, { status: 400 });
  }

  if (!body.screenshotUrl?.trim()) {
    return NextResponse.json(
      { error: 'Payment screenshot is mandatory.' },
      { status: 400 }
    );
  }

  const adminDb = createAdminSupabase();

  const [{ data: profile }, { data: pkg }, { data: settings }] = await Promise.all([
    adminDb.from('profiles').select('*').eq('id', user.id).single(),
    adminDb.from('packages').select('*').eq('id', body.packageId).single(),
    adminDb.from('gym_settings').select('*').eq('id', 1).single(),
  ]);

  if (!profile || !pkg) {
    return NextResponse.json({ error: 'Profile or package not found' }, { status: 404 });
  }

  const shortCode = generateShortCode();

  const { data: payment, error: insertErr } = await adminDb
    .from('payments')
    .insert({
      short_code: shortCode,
      user_id: user.id,
      package_id: pkg.id,
      amount_inr: pkg.price_inr,
      utr_number: body.utrNumber?.trim() || null,
      screenshot_url: body.screenshotUrl?.trim() || null,
      status: 'pending',
    })
    .select()
    .single();

  if (insertErr) {
    return NextResponse.json({ error: insertErr.message }, { status: 500 });
  }

  // Ensure a subscription record exists for this user
  const { data: existingSub } = await adminDb
    .from('subscriptions')
    .select('id')
    .eq('user_id', user.id)
    .maybeSingle();

  if (!existingSub) {
    await adminDb.from('subscriptions').insert({
      user_id: user.id,
      package_id: pkg.id,
      status: 'pending',
    });
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
  const waResult = await notifyAdminPaymentSubmitted({
    adminPhone: settings?.admin_whatsapp_number || '',
    shortCode,
    memberName: profile.full_name,
    memberPhone: profile.phone_whatsapp,
    packageName: pkg.name,
    amountInr: pkg.price_inr,
    utrNumber: payment.utr_number,
    screenshotUrl: payment.screenshot_url,
    approvalUrl: `${appUrl}/admin?tab=approvals&code=${shortCode}`,
  });

  return NextResponse.json({
    payment,
    whatsappNotified: waResult.ok,
    whatsappError: waResult.error || null,
  });
}
