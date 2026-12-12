import type {
  Checkin,
  Expense,
  FitnessPlan,
  GymPackage,
  GymSettings,
  Lead,
  Payment,
  Profile,
  PtAssignment,
  Subscription,
  Trainer,
} from './types';
import { addDays, calculateRenewalDates, generateShortCode, toDateOnlyString } from './subscription';
import { DEFAULT_LANDING_CONFIG } from './landing-config';

export const isDemoMode = () => process.env.NEXT_PUBLIC_DEMO_MODE === 'true';

interface DemoState {
  profiles: Profile[];
  packages: GymPackage[];
  subscriptions: Subscription[];
  payments: Payment[];
  checkins: Checkin[];
  settings: GymSettings;
  leads: Lead[];
  trainers: Trainer[];
  ptAssignments: PtAssignment[];
  fitnessPlans: FitnessPlan[];
  expenses: Expense[];
}

const todayStr = toDateOnlyString(new Date());

function createInitialState(): DemoState {
  const pkgMonthly: GymPackage = {
    id: 'pkg-monthly',
    name: 'Monthly',
    duration_days: 30,
    price_inr: 1000,
    description: 'Full gym access for 30 days',
    is_active: true,
    created_at: new Date().toISOString(),
  };
  const pkgQuarterly: GymPackage = {
    id: 'pkg-quarterly',
    name: 'Quarterly',
    duration_days: 90,
    price_inr: 2700,
    description: 'Full gym access for 90 days (Save ₹300)',
    is_active: true,
    created_at: new Date().toISOString(),
  };
  const pkgHalf: GymPackage = {
    id: 'pkg-half',
    name: 'Half-Yearly',
    duration_days: 180,
    price_inr: 5000,
    description: 'Full gym access for 180 days (Save ₹1,000)',
    is_active: true,
    created_at: new Date().toISOString(),
  };
  const pkgYearly: GymPackage = {
    id: 'pkg-yearly',
    name: 'Yearly',
    duration_days: 365,
    price_inr: 9000,
    description: 'Full gym access for 365 days (Best Value)',
    is_active: true,
    created_at: new Date().toISOString(),
  };

  const adminProfile: Profile = {
    id: 'demo-admin-1',
    full_name: 'Admin (Infinity Gym)',
    email: 'admin@infinitygym.com',
    phone_whatsapp: '919876543210',
    role: 'admin',
    created_at: new Date().toISOString(),
  };

  const member1: Profile = {
    id: 'demo-member-1',
    full_name: 'Rahul Sharma',
    email: 'member@infinitygym.com',
    phone_whatsapp: '919811112222',
    role: 'member',
    created_at: new Date().toISOString(),
  };

  const member2: Profile = {
    id: 'demo-member-2',
    full_name: 'Aman Verma',
    email: 'aman@example.com',
    phone_whatsapp: '919833334444',
    role: 'member',
    created_at: new Date().toISOString(),
  };

  const subs: Subscription[] = [
    {
      id: 'sub-1',
      user_id: member1.id,
      package_id: pkgMonthly.id,
      status: 'active',
      start_date: addDays(todayStr, -27),
      expiry_date: addDays(todayStr, 3),
      updated_at: new Date().toISOString(),
      packages: pkgMonthly,
    },
    {
      id: 'sub-2',
      user_id: member2.id,
      package_id: pkgQuarterly.id,
      status: 'active',
      start_date: addDays(todayStr, -93),
      expiry_date: addDays(todayStr, -3),
      updated_at: new Date().toISOString(),
      packages: pkgQuarterly,
    },
  ];

  const payments: Payment[] = [
    {
      id: 'pay-demo-1',
      short_code: 'PAY-1042',
      user_id: member2.id,
      package_id: pkgQuarterly.id,
      amount_inr: pkgQuarterly.price_inr,
      utr_number: '432198765432',
      screenshot_url: null,
      status: 'pending',
      paid_at: new Date().toISOString(),
      approved_at: null,
      approved_by: null,
      rejection_reason: null,
      profiles: member2,
      packages: pkgQuarterly,
    },
    {
      id: 'pay-demo-2',
      short_code: 'PAY-1039',
      user_id: member1.id,
      package_id: pkgMonthly.id,
      amount_inr: pkgMonthly.price_inr,
      utr_number: '432100001111',
      screenshot_url: null,
      status: 'approved',
      paid_at: new Date(Date.now() - 86400000 * 27).toISOString(),
      approved_at: new Date(Date.now() - 86400000 * 27).toISOString(),
      approved_by: adminProfile.id,
      rejection_reason: null,
      profiles: member1,
      packages: pkgMonthly,
    },
  ];

  const checkins: Checkin[] = [
    {
      id: 'chk-1',
      user_id: member1.id,
      checkin_time: new Date().toISOString(),
      status_at_checkin: 'active',
      profiles: member1,
    },
  ];

  const leads: Lead[] = [
    {
      id: 'lead-1',
      full_name: 'Karan Malhotra',
      phone: '919822223333',
      source: 'Walk-in',
      goal: 'Fat Loss',
      status: 'trial',
      follow_up_date: todayStr,
      notes: 'Took 1-day trial, interested in Quarterly plan',
      created_at: new Date().toISOString(),
    },
    {
      id: 'lead-2',
      full_name: 'Priya Nair',
      phone: '919844445555',
      source: 'Instagram',
      goal: 'Strength & Toning',
      status: 'follow_up',
      follow_up_date: addDays(todayStr, 1),
      notes: 'Asked for morning batch timings',
      created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
    },
    {
      id: 'lead-3',
      full_name: 'Siddharth Rao',
      phone: '919855556666',
      source: 'Referral',
      goal: 'Muscle Gain',
      status: 'new',
      follow_up_date: todayStr,
      notes: 'Referred by Rahul Sharma',
      created_at: new Date(Date.now() - 86400000).toISOString(),
    },
  ];

  const trainers: Trainer[] = [
    {
      id: 'trn-1',
      full_name: 'Coach Vikram Singh',
      specialty: 'Strength & Hypertrophy',
      phone: '919877778888',
      commission_pct: 40,
      is_active: true,
      created_at: new Date().toISOString(),
    },
    {
      id: 'trn-2',
      full_name: 'Coach Ananya Mehta',
      specialty: 'Functional & Fat Loss',
      phone: '919899990000',
      commission_pct: 35,
      is_active: true,
      created_at: new Date().toISOString(),
    },
  ];

  const ptAssignments: PtAssignment[] = [
    {
      id: 'pt-1',
      member_id: member1.id,
      trainer_id: trainers[0].id,
      package_name: '12-Session Transformation',
      total_sessions: 12,
      used_sessions: 8,
      fee_inr: 6000,
      updated_at: new Date().toISOString(),
      member: member1,
      trainer: trainers[0],
    },
  ];

  const fitnessPlans: FitnessPlan[] = [
    {
      id: 'plan-1',
      title: 'Push · Pull · Legs Strength Split',
      category: 'workout',
      goal: 'Muscle Gain',
      member_id: member1.id,
      summary: '4-day progressive overload split focusing on compound lifts and core stability.',
      items: [
        { label: 'Day 1 (Push)', details: 'Bench Press 4x8, Overhead Press 3x10, Incline DB Press 3x12, Tricep Pushdowns 3x15' },
        { label: 'Day 2 (Pull)', details: 'Lat Pulldown 4x10, Barbell Row 4x8, Face Pulls 3x15, Hammer Curls 3x12' },
        { label: 'Day 3 (Legs)', details: 'Squats 4x8, Romanian Deadlift 3x10, Leg Press 3x12, Standing Calf Raises 4x15' },
        { label: 'Day 4 (Core & Cardio)', details: '20 min Zone-2 incline walk + Plank & Hanging Leg Raises 3 sets' },
      ],
      created_at: new Date().toISOString(),
      member: member1,
    },
    {
      id: 'plan-2',
      title: 'High-Protein Indian Fat Loss Diet',
      category: 'diet',
      goal: 'Fat Loss',
      member_id: null,
      summary: 'Balanced 1,900 kcal daily plan with 130g+ protein using everyday home-cooked meals.',
      items: [
        { label: 'Breakfast', details: '3 Egg Whites + 2 Whole Eggs / 150g Paneer Bhurji + 2 Multigrain Toast' },
        { label: 'Lunch', details: '150g Grilled Chicken / Soya Chunks + 1 Bowl Dal + 1 Roti + Cucumber Salad' },
        { label: 'Pre-Workout', details: '1 Banana + Black Coffee (30 mins before training)' },
        { label: 'Dinner', details: '200g Stir-fry Tofu/Paneer or Fish + Mixed Greens + Clear Soup' },
      ],
      created_at: new Date().toISOString(),
      member: null,
    },
  ];

  const expenses: Expense[] = [
    {
      id: 'exp-1',
      title: 'Studio Rent (Monthly)',
      category: 'Rent',
      amount_inr: 28000,
      expense_date: addDays(todayStr, -10),
      notes: 'Ground floor commercial space',
      created_at: new Date().toISOString(),
    },
    {
      id: 'exp-2',
      title: 'Electricity & AC Maintenance',
      category: 'Utilities',
      amount_inr: 6500,
      expense_date: addDays(todayStr, -5),
      notes: 'Monthly power bill',
      created_at: new Date().toISOString(),
    },
    {
      id: 'exp-3',
      title: 'Coach Vikram PT Commission',
      category: 'Salary & Commission',
      amount_inr: 2400,
      expense_date: addDays(todayStr, -2),
      notes: '40% of ₹6,000 PT package',
      created_at: new Date().toISOString(),
    },
  ];

  return {
    profiles: [adminProfile, member1, member2],
    packages: [pkgMonthly, pkgQuarterly, pkgHalf, pkgYearly],
    subscriptions: subs,
    payments,
    checkins,
    settings: {
      id: 1,
      upi_id: 'infinitygym@okicici',
      upi_merchant_name: 'Infinity Gym',
      admin_whatsapp_number: '919876543210',
      desk_qr_token: 'infinity-gym-desk-01',
      landing_config: structuredClone(DEFAULT_LANDING_CONFIG),
      updated_at: new Date().toISOString(),
    },
    leads,
    trainers,
    ptAssignments,
    fitnessPlans,
    expenses,
  };
}

const globalForDemo = globalThis as unknown as { __infinityDemo?: DemoState };
export function getDemoState(): DemoState {
  if (!globalForDemo.__infinityDemo) {
    globalForDemo.__infinityDemo = createInitialState();
  }
  return globalForDemo.__infinityDemo;
}

export function demoApprovePayment(idOrCode: string, action: 'approve' | 'reject') {
  const state = getDemoState();
  const payment = state.payments.find(
    (p) => p.id === idOrCode || p.short_code.toUpperCase() === idOrCode.toUpperCase()
  );
  if (!payment) return { ok: false as const, status: 404, error: 'Payment not found' };
  if (payment.status !== 'pending') {
    return { ok: false as const, status: 400, error: `Payment ${payment.short_code} already ${payment.status}` };
  }

  if (action === 'reject') {
    payment.status = 'rejected';
    payment.approved_at = new Date().toISOString();
    return { ok: true as const, shortCode: payment.short_code, status: 'rejected' as const };
  }

  const pkg = state.packages.find((p) => p.id === payment.package_id) || state.packages[0];
  let sub = state.subscriptions.find((s) => s.user_id === payment.user_id);
  const { startDate, expiryDate, continuedFromExpiry } = calculateRenewalDates({
    oldExpiryDate: sub?.expiry_date ?? null,
    paidAtIso: payment.paid_at,
    durationDays: pkg.duration_days,
  });

  if (sub) {
    sub.package_id = pkg.id;
    sub.packages = pkg;
    sub.status = 'active';
    sub.start_date = startDate;
    sub.expiry_date = expiryDate;
    sub.updated_at = new Date().toISOString();
  } else {
    sub = {
      id: `sub-${Date.now()}`,
      user_id: payment.user_id,
      package_id: pkg.id,
      packages: pkg,
      status: 'active',
      start_date: startDate,
      expiry_date: expiryDate,
      updated_at: new Date().toISOString(),
    };
    state.subscriptions.push(sub);
  }

  payment.status = 'approved';
  payment.approved_at = new Date().toISOString();

  return {
    ok: true as const,
    shortCode: payment.short_code,
    status: 'approved' as const,
    startDate,
    expiryDate,
    continuedFromExpiry,
  };
}

export function demoSubmitPayment(params: {
  userId: string;
  packageId: string;
  utrNumber?: string;
  screenshotUrl?: string;
}) {
  const state = getDemoState();
  const profile = state.profiles.find((p) => p.id === params.userId);
  const pkg = state.packages.find((p) => p.id === params.packageId) || state.packages[0];
  const shortCode = generateShortCode();

  const payment: Payment = {
    id: `pay-${Date.now()}`,
    short_code: shortCode,
    user_id: params.userId,
    package_id: pkg.id,
    amount_inr: pkg.price_inr,
    utr_number: params.utrNumber || null,
    screenshot_url: params.screenshotUrl || null,
    status: 'pending',
    paid_at: new Date().toISOString(),
    approved_at: null,
    approved_by: null,
    rejection_reason: null,
    profiles: profile,
    packages: pkg,
  };
  state.payments.unshift(payment);
  return payment;
}
