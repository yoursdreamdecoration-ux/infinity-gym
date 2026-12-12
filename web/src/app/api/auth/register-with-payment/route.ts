import { NextResponse } from 'next/server';
import { createAdminSupabase } from '@/lib/supabase/server';
import { generateShortCode } from '@/lib/subscription';
import { validateIndianMobile, validateStrongPassword } from '@/lib/validation';
import { notifyAdminPaymentSubmitted } from '@/lib/whatsapp';
import {
  demoSubmitPayment,
  getDemoState,
  isDemoMode,
} from '@/lib/demo-store';
import { cookies } from 'next/headers';

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const fullName = String(formData.get('fullName') || '').trim();
    const email = String(formData.get('email') || '').trim().toLowerCase();
    const password = String(formData.get('password') || '');
    const rawWhatsapp = String(formData.get('whatsapp') || '');
    const packageId = String(formData.get('packageId') || '').trim();
    const utrNumber = String(formData.get('utrNumber') || '').trim();
    const screenshot = formData.get('screenshot');

    if (!fullName || !email) {
      return NextResponse.json(
        { error: 'Full name and valid email are required.' },
        { status: 400 }
      );
    }

    const mobileCheck = validateIndianMobile(rawWhatsapp);
    if (!mobileCheck.valid) {
      return NextResponse.json({ error: mobileCheck.error }, { status: 400 });
    }

    const passCheck = validateStrongPassword(password);
    if (!passCheck.valid) {
      return NextResponse.json({ error: passCheck.error }, { status: 400 });
    }

    if (!packageId) {
      return NextResponse.json({ error: 'Please select a membership package.' }, { status: 400 });
    }

    if (!(screenshot instanceof File) || screenshot.size === 0) {
      return NextResponse.json(
        { error: 'Payment screenshot is mandatory. Account is only created after payment upload.' },
        { status: 400 }
      );
    }

    const whatsapp = `91${mobileCheck.digits}`;

    // Demo Mode handling
    if (isDemoMode()) {
      const state = getDemoState();
      if (state.profiles.some((p) => p.email.toLowerCase() === email)) {
        return NextResponse.json(
          { error: 'An account with this email already exists. Please log in.' },
          { status: 400 }
        );
      }

      const buf = Buffer.from(await screenshot.arrayBuffer());
      const mime = screenshot.type || 'image/png';
      const screenshotUrl = `data:${mime};base64,${buf.toString('base64')}`;

      const userId = `demo-user-${Date.now()}`;
      const profile = {
        id: userId,
        full_name: fullName,
        email,
        phone_whatsapp: whatsapp,
        role: 'member' as const,
        created_at: new Date().toISOString(),
      };
      state.profiles.push(profile);
      state.subscriptions.push({
        id: `sub-${Date.now()}`,
        user_id: userId,
        package_id: packageId,
        status: 'pending',
        start_date: null,
        expiry_date: null,
        updated_at: new Date().toISOString(),
      });

      const payment = demoSubmitPayment({
        userId,
        packageId,
        utrNumber,
        screenshotUrl,
      });

      const cookieStore = await cookies();
      cookieStore.set('infinity_demo_user', userId, {
        httpOnly: true,
        path: '/',
        sameSite: 'lax',
      });

      return NextResponse.json({ ok: true, payment, userId });
    }

    // Live Supabase Mode
    const adminDb = createAdminSupabase();

    // Verify package exists first before creating any user
    const [{ data: pkg }, { data: settings }] = await Promise.all([
      adminDb.from('packages').select('*').eq('id', packageId).single(),
      adminDb.from('gym_settings').select('*').eq('id', 1).maybeSingle(),
    ]);

    if (!pkg) {
      return NextResponse.json({ error: 'Selected package not found.' }, { status: 404 });
    }

    // Create auth user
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

    try {
      // Upload payment screenshot using admin client
      const ext = screenshot.name.split('.').pop() || 'png';
      const storagePath = `${userId}/${Date.now()}.${ext}`;
      const fileBuffer = Buffer.from(await screenshot.arrayBuffer());

      const { error: uploadErr } = await adminDb.storage
        .from('payment-screenshots')
        .upload(storagePath, fileBuffer, {
          contentType: screenshot.type || 'image/png',
          upsert: true,
        });

      if (uploadErr) {
        throw new Error(`Screenshot upload failed: ${uploadErr.message}`);
      }

      const { data: pub } = adminDb.storage
        .from('payment-screenshots')
        .getPublicUrl(storagePath);
      const screenshotUrl = pub.publicUrl;

      const { error: profileErr } = await adminDb.from('profiles').upsert({
        id: userId,
        full_name: fullName,
        email,
        phone_whatsapp: whatsapp,
        role: 'member',
      });
      if (profileErr) throw new Error(profileErr.message);

      const { error: subErr } = await adminDb.from('subscriptions').upsert(
        {
          user_id: userId,
          package_id: pkg.id,
          status: 'pending',
        },
        { onConflict: 'user_id' }
      );
      if (subErr) throw new Error(subErr.message);

      const shortCode = generateShortCode();
      const { data: payment, error: payErr } = await adminDb
        .from('payments')
        .insert({
          short_code: shortCode,
          user_id: userId,
          package_id: pkg.id,
          amount_inr: pkg.price_inr,
          utr_number: utrNumber || null,
          screenshot_url: screenshotUrl,
          status: 'pending',
        })
        .select()
        .single();

      if (payErr) throw new Error(payErr.message);

      const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://infinity-gym-omega.vercel.app';
      await notifyAdminPaymentSubmitted({
        adminPhone: settings?.admin_whatsapp_number || '',
        shortCode,
        memberName: fullName,
        memberPhone: whatsapp,
        packageName: pkg.name,
        amountInr: pkg.price_inr,
        utrNumber: utrNumber || null,
        screenshotUrl,
        approvalUrl: `${appUrl}/admin?tab=approvals&code=${shortCode}`,
      }).catch(() => null);

      return NextResponse.json({ ok: true, payment, userId });
    } catch (innerErr) {
      // Roll back created auth user so no orphan record remains if payment/upload fails
      await adminDb.auth.admin.deleteUser(userId).catch(() => null);
      throw innerErr;
    }
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Registration with payment failed' },
      { status: 500 }
    );
  }
}
