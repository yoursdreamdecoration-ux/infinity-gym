import { getMemberPortalData } from '@/lib/member-data';
import { MemberShell } from '@/components/MemberShell';
import { Apple, Flame } from 'lucide-react';

export default async function MemberPlansPage() {
  const { profile, settings, fitnessPlans } = await getMemberPortalData();

  return (
    <MemberShell profile={profile} settings={settings} title="Workout & Diet Plans">
      {fitnessPlans.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 shadow-sm">
          No workout or diet plans assigned yet. Ask your coach to publish a plan for you!
        </div>
      ) : (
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
              <h2 className="mt-2.5 text-base font-bold text-slate-900">{plan.title}</h2>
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
      )}
    </MemberShell>
  );
}
