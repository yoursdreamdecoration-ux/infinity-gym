import { redirect } from 'next/navigation';
import { cookies } from 'next/headers';
import { createServerSupabase, createAdminSupabase } from '@/lib/supabase/server';
import { getDemoState, isDemoMode } from '@/lib/demo-store';
import { AdminDashboardClient, type MemberRow } from '@/components/AdminDashboardClient';
import { getLandingConfig } from '@/lib/landing-server';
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
  WhatsappLog,
} from '@/lib/types';

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; code?: string }>;
}) {
  const { tab, code } = await searchParams;

  if (isDemoMode()) {
    const cookieStore = await cookies();
    const demoUserId = cookieStore.get('infinity_demo_user')?.value;
    const state = getDemoState();
    const myProfile = state.profiles.find((p) => p.id === demoUserId);
    if (!myProfile) redirect('/');
    if (myProfile.role !== 'admin') redirect('/dashboard');

    const subByUser = new Map<string, Subscription>();
    for (const s of state.subscriptions) {
      subByUser.set(s.user_id, s);
    }
    const members: MemberRow[] = state.profiles.map((p) => ({
      profile: p,
      subscription: subByUser.get(p.id) || null,
    }));

    return (
      <AdminDashboardClient
        initialTab={tab}
        highlightCode={code}
        pendingPayments={state.payments.filter((p) => p.status === 'pending')}
        recentPayments={state.payments.filter((p) => p.status !== 'pending')}
        members={members}
        checkins={state.checkins}
        packages={state.packages}
        settings={state.settings}
        leads={state.leads}
        trainers={state.trainers}
        ptAssignments={state.ptAssignments}
        fitnessPlans={state.fitnessPlans}
        expenses={state.expenses}
        landingConfig={await getLandingConfig()}
        appUrl={process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}
      />
    );
  }

  const supabase = await createServerSupabase();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/');
  }

  const { data: myProfile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single();

  if (myProfile?.role !== 'admin') {
    redirect('/dashboard');
  }

  const adminDb = createAdminSupabase();

  const [
    { data: pendingPayments },
    { data: recentPayments },
    { data: profiles },
    { data: subscriptions },
    { data: checkins },
    { data: packages },
    { data: settings },
    { data: leads },
    { data: trainers },
    { data: ptAssignments },
    { data: fitnessPlans },
    { data: expenses },
    { data: whatsappLogs },
  ] = await Promise.all([
    adminDb
      .from('payments')
      .select('*, profiles:user_id(*), packages:package_id(*)')
      .eq('status', 'pending')
      .order('paid_at', { ascending: false }),
    adminDb
      .from('payments')
      .select('*, profiles:user_id(*), packages:package_id(*)')
      .neq('status', 'pending')
      .order('approved_at', { ascending: false })
      .limit(20),
    adminDb.from('profiles').select('*').order('created_at', { ascending: false }),
    adminDb.from('subscriptions').select('*, packages(*)'),
    adminDb
      .from('checkins')
      .select('*, profiles:user_id(*)')
      .order('checkin_time', { ascending: false })
      .limit(40),
    adminDb.from('packages').select('*').order('duration_days', { ascending: true }),
    adminDb.from('gym_settings').select('*').eq('id', 1).single(),
    adminDb.from('leads').select('*').order('created_at', { ascending: false }),
    adminDb.from('trainers').select('*').order('created_at', { ascending: false }),
    adminDb.from('pt_assignments').select('*, member:member_id(*), trainer:trainer_id(*)').order('updated_at', { ascending: false }),
    adminDb.from('fitness_plans').select('*, member:member_id(*)').order('created_at', { ascending: false }),
    adminDb.from('expenses').select('*').order('expense_date', { ascending: false }),
    adminDb.from('whatsapp_logs').select('*').order('sent_at', { ascending: false }).limit(25),
  ]);

  const subByUser = new Map<string, Subscription>();
  for (const s of (subscriptions as Subscription[]) || []) {
    subByUser.set(s.user_id, s);
  }

  const members: MemberRow[] = ((profiles as Profile[]) || []).map((p) => ({
    profile: p,
    subscription: subByUser.get(p.id) || null,
  }));

  const fallbackSettings: GymSettings = settings || {
    id: 1,
    upi_id: 'infinitygym@upi',
    upi_merchant_name: 'Infinity Gym',
    admin_whatsapp_number: '',
    desk_qr_token: 'infinity-gym-desk-01',
    updated_at: new Date().toISOString(),
  };

  return (
    <AdminDashboardClient
      initialTab={tab}
      highlightCode={code}
      pendingPayments={(pendingPayments as Payment[]) || []}
      recentPayments={(recentPayments as Payment[]) || []}
      members={members}
      checkins={(checkins as Checkin[]) || []}
      packages={(packages as GymPackage[]) || []}
      settings={fallbackSettings}
      leads={(leads as Lead[]) || []}
      trainers={(trainers as Trainer[]) || []}
      ptAssignments={(ptAssignments as PtAssignment[]) || []}
      fitnessPlans={(fitnessPlans as FitnessPlan[]) || []}
      expenses={(expenses as Expense[]) || []}
      whatsappLogs={(whatsappLogs as WhatsappLog[]) || []}
      landingConfig={await getLandingConfig()}
      appUrl={process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}
    />
  );
}
