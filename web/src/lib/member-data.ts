import { redirect } from 'next/navigation';
import { cookies } from 'next/headers';
import { createAdminSupabase, createServerSupabase } from '@/lib/supabase/server';
import { getDemoState, isDemoMode } from '@/lib/demo-store';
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

export interface MemberPortalData {
  profile: Profile;
  subscription: Subscription | null;
  packages: GymPackage[];
  payments: Payment[];
  checkins: Checkin[];
  settings: GymSettings;
  ptAssignments: PtAssignment[];
  fitnessPlans: FitnessPlan[];
}

export async function getMemberPortalData(): Promise<MemberPortalData> {
  if (isDemoMode()) {
    const cookieStore = await cookies();
    const demoUserId = cookieStore.get('infinity_demo_user')?.value;
    const state = getDemoState();
    const profile = state.profiles.find((p) => p.id === demoUserId);
    if (!profile) redirect('/');

    return {
      profile,
      subscription: state.subscriptions.find((s) => s.user_id === profile.id) || null,
      packages: state.packages.filter((p) => p.is_active),
      payments: state.payments.filter((p) => p.user_id === profile.id),
      checkins: state.checkins.filter((c) => c.user_id === profile.id),
      settings: state.settings,
      ptAssignments: state.ptAssignments.filter((pt) => pt.member_id === profile.id),
      fitnessPlans: state.fitnessPlans.filter(
        (pl) => pl.member_id === profile.id || pl.member_id === null
      ),
    };
  }

  const supabase = await createServerSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect('/');

  const adminDb = createAdminSupabase();

  const [
    { data: profile },
    { data: subscription },
    { data: packages },
    { data: payments },
    { data: checkins },
    { data: settings },
    { data: ptAssignments },
    { data: fitnessPlans },
  ] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', user.id).single(),
    supabase.from('subscriptions').select('*, packages(*)').eq('user_id', user.id).maybeSingle(),
    supabase
      .from('packages')
      .select('*')
      .eq('is_active', true)
      .order('duration_days', { ascending: true }),
    supabase
      .from('payments')
      .select('*, packages(*)')
      .eq('user_id', user.id)
      .order('paid_at', { ascending: false })
      .limit(10),
    supabase
      .from('checkins')
      .select('*')
      .eq('user_id', user.id)
      .order('checkin_time', { ascending: false })
      .limit(10),
    supabase.from('gym_settings').select('*').eq('id', 1).single(),
    adminDb
      .from('pt_assignments')
      .select('*, trainer:trainer_id(*)')
      .eq('member_id', user.id)
      .order('updated_at', { ascending: false }),
    adminDb
      .from('fitness_plans')
      .select('*')
      .or(`member_id.eq.${user.id},member_id.is.null`)
      .order('created_at', { ascending: false }),
  ]);

  if (!profile) redirect('/');

  const fallbackSettings: GymSettings = settings || {
    id: 1,
    upi_id: 'infinitygym@upi',
    upi_merchant_name: 'Infinity Gym',
    admin_whatsapp_number: '',
    desk_qr_token: 'infinity-gym-desk-01',
    updated_at: new Date().toISOString(),
  };

  return {
    profile: profile as Profile,
    subscription: (subscription as Subscription) || null,
    packages: (packages as GymPackage[]) || [],
    payments: (payments as Payment[]) || [],
    checkins: (checkins as Checkin[]) || [],
    settings: fallbackSettings,
    ptAssignments: (ptAssignments as PtAssignment[]) || [],
    fitnessPlans: (fitnessPlans as FitnessPlan[]) || [],
  };
}
