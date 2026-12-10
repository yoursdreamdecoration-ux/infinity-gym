import { redirect } from 'next/navigation';
import { cookies } from 'next/headers';
import { createServerSupabase } from '@/lib/supabase/server';
import { getDemoState, isDemoMode } from '@/lib/demo-store';
import { AuthCard } from '@/components/AuthCard';
import type { GymPackage } from '@/lib/types';
import { CheckCircle2, Dumbbell, QrCode, ShieldCheck, Sparkles } from 'lucide-react';

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;
  const demo = isDemoMode();
  let packages: GymPackage[] = [];

  if (demo) {
    const cookieStore = await cookies();
    const demoUserId = cookieStore.get('infinity_demo_user')?.value;
    const state = getDemoState();
    if (demoUserId) {
      const profile = state.profiles.find((p) => p.id === demoUserId);
      if (profile) {
        if (next) redirect(next);
        if (profile.role === 'admin') redirect('/admin');
        redirect('/dashboard');
      }
    }
    packages = state.packages.filter((p) => p.is_active);
  } else {
    const supabase = await createServerSupabase();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .maybeSingle();

      if (next) redirect(next);
      if (profile?.role === 'admin') redirect('/admin');
      redirect('/dashboard');
    }

    const { data } = await supabase
      .from('packages')
      .select('*')
      .eq('is_active', true)
      .order('duration_days', { ascending: true });
    packages = (data as GymPackage[]) || [];
  }

  return (
    <div className="min-h-screen bg-white text-slate-900">
      {/* Top White Navbar */}
      <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm">
              <Dumbbell className="h-5 w-5" />
            </div>
            <div>
              <span className="text-base font-bold tracking-tight text-slate-900">Infinity Gym</span>
              <span className="ml-2 hidden rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 sm:inline-block">
                CRM &amp; Member Portal
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
            <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-3 py-1">
              <Sparkles className="h-3.5 w-3.5 text-emerald-600" />
              {demo ? 'Live Demo Ready' : 'Cloud Connected'}
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-12">
        <div className="grid items-start gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left Hero + Visuals */}
          <div className="space-y-6 lg:col-span-7">
            <div className="space-y-3">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                <ShieldCheck className="h-3.5 w-3.5" />
                All-in-One Gym CRM &amp; Self Check-In
              </span>
              <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
                Train Hard.{' '}
                <span className="text-emerald-600">Manage Everything</span> in One Clean Place.
              </h1>
              <p className="max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base">
                Dynamic UPI QR renewals, WhatsApp reminders, lead &amp; walk-in pipeline, personal training tracking, workout &amp; diet plans, and owner profit analytics.
              </p>
            </div>

            {/* Hero Illustration */}
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 shadow-sm">
              <img
                src="/images/hero-gym.svg"
                alt="Infinity Gym bright modern studio and live CRM analytics"
                className="h-auto w-full object-cover"
              />
            </div>

            {/* Feature Visual Cards */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
                <img
                  src="/images/personal-training.svg"
                  alt="Personal training and workout splits"
                  className="h-auto w-full rounded-xl object-cover"
                />
              </div>
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
                <img
                  src="/images/gym-facility.svg"
                  alt="Smart QR check-in and UPI renewals"
                  className="h-auto w-full rounded-xl object-cover"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {[
                { icon: QrCode, label: 'Desk QR Check-In' },
                { icon: CheckCircle2, label: 'UPI & Cash Billing' },
                { icon: Dumbbell, label: 'PT, Diet & Leads' },
              ].map((item) => (
                <div
                  key={item.label}
                  className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2.5 text-xs font-semibold text-slate-700"
                >
                  <item.icon className="h-4 w-4 shrink-0 text-emerald-600" />
                  <span>{item.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right Auth Card */}
          <div className="flex justify-center lg:col-span-5 lg:justify-end">
            <AuthCard packages={packages} nextPath={next} />
          </div>
        </div>
      </main>
    </div>
  );
}
