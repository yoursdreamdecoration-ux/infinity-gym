'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { getMembershipStatus } from '@/lib/subscription';
import type {
  Checkin,
  FitnessPlan,
  GymPackage,
  GymSettings,
  Payment,
  Profile,
  PtAssignment,
  Subscription,
} from '@/lib/types';
import { UpiPaymentPanel } from './UpiPaymentPanel';
import {
  Apple,
  CreditCard,
  Dumbbell,
  Flame,
  LayoutDashboard,
  LogOut,
  Menu,
  PauseCircle,
  QrCode,
  ShieldCheck,
  UserCheck,
  X,
} from 'lucide-react';

export function MemberDashboardClient({
  profile,
  subscription,
  packages,
  payments,
  checkins,
  settings,
  ptAssignments = [],
  fitnessPlans = [],
  defaultPackageId,
}: {
  profile: Profile;
  subscription: Subscription | null;
  packages: GymPackage[];
  payments: Payment[];
  checkins: Checkin[];
  settings: GymSettings;
  ptAssignments?: PtAssignment[];
  fitnessPlans?: FitnessPlan[];
  defaultPackageId?: string;
}) {
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const statusInfo = getMembershipStatus(subscription);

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

  const badgeColors = {
    active: 'bg-orange-500/15 text-orange-400 border-orange-500/30',
    grace_period: 'bg-amber-50 text-amber-700 border-amber-200',
    expired: 'bg-rose-50 text-rose-700 border-rose-200',
    pending: 'bg-slate-100 text-slate-600 border-slate-200',
    frozen: 'bg-sky-50 text-sky-700 border-sky-200',
  }[statusInfo.code];

  const SidebarContent = (
    <div className="flex h-full flex-col justify-between bg-white p-4">
      <div className="space-y-6">
        <div className="flex items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#f36100] text-white shadow-sm">
              <Dumbbell className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-slate-900">Infinity Gym</div>
              <div className="text-[11px] font-medium text-slate-400">Member Portal</div>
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
          <a
            href="#status"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center gap-2.5 rounded-xl bg-[#f36100] px-3 py-2.5 text-xs font-semibold text-white shadow-sm"
          >
            <LayoutDashboard className="h-4 w-4" />
            <span>Membership</span>
          </a>
          <a
            href="#plans"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 hover:text-slate-900"
          >
            <Flame className="h-4 w-4" />
            <span>Workout &amp; Diet</span>
          </a>
          <a
            href="#renew"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 hover:text-slate-900"
          >
            <CreditCard className="h-4 w-4" />
            <span>Renew via UPI</span>
          </a>
          <Link
            href={`/checkin?token=${encodeURIComponent(settings.desk_qr_token)}`}
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 hover:text-slate-900"
          >
            <QrCode className="h-4 w-4 text-orange-600" />
            <span>Gym Check-In</span>
          </Link>
        </nav>
      </div>

      <div className="space-y-2 border-t border-slate-200 pt-4">
        {profile.role === 'admin' && (
          <Link
            href="/admin"
            className="flex w-full items-center gap-2 rounded-xl border border-orange-500/30 bg-orange-500/15 px-3 py-2 text-xs font-semibold text-orange-400 hover:bg-orange-500/25"
          >
            <ShieldCheck className="h-4 w-4" />
            <span>Admin CRM</span>
          </Link>
        )}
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
    <div className="flex min-h-screen bg-slate-50/50 text-slate-900">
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

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 md:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <h1 className="truncate text-base font-bold text-slate-900 sm:text-lg">
                Welcome, {profile.full_name}
              </h1>
              <p className="truncate text-xs text-slate-500">
                {profile.email} • WhatsApp: {profile.phone_whatsapp}
              </p>
            </div>
          </div>
          <Link
            href={`/checkin?token=${encodeURIComponent(settings.desk_qr_token)}`}
            className="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-[#f36100] px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#bf4b00]"
          >
            <QrCode className="h-4 w-4" />
            Gym Check-In
          </Link>
        </header>

        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:px-6 space-y-6 sm:space-y-8">
          {/* Membership Status Card */}
          <section id="status" className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:col-span-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Subscription Status
              </span>
              <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${badgeColors}`}>
                {statusInfo.label}
              </span>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <div className="text-xs text-slate-500">Current Plan</div>
                <div className="mt-1 text-lg font-bold text-slate-900">
                  {subscription?.packages?.name || 'Not Active Yet'}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Start Date</div>
                <div className="mt-1 text-base font-semibold text-slate-800">
                  {subscription?.start_date || '—'}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Expiry Date</div>
                <div className="mt-1 text-base font-semibold text-slate-800">
                  {subscription?.expiry_date || '—'}
                </div>
              </div>
            </div>

            {statusInfo.code === 'grace_period' && (
              <p className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs text-amber-800">
                Your plan expired recently. Renew within 7 days of expiry so your new plan continues seamlessly from {subscription?.expiry_date}!
              </p>
            )}
            {statusInfo.code === 'frozen' && (
              <p className="mt-4 flex items-center gap-2 rounded-xl border border-sky-200 bg-sky-50 px-3.5 py-2 text-xs text-sky-800">
                <PauseCircle className="h-4 w-4 shrink-0" />
                Your membership is currently frozen ({subscription?.freeze_reason || 'Paused'}). Contact front desk to resume.
              </p>
            )}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm flex flex-col justify-between">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Days Remaining
              </div>
              <div className="mt-2 text-4xl font-extrabold text-slate-900">
                {statusInfo.daysRemaining === null
                  ? '—'
                  : statusInfo.daysRemaining >= 0
                    ? statusInfo.daysRemaining
                    : 0}
              </div>
            </div>
            <p className="mt-3 text-xs text-slate-500">
              Daily WhatsApp reminders start 5 days before expiry.
            </p>
          </div>
        </section>

        {/* Personal Training Progress */}
        {ptAssignments.length > 0 && (
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-2">
              <UserCheck className="h-5 w-5 text-orange-600" />
              <h2 className="text-base font-bold text-slate-900">My Personal Training</h2>
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {ptAssignments.map((pt) => {
                const pct = Math.min(100, Math.round((pt.used_sessions / pt.total_sessions) * 100));
                return (
                  <div key={pt.id} className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                    <div className="flex items-center justify-between gap-2">
                      <div className="font-semibold text-slate-900">{pt.package_name}</div>
                      <span className="rounded-full bg-orange-500/15 px-2.5 py-0.5 text-xs font-semibold text-orange-400">
                        {pt.used_sessions} / {pt.total_sessions} sessions
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      Coach: <span className="font-medium text-slate-700">{pt.trainer?.full_name}</span> ({pt.trainer?.specialty})
                    </p>
                    <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                      <div className="h-full rounded-full bg-[#f36100]" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Workout & Diet Plans */}
        {fitnessPlans.length > 0 && (
          <section id="plans" className="space-y-3">
            <h2 className="text-base font-bold text-slate-900">Workout &amp; Diet Plans</h2>
            <div className="grid gap-4 md:grid-cols-2">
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
                    <span className="text-[11px] font-medium text-slate-400">
                      {plan.member_id ? 'Personal Plan' : 'Gym Template'}
                    </span>
                  </div>
                  <h3 className="mt-2.5 text-base font-bold text-slate-900">{plan.title}</h3>
                  <p className="mt-1 text-xs text-slate-500">{plan.summary}</p>
                  <div className="mt-3 space-y-2">
                    {plan.items.map((item, idx) => (
                      <div key={idx} className="rounded-xl border border-slate-100 bg-slate-50 px-3 py-2 text-xs">
                        <span className="font-semibold text-slate-800">{item.label}: </span>
                        <span className="text-slate-600">{item.details}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* UPI Payment / Renewal Panel */}
        <div id="renew">
          <UpiPaymentPanel
            packages={packages}
            settings={settings}
            userId={profile.id}
            defaultPackageId={defaultPackageId || subscription?.package_id}
            onSubmitted={() => router.refresh()}
          />
        </div>

        {/* History Tables */}
        <section className="grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="text-sm font-bold text-slate-900">Recent Payments</h3>
            <div className="mt-3 space-y-2.5">
              {payments.length === 0 ? (
                <p className="text-xs text-slate-500">No payments submitted yet.</p>
              ) : (
                payments.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 px-3.5 py-2.5 text-xs"
                  >
                    <div>
                      <div className="font-semibold text-slate-900">
                        {p.short_code} • ₹{p.amount_inr}
                      </div>
                      <div className="text-slate-500">
                        {p.packages?.name} • {new Date(p.paid_at).toLocaleDateString()}
                      </div>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-semibold capitalize ${
                        p.status === 'approved'
                          ? 'bg-orange-500/15 text-orange-400'
                          : p.status === 'rejected'
                            ? 'bg-rose-50 text-rose-700'
                            : 'bg-amber-50 text-amber-700'
                      }`}
                    >
                      {p.status}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="text-sm font-bold text-slate-900">Recent Gym Entries</h3>
            <div className="mt-3 space-y-2.5">
              {checkins.length === 0 ? (
                <p className="text-xs text-slate-500">
                  No entries yet. Scan the Gym Desk QR code at the entrance!
                </p>
              ) : (
                checkins.map((c) => (
                  <div
                    key={c.id}
                    className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 px-3.5 py-2.5 text-xs"
                  >
                    <div className="text-slate-700">
                      {new Date(c.checkin_time).toLocaleString()}
                    </div>
                    <span className="rounded-full bg-orange-500/15 px-2.5 py-0.5 font-semibold text-orange-400 capitalize">
                      {c.status_at_checkin.replace('_', ' ')}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>
        </main>
      </div>
    </div>
  );
}
