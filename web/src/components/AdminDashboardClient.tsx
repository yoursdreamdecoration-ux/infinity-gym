'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { getMembershipStatus } from '@/lib/subscription';
import type {
  Checkin,
  Expense,
  ExpenseCategory,
  FitnessPlan,
  GymPackage,
  GymSettings,
  LandingPageConfig,
  Lead,
  LeadStatus,
  Payment,
  Profile,
  PtAssignment,
  Subscription,
  Trainer,
  WhatsappLog,
} from '@/lib/types';
import {
  WHATSAPP_TEMPLATE_CATEGORIES,
  type TemplateCategoryKey,
} from '@/lib/whatsapp-templates';
import { QrCodeImage } from './QrCodeImage';
import { LandingCmsEditor } from './LandingCmsEditor';
import { DEFAULT_LANDING_CONFIG } from '@/lib/landing-config';
import {
  Apple,
  BarChart3,
  CheckCircle2,
  CreditCard,
  Dumbbell,
  ExternalLink,
  Flame,
  IndianRupee,
  LayoutTemplate,
  Loader2,
  LogOut,
  Menu,
  MessageSquare,
  PauseCircle,
  PlayCircle,
  Plus,
  QrCode,
  RefreshCw,
  Search,
  Send,
  Settings,
  UserCheck,
  UserPlus,
  Users,
  X,
  XCircle,
} from 'lucide-react';

type TabKey =
  | 'overview'
  | 'approvals'
  | 'members'
  | 'leads'
  | 'trainers'
  | 'plans'
  | 'entries'
  | 'whatsapp'
  | 'landing'
  | 'settings';

export interface MemberRow {
  profile: Profile;
  subscription: Subscription | null;
}

const VALID_TABS: TabKey[] = [
  'overview',
  'approvals',
  'members',
  'leads',
  'trainers',
  'plans',
  'entries',
  'whatsapp',
  'landing',
  'settings',
];

export function AdminDashboardClient({
  initialTab,
  highlightCode,
  pendingPayments,
  recentPayments,
  members,
  checkins,
  packages,
  settings,
  leads = [],
  trainers = [],
  ptAssignments = [],
  fitnessPlans = [],
  expenses = [],
  whatsappLogs = [],
  landingConfig = DEFAULT_LANDING_CONFIG,
  appUrl,
}: {
  initialTab?: string;
  highlightCode?: string;
  pendingPayments: Payment[];
  recentPayments: Payment[];
  members: MemberRow[];
  checkins: Checkin[];
  packages: GymPackage[];
  settings: GymSettings;
  leads?: Lead[];
  trainers?: Trainer[];
  ptAssignments?: PtAssignment[];
  fitnessPlans?: FitnessPlan[];
  expenses?: Expense[];
  whatsappLogs?: WhatsappLog[];
  landingConfig?: LandingPageConfig;
  appUrl: string;
}) {
  const router = useRouter();
  const [tab, setTab] = useState<TabKey>(
    VALID_TABS.includes((initialTab || '') as TabKey) ? (initialTab as TabKey) : 'overview'
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [toast, setToast] = useState<string | null>(null);

  // Package form
  const [pkgName, setPkgName] = useState('');
  const [pkgDays, setPkgDays] = useState('30');
  const [pkgPrice, setPkgPrice] = useState('1000');

  // Settings form
  const [upiId, setUpiId] = useState(settings.upi_id);
  const [merchantName, setMerchantName] = useState(settings.upi_merchant_name);
  const [adminWa, setAdminWa] = useState(settings.admin_whatsapp_number);
  const [deskToken, setDeskToken] = useState(settings.desk_qr_token);
  const [savingSettings, setSavingSettings] = useState(false);

  // Manual Cash/Card Payment form
  const memberList = members.filter((m) => m.profile.role === 'member');
  const [payMemberId, setPayMemberId] = useState(memberList[0]?.profile.id || '');
  const [payPkgId, setPayPkgId] = useState(packages[0]?.id || '');
  const [payMode, setPayMode] = useState<'cash' | 'card' | 'upi'>('cash');

  // Add Member form
  const [newMemName, setNewMemName] = useState('');
  const [newMemEmail, setNewMemEmail] = useState('');
  const [newMemPhone, setNewMemPhone] = useState('');
  const [newMemPassword, setNewMemPassword] = useState('');
  const [newMemPkgId, setNewMemPkgId] = useState(packages[0]?.id || '');
  const [newMemPayMode, setNewMemPayMode] = useState<'cash' | 'card' | 'upi'>('cash');

  // Lead form
  const [leadName, setLeadName] = useState('');
  const [leadPhone, setLeadPhone] = useState('');
  const [leadSource, setLeadSource] = useState<'Walk-in' | 'Instagram' | 'Referral' | 'Website'>('Walk-in');
  const [leadGoal, setLeadGoal] = useState('Fat Loss');
  const [leadNotes, setLeadNotes] = useState('');

  // Trainer & PT forms
  const [trnName, setTrnName] = useState('');
  const [trnSpecialty, setTrnSpecialty] = useState('Strength & Hypertrophy');
  const [trnPhone, setTrnPhone] = useState('');
  const [trnComm, setTrnComm] = useState('40');

  const [ptMemberId, setPtMemberId] = useState(memberList[0]?.profile.id || '');
  const [ptTrainerId, setPtTrainerId] = useState(trainers[0]?.id || '');
  const [ptPkgName, setPtPkgName] = useState('12-Session Transformation');
  const [ptSessions, setPtSessions] = useState('12');
  const [ptFee, setPtFee] = useState('6000');

  // Workout / Diet Plan form
  const [planTitle, setPlanTitle] = useState('');
  const [planCat, setPlanCat] = useState<'workout' | 'diet'>('workout');
  const [planGoal, setPlanGoal] = useState('Muscle Gain');
  const [planMemberId, setPlanMemberId] = useState('');
  const [planSummary, setPlanSummary] = useState('');
  const [planItemsText, setPlanItemsText] = useState('');

  // Expense form
  const [expTitle, setExpTitle] = useState('');
  const [expCat, setExpCat] = useState<ExpenseCategory>('Utilities');
  const [expAmount, setExpAmount] = useState('');
  const [expNotes, setExpNotes] = useState('');

  // WhatsApp Hub Composer state
  const [waRecipientType, setWaRecipientType] = useState<'member' | 'lead' | 'custom'>('member');
  const [waMemberId, setWaMemberId] = useState(memberList[0]?.profile.id || '');
  const [waLeadId, setWaLeadId] = useState(leads[0]?.id || '');
  const [waCustomPhone, setWaCustomPhone] = useState('');
  const [waCategory, setWaCategory] = useState<TemplateCategoryKey>('lead_followup');
  const [waTemplateIdx, setWaTemplateIdx] = useState(0);
  const [waMessageText, setWaMessageText] = useState(
    WHATSAPP_TEMPLATE_CATEGORIES[0].templates[0]
  );
  const [waSending, setWaSending] = useState(false);

  // WhatsApp Worker status
  const [waStatus, setWaStatus] = useState<{
    connected: boolean;
    phone?: string | null;
    qrDataUrl?: string | null;
    error?: string;
  }>({ connected: false });

  useEffect(() => {
    if (tab !== 'settings' && tab !== 'whatsapp') return;
    let active = true;

    async function fetchStatus() {
      const res = await fetch('/api/admin/whatsapp').catch(() => null);
      if (!res || !active) return;
      const data = await res.json().catch(() => ({}));
      if (active) setWaStatus(data);
    }

    fetchStatus();
    const timer = setInterval(fetchStatus, 4000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [tab]);

  async function callCrmApi(payload: Record<string, unknown>, successMsg: string) {
    setToast(null);
    const res = await fetch('/api/admin/crm', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setToast(data.error || 'Action failed');
      return null;
    }
    setToast(successMsg);
    router.refresh();
    return data;
  }

  async function handlePaymentDecision(id: string, action: 'approve' | 'reject') {
    setBusyId(id);
    setToast(null);
    try {
      const res = await fetch(`/api/admin/payments/${id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Action failed');

      setToast(
        action === 'approve'
          ? `Approved ${data.shortCode}! Active until ${data.expiryDate}${
              data.continuedFromExpiry ? ' (continued from previous expiry)' : ''
            }.`
          : `Rejected ${data.shortCode}.`
      );
      router.refresh();
    } catch (err) {
      setToast(err instanceof Error ? err.message : 'Error updating payment');
    } finally {
      setBusyId(null);
    }
  }

  async function handleCreatePackage(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch('/api/admin/packages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: pkgName,
        durationDays: Number(pkgDays),
        priceInr: Number(pkgPrice),
      }),
    });
    if (res.ok) {
      setPkgName('');
      setToast('Package created.');
      router.refresh();
    }
  }

  async function handleTogglePackage(pkg: GymPackage) {
    await fetch('/api/admin/packages', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: pkg.id, isActive: !pkg.is_active }),
    });
    router.refresh();
  }

  async function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    setSavingSettings(true);
    const res = await fetch('/api/admin/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        upi_id: upiId,
        upi_merchant_name: merchantName,
        admin_whatsapp_number: adminWa,
        desk_qr_token: deskToken,
      }),
    });
    setSavingSettings(false);
    if (res.ok) {
      setToast('Settings saved.');
      router.refresh();
    }
  }

  async function handleWaAction(action: 'reconnect' | 'logout') {
    await fetch('/api/admin/whatsapp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action }),
    });
    setToast(action === 'reconnect' ? 'Reconnecting WhatsApp...' : 'WhatsApp disconnected.');
  }

  async function handleSignOut() {
    if (process.env.NEXT_PUBLIC_DEMO_MODE === 'true') {
      await fetch('/api/demo/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: 'logout' }),
      });
    } else {
      const supabase = createClient();
      await supabase.auth.signOut();
    }
    router.push('/');
    router.refresh();
  }

  // Computed Analytics
  const approvedPayments = recentPayments.filter((p) => p.status === 'approved');
  const membershipRevenue = approvedPayments.reduce((sum, p) => sum + p.amount_inr, 0);
  const ptRevenue = ptAssignments.reduce((sum, pt) => sum + pt.fee_inr, 0);
  const totalRevenue = membershipRevenue + ptRevenue;
  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount_inr, 0);
  const netProfit = totalRevenue - totalExpenses;
  const activeMembersCount = memberList.filter(
    (m) => getMembershipStatus(m.subscription).code === 'active'
  ).length;
  const graceOrExpiredCount = memberList.filter((m) => {
    const code = getMembershipStatus(m.subscription).code;
    return code === 'grace_period' || code === 'expired';
  }).length;

  const filteredMembers = memberList.filter(({ profile }) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      profile.full_name.toLowerCase().includes(q) ||
      profile.email.toLowerCase().includes(q) ||
      profile.phone_whatsapp.includes(q)
    );
  });

  const [liveOrigin, setLiveOrigin] = useState(appUrl.replace(/\/$/, ''));
  useEffect(() => {
    if (typeof window !== 'undefined' && window.location.origin) {
      setLiveOrigin(window.location.origin);
    }
  }, []);

  const deskCheckinUrl = `${liveOrigin}/checkin?token=${encodeURIComponent(deskToken)}`;
  const registerQrUrl = `${liveOrigin}/?register=1`;

  const navTabs: { key: TabKey; label: string; icon: typeof BarChart3; badge?: number }[] = [
    { key: 'overview', label: 'Overview', icon: BarChart3 },
    { key: 'approvals', label: 'Payments', icon: CreditCard, badge: pendingPayments.length || undefined },
    { key: 'members', label: 'Members', icon: Users },
    { key: 'leads', label: 'Leads', icon: UserPlus, badge: leads.filter((l) => l.status !== 'converted' && l.status !== 'lost').length || undefined },
    { key: 'trainers', label: 'Trainers & PT', icon: UserCheck },
    { key: 'plans', label: 'Plans & Diet', icon: Flame },
    { key: 'entries', label: 'Entries & QR', icon: QrCode },
    { key: 'whatsapp', label: 'WhatsApp Hub', icon: MessageSquare },
    { key: 'landing', label: 'Landing Page', icon: LayoutTemplate },
    { key: 'settings', label: 'Settings', icon: Settings },
  ];

  const activeTabLabel = navTabs.find((t) => t.key === tab)?.label || 'Overview';

  const SidebarContent = (
    <div className="flex h-full flex-col justify-between bg-white p-4">
      <div className="space-y-6">
        <div className="flex items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-2.5">
            <img
              src="/infinity-logo.png"
              alt="Infinity Gym"
              className="h-10 w-10 shrink-0 rounded-lg bg-white/95 object-contain p-0.5 shadow-sm"
            />
            <div>
              <div className="text-sm font-bold text-slate-900">Infinity Gym</div>
              <div className="text-[11px] font-medium text-slate-400">Owner CRM</div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 md:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="space-y-1">
          {navTabs.map((t) => {
            const Icon = t.icon;
            const active = tab === t.key;
            return (
              <button
                key={t.key}
                onClick={() => {
                  setTab(t.key);
                  setMobileMenuOpen(false);
                }}
                className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-xs font-semibold transition ${
                  active
                    ? 'bg-[#f36100] text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{t.label}</span>
                </span>
                {t.badge ? (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      active ? 'bg-white text-orange-400' : 'bg-orange-500/25 text-orange-400'
                    }`}
                  >
                    {t.badge}
                  </span>
                ) : null}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="space-y-2 border-t border-slate-200 pt-4">
        <Link
          href="/dashboard"
          className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
        >
          <span>Member View</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>
        <button
          onClick={handleSignOut}
          className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-slate-600 hover:bg-rose-50 hover:text-rose-700"
        >
          <LogOut className="h-4 w-4" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="portal-theme flex min-h-screen bg-[#0a0a0a] text-white">
      {/* Desktop Left Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-slate-200 bg-white md:sticky md:top-0 md:block md:h-screen">
        {SidebarContent}
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 flex md:hidden">
          <div
            className="fixed inset-0 bg-slate-900/30 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-50 h-full w-64 border-r border-slate-200 bg-white shadow-xl">
            {SidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Compact Mobile Top Bar + Page Title */}
        <div className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 md:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <h1 className="text-base font-bold text-slate-900 sm:text-lg">{activeTabLabel}</h1>
              <p className="hidden text-xs text-slate-500 sm:block">
                Infinity Gym CRM • Members, billing, leads, PT &amp; profit tracking
              </p>
            </div>
          </div>
          <span className="rounded-full bg-orange-500/15 px-2.5 py-1 text-[11px] font-semibold text-orange-400">
            Owner Mode
          </span>
        </div>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 space-y-6">
          {toast && (
            <div className="flex items-center justify-between rounded-xl border border-orange-500/30 bg-orange-500/15 px-4 py-3 text-sm text-orange-300">
              <span>{toast}</span>
              <button onClick={() => setToast(null)} className="text-xs font-semibold text-orange-400 hover:underline">
                Dismiss
              </button>
            </div>
          )}

        {/* TAB 1: OVERVIEW & ACCOUNTING */}
        {tab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="text-xs font-medium text-slate-500">Total Revenue</div>
                <div className="mt-1 text-2xl font-extrabold text-slate-900">
                  ₹{totalRevenue.toLocaleString()}
                </div>
                <div className="mt-1 text-[11px] text-orange-600">
                  Plans + PT Packages
                </div>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="text-xs font-medium text-slate-500">Total Expenses</div>
                <div className="mt-1 text-2xl font-extrabold text-rose-600">
                  ₹{totalExpenses.toLocaleString()}
                </div>
                <div className="mt-1 text-[11px] text-slate-400">{expenses.length} entries</div>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="text-xs font-medium text-slate-500">Net Profit</div>
                <div className={`mt-1 text-2xl font-extrabold ${netProfit >= 0 ? 'text-orange-600' : 'text-rose-600'}`}>
                  ₹{netProfit.toLocaleString()}
                </div>
                <div className="mt-1 text-[11px] text-slate-400">Revenue − Expenses</div>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="text-xs font-medium text-slate-500">Active Members</div>
                <div className="mt-1 text-2xl font-extrabold text-slate-900">
                  {activeMembersCount} / {memberList.length}
                </div>
                <div className="mt-1 text-[11px] text-amber-600">
                  {graceOrExpiredCount} due for renewal
                </div>
              </div>
            </div>

            {/* Visual Banner + Expense Logger */}
            <div className="grid gap-6 lg:grid-cols-12">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-5">
                <h2 className="text-base font-bold text-slate-900">Log Gym Expense</h2>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const ok = await callCrmApi(
                      {
                        action: 'create_expense',
                        title: expTitle,
                        category: expCat,
                        amount_inr: Number(expAmount),
                        notes: expNotes,
                      },
                      'Expense logged.'
                    );
                    if (ok) {
                      setExpTitle('');
                      setExpAmount('');
                      setExpNotes('');
                    }
                  }}
                  className="mt-4 space-y-3"
                >
                  <input
                    required
                    value={expTitle}
                    onChange={(e) => setExpTitle(e.target.value)}
                    placeholder="Expense title (e.g. Electricity Bill)"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-orange-500 focus:bg-white focus:outline-none"
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <select
                      value={expCat}
                      onChange={(e) => setExpCat(e.target.value as ExpenseCategory)}
                      className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 focus:border-orange-500 focus:bg-white focus:outline-none"
                    >
                      <option value="Rent">Rent</option>
                      <option value="Utilities">Utilities</option>
                      <option value="Equipment">Equipment</option>
                      <option value="Salary & Commission">Salary &amp; Commission</option>
                      <option value="Marketing">Marketing</option>
                      <option value="Other">Other</option>
                    </select>
                    <input
                      required
                      type="number"
                      min="1"
                      value={expAmount}
                      onChange={(e) => setExpAmount(e.target.value)}
                      placeholder="Amount (₹)"
                      className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-orange-500 focus:bg-white focus:outline-none"
                    />
                  </div>
                  <input
                    value={expNotes}
                    onChange={(e) => setExpNotes(e.target.value)}
                    placeholder="Optional notes"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-orange-500 focus:bg-white focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#f36100] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#bf4b00]"
                  >
                    <Plus className="h-4 w-4" />
                    Add Expense
                  </button>
                </form>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-7">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-bold text-slate-900">Recent Expenses</h2>
                  <span className="text-xs font-medium text-slate-500">Monthly Ledger</span>
                </div>
                <div className="mt-4 space-y-2.5">
                  {expenses.length === 0 ? (
                    <p className="text-xs text-slate-500">No expenses logged yet.</p>
                  ) : (
                    expenses.map((exp) => (
                      <div
                        key={exp.id}
                        className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50 px-4 py-3 text-sm"
                      >
                        <div className="min-w-0">
                          <div className="truncate font-semibold text-slate-900">{exp.title}</div>
                          <div className="text-xs text-slate-500">
                            {exp.category} • {exp.expense_date}
                            {exp.notes ? ` • ${exp.notes}` : ''}
                          </div>
                        </div>
                        <div className="shrink-0 font-bold text-rose-600">
                          −₹{exp.amount_inr.toLocaleString()}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: PAYMENT APPROVALS & QUICK CASH/CARD ENTRY */}
        {tab === 'approvals' && (
          <div className="space-y-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="text-base font-bold text-slate-900">Record Desk Payment (Cash / Card / UPI)</h2>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await callCrmApi(
                    {
                      action: 'record_manual_payment',
                      user_id: payMemberId,
                      package_id: payPkgId,
                      payment_mode: payMode,
                    },
                    'Desk payment recorded and membership activated.'
                  );
                }}
                className="mt-4 grid gap-3 sm:grid-cols-4"
              >
                <select
                  value={payMemberId}
                  onChange={(e) => setPayMemberId(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900"
                >
                  {memberList.map((m) => (
                    <option key={m.profile.id} value={m.profile.id}>
                      {m.profile.full_name}
                    </option>
                  ))}
                </select>
                <select
                  value={payPkgId}
                  onChange={(e) => setPayPkgId(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900"
                >
                  {packages.filter((p) => p.is_active).map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} — ₹{p.price_inr}
                    </option>
                  ))}
                </select>
                <select
                  value={payMode}
                  onChange={(e) => setPayMode(e.target.value as 'cash' | 'card' | 'upi')}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900"
                >
                  <option value="cash">Cash</option>
                  <option value="card">Card</option>
                  <option value="upi">UPI</option>
                </select>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#f36100] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#bf4b00]"
                >
                  <IndianRupee className="h-4 w-4" />
                  Collect &amp; Activate
                </button>
              </form>
            </div>

            <div className="space-y-3">
              <h2 className="text-base font-bold text-slate-900">Pending UPI Approvals</h2>
              {pendingPayments.length === 0 ? (
                <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
                  No pending payments right now.
                </div>
              ) : (
                pendingPayments.map((p) => {
                  const highlighted =
                    highlightCode && highlightCode.toUpperCase() === p.short_code.toUpperCase();
                  return (
                    <div
                      key={p.id}
                      className={`flex flex-col gap-4 rounded-2xl border bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between ${
                        highlighted ? 'border-orange-500 ring-1 ring-orange-500' : 'border-slate-200'
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-lg bg-orange-500/15 px-2.5 py-0.5 text-xs font-bold text-orange-400">
                            {p.short_code}
                          </span>
                          <span className="text-base font-bold text-slate-900">
                            {p.profiles?.full_name || 'Member'}
                          </span>
                          <span className="text-sm font-bold text-orange-600">₹{p.amount_inr}</span>
                        </div>
                        <div className="text-xs text-slate-500">
                          Plan: <span className="font-medium text-slate-700">{p.packages?.name}</span> • WhatsApp:{' '}
                          {p.profiles?.phone_whatsapp}
                        </div>
                        <div className="text-xs text-slate-500">
                          UTR: <span className="font-mono text-slate-800">{p.utr_number || '—'}</span>
                          {p.screenshot_url && (
                            <>
                              {' '}
                              •{' '}
                              <a
                                href={p.screenshot_url}
                                target="_blank"
                                rel="noreferrer"
                                className="font-semibold text-orange-600 underline"
                              >
                                View Screenshot
                              </a>
                            </>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          disabled={busyId === p.id}
                          onClick={() => handlePaymentDecision(p.id, 'approve')}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-[#f36100] px-4 py-2 text-xs font-semibold text-white hover:bg-[#bf4b00] disabled:opacity-50"
                        >
                          {busyId === p.id ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <CheckCircle2 className="h-4 w-4" />
                          )}
                          Approve
                        </button>
                        <button
                          disabled={busyId === p.id}
                          onClick={() => handlePaymentDecision(p.id, 'reject')}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-50"
                        >
                          <XCircle className="h-4 w-4" />
                          Reject
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {recentPayments.length > 0 && (
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <h3 className="text-sm font-bold text-slate-900">Recent Processed Payments</h3>
                <div className="mt-3 space-y-2">
                  {recentPayments.map((p) => (
                    <div
                      key={p.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50 px-4 py-2.5 text-xs"
                    >
                      <div>
                        <span className="font-bold text-slate-900">{p.short_code}</span> •{' '}
                        <span className="font-medium text-slate-700">{p.profiles?.full_name}</span> • ₹{p.amount_inr}{' '}
                        <span className="uppercase text-slate-400">({p.payment_mode || 'upi'})</span>
                      </div>
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-semibold capitalize ${
                          p.status === 'approved'
                            ? 'bg-orange-500/15 text-orange-400'
                            : 'bg-rose-50 text-rose-700'
                        }`}
                      >
                        {p.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: MEMBERS + ADD MEMBER + FREEZE TOGGLE */}
        {tab === 'members' && (
          <div className="space-y-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="text-base font-bold text-slate-900">Add New Member</h2>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const res = await callCrmApi(
                    {
                      action: 'create_member',
                      full_name: newMemName,
                      email: newMemEmail,
                      phone_whatsapp: newMemPhone,
                      password: newMemPassword,
                      package_id: newMemPkgId || null,
                      payment_mode: newMemPayMode,
                    },
                    `Member ${newMemName} added!`
                  );
                  if (res?.credentials) {
                    setToast(
                      `Member ${newMemName} added! Login Email: ${res.credentials.email} | Password: ${res.credentials.password}`
                    );
                    setNewMemName('');
                    setNewMemEmail('');
                    setNewMemPhone('');
                    setNewMemPassword('');
                  }
                }}
                className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
              >
                <input
                  required
                  value={newMemName}
                  onChange={(e) => setNewMemName(e.target.value)}
                  placeholder="Full Name"
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm"
                />
                <input
                  required
                  type="email"
                  value={newMemEmail}
                  onChange={(e) => setNewMemEmail(e.target.value)}
                  placeholder="Email (Login ID)"
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm"
                />
                <input
                  required
                  type="tel"
                  value={newMemPhone}
                  onChange={(e) => setNewMemPhone(e.target.value)}
                  placeholder="WhatsApp (10 digits)"
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm"
                />
                <input
                  type="text"
                  minLength={6}
                  value={newMemPassword}
                  onChange={(e) => setNewMemPassword(e.target.value)}
                  placeholder="Password (blank = Gym@1234)"
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm"
                />
                <select
                  value={newMemPkgId}
                  onChange={(e) => setNewMemPkgId(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm"
                >
                  <option value="">No Plan Yet</option>
                  {packages.filter((p) => p.is_active).map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} — ₹{p.price_inr}
                    </option>
                  ))}
                </select>
                <div className="flex gap-2">
                  <select
                    value={newMemPayMode}
                    onChange={(e) => setNewMemPayMode(e.target.value as 'cash' | 'card' | 'upi')}
                    className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm"
                  >
                    <option value="cash">Cash</option>
                    <option value="card">Card</option>
                    <option value="upi">UPI</option>
                  </select>
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#f36100] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#bf4b00]"
                  >
                    <Plus className="h-4 w-4" />
                    Add Member
                  </button>
                </div>
              </form>
            </div>

            <div className="relative">
              <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search members by name, email, or WhatsApp..."
                className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder-slate-400 shadow-sm focus:border-orange-500 focus:outline-none"
              />
            </div>

            {/* Mobile Card List + Desktop Table */}
            <div className="grid gap-3 md:hidden">
              {filteredMembers.map(({ profile, subscription }) => {
                const st = getMembershipStatus(subscription);
                return (
                  <div key={profile.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-bold text-slate-900">{profile.full_name}</div>
                        <div className="text-xs text-slate-500">{profile.phone_whatsapp}</div>
                      </div>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          st.code === 'active'
                            ? 'bg-orange-500/15 text-orange-400'
                            : st.code === 'grace_period'
                              ? 'bg-amber-50 text-amber-700'
                              : st.code === 'frozen'
                                ? 'bg-sky-50 text-sky-700'
                                : st.code === 'expired'
                                  ? 'bg-rose-50 text-rose-700'
                                  : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {st.label}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-xs text-slate-600">
                      <span>Plan: {subscription?.packages?.name || '—'}</span>
                      <span>Expiry: {subscription?.expiry_date || '—'}</span>
                    </div>
                    {subscription && (
                      <button
                        onClick={() =>
                          callCrmApi(
                            { action: 'toggle_freeze', user_id: profile.id },
                            subscription.is_frozen ? 'Membership resumed.' : 'Membership frozen.'
                          )
                        }
                        className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                      >
                        {subscription.is_frozen ? (
                          <>
                            <PlayCircle className="h-3.5 w-3.5 text-orange-600" />
                            Resume Plan
                          </>
                        ) : (
                          <>
                            <PauseCircle className="h-3.5 w-3.5 text-sky-600" />
                            Freeze Plan
                          </>
                        )}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="hidden overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm md:block">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Member</th>
                    <th className="px-4 py-3">WhatsApp</th>
                    <th className="px-4 py-3">Plan</th>
                    <th className="px-4 py-3">Expiry</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredMembers.map(({ profile, subscription }) => {
                    const st = getMembershipStatus(subscription);
                    return (
                      <tr key={profile.id} className="hover:bg-slate-50/70">
                        <td className="px-4 py-3">
                          <div className="font-semibold text-slate-900">{profile.full_name}</div>
                          <div className="text-xs text-slate-500">{profile.email}</div>
                        </td>
                        <td className="px-4 py-3 text-slate-600">{profile.phone_whatsapp}</td>
                        <td className="px-4 py-3 text-slate-700">
                          {subscription?.packages?.name || '—'}
                        </td>
                        <td className="px-4 py-3 text-slate-700">
                          {subscription?.expiry_date || '—'}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                              st.code === 'active'
                                ? 'bg-orange-500/15 text-orange-400'
                                : st.code === 'grace_period'
                                  ? 'bg-amber-50 text-amber-700'
                                  : st.code === 'frozen'
                                    ? 'bg-sky-50 text-sky-700'
                                    : st.code === 'expired'
                                      ? 'bg-rose-50 text-rose-700'
                                      : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {st.label}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          {subscription ? (
                            <button
                              onClick={() =>
                                callCrmApi(
                                  { action: 'toggle_freeze', user_id: profile.id },
                                  subscription.is_frozen ? 'Membership resumed.' : 'Membership frozen.'
                                )
                              }
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                            >
                              {subscription.is_frozen ? 'Resume' : 'Freeze'}
                            </button>
                          ) : (
                            <span className="text-xs text-slate-400">—</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 4: LEADS & WALK-IN PIPELINE */}
        {tab === 'leads' && (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-4">
              <h2 className="text-base font-bold text-slate-900">Add Walk-In / Lead</h2>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const ok = await callCrmApi(
                    {
                      action: 'create_lead',
                      full_name: leadName,
                      phone: leadPhone,
                      source: leadSource,
                      goal: leadGoal,
                      notes: leadNotes,
                    },
                    'Lead added to pipeline.'
                  );
                  if (ok) {
                    setLeadName('');
                    setLeadPhone('');
                    setLeadNotes('');
                  }
                }}
                className="mt-4 space-y-3"
              >
                <input
                  required
                  value={leadName}
                  onChange={(e) => setLeadName(e.target.value)}
                  placeholder="Visitor Full Name"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900"
                />
                <input
                  required
                  value={leadPhone}
                  onChange={(e) => setLeadPhone(e.target.value)}
                  placeholder="WhatsApp / Phone"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900"
                />
                <div className="grid grid-cols-2 gap-3">
                  <select
                    value={leadSource}
                    onChange={(e) =>
                      setLeadSource(e.target.value as 'Walk-in' | 'Instagram' | 'Referral' | 'Website')
                    }
                    className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900"
                  >
                    <option value="Walk-in">Walk-in</option>
                    <option value="Instagram">Instagram</option>
                    <option value="Referral">Referral</option>
                    <option value="Website">Website</option>
                  </select>
                  <input
                    value={leadGoal}
                    onChange={(e) => setLeadGoal(e.target.value)}
                    placeholder="Goal (e.g. Fat Loss)"
                    className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900"
                  />
                </div>
                <input
                  value={leadNotes}
                  onChange={(e) => setLeadNotes(e.target.value)}
                  placeholder="Notes / Trial feedback"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900"
                />
                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#f36100] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#bf4b00]"
                >
                  <UserPlus className="h-4 w-4" />
                  Save Lead
                </button>
              </form>
            </div>

            <div className="space-y-3 lg:col-span-8">
              <h2 className="text-base font-bold text-slate-900">Lead Pipeline ({leads.length})</h2>
              {leads.map((lead) => (
                <div
                  key={lead.id}
                  className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-slate-900">{lead.full_name}</span>
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                        {lead.source}
                      </span>
                      <span className="text-xs text-orange-400 font-medium">{lead.goal}</span>
                    </div>
                    <div className="mt-1 text-xs text-slate-500">
                      {lead.phone} • Follow-up: {lead.follow_up_date}
                      {lead.notes ? ` • ${lead.notes}` : ''}
                    </div>
                  </div>
                  <select
                    value={lead.status}
                    onChange={(e) =>
                      callCrmApi(
                        { action: 'update_lead_status', id: lead.id, status: e.target.value as LeadStatus },
                        `Lead status updated to ${e.target.value}.`
                      )
                    }
                    className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800"
                  >
                    <option value="new">New</option>
                    <option value="trial">Trial Scheduled</option>
                    <option value="follow_up">Follow Up</option>
                    <option value="converted">Converted</option>
                    <option value="lost">Lost</option>
                  </select>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: TRAINERS & PERSONAL TRAINING */}
        {tab === 'trainers' && (
          <div className="space-y-6">
            <div className="grid gap-6 lg:grid-cols-2">
              {/* Add Trainer */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <h2 className="text-base font-bold text-slate-900">Add Trainer</h2>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const ok = await callCrmApi(
                      {
                        action: 'create_trainer',
                        full_name: trnName,
                        specialty: trnSpecialty,
                        phone: trnPhone,
                        commission_pct: Number(trnComm),
                      },
                      'Trainer added.'
                    );
                    if (ok) {
                      setTrnName('');
                      setTrnPhone('');
                    }
                  }}
                  className="mt-4 grid gap-3 sm:grid-cols-2"
                >
                  <input
                    required
                    value={trnName}
                    onChange={(e) => setTrnName(e.target.value)}
                    placeholder="Coach Name"
                    className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm"
                  />
                  <input
                    required
                    value={trnPhone}
                    onChange={(e) => setTrnPhone(e.target.value)}
                    placeholder="Phone"
                    className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm"
                  />
                  <input
                    value={trnSpecialty}
                    onChange={(e) => setTrnSpecialty(e.target.value)}
                    placeholder="Specialty"
                    className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm"
                  />
                  <input
                    type="number"
                    value={trnComm}
                    onChange={(e) => setTrnComm(e.target.value)}
                    placeholder="Commission %"
                    className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm"
                  />
                  <button
                    type="submit"
                    className="sm:col-span-2 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#f36100] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#bf4b00]"
                  >
                    <Plus className="h-4 w-4" />
                    Add Trainer
                  </button>
                </form>
              </div>

              {/* Assign PT Package */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <h2 className="text-base font-bold text-slate-900">Assign Personal Training</h2>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    await callCrmApi(
                      {
                        action: 'assign_pt',
                        member_id: ptMemberId,
                        trainer_id: ptTrainerId,
                        package_name: ptPkgName,
                        total_sessions: Number(ptSessions),
                        fee_inr: Number(ptFee),
                      },
                      'Personal training package assigned.'
                    );
                  }}
                  className="mt-4 grid gap-3 sm:grid-cols-2"
                >
                  <select
                    value={ptMemberId}
                    onChange={(e) => setPtMemberId(e.target.value)}
                    className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm"
                  >
                    {memberList.map((m) => (
                      <option key={m.profile.id} value={m.profile.id}>
                        {m.profile.full_name}
                      </option>
                    ))}
                  </select>
                  <select
                    value={ptTrainerId}
                    onChange={(e) => setPtTrainerId(e.target.value)}
                    className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm"
                  >
                    {trainers.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.full_name}
                      </option>
                    ))}
                  </select>
                  <input
                    value={ptPkgName}
                    onChange={(e) => setPtPkgName(e.target.value)}
                    placeholder="PT Package Name"
                    className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="number"
                      value={ptSessions}
                      onChange={(e) => setPtSessions(e.target.value)}
                      placeholder="Sessions"
                      className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm"
                    />
                    <input
                      type="number"
                      value={ptFee}
                      onChange={(e) => setPtFee(e.target.value)}
                      placeholder="Fee ₹"
                      className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm"
                    />
                  </div>
                  <button
                    type="submit"
                    className="sm:col-span-2 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#f36100] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#bf4b00]"
                  >
                    <UserCheck className="h-4 w-4" />
                    Assign PT Package
                  </button>
                </form>
              </div>
            </div>

            {/* Active PT Sessions */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="text-base font-bold text-slate-900">Active PT Clients</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {ptAssignments.map((pt) => {
                  const pct = Math.min(100, Math.round((pt.used_sessions / pt.total_sessions) * 100));
                  return (
                    <div key={pt.id} className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="font-bold text-slate-900">{pt.member?.full_name}</div>
                          <div className="text-xs text-slate-500">
                            {pt.package_name} • Coach: {pt.trainer?.full_name}
                          </div>
                        </div>
                        <span className="rounded-full bg-orange-500/15 px-2.5 py-0.5 text-xs font-bold text-orange-400">
                          ₹{pt.fee_inr.toLocaleString()}
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                        <div className="h-full rounded-full bg-[#f36100]" style={{ width: `${pct}%` }} />
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-slate-700">
                          {pt.used_sessions} / {pt.total_sessions} sessions completed
                        </span>
                        <button
                          disabled={pt.used_sessions >= pt.total_sessions}
                          onClick={() =>
                            callCrmApi(
                              { action: 'increment_pt_session', id: pt.id },
                              'PT session logged.'
                            )
                          }
                          className="rounded-lg bg-[#f36100] px-3 py-1 text-xs font-semibold text-white hover:bg-[#bf4b00] disabled:opacity-40"
                        >
                          +1 Session
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Trainers Roster */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {trainers.map((t) => (
                <div key={t.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                  <div className="font-bold text-slate-900">{t.full_name}</div>
                  <div className="text-xs text-orange-400 font-medium">{t.specialty}</div>
                  <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
                    <span>{t.phone}</span>
                    <span className="font-semibold text-slate-700">{t.commission_pct}% commission</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 6: WORKOUT & DIET PLANS */}
        {tab === 'plans' && (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-5">
              <h2 className="text-base font-bold text-slate-900">Create Workout / Diet Plan</h2>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const ok = await callCrmApi(
                    {
                      action: 'create_plan',
                      title: planTitle,
                      category: planCat,
                      goal: planGoal,
                      member_id: planMemberId || null,
                      summary: planSummary,
                      items_text: planItemsText,
                    },
                    'Plan created and published to member portal.'
                  );
                  if (ok) {
                    setPlanTitle('');
                    setPlanSummary('');
                    setPlanItemsText('');
                  }
                }}
                className="mt-4 space-y-3"
              >
                <input
                  required
                  value={planTitle}
                  onChange={(e) => setPlanTitle(e.target.value)}
                  placeholder="Plan Title (e.g. Lean Bulk 4-Day Split)"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm"
                />
                <div className="grid grid-cols-2 gap-3">
                  <select
                    value={planCat}
                    onChange={(e) => setPlanCat(e.target.value as 'workout' | 'diet')}
                    className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm"
                  >
                    <option value="workout">Workout Plan</option>
                    <option value="diet">Diet Plan</option>
                  </select>
                  <input
                    value={planGoal}
                    onChange={(e) => setPlanGoal(e.target.value)}
                    placeholder="Goal"
                    className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <select
                  value={planMemberId}
                  onChange={(e) => setPlanMemberId(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm"
                >
                  <option value="">All Members (Gym Template)</option>
                  {memberList.map((m) => (
                    <option key={m.profile.id} value={m.profile.id}>
                      Assign to: {m.profile.full_name}
                    </option>
                  ))}
                </select>
                <input
                  value={planSummary}
                  onChange={(e) => setPlanSummary(e.target.value)}
                  placeholder="Short summary"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm"
                />
                <textarea
                  rows={4}
                  value={planItemsText}
                  onChange={(e) => setPlanItemsText(e.target.value)}
                  placeholder={'One item per line, e.g.\nDay 1: Chest & Triceps 4x10\nDay 2: Back & Biceps 4x10'}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm"
                />
                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#f36100] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#bf4b00]"
                >
                  <Plus className="h-4 w-4" />
                  Publish Plan
                </button>
              </form>
            </div>

            <div className="space-y-4 lg:col-span-7">
              {fitnessPlans.map((plan) => (
                <div key={plan.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-500/15 px-2.5 py-1 text-xs font-semibold text-orange-400 capitalize">
                      {plan.category === 'workout' ? (
                        <Flame className="h-3.5 w-3.5" />
                      ) : (
                        <Apple className="h-3.5 w-3.5" />
                      )}
                      {plan.category} • {plan.goal}
                    </span>
                    <span className="text-xs font-medium text-slate-500">
                      {plan.member ? `Assigned: ${plan.member.full_name}` : 'All Members'}
                    </span>
                  </div>
                  <h3 className="mt-2 text-base font-bold text-slate-900">{plan.title}</h3>
                  <p className="mt-1 text-xs text-slate-500">{plan.summary}</p>
                  <div className="mt-3 space-y-1.5">
                    {plan.items.map((it, idx) => (
                      <div key={idx} className="rounded-xl bg-slate-50 px-3 py-2 text-xs">
                        <span className="font-semibold text-slate-800">{it.label}: </span>
                        <span className="text-slate-600">{it.details}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 7: ENTRIES & DESK QR */}
        {tab === 'entries' && (
          <div className="space-y-6">
            <div className="grid gap-6 md:grid-cols-2">
              <div className="flex flex-col items-center rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
                <h3 className="text-base font-bold text-slate-900">Gym Desk Check-In QR</h3>
                <p className="mt-1 text-xs text-slate-500">
                  Place at the gym entrance. Active members scan it to log daily entry (unlogged users get prompted to log in first).
                </p>
                <div className="mt-5">
                  <QrCodeImage value={deskCheckinUrl} size={200} alt="Infinity Gym Desk Check-In QR" />
                </div>
                <p className="mt-3 break-all text-[11px] text-slate-500">{deskCheckinUrl}</p>
                <button
                  onClick={() => window.print()}
                  className="mt-4 rounded-xl bg-[#f36100] px-4 py-2 text-xs font-semibold text-white hover:bg-[#bf4b00]"
                >
                  Print QR Codes
                </button>
              </div>

              <div className="flex flex-col items-center rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
                <h3 className="text-base font-bold text-slate-900">New Member Registration QR</h3>
                <p className="mt-1 text-xs text-slate-500">
                  Place at reception/posters. New walk-in visitors scan it to directly open the Registration form &amp; UPI payment.
                </p>
                <div className="mt-5">
                  <QrCodeImage value={registerQrUrl} size={200} alt="Infinity Gym Registration QR" />
                </div>
                <p className="mt-3 break-all text-[11px] text-slate-500">{registerQrUrl}</p>
                <button
                  onClick={() => window.print()}
                  className="mt-4 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                >
                  Print Registration QR
                </button>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="text-base font-bold text-slate-900">Recent Gym Entries</h3>
              <div className="mt-3 max-h-96 space-y-2 overflow-y-auto">
                {checkins.length === 0 ? (
                  <p className="text-xs text-slate-500">No entries recorded yet.</p>
                ) : (
                  checkins.map((c) => (
                    <div
                      key={c.id}
                      className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 px-3.5 py-2.5 text-xs"
                    >
                      <div>
                        <div className="font-semibold text-slate-900">
                          {c.profiles?.full_name || 'Member'}
                        </div>
                        <div className="text-slate-500">
                          {new Date(c.checkin_time).toLocaleString()}
                        </div>
                      </div>
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-semibold capitalize ${
                          c.status_at_checkin === 'active'
                            ? 'bg-orange-500/15 text-orange-400'
                            : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        {c.status_at_checkin.replace('_', ' ')}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB: LANDING PAGE CMS */}
        {tab === 'landing' && (
          <LandingCmsEditor initialConfig={landingConfig} />
        )}

        {/* TAB 8: PACKAGES & SETTINGS */}
        {tab === 'settings' && (
          <div className="space-y-6">
            {/* Packages */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="text-base font-bold text-slate-900">Membership Packages</h3>
              <form onSubmit={handleCreatePackage} className="mt-4 grid gap-3 sm:grid-cols-4">
                <input
                  required
                  value={pkgName}
                  onChange={(e) => setPkgName(e.target.value)}
                  placeholder="Package Name"
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm"
                />
                <input
                  required
                  type="number"
                  value={pkgDays}
                  onChange={(e) => setPkgDays(e.target.value)}
                  placeholder="Days"
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm"
                />
                <input
                  required
                  type="number"
                  value={pkgPrice}
                  onChange={(e) => setPkgPrice(e.target.value)}
                  placeholder="Price ₹"
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm"
                />
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#f36100] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#bf4b00]"
                >
                  <Plus className="h-4 w-4" />
                  Add Package
                </button>
              </form>
              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {packages.map((pkg) => (
                  <div
                    key={pkg.id}
                    className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-3.5"
                  >
                    <div>
                      <div className="font-bold text-slate-900">{pkg.name}</div>
                      <div className="text-xs text-slate-500">
                        ₹{pkg.price_inr} • {pkg.duration_days}d
                      </div>
                    </div>
                    <button
                      onClick={() => handleTogglePackage(pkg)}
                      className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                        pkg.is_active
                          ? 'bg-orange-500/25 text-orange-400'
                          : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {pkg.is_active ? 'Active' : 'Hidden'}
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* UPI & WhatsApp Settings */}
            <div className="grid gap-6 md:grid-cols-2">
              <form
                onSubmit={handleSaveSettings}
                className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <h3 className="text-base font-bold text-slate-900">UPI &amp; Admin WhatsApp Settings</h3>
                <div>
                  <label className="block text-xs font-medium text-slate-500">Gym UPI ID</label>
                  <input
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-500">UPI Merchant Name</label>
                  <input
                    value={merchantName}
                    onChange={(e) => setMerchantName(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-500">
                    Admin WhatsApp Number
                  </label>
                  <input
                    value={adminWa}
                    onChange={(e) => setAdminWa(e.target.value)}
                    placeholder="919876543210"
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-500">Desk QR Token</label>
                  <input
                    value={deskToken}
                    onChange={(e) => setDeskToken(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  disabled={savingSettings}
                  className="w-full rounded-xl bg-[#f36100] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#bf4b00] disabled:opacity-50"
                >
                  {savingSettings ? 'Saving...' : 'Save Settings'}
                </button>
              </form>

              <div className="flex flex-col items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 text-center shadow-sm">
                <div className="w-full space-y-2">
                  <h3 className="text-base font-bold text-slate-900">WhatsApp Connection</h3>
                  <p className="text-xs text-slate-500">
                    Link WhatsApp to send auto-reminders &amp; approve payments via{' '}
                    <code className="text-orange-400 font-semibold">APPROVE PAY-XXXX</code>.
                  </p>
                </div>

                {waStatus.connected ? (
                  <div className="my-6 space-y-2">
                    <CheckCircle2 className="mx-auto h-12 w-12 text-orange-600" />
                    <div className="text-sm font-bold text-orange-400">WhatsApp Connected</div>
                    {waStatus.phone && (
                      <div className="text-xs text-slate-500">Phone: +{waStatus.phone}</div>
                    )}
                  </div>
                ) : waStatus.qrDataUrl ? (
                  <div className="my-4 space-y-2">
                    <img
                      src={waStatus.qrDataUrl}
                      alt="WhatsApp Login QR"
                      className="mx-auto h-48 w-48 rounded-xl border border-slate-200 bg-white p-2"
                    />
                    <p className="text-xs text-slate-500">
                      Open WhatsApp → Linked Devices → Scan QR
                    </p>
                  </div>
                ) : (
                  <div className="my-6 text-xs text-slate-500">
                    {waStatus.error
                      ? `Worker offline: ${waStatus.error}`
                      : 'Waiting for WhatsApp worker QR...'}
                  </div>
                )}

                <div className="flex w-full gap-2">
                  <button
                    onClick={() => handleWaAction('reconnect')}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Reconnect
                  </button>
                  <button
                    onClick={() => handleWaAction('logout')}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                  >
                    Unlink
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 9: WHATSAPP HUB (COMPOSER + TEMPLATES + CONNECTION + LOGS) */}
        {tab === 'whatsapp' && (() => {
          const activeCategory =
            WHATSAPP_TEMPLATE_CATEGORIES.find((c) => c.key === waCategory) ||
            WHATSAPP_TEMPLATE_CATEGORIES[0];

          const selectedMember = memberList.find((m) => m.profile.id === waMemberId);
          const selectedLead = leads.find((l) => l.id === waLeadId);

          const targetPhone =
            waRecipientType === 'member'
              ? selectedMember?.profile.phone_whatsapp || ''
              : waRecipientType === 'lead'
                ? selectedLead?.phone || ''
                : waCustomPhone;

          const targetName =
            waRecipientType === 'member'
              ? selectedMember?.profile.full_name || 'Member'
              : waRecipientType === 'lead'
                ? selectedLead?.full_name || 'Friend'
                : 'Member';

          const targetGoal =
            waRecipientType === 'lead' ? selectedLead?.goal || 'Fitness' : 'Fitness';

          const fillTemplate = (tpl: string) =>
            tpl
              .replaceAll('{{name}}', targetName)
              .replaceAll('{{goal}}', targetGoal)
              .replaceAll('{{plan}}', selectedMember?.subscription?.packages?.name || 'Monthly')
              .replaceAll('{{startDate}}', selectedMember?.subscription?.start_date || 'Today')
              .replaceAll('{{expiryDate}}', selectedMember?.subscription?.expiry_date || 'Next Month')
              .replaceAll('{{days}}', '3')
              .replaceAll('{{renewUrl}}', `${appUrl.replace(/\/$/, '')}/dashboard/renew`)
              .replaceAll('{{shortCode}}', 'PAY-1001')
              .replaceAll('{{phone}}', targetPhone)
              .replaceAll('{{amount}}', String(selectedMember?.subscription?.packages?.price_inr || 1000));

          return (
            <div className="space-y-6">
              <div className="grid gap-6 lg:grid-cols-12">
                {/* Composer */}
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-7 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-bold text-slate-900">
                      Send WhatsApp Message (Members &amp; Leads)
                    </h2>
                    <span className="rounded-full bg-orange-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-orange-400">
                      4–12s anti-ban queue
                    </span>
                  </div>

                  {/* Recipient Type */}
                  <div className="grid grid-cols-3 gap-2 rounded-xl bg-slate-100 p-1">
                    {([
                      { key: 'member', label: 'Registered Member' },
                      { key: 'lead', label: 'Lead / Walk-in' },
                      { key: 'custom', label: 'Custom Number' },
                    ] as const).map((opt) => (
                      <button
                        key={opt.key}
                        type="button"
                        onClick={() => setWaRecipientType(opt.key)}
                        className={`rounded-lg py-2 text-xs font-semibold transition ${
                          waRecipientType === opt.key
                            ? 'bg-white text-slate-900 shadow-sm'
                            : 'text-slate-500 hover:text-slate-900'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>

                  {/* Recipient Picker */}
                  {waRecipientType === 'member' && (
                    <select
                      value={waMemberId}
                      onChange={(e) => setWaMemberId(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900"
                    >
                      {memberList.length === 0 ? (
                        <option value="">No registered members yet</option>
                      ) : (
                        memberList.map((m) => (
                          <option key={m.profile.id} value={m.profile.id}>
                            {m.profile.full_name} — {m.profile.phone_whatsapp}
                          </option>
                        ))
                      )}
                    </select>
                  )}

                  {waRecipientType === 'lead' && (
                    <select
                      value={waLeadId}
                      onChange={(e) => setWaLeadId(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900"
                    >
                      {leads.length === 0 ? (
                        <option value="">No leads added yet</option>
                      ) : (
                        leads.map((l) => (
                          <option key={l.id} value={l.id}>
                            {l.full_name} ({l.status}) — {l.phone}
                          </option>
                        ))
                      )}
                    </select>
                  )}

                  {waRecipientType === 'custom' && (
                    <input
                      type="tel"
                      value={waCustomPhone}
                      onChange={(e) => setWaCustomPhone(e.target.value)}
                      placeholder="Enter 10-digit WhatsApp number (e.g. 9876543210)"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900"
                    />
                  )}

                  {/* Template Category & Index */}
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-medium text-slate-500">
                        Template Category
                      </label>
                      <select
                        value={waCategory}
                        onChange={(e) => {
                          const catKey = e.target.value as TemplateCategoryKey;
                          setWaCategory(catKey);
                          setWaTemplateIdx(0);
                          const cat = WHATSAPP_TEMPLATE_CATEGORIES.find((c) => c.key === catKey);
                          if (cat?.templates[0]) setWaMessageText(fillTemplate(cat.templates[0]));
                        }}
                        className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900"
                      >
                        {WHATSAPP_TEMPLATE_CATEGORIES.map((c) => (
                          <option key={c.key} value={c.key}>
                            {c.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-500">
                        Select Template Variation
                      </label>
                      <select
                        value={waTemplateIdx}
                        onChange={(e) => {
                          const idx = Number(e.target.value);
                          setWaTemplateIdx(idx);
                          const tpl = activeCategory.templates[idx];
                          if (tpl) setWaMessageText(fillTemplate(tpl));
                        }}
                        className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900"
                      >
                        {activeCategory.templates.map((_, idx) => (
                          <option key={idx} value={idx}>
                            Template #{idx + 1}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Editable Message Box */}
                  <div>
                    <div className="flex items-center justify-between">
                      <label className="block text-xs font-medium text-slate-500">
                        Message Preview (Editable before sending)
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          const tpl = activeCategory.templates[waTemplateIdx] || activeCategory.templates[0];
                          setWaMessageText(fillTemplate(tpl));
                        }}
                        className="text-xs font-semibold text-orange-600 hover:underline"
                      >
                        Fill with Recipient Details
                      </button>
                    </div>
                    <textarea
                      rows={5}
                      value={waMessageText}
                      onChange={(e) => setWaMessageText(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-900 focus:border-orange-500 focus:bg-white focus:outline-none"
                    />
                  </div>

                  <button
                    type="button"
                    disabled={waSending || !targetPhone || !waMessageText.trim()}
                    onClick={async () => {
                      setWaSending(true);
                      setToast(null);
                      try {
                        const res = await fetch('/api/admin/whatsapp/send', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({
                            phone: targetPhone,
                            message: waMessageText,
                            userId: waRecipientType === 'member' ? waMemberId : null,
                            messageType: waCategory,
                          }),
                        });
                        const data = await res.json().catch(() => ({}));
                        if (!res.ok) throw new Error(data.error || 'Failed to send');
                        setToast(`WhatsApp message sent to ${targetName} (${targetPhone})!`);
                        router.refresh();
                      } catch (err) {
                        setToast(err instanceof Error ? err.message : 'Failed to send');
                      } finally {
                        setWaSending(false);
                      }
                    }}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#f36100] px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#bf4b00] disabled:opacity-50"
                  >
                    {waSending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                    Send WhatsApp Message
                  </button>
                </div>

                {/* Connection Status Card */}
                <div className="flex flex-col items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 text-center shadow-sm lg:col-span-5">
                  <div className="w-full space-y-1.5">
                    <h3 className="text-base font-bold text-slate-900">WhatsApp Connection</h3>
                    <p className="text-xs text-slate-500">
                      Auto-reminders &amp; <code className="font-semibold text-orange-400">APPROVE PAY-XXXX</code> run through this link.
                    </p>
                  </div>

                  {waStatus.connected ? (
                    <div className="my-6 space-y-2">
                      <CheckCircle2 className="mx-auto h-12 w-12 text-orange-600" />
                      <div className="text-sm font-bold text-orange-400">WhatsApp Connected</div>
                      {waStatus.phone && (
                        <div className="text-xs text-slate-500">Phone: +{waStatus.phone}</div>
                      )}
                    </div>
                  ) : waStatus.qrDataUrl ? (
                    <div className="my-4 space-y-2">
                      <img
                        src={waStatus.qrDataUrl}
                        alt="WhatsApp Login QR"
                        className="mx-auto h-48 w-48 rounded-xl border border-slate-200 bg-white p-2"
                      />
                      <p className="text-xs text-slate-500">
                        Open WhatsApp → Linked Devices → Scan QR
                      </p>
                    </div>
                  ) : (
                    <div className="my-6 text-xs text-slate-500">
                      {waStatus.error
                        ? `Worker offline: ${waStatus.error}`
                        : 'Waiting for WhatsApp worker QR...'}
                    </div>
                  )}

                  <div className="flex w-full gap-2">
                    <button
                      onClick={() => handleWaAction('reconnect')}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      Reconnect
                    </button>
                    <button
                      onClick={() => handleWaAction('logout')}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                    >
                      Unlink
                    </button>
                  </div>
                </div>
              </div>

              {/* Template Library Browser */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-base font-bold text-slate-900">
                      Template Library — {activeCategory.label}
                    </h3>
                    <p className="text-xs text-slate-500">
                      Automated notifications pick randomly from these 12 templates. Click any template to edit &amp; send above.
                    </p>
                  </div>
                </div>

                <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                  {activeCategory.templates.map((tpl, idx) => (
                    <div
                      key={idx}
                      className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-xs space-y-3"
                    >
                      <div>
                        <div className="font-bold text-orange-400">Template #{idx + 1}</div>
                        <p className="mt-1 whitespace-pre-line text-slate-700 line-clamp-4">{tpl}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setWaTemplateIdx(idx);
                          setWaMessageText(fillTemplate(tpl));
                        }}
                        className="w-full rounded-lg border border-orange-500/30 bg-white py-1.5 font-semibold text-orange-400 hover:bg-orange-500/15"
                      >
                        Use &amp; Edit Template
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recent WhatsApp Logs */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <h3 className="text-base font-bold text-slate-900">Recent WhatsApp Logs</h3>
                <div className="mt-3 space-y-2">
                  {whatsappLogs.length === 0 ? (
                    <p className="text-xs text-slate-500">No WhatsApp messages logged yet.</p>
                  ) : (
                    whatsappLogs.map((log) => (
                      <div
                        key={log.id}
                        className="flex flex-col gap-1 rounded-xl border border-slate-100 bg-slate-50 px-3.5 py-2.5 text-xs sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="min-w-0">
                          <span className="font-semibold text-slate-900">{log.phone}</span> •{' '}
                          <span className="text-orange-400 font-medium">{log.message_type}</span>
                          <div className="truncate text-slate-500">{log.message_preview}</div>
                        </div>
                        <div className="shrink-0 text-[11px] text-slate-400">
                          {new Date(log.sent_at).toLocaleString()}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          );
        })()}
        </main>
      </div>
    </div>
  );
}
