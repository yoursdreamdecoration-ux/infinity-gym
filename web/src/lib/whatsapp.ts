const WORKER_URL = process.env.WHATSAPP_WORKER_URL || 'http://localhost:4000';
const WORKER_SECRET = process.env.WORKER_API_SECRET || '';

function pickRandom<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

export async function callWorker<T = unknown>(
  path: string,
  options: RequestInit = {}
): Promise<{ ok: boolean; data?: T; error?: string }> {
  try {
    const res = await fetch(`${WORKER_URL}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        'x-worker-secret': WORKER_SECRET,
        ...(options.headers || {}),
      },
      cache: 'no-store',
      signal: options.signal ?? AbortSignal.timeout(25000),
    });

    const data = (await res.json().catch(() => ({}))) as T & { error?: string };
    if (!res.ok) {
      return { ok: false, error: data.error || `Worker error ${res.status}` };
    }
    return { ok: true, data };
  } catch (err) {
    const isTimeout =
      err instanceof Error && (err.name === 'TimeoutError' || err.name === 'AbortError');
    return {
      ok: false,
      error: isTimeout
        ? 'WhatsApp worker timed out (Render may be waking up). Please try again in a few seconds.'
        : err instanceof Error
        ? err.message
        : 'WhatsApp worker unreachable',
    };
  }
}

export async function notifyAdminPaymentSubmitted(payload: {
  adminPhone: string;
  shortCode: string;
  memberName: string;
  memberPhone: string;
  packageName: string;
  amountInr: number;
  utrNumber: string | null;
  screenshotUrl: string | null;
  approvalUrl: string;
}) {
  if (!payload.adminPhone) return { ok: false, error: 'Admin WhatsApp number not configured' };

  const utrLine = payload.utrNumber ? `UTR: ${payload.utrNumber}` : null;
  const shotLine = payload.screenshotUrl ? `Screenshot: ${payload.screenshotUrl}` : null;
  const details = [utrLine, shotLine].filter(Boolean).join('\n');

  const templates: string[] = [
    `*Infinity Gym — New Payment Alert*\nID: *${payload.shortCode}*\nMember: ${payload.memberName} (${payload.memberPhone})\nPlan: ${payload.packageName} — ₹${payload.amountInr}\n${details}\n\nApprove in CRM: ${payload.approvalUrl}\nOr reply: *APPROVE ${payload.shortCode}* / *REJECT ${payload.shortCode}*`,
    `New UPI payment received at *Infinity Gym*!\nRef: *${payload.shortCode}*\nFrom: ${payload.memberName} (${payload.memberPhone})\nAmount: *₹${payload.amountInr}* (${payload.packageName})\n${details}\n\nVerify here: ${payload.approvalUrl}\nQuick reply: *APPROVE ${payload.shortCode}*`,
    `Heads up Admin — *${payload.memberName}* just submitted ₹${payload.amountInr} for *${payload.packageName}*.\nCode: *${payload.shortCode}* | Phone: ${payload.memberPhone}\n${details}\n\nOpen CRM: ${payload.approvalUrl}\nReply *APPROVE ${payload.shortCode}* or *REJECT ${payload.shortCode}*`,
    `*Payment Verification Needed (${payload.shortCode})*\nMember: ${payload.memberName}\nWhatsApp: ${payload.memberPhone}\nPackage: ${payload.packageName} (₹${payload.amountInr})\n${details}\n\nReview: ${payload.approvalUrl}\nOr send *APPROVE ${payload.shortCode}*`,
    `UPI Renewal Alert — *Infinity Gym*\n${payload.memberName} paid *₹${payload.amountInr}* for ${payload.packageName}.\nPayment ID: *${payload.shortCode}*\nContact: ${payload.memberPhone}\n${details}\n\nApprove: ${payload.approvalUrl}\nWhatsApp command: *APPROVE ${payload.shortCode}*`,
    `New payment proof uploaded!\nRef: *${payload.shortCode}* • ₹${payload.amountInr} (${payload.packageName})\nMember: ${payload.memberName} (${payload.memberPhone})\n${details}\n\nCRM Link: ${payload.approvalUrl}\nReply *APPROVE ${payload.shortCode}* to activate.`,
    `Admin Notification: *${payload.shortCode}*\n${payload.memberName} (${payload.memberPhone}) submitted ₹${payload.amountInr} for ${payload.packageName}.\n${details}\n\nDashboard: ${payload.approvalUrl}\nOr reply *APPROVE ${payload.shortCode}* / *REJECT ${payload.shortCode}*`,
    `Incoming Membership Payment — *Infinity Gym*\nCode: *${payload.shortCode}*\nName: ${payload.memberName} | ${payload.memberPhone}\nPlan: ${payload.packageName} — ₹${payload.amountInr}\n${details}\n\nApprove in 1 click: ${payload.approvalUrl}`,
    `Hey Admin, *${payload.memberName}* is waiting for approval on *${payload.shortCode}*.\nAmount: ₹${payload.amountInr} (${payload.packageName})\nPhone: ${payload.memberPhone}\n${details}\n\nVerify: ${payload.approvalUrl}\nReply: *APPROVE ${payload.shortCode}*`,
    `Payment Request *${payload.shortCode}* received.\nMember: ${payload.memberName} (${payload.memberPhone})\nPackage: ${payload.packageName} • ₹${payload.amountInr}\n${details}\n\nApprove now: ${payload.approvalUrl}\nQuick action: *APPROVE ${payload.shortCode}*`,
    `Infinity Gym Billing Alert:\n*${payload.memberName}* uploaded payment proof (*${payload.shortCode}*) for ${payload.packageName} — ₹${payload.amountInr}.\n${details}\n\nCheck CRM: ${payload.approvalUrl}\nOr reply *APPROVE ${payload.shortCode}*`,
    `Fresh Payment Submission — *${payload.shortCode}*\nMember: ${payload.memberName} (${payload.memberPhone})\nAmount: ₹${payload.amountInr} | Plan: ${payload.packageName}\n${details}\n\nApprove here: ${payload.approvalUrl}\nReply *APPROVE ${payload.shortCode}* / *REJECT ${payload.shortCode}*`,
  ];

  const message = pickRandom(templates).replace(/\n{3,}/g, '\n\n').trim();

  return callWorker('/send', {
    method: 'POST',
    body: JSON.stringify({
      phone: payload.adminPhone,
      message,
      messageType: 'payment_alert',
    }),
  });
}

export async function notifyMemberApproved(payload: {
  userId: string;
  memberPhone: string;
  memberName: string;
  packageName: string;
  startDate: string;
  expiryDate: string;
  continuedFromExpiry: boolean;
}) {
  const note = payload.continuedFromExpiry
    ? `(Continued seamlessly from your previous expiry date)`
    : ``;

  const templates: string[] = [
    `*Infinity Gym — Membership Active!*\nHi ${payload.memberName}, your *${payload.packageName}* plan is now active.\nValid From: *${payload.startDate}*\nValid Until: *${payload.expiryDate}*\n${note}\nScan the Gym Desk QR code at the entrance to log your daily entry.`,
    `Welcome back, ${payload.memberName}! Your *${payload.packageName}* membership at *Infinity Gym* is approved.\nStart: *${payload.startDate}* | Expiry: *${payload.expiryDate}*\n${note}\nRemember to scan the entrance QR on each visit!`,
    `Payment confirmed, ${payload.memberName}! Your *Infinity Gym* *${payload.packageName}* plan is active from *${payload.startDate}* to *${payload.expiryDate}*.\n${note}\nSee you on the gym floor!`,
    `Great news, ${payload.memberName}! Your *${payload.packageName}* plan has been activated.\nActive Window: *${payload.startDate}* → *${payload.expiryDate}*\n${note}\nScan the desk QR code when you walk in.`,
    `*Membership Approved — Infinity Gym*\nHello ${payload.memberName}, your payment is verified and your *${payload.packageName}* plan is live!\nValid Until: *${payload.expiryDate}*\n${note}\nHave a great workout!`,
    `Hi ${payload.memberName}, you're all set at *Infinity Gym*! Your *${payload.packageName}* subscription runs from *${payload.startDate}* to *${payload.expiryDate}*.\n${note}\nUse the Desk QR at reception for daily check-in.`,
    `Confirmed! ${payload.memberName}, your *Infinity Gym* *${payload.packageName}* plan is now active.\nStarts: *${payload.startDate}*\nExpires: *${payload.expiryDate}*\n${note}\nTrain hard!`,
    `*Infinity Gym Activation Notice*\nDear ${payload.memberName}, your *${payload.packageName}* membership has been approved.\nDates: *${payload.startDate}* to *${payload.expiryDate}*\n${note}\nScan the entrance QR code to mark attendance.`,
    `Boom! ${payload.memberName}, your *${payload.packageName}* plan is officially active at *Infinity Gym*.\nValid: *${payload.startDate}* – *${payload.expiryDate}*\n${note}\nSee you at your next session!`,
    `Hi ${payload.memberName}, thank you for renewing with *Infinity Gym*! Your *${payload.packageName}* plan is active until *${payload.expiryDate}* (started *${payload.startDate}*).\n${note}\nDon't forget to scan the desk QR at entry.`,
    `*Plan Activated!* ${payload.memberName}, your *${payload.packageName}* membership is ready.\nFrom: *${payload.startDate}* | Until: *${payload.expiryDate}*\n${note}\nLet's crush your fitness goals at Infinity Gym!`,
    `All verified, ${payload.memberName}! Your *Infinity Gym* *${payload.packageName}* access is active from *${payload.startDate}* through *${payload.expiryDate}*.\n${note}\nScan the front-desk QR whenever you arrive.`,
  ];

  const message = pickRandom(templates).replace(/\n{2,}/g, '\n').trim();

  return callWorker('/send', {
    method: 'POST',
    body: JSON.stringify({
      userId: payload.userId,
      phone: payload.memberPhone,
      message,
      messageType: 'approval_confirm',
    }),
  });
}
