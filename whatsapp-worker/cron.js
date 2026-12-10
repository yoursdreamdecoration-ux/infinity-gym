import cron from 'node-cron';

const MS_PER_DAY = 1000 * 60 * 60 * 24;

function toDateOnly(date) {
  return date.toISOString().slice(0, 10);
}

function addDays(dateStr, days) {
  const d = new Date(`${dateStr}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return toDateOnly(d);
}

export async function runDailyExpiryReminders({ supabase, sendWhatsApp, appUrl }) {
  const todayStr = toDateOnly(new Date());
  const minExpiry = addDays(todayStr, -7);
  const maxExpiry = addDays(todayStr, 5);

  const { data: subs, error } = await supabase
    .from('subscriptions')
    .select('*, profiles:user_id(*), packages:package_id(*)')
    .eq('status', 'active')
    .gte('expiry_date', minExpiry)
    .lte('expiry_date', maxExpiry);

  if (error || !subs) {
    console.error('[Cron] Failed to query subscriptions:', error?.message);
    return { sent: 0, error: error?.message };
  }

  // Skip members who already submitted a pending renewal payment
  const { data: pendingPays } = await supabase
    .from('payments')
    .select('user_id')
    .eq('status', 'pending');

  const pendingUsers = new Set((pendingPays || []).map((p) => p.user_id));

  let sentCount = 0;
  const todayMs = new Date(`${todayStr}T00:00:00Z`).getTime();

  for (const sub of subs) {
    const profile = sub.profiles;
    if (!profile?.phone_whatsapp || pendingUsers.has(sub.user_id)) continue;

    const expiryMs = new Date(`${sub.expiry_date}T00:00:00Z`).getTime();
    const diffDays = Math.round((expiryMs - todayMs) / MS_PER_DAY);

    let statusLine = '';
    if (diffDays > 0) {
      statusLine = `Your *${sub.packages?.name || 'Gym'}* plan expires in *${diffDays} day(s)* (${sub.expiry_date}).`;
    } else if (diffDays === 0) {
      statusLine = `Your *${sub.packages?.name || 'Gym'}* plan expires *TODAY* (${sub.expiry_date}).`;
    } else {
      const graceLeft = 7 + diffDays;
      statusLine = `Your *${sub.packages?.name || 'Gym'}* plan expired on ${sub.expiry_date}. You have *${graceLeft} day(s)* left in the 7-day grace window to renew without losing your continuous dates!`;
    }

    const message = [
      `*Infinity Gym — Membership Reminder*`,
      `Hi ${profile.full_name},`,
      statusLine,
      ``,
      `Renew now via UPI: ${appUrl}/dashboard`,
    ].join('\n');

    const ok = await sendWhatsApp(profile.phone_whatsapp, message, 'expiry_reminder', sub.user_id);
    if (ok) sentCount += 1;
  }

  console.log(`[Cron] Daily expiry reminders sent: ${sentCount}`);
  return { sent: sentCount };
}

export function scheduleDailyReminders(ctx) {
  // Runs daily at 9:00 AM IST
  cron.schedule(
    '0 9 * * *',
    () => {
      runDailyExpiryReminders(ctx).catch((err) =>
        console.error('[Cron] Unexpected error:', err)
      );
    },
    { timezone: 'Asia/Kolkata' }
  );
  console.log('[Cron] Scheduled daily expiry reminders at 09:00 Asia/Kolkata');
}
