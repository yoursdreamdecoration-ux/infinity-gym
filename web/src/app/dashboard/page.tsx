import Link from 'next/link';
import { getMemberPortalData } from '@/lib/member-data';
import { getMembershipStatus } from '@/lib/subscription';
import { MemberShell } from '@/components/MemberShell';
import { ArrowRight, CreditCard, Flame, History, PauseCircle, UserCheck } from 'lucide-react';

export default async function DashboardPage() {
  const { profile, subscription, settings, ptAssignments, payments, checkins, fitnessPlans } =
    await getMemberPortalData();

  const statusInfo = getMembershipStatus(subscription);

  const badgeColors = {
    active: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    grace_period: 'bg-amber-50 text-amber-700 border-amber-200',
    expired: 'bg-rose-50 text-rose-700 border-rose-200',
    pending: 'bg-slate-100 text-slate-600 border-slate-200',
    frozen: 'bg-sky-50 text-sky-700 border-sky-200',
  }[statusInfo.code];

  return (
    <MemberShell profile={profile} settings={settings} title="Membership Overview">
      {/* Membership Status Card */}
      <section className="grid gap-4 sm:grid-cols-3">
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

        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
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
            <UserCheck className="h-5 w-5 text-emerald-600" />
            <h2 className="text-base font-bold text-slate-900">My Personal Training</h2>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {ptAssignments.map((pt) => {
              const pct = Math.min(100, Math.round((pt.used_sessions / pt.total_sessions) * 100));
              return (
                <div key={pt.id} className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="font-semibold text-slate-900">{pt.package_name}</div>
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                      {pt.used_sessions} / {pt.total_sessions} sessions
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    Coach: <span className="font-medium text-slate-700">{pt.trainer?.full_name}</span> ({pt.trainer?.specialty})
                  </p>
                  <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                    <div className="h-full rounded-full bg-emerald-600" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Quick Navigation Cards to Dedicated Pages */}
      <section className="grid gap-4 sm:grid-cols-3">
        <Link
          href="/dashboard/plans"
          className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-emerald-300"
        >
          <div className="flex items-center justify-between">
            <Flame className="h-5 w-5 text-emerald-600" />
            <ArrowRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-emerald-600" />
          </div>
          <h3 className="mt-3 text-sm font-bold text-slate-900">Workout &amp; Diet Plans</h3>
          <p className="mt-1 text-xs text-slate-500">
            {fitnessPlans.length} active plan{fitnessPlans.length === 1 ? '' : 's'} available
          </p>
        </Link>

        <Link
          href="/dashboard/renew"
          className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-emerald-300"
        >
          <div className="flex items-center justify-between">
            <CreditCard className="h-5 w-5 text-emerald-600" />
            <ArrowRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-emerald-600" />
          </div>
          <h3 className="mt-3 text-sm font-bold text-slate-900">Packages &amp; UPI Pay</h3>
          <p className="mt-1 text-xs text-slate-500">
            Browse plans &amp; renew in seconds via QR
          </p>
        </Link>

        <Link
          href="/dashboard/history"
          className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-emerald-300"
        >
          <div className="flex items-center justify-between">
            <History className="h-5 w-5 text-emerald-600" />
            <ArrowRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-emerald-600" />
          </div>
          <h3 className="mt-3 text-sm font-bold text-slate-900">Payments &amp; Entries</h3>
          <p className="mt-1 text-xs text-slate-500">
            {payments.length} payments • {checkins.length} gym entries
          </p>
        </Link>
      </section>
    </MemberShell>
  );
}
