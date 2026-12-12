import { createServerSupabase } from '@/lib/supabase/server';
import { getDemoState, isDemoMode } from '@/lib/demo-store';
import { DEFAULT_LANDING_CONFIG, mergeLandingConfig } from '@/lib/landing-config';
import type { LandingPageConfig } from '@/lib/types';

export async function getLandingConfig(): Promise<LandingPageConfig> {
  if (isDemoMode()) {
    const state = getDemoState();
    return mergeLandingConfig(state.settings.landing_config);
  }

  try {
    const supabase = await createServerSupabase();
    const { data, error } = await supabase
      .from('gym_settings')
      .select('landing_config')
      .eq('id', 1)
      .maybeSingle();

    if (error || !data) {
      return DEFAULT_LANDING_CONFIG;
    }

    const row = data as { landing_config?: Partial<LandingPageConfig> | null };
    return mergeLandingConfig(row.landing_config);
  } catch {
    return DEFAULT_LANDING_CONFIG;
  }
}
