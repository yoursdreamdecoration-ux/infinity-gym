import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { createServerSupabase, createAdminSupabase } from '@/lib/supabase/server';
import { getDemoState, isDemoMode } from '@/lib/demo-store';

async function requireAdmin() {
  if (isDemoMode()) {
    const cookieStore = await cookies();
    const demoUserId = cookieStore.get('infinity_demo_user')?.value;
    return getDemoState().profiles.find((p) => p.id === demoUserId)?.role === 'admin';
  }
  const supabase = await createServerSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return false;
  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single();
  return profile?.role === 'admin';
}

export async function POST(req: Request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  const body = (await req.json().catch(() => ({}))) as {
    name?: string;
    durationDays?: number;
    priceInr?: number;
    description?: string;
  };

  if (!body.name?.trim() || !body.durationDays || !body.priceInr) {
    return NextResponse.json({ error: 'Name, duration, and price are required' }, { status: 400 });
  }

  if (isDemoMode()) {
    const pkg = {
      id: `pkg-${Date.now()}`,
      name: body.name.trim(),
      duration_days: Number(body.durationDays),
      price_inr: Number(body.priceInr),
      description: body.description?.trim() || null,
      is_active: true,
      created_at: new Date().toISOString(),
    };
    getDemoState().packages.push(pkg);
    return NextResponse.json({ package: pkg });
  }

  const adminDb = createAdminSupabase();
  const { data, error } = await adminDb
    .from('packages')
    .insert({
      name: body.name.trim(),
      duration_days: Number(body.durationDays),
      price_inr: Number(body.priceInr),
      description: body.description?.trim() || null,
      is_active: true,
    })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ package: data });
}

export async function PATCH(req: Request) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  const body = (await req.json().catch(() => ({}))) as {
    id?: string;
    name?: string;
    durationDays?: number;
    priceInr?: number;
    isActive?: boolean;
  };

  if (!body.id) {
    return NextResponse.json({ error: 'Package ID is required' }, { status: 400 });
  }

  if (isDemoMode()) {
    const pkg = getDemoState().packages.find((p) => p.id === body.id);
    if (!pkg) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    if (body.name !== undefined) pkg.name = body.name.trim();
    if (body.durationDays !== undefined) pkg.duration_days = Number(body.durationDays);
    if (body.priceInr !== undefined) pkg.price_inr = Number(body.priceInr);
    if (body.isActive !== undefined) pkg.is_active = body.isActive;
    return NextResponse.json({ package: pkg });
  }

  const adminDb = createAdminSupabase();
  const updates: Record<string, unknown> = {};
  if (body.name !== undefined) updates.name = body.name.trim();
  if (body.durationDays !== undefined) updates.duration_days = Number(body.durationDays);
  if (body.priceInr !== undefined) updates.price_inr = Number(body.priceInr);
  if (body.isActive !== undefined) updates.is_active = body.isActive;

  const { data, error } = await adminDb
    .from('packages')
    .update(updates)
    .eq('id', body.id)
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ package: data });
}
