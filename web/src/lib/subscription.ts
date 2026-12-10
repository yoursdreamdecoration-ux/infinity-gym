import type { Subscription } from './types';

const MS_PER_DAY = 1000 * 60 * 60 * 24;

export function toDateOnlyString(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function addDays(dateStr: string, days: number): string {
  const date = new Date(`${dateStr}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return toDateOnlyString(date);
}

/**
 * Computes new start_date and expiry_date on payment approval.
 * Rule:
 * - If member has an existing expiry_date AND paid within 7 days after expiry_date
 *   (or before expiry), the new period continues seamlessly from old_expiry_date.
 * - Otherwise (new member or > 7 days after expiry), it starts from approval_date.
 */
export function calculateRenewalDates(params: {
  oldExpiryDate: string | null;
  paidAtIso: string;
  approvalDate?: Date;
  durationDays: number;
}): { startDate: string; expiryDate: string; continuedFromExpiry: boolean } {
  const approvalDateOnly = toDateOnlyString(params.approvalDate ?? new Date());
  const paidDateOnly = toDateOnlyString(new Date(params.paidAtIso));

  if (params.oldExpiryDate) {
    const graceCutoff = addDays(params.oldExpiryDate, 7);
    if (paidDateOnly <= graceCutoff) {
      return {
        startDate: params.oldExpiryDate,
        expiryDate: addDays(params.oldExpiryDate, params.durationDays),
        continuedFromExpiry: true,
      };
    }
  }

  return {
    startDate: approvalDateOnly,
    expiryDate: addDays(approvalDateOnly, params.durationDays),
    continuedFromExpiry: false,
  };
}

export function getMembershipStatus(subscription: Subscription | null): {
  label: 'Active' | 'Grace Period' | 'Expired' | 'Pending Approval' | 'Frozen';
  code: 'active' | 'grace_period' | 'expired' | 'pending' | 'frozen';
  daysRemaining: number | null;
  canCheckIn: boolean;
} {
  if (!subscription || subscription.status === 'pending' || !subscription.expiry_date) {
    return {
      label: 'Pending Approval',
      code: 'pending',
      daysRemaining: null,
      canCheckIn: false,
    };
  }

  if (subscription.is_frozen) {
    return {
      label: 'Frozen',
      code: 'frozen',
      daysRemaining: null,
      canCheckIn: false,
    };
  }

  const today = new Date(`${toDateOnlyString(new Date())}T00:00:00Z`);
  const expiry = new Date(`${subscription.expiry_date}T00:00:00Z`);
  const diffDays = Math.round((expiry.getTime() - today.getTime()) / MS_PER_DAY);

  if (diffDays >= 0) {
    return {
      label: 'Active',
      code: 'active',
      daysRemaining: diffDays,
      canCheckIn: true,
    };
  }

  if (diffDays >= -7) {
    return {
      label: 'Grace Period',
      code: 'grace_period',
      daysRemaining: diffDays,
      canCheckIn: true,
    };
  }

  return {
    label: 'Expired',
    code: 'expired',
    daysRemaining: diffDays,
    canCheckIn: false,
  };
}

export function buildUpiUri(params: {
  upiId: string;
  merchantName: string;
  amountInr: number;
  shortCode: string;
}): string {
  const query = new URLSearchParams({
    pa: params.upiId,
    pn: params.merchantName,
    am: String(params.amountInr),
    cu: 'INR',
    tn: `Infinity Gym ${params.shortCode}`,
  });
  return `upi://pay?${query.toString()}`;
}

export function generateShortCode(): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `PAY-${num}`;
}
