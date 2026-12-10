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

function pickRandom(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function buildReminderMessage({ name, planName, expiryDate, diffDays, renewUrl }) {
  if (diffDays > 0) {
    const upcomingTemplates = [
      `*Infinity Gym — Renewal Reminder*\nHi ${name}, your *${planName}* plan expires in *${diffDays} day(s)* (${expiryDate}).\nRenew early via UPI: ${renewUrl}`,
      `Hey ${name}! Just a friendly heads-up — your *${planName}* membership ends on *${expiryDate}* (*${diffDays} day(s)* left).\nRenew anytime here: ${renewUrl}`,
      `Hi ${name}, keep your workout streak going! Your *Infinity Gym* *${planName}* plan expires in *${diffDays} day(s)* (${expiryDate}).\nQuick UPI renewal: ${renewUrl}`,
      `*Upcoming Expiry Notice*\nHello ${name}, ${diffDays} day(s) remaining on your *${planName}* plan (valid till ${expiryDate}).\nRenew in 30 seconds: ${renewUrl}`,
      `Hi ${name}, your *Infinity Gym* access (*${planName}*) is due for renewal on *${expiryDate}* (*${diffDays} day(s)* away).\nPay via UPI: ${renewUrl}`,
      `Reminder from *Infinity Gym*: ${name}, your *${planName}* plan wraps up in *${diffDays} day(s)* (${expiryDate}).\nRenew seamlessly here: ${renewUrl}`,
      `Hey ${name}, don't lose your momentum! Only *${diffDays} day(s)* left on your *${planName}* plan (expires ${expiryDate}).\nRenew now: ${renewUrl}`,
      `*Infinity Gym Alert:* Hi ${name}, your *${planName}* plan will expire on *${expiryDate}* (*${diffDays} day(s)* left).\nTap to renew: ${renewUrl}`,
      `Hello ${name}, quick reminder that your *${planName}* membership expires in *${diffDays} day(s)* on *${expiryDate}*.\nUPI renewal link: ${renewUrl}`,
      `Hi ${name}! Your *${planName}* plan at *Infinity Gym* has *${diffDays} day(s)* remaining (until ${expiryDate}).\nRenew ahead of time: ${renewUrl}`,
      `Fitness check-in, ${name}! Your *${planName}* plan expires in *${diffDays} day(s)* (${expiryDate}).\nRenew in seconds via UPI: ${renewUrl}`,
      `Hi ${name}, your *Infinity Gym* *${planName}* membership is nearing expiry (*${expiryDate}* — ${diffDays} day(s) left).\nRenew here: ${renewUrl}`,
    ];
    return pickRandom(upcomingTemplates);
  }

  if (diffDays === 0) {
    const todayTemplates = [
      `*Infinity Gym — Expires Today*\nHi ${name}, your *${planName}* plan expires *TODAY* (${expiryDate}).\nRenew now via UPI: ${renewUrl}`,
      `Hey ${name}! Today (${expiryDate}) is the final day of your *${planName}* plan at *Infinity Gym*.\nRenew in seconds: ${renewUrl}`,
      `*Final Day Notice:* Hi ${name}, your *${planName}* membership ends *TODAY* (${expiryDate}).\nPay via UPI to continue seamlessly: ${renewUrl}`,
      `Hi ${name}, your *Infinity Gym* *${planName}* plan is valid only until *TODAY* (${expiryDate}).\nRenew here: ${renewUrl}`,
      `Reminder, ${name}: your *${planName}* plan expires *TODAY* (${expiryDate}). Keep your workouts uninterrupted!\nRenew now: ${renewUrl}`,
      `Hello ${name}! Your *${planName}* membership concludes *TODAY* (${expiryDate}).\nQuick UPI renewal: ${renewUrl}`,
      `Heads up ${name} — your *Infinity Gym* *${planName}* plan expires *TODAY* (${expiryDate}).\nRenew right here: ${renewUrl}`,
      `*Infinity Gym Alert:* ${name}, today (${expiryDate}) is the last day of your *${planName}* plan.\nTap to renew via UPI: ${renewUrl}`,
      `Hi ${name}, don't miss a session! Your *${planName}* plan ends *TODAY* (${expiryDate}).\nRenew now: ${renewUrl}`,
      `Final reminder for today, ${name}: your *${planName}* plan expires *TODAY* (${expiryDate}).\nRenew seamlessly: ${renewUrl}`,
      `Hey ${name}, your *Infinity Gym* *${planName}* access expires *TODAY* (${expiryDate}).\nComplete your UPI renewal here: ${renewUrl}`,
      `Hi ${name}, your *${planName}* membership reaches expiry *TODAY* (${expiryDate}).\nRenew in 30 seconds: ${renewUrl}`,
    ];
    return pickRandom(todayTemplates);
  }

  const graceLeft = Math.max(0, 7 + diffDays);
  const graceTemplates = [
    `*Infinity Gym — Grace Period*\nHi ${name}, your *${planName}* plan expired on ${expiryDate}. You have *${graceLeft} day(s)* left in the 7-day grace window to renew continuously!\nRenew via UPI: ${renewUrl}`,
    `Hey ${name}, your *${planName}* plan expired on ${expiryDate}, but you're in the 7-day grace period (*${graceLeft} day(s)* left).\nRenew now to keep continuous dates: ${renewUrl}`,
    `Hi ${name}! You still have *${graceLeft} day(s)* left in your grace window (expired ${expiryDate}). Renew your *${planName}* plan now without losing continuity: ${renewUrl}`,
    `*Grace Window Reminder:* ${name}, your *${planName}* plan expired on ${expiryDate}. *${graceLeft} day(s)* remain before gym check-in locks.\nRenew here: ${renewUrl}`,
    `Hi ${name}, your *Infinity Gym* *${planName}* plan is in its grace period (*${graceLeft} day(s)* left since ${expiryDate}).\nRenew via UPI: ${renewUrl}`,
    `Don't lose your continuous renewal dates, ${name}! Only *${graceLeft} day(s)* left in your grace window (expired ${expiryDate}).\nRenew now: ${renewUrl}`,
    `Hello ${name}, your *${planName}* membership expired on ${expiryDate}. Renew within the next *${graceLeft} day(s)* to stay active!\nUPI link: ${renewUrl}`,
    `*Infinity Gym Notice:* ${name}, you have *${graceLeft} day(s)* left in the 7-day grace period for your *${planName}* plan.\nRenew in seconds: ${renewUrl}`,
    `Hey ${name}, quick reminder — your *${planName}* plan expired ${expiryDate}. *${graceLeft} grace day(s)* left before access pauses.\nRenew here: ${renewUrl}`,
    `Hi ${name}, renew your *Infinity Gym* *${planName}* plan within *${graceLeft} day(s)* (expired ${expiryDate}) to continue seamlessly from your expiry date!\nPay via UPI: ${renewUrl}`,
    `Grace Period Alert for ${name}: *${graceLeft} day(s)* remaining on your *${planName}* renewal window (expired ${expiryDate}).\nRenew now: ${renewUrl}`,
    `Hi ${name}, we miss you at *Infinity Gym*! Your *${planName}* plan expired ${expiryDate} (*${graceLeft} day(s)* left in grace period).\nRenew via UPI: ${renewUrl}`,
  ];
  return pickRandom(graceTemplates);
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
  const renewUrl = `${appUrl.replace(/\/$/, '')}/dashboard/renew`;

  for (const sub of subs) {
    const profile = sub.profiles;
    if (!profile?.phone_whatsapp || pendingUsers.has(sub.user_id)) continue;

    const expiryMs = new Date(`${sub.expiry_date}T00:00:00Z`).getTime();
    const diffDays = Math.round((expiryMs - todayMs) / MS_PER_DAY);

    const message = buildReminderMessage({
      name: profile.full_name,
      planName: sub.packages?.name || 'Gym',
      expiryDate: sub.expiry_date,
      diffDays,
      renewUrl,
    });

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
