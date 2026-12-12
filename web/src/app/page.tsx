import { redirect } from 'next/navigation';
import { cookies } from 'next/headers';
import { createServerSupabase } from '@/lib/supabase/server';
import { getDemoState, isDemoMode } from '@/lib/demo-store';
import { getLandingConfig } from '@/lib/landing-server';
import { GymLifeLanding } from '@/components/GymLifeLanding';
import type { GymPackage } from '@/lib/types';

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; preview?: string; register?: string }>;
}) {
  const { next, preview, register } = await searchParams;
  const demo = isDemoMode();
  let packages: GymPackage[] = [];

  if (demo) {
    const cookieStore = await cookies();
    const demoUserId = cookieStore.get('infinity_demo_user')?.value;
    const state = getDemoState();
    if (demoUserId && preview !== '1') {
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

    if (user && preview !== '1') {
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

  const landingConfig = await getLandingConfig();

  return (
    <GymLifeLanding
      config={landingConfig}
      packages={packages}
      isDemo={demo}
      nextPath={next}
      initialAuthOpen={Boolean(next || register === '1')}
      initialAuthMode={register === '1' ? 'register' : 'login'}
    />
  );
}
