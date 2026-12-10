import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getDemoState, isDemoMode } from '@/lib/demo-store';

export async function POST(req: Request) {
  if (!isDemoMode()) {
    return NextResponse.json({ error: 'Demo mode disabled' }, { status: 404 });
  }

  const body = (await req.json().catch(() => ({}))) as {
    mode?: 'login' | 'register' | 'logout';
    email?: string;
    password?: string;
    fullName?: string;
    whatsapp?: string;
    packageId?: string;
  };

  const cookieStore = await cookies();

  if (body.mode === 'logout') {
    cookieStore.delete('infinity_demo_user');
    return NextResponse.json({ ok: true });
  }

  const state = getDemoState();
  const email = (body.email || '').trim().toLowerCase();

  if (body.mode === 'login') {
    if (email === 'admin@infinitygym.com' && body.password === 'admin123') {
      cookieStore.set('infinity_demo_user', 'demo-admin-1', { path: '/' });
      return NextResponse.json({ role: 'admin' });
    }
    if (email === 'member@infinitygym.com' && body.password === 'member123') {
      cookieStore.set('infinity_demo_user', 'demo-member-1', { path: '/' });
      return NextResponse.json({ role: 'member' });
    }
    const existing = state.profiles.find((p) => p.email.toLowerCase() === email);
    if (existing) {
      cookieStore.set('infinity_demo_user', existing.id, { path: '/' });
      return NextResponse.json({ role: existing.role });
    }
    return NextResponse.json({ error: 'Invalid login credentials' }, { status: 401 });
  }

  // Register
  const newId = `demo-user-${Date.now()}`;
  const profile = {
    id: newId,
    full_name: body.fullName?.trim() || 'New Member',
    email,
    phone_whatsapp: (body.whatsapp || '').replace(/\D/g, '') || '919800000000',
    role: 'member' as const,
    created_at: new Date().toISOString(),
  };
  state.profiles.unshift(profile);

  const pkg = state.packages.find((p) => p.id === body.packageId) || state.packages[0];
  state.subscriptions.push({
    id: `sub-${Date.now()}`,
    user_id: newId,
    package_id: pkg.id,
    packages: pkg,
    status: 'pending',
    start_date: null,
    expiry_date: null,
    updated_at: new Date().toISOString(),
  });

  cookieStore.set('infinity_demo_user', newId, { path: '/' });
  return NextResponse.json({ role: 'member', packageId: pkg.id });
}
