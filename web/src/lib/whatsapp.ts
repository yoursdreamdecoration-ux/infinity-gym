const WORKER_URL = process.env.WHATSAPP_WORKER_URL || 'http://localhost:4000';
const WORKER_SECRET = process.env.WORKER_API_SECRET || '';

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
    });

    const data = (await res.json().catch(() => ({}))) as T & { error?: string };
    if (!res.ok) {
      return { ok: false, error: data.error || `Worker error ${res.status}` };
    }
    return { ok: true, data };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'WhatsApp worker unreachable',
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

  const lines = [
    `*Infinity Gym — New Payment Alert*`,
    `ID: *${payload.shortCode}*`,
    `Member: ${payload.memberName} (${payload.memberPhone})`,
    `Package: ${payload.packageName} — ₹${payload.amountInr}`,
    payload.utrNumber ? `UTR: ${payload.utrNumber}` : null,
    payload.screenshotUrl ? `Screenshot: ${payload.screenshotUrl}` : null,
    ``,
    `Approve in CRM: ${payload.approvalUrl}`,
    `Or reply: *APPROVE ${payload.shortCode}* / *REJECT ${payload.shortCode}*`,
  ].filter((l) => l !== null);

  return callWorker('/send', {
    method: 'POST',
    body: JSON.stringify({
      phone: payload.adminPhone,
      message: lines.join('\n'),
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

  const message = [
    `*Infinity Gym — Membership Active!*`,
    `Hi ${payload.memberName}, your *${payload.packageName}* plan is now active.`,
    `Valid From: *${payload.startDate}*`,
    `Valid Until: *${payload.expiryDate}*`,
    note,
    `Scan the Gym Desk QR code at the entrance to log your daily entry.`,
  ]
    .filter(Boolean)
    .join('\n');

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
