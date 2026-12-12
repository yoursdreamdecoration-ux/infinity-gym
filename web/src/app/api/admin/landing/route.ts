import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { createServerSupabase, createAdminSupabase } from '@/lib/supabase/server';
import { getDemoState, isDemoMode } from '@/lib/demo-store';
import { DEFAULT_LANDING_CONFIG, mergeLandingConfig } from '@/lib/landing-config';
import { getLandingConfig } from '@/lib/landing-server';
import type { LandingPageConfig } from '@/lib/types';

async function requireAdmin() {
  if (isDemoMode()) {
    const cookieStore = await cookies();
    const demoUserId = cookieStore.get('infinity_demo_user')?.value;
    const state = getDemoState();
    const isAdmin = state.profiles.find((p) => p.id === demoUserId)?.role === 'admin';
    return { ok: isAdmin, status: isAdmin ? 200 : 403, error: isAdmin ? '' : 'Forbidden' };
  }

  const supabase = await createServerSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, status: 401, error: 'Unauthorized' };

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single();
  if (profile?.role !== 'admin') {
    return { ok: false, status: 403, error: 'Forbidden' };
  }
  return { ok: true, status: 200, error: '' };
}

export async function GET() {
  const auth = await requireAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  const config = await getLandingConfig();
  return NextResponse.json({ config });
}

export async function PUT(req: Request) {
  const auth = await requireAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = (await req.json().catch(() => ({}))) as {
    config?: Partial<LandingPageConfig>;
    reset?: boolean;
  };

  const nextConfig = body.reset
    ? structuredClone(DEFAULT_LANDING_CONFIG)
    : mergeLandingConfig(body.config);

  if (isDemoMode()) {
    const state = getDemoState();
    state.settings.landing_config = nextConfig;
    state.settings.updated_at = new Date().toISOString();
    return NextResponse.json({ config: nextConfig });
  }

  const adminDb = createAdminSupabase();
  const { error } = await adminDb.from('gym_settings').upsert({
    id: 1,
    landing_config: nextConfig,
    updated_at: new Date().toISOString(),
  });

  if (error) {
    return NextResponse.json(
      {
        error: `${error.message}. Make sure you ran the updated supabase/schema.sql (landing_config column on gym_settings).`,
      },
      { status: 500 }
    );
  }

  return NextResponse.json({ config: nextConfig });
}
