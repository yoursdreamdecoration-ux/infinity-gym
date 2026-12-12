import { getMemberPortalData } from '@/lib/member-data';
import { MemberShell } from '@/components/MemberShell';

export default async function MemberHistoryPage() {
  const { profile, settings, payments, checkins } = await getMemberPortalData();

  return (
    <MemberShell profile={profile} settings={settings} title="Payments & Gym Entries">
      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-sm font-bold text-slate-900">Payment History</h2>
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
          <h2 className="text-sm font-bold text-slate-900">Recent Gym Entries</h2>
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
      </div>
    </MemberShell>
  );
}
