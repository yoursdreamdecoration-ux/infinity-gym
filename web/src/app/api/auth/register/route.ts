import { NextResponse } from 'next/server';
import { createAdminSupabase } from '@/lib/supabase/server';
import { validateIndianMobile, validateStrongPassword } from '@/lib/validation';

export async function POST(req: Request) {
  try {
    const body = (await req.json().catch(() => ({}))) as {
      fullName?: string;
      email?: string;
      password?: string;
      whatsapp?: string;
      packageId?: string;
    };

    const fullName = (body.fullName || '').trim();
    const email = (body.email || '').trim().toLowerCase();
    const password = body.password || '';
    const packageId = body.packageId || '';

    if (!fullName || !email) {
      return NextResponse.json(
        { error: 'Full name and valid email are required.' },
        { status: 400 }
      );
    }

    const mobileCheck = validateIndianMobile(body.whatsapp || '');
    if (!mobileCheck.valid) {
      return NextResponse.json({ error: mobileCheck.error }, { status: 400 });
    }

    const passCheck = validateStrongPassword(password);
    if (!passCheck.valid) {
      return NextResponse.json({ error: passCheck.error }, { status: 400 });
    }

    const whatsapp = `91${mobileCheck.digits}`;

    const adminDb = createAdminSupabase();

    // Create user with email_confirm: true so Supabase does not hit the built-in email rate limit
    const { data: created, error: createErr } = await adminDb.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: {
        full_name: fullName,
        phone_whatsapp: whatsapp,
      },
    });

    if (createErr) {
      const msg = createErr.message || 'Registration failed';
      if (/already/i.test(msg)) {
        return NextResponse.json(
          { error: 'An account with this email already exists. Please log in.' },
          { status: 400 }
        );
      }
      return NextResponse.json({ error: msg }, { status: 400 });
    }

    const userId = created.user?.id;
    if (!userId) {
      return NextResponse.json({ error: 'Failed to create user account.' }, { status: 500 });
    }

    const { error: profileErr } = await adminDb.from('profiles').upsert({
      id: userId,
      full_name: fullName,
      email,
      phone_whatsapp: whatsapp,
      role: 'member',
    });

    if (profileErr) {
      return NextResponse.json({ error: profileErr.message }, { status: 500 });
    }

    if (packageId) {
      await adminDb.from('subscriptions').upsert(
        {
          user_id: userId,
          package_id: packageId,
          status: 'pending',
        },
        { onConflict: 'user_id' }
      );
    }

    return NextResponse.json({ ok: true, userId });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Registration failed' },
      { status: 500 }
    );
  }
}
