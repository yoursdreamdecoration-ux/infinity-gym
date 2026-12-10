import { createAdminSupabase } from './supabase/server';
import { calculateRenewalDates } from './subscription';
import { notifyMemberApproved } from './whatsapp';

export async function processPaymentDecision(params: {
  paymentIdOrShortCode: string;
  action: 'approve' | 'reject';
  adminUserId?: string | null;
  rejectionReason?: string;
}) {
  const adminDb = createAdminSupabase();
  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
    params.paymentIdOrShortCode
  );

  const query = adminDb
    .from('payments')
    .select('*, profiles:user_id(*), packages:package_id(*)')
    .limit(1);

  const { data: payments, error: fetchError } = isUuid
    ? await query.eq('id', params.paymentIdOrShortCode)
    : await query.eq('short_code', params.paymentIdOrShortCode.toUpperCase());

  if (fetchError || !payments || payments.length === 0) {
    return { ok: false as const, status: 404, error: 'Payment not found' };
  }

  const payment = payments[0];
  if (payment.status !== 'pending') {
    return {
      ok: false as const,
      status: 400,
      error: `Payment ${payment.short_code} is already ${payment.status}`,
    };
  }

  if (params.action === 'reject') {
    const { error: rejectErr } = await adminDb
      .from('payments')
      .update({
        status: 'rejected',
        approved_at: new Date().toISOString(),
        approved_by: params.adminUserId ?? null,
        rejection_reason: params.rejectionReason || 'Rejected by admin',
      })
      .eq('id', payment.id);

    if (rejectErr) {
      return { ok: false as const, status: 500, error: rejectErr.message };
    }

    return {
      ok: true as const,
      shortCode: payment.short_code,
      status: 'rejected' as const,
    };
  }

  // Approve payment & calculate renewal dates
  const { data: existingSub } = await adminDb
    .from('subscriptions')
    .select('*')
    .eq('user_id', payment.user_id)
    .maybeSingle();

  const durationDays = payment.packages?.duration_days ?? 30;
  const { startDate, expiryDate, continuedFromExpiry } = calculateRenewalDates({
    oldExpiryDate: existingSub?.expiry_date ?? null,
    paidAtIso: payment.paid_at,
    durationDays,
  });

  const { error: subErr } = await adminDb
    .from('subscriptions')
    .upsert(
      {
        user_id: payment.user_id,
        package_id: payment.package_id,
        status: 'active',
        start_date: startDate,
        expiry_date: expiryDate,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id' }
    );

  if (subErr) {
    return { ok: false as const, status: 500, error: subErr.message };
  }

  const { error: payErr } = await adminDb
    .from('payments')
    .update({
      status: 'approved',
      approved_at: new Date().toISOString(),
      approved_by: params.adminUserId ?? null,
    })
    .eq('id', payment.id);

  if (payErr) {
    return { ok: false as const, status: 500, error: payErr.message };
  }

  if (payment.profiles?.phone_whatsapp) {
    await notifyMemberApproved({
      userId: payment.user_id,
      memberPhone: payment.profiles.phone_whatsapp,
      memberName: payment.profiles.full_name,
      packageName: payment.packages?.name ?? 'Gym Plan',
      startDate,
      expiryDate,
      continuedFromExpiry,
    });
  }

  return {
    ok: true as const,
    shortCode: payment.short_code,
    status: 'approved' as const,
    startDate,
    expiryDate,
    continuedFromExpiry,
  };
}
