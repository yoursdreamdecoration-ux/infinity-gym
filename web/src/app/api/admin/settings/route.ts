import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { createServerSupabase, createAdminSupabase } from '@/lib/supabase/server';
import { getDemoState, isDemoMode } from '@/lib/demo-store';

export async function POST(req: Request) {
  if (isDemoMode()) {
    const cookieStore = await cookies();
    const demoUserId = cookieStore.get('infinity_demo_user')?.value;
    const state = getDemoState();
    if (state.profiles.find((p) => p.id === demoUserId)?.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
    const body = (await req.json().catch(() => ({}))) as {
      upi_id?: string;
      upi_merchant_name?: string;
      admin_whatsapp_number?: string;
      desk_qr_token?: string;
    };
    state.settings = {
      id: 1,
      upi_id: body.upi_id?.trim() || state.settings.upi_id,
      upi_merchant_name: body.upi_merchant_name?.trim() || state.settings.upi_merchant_name,
      admin_whatsapp_number: (body.admin_whatsapp_number || '').replace(/\D/g, ''),
      desk_qr_token: body.desk_qr_token?.trim() || state.settings.desk_qr_token,
      updated_at: new Date().toISOString(),
    };
    return NextResponse.json({ settings: state.settings });
  }

  const supabase = await createServerSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single();
  if (profile?.role !== 'admin') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const body = (await req.json().catch(() => ({}))) as {
    upi_id?: string;
    upi_merchant_name?: string;
    admin_whatsapp_number?: string;
    desk_qr_token?: string;
  };

  const adminDb = createAdminSupabase();
  const { data, error } = await adminDb
    .from('gym_settings')
    .upsert({
      id: 1,
      upi_id: body.upi_id?.trim() || 'infinitygym@upi',
      upi_merchant_name: body.upi_merchant_name?.trim() || 'Infinity Gym',
      admin_whatsapp_number: (body.admin_whatsapp_number || '').replace(/\D/g, ''),
      desk_qr_token: body.desk_qr_token?.trim() || 'infinity-gym-desk-01',
      updated_at: new Date().toISOString(),
    })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ settings: data });
}
