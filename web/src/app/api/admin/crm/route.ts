import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getDemoState, isDemoMode } from '@/lib/demo-store';
import { calculateRenewalDates, generateShortCode, toDateOnlyString } from '@/lib/subscription';
import { createServerSupabase, createAdminSupabase } from '@/lib/supabase/server';
import type { ExpenseCategory, LeadStatus } from '@/lib/types';

async function requireAdmin(): Promise<{ ok: boolean; userId?: string }> {
  if (isDemoMode()) {
    const cookieStore = await cookies();
    const demoUserId = cookieStore.get('infinity_demo_user')?.value;
    const state = getDemoState();
    const profile = state.profiles.find((p) => p.id === demoUserId);
    if (!profile || profile.role !== 'admin') return { ok: false };
    return { ok: true, userId: profile.id };
  }

  const supabase = await createServerSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false };
  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single();
  if (profile?.role !== 'admin') return { ok: false };
  return { ok: true, userId: user.id };
}

export async function POST(req: Request) {
  const auth = await requireAdmin();
  if (!auth.ok) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await req.json().catch(() => ({}));
  const action = body.action as string;

  if (isDemoMode()) {
    const state = getDemoState();

    if (action === 'create_member') {
      const fullName = String(body.full_name || '').trim();
      const email = String(body.email || '').trim().toLowerCase();
      const rawPhone = String(body.phone_whatsapp || '').replace(/\D/g, '');
      const phone = rawPhone.length === 10 ? `91${rawPhone}` : rawPhone;
      if (!fullName || !email || phone.length < 10) {
        return NextResponse.json(
          { error: 'Full name, email, and valid 10-digit WhatsApp number are required.' },
          { status: 400 }
        );
      }
      if (state.profiles.some((p) => p.email.toLowerCase() === email)) {
        return NextResponse.json({ error: 'A member with this email already exists.' }, { status: 400 });
      }
      const nowIso = new Date().toISOString();
      const memberPassword = String(body.password || '').trim() || 'Gym@1234';
      const member = {
        id: `demo-member-${Date.now()}`,
        full_name: fullName,
        email,
        phone_whatsapp: phone,
        role: 'member' as const,
        created_at: nowIso,
      };
      state.profiles.unshift(member);

      if (body.package_id) {
        const pkg = state.packages.find((p) => p.id === body.package_id);
        if (pkg) {
          const mode = (['cash', 'card', 'upi'].includes(body.payment_mode) ? body.payment_mode : 'cash') as
            | 'cash'
            | 'card'
            | 'upi';
          const { startDate, expiryDate } = calculateRenewalDates({
            oldExpiryDate: null,
            paidAtIso: nowIso,
            durationDays: pkg.duration_days,
          });
          state.subscriptions.push({
            id: `sub-${Date.now()}`,
            user_id: member.id,
            package_id: pkg.id,
            packages: pkg,
            status: 'active',
            start_date: startDate,
            expiry_date: expiryDate,
            is_frozen: false,
            updated_at: nowIso,
          });
          state.payments.unshift({
            id: `pay-${Date.now()}`,
            short_code: generateShortCode(),
            user_id: member.id,
            package_id: pkg.id,
            amount_inr: pkg.price_inr,
            payment_mode: mode,
            utr_number: `${mode.toUpperCase()}-DESK`,
            screenshot_url: null,
            status: 'approved',
            paid_at: nowIso,
            approved_at: nowIso,
            approved_by: auth.userId || null,
            rejection_reason: null,
            profiles: member,
            packages: pkg,
          });
        }
      }

      return NextResponse.json({ ok: true, member, credentials: { email, password: memberPassword } });
    }

    if (action === 'create_lead') {
      const lead = {
        id: `lead-${Date.now()}`,
        full_name: String(body.full_name || '').trim(),
        phone: String(body.phone || '').trim(),
        source: (body.source || 'Walk-in') as 'Walk-in' | 'Instagram' | 'Referral' | 'Website',
        goal: String(body.goal || 'General Fitness').trim(),
        status: 'new' as LeadStatus,
        follow_up_date: String(body.follow_up_date || toDateOnlyString(new Date())),
        notes: String(body.notes || '').trim(),
        created_at: new Date().toISOString(),
      };
      if (!lead.full_name || !lead.phone) {
        return NextResponse.json({ error: 'Name and phone are required.' }, { status: 400 });
      }
      state.leads.unshift(lead);
      return NextResponse.json({ ok: true, lead });
    }

    if (action === 'update_lead_status') {
      const lead = state.leads.find((l) => l.id === body.id);
      if (!lead) return NextResponse.json({ error: 'Lead not found' }, { status: 404 });
      lead.status = body.status as LeadStatus;
      return NextResponse.json({ ok: true, lead });
    }

    if (action === 'create_trainer') {
      const trainer = {
        id: `trn-${Date.now()}`,
        full_name: String(body.full_name || '').trim(),
        specialty: String(body.specialty || 'Strength & Conditioning').trim(),
        phone: String(body.phone || '').trim(),
        commission_pct: Number(body.commission_pct || 40),
        is_active: true,
        created_at: new Date().toISOString(),
      };
      if (!trainer.full_name || !trainer.phone) {
        return NextResponse.json({ error: 'Trainer name and phone are required.' }, { status: 400 });
      }
      state.trainers.unshift(trainer);
      return NextResponse.json({ ok: true, trainer });
    }

    if (action === 'assign_pt') {
      const member = state.profiles.find((p) => p.id === body.member_id);
      const trainer = state.trainers.find((t) => t.id === body.trainer_id);
      if (!member || !trainer) {
        return NextResponse.json({ error: 'Member and trainer are required.' }, { status: 400 });
      }
      const pt = {
        id: `pt-${Date.now()}`,
        member_id: member.id,
        trainer_id: trainer.id,
        package_name: String(body.package_name || '12-Session PT').trim(),
        total_sessions: Math.max(1, Number(body.total_sessions || 12)),
        used_sessions: 0,
        fee_inr: Math.max(1, Number(body.fee_inr || 5000)),
        updated_at: new Date().toISOString(),
        member,
        trainer,
      };
      state.ptAssignments.unshift(pt);
      return NextResponse.json({ ok: true, pt });
    }

    if (action === 'increment_pt_session') {
      const pt = state.ptAssignments.find((p) => p.id === body.id);
      if (!pt) return NextResponse.json({ error: 'PT assignment not found' }, { status: 404 });
      if (pt.used_sessions < pt.total_sessions) {
        pt.used_sessions += 1;
        pt.updated_at = new Date().toISOString();
      }
      return NextResponse.json({ ok: true, pt });
    }

    if (action === 'create_plan') {
      const member = body.member_id
        ? state.profiles.find((p) => p.id === body.member_id) || null
        : null;
      const rawItems = String(body.items_text || '')
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) => {
          const [label, ...rest] = line.split(':');
          return {
            label: (label || 'Note').trim(),
            details: (rest.join(':') || line).trim(),
          };
        });
      const plan = {
        id: `plan-${Date.now()}`,
        title: String(body.title || '').trim(),
        category: (body.category === 'diet' ? 'diet' : 'workout') as 'workout' | 'diet',
        goal: String(body.goal || 'General Fitness').trim(),
        member_id: member ? member.id : null,
        summary: String(body.summary || '').trim(),
        items: rawItems.length > 0 ? rawItems : [{ label: 'Overview', details: String(body.summary || 'Custom plan') }],
        created_at: new Date().toISOString(),
        member,
      };
      if (!plan.title) {
        return NextResponse.json({ error: 'Plan title is required.' }, { status: 400 });
      }
      state.fitnessPlans.unshift(plan);
      return NextResponse.json({ ok: true, plan });
    }

    if (action === 'create_expense') {
      const expense = {
        id: `exp-${Date.now()}`,
        title: String(body.title || '').trim(),
        category: (body.category || 'Other') as ExpenseCategory,
        amount_inr: Math.max(1, Number(body.amount_inr || 0)),
        expense_date: String(body.expense_date || toDateOnlyString(new Date())),
        notes: String(body.notes || '').trim(),
        created_at: new Date().toISOString(),
      };
      if (!expense.title || expense.amount_inr <= 0) {
        return NextResponse.json({ error: 'Title and valid amount are required.' }, { status: 400 });
      }
      state.expenses.unshift(expense);
      return NextResponse.json({ ok: true, expense });
    }

    if (action === 'toggle_freeze') {
      const sub = state.subscriptions.find((s) => s.user_id === body.user_id);
      if (!sub) {
        return NextResponse.json({ error: 'Member has no active subscription.' }, { status: 404 });
      }
      sub.is_frozen = !sub.is_frozen;
      sub.freeze_reason = sub.is_frozen ? String(body.reason || 'Member requested pause') : null;
      sub.updated_at = new Date().toISOString();
      return NextResponse.json({ ok: true, isFrozen: sub.is_frozen });
    }

    if (action === 'record_manual_payment') {
      const member = state.profiles.find((p) => p.id === body.user_id);
      const pkg = state.packages.find((p) => p.id === body.package_id);
      if (!member || !pkg) {
        return NextResponse.json({ error: 'Member and package are required.' }, { status: 400 });
      }
      const mode = (['cash', 'card', 'upi'].includes(body.payment_mode) ? body.payment_mode : 'cash') as
        | 'cash'
        | 'card'
        | 'upi';
      const nowIso = new Date().toISOString();
      const shortCode = generateShortCode();
      const payment = {
        id: `pay-${Date.now()}`,
        short_code: shortCode,
        user_id: member.id,
        package_id: pkg.id,
        amount_inr: pkg.price_inr,
        payment_mode: mode,
        utr_number: mode === 'cash' ? 'CASH-DESK' : String(body.utr_number || 'CARD-DESK'),
        screenshot_url: null,
        status: 'approved' as const,
        paid_at: nowIso,
        approved_at: nowIso,
        approved_by: auth.userId || null,
        rejection_reason: null,
        profiles: member,
        packages: pkg,
      };
      state.payments.unshift(payment);

      let sub = state.subscriptions.find((s) => s.user_id === member.id);
      const { startDate, expiryDate } = calculateRenewalDates({
        oldExpiryDate: sub?.expiry_date ?? null,
        paidAtIso: nowIso,
        durationDays: pkg.duration_days,
      });
      if (sub) {
        sub.package_id = pkg.id;
        sub.packages = pkg;
        sub.status = 'active';
        sub.start_date = startDate;
        sub.expiry_date = expiryDate;
        sub.is_frozen = false;
        sub.updated_at = nowIso;
      } else {
        sub = {
          id: `sub-${Date.now()}`,
          user_id: member.id,
          package_id: pkg.id,
          packages: pkg,
          status: 'active',
          start_date: startDate,
          expiry_date: expiryDate,
          is_frozen: false,
          updated_at: nowIso,
        };
        state.subscriptions.push(sub);
      }
      return NextResponse.json({ ok: true, payment, expiryDate });
    }

    return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
  }

  // Supabase mode
  const adminDb = createAdminSupabase();
  if (action === 'create_lead') {
    const { data, error } = await adminDb
      .from('leads')
      .insert({
        full_name: body.full_name,
        phone: body.phone,
        source: body.source || 'Walk-in',
        goal: body.goal || 'General Fitness',
        follow_up_date: body.follow_up_date || toDateOnlyString(new Date()),
        notes: body.notes || null,
      })
      .select()
      .single();
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ ok: true, lead: data });
  }
  if (action === 'update_lead_status') {
    const { error } = await adminDb.from('leads').update({ status: body.status }).eq('id', body.id);
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ ok: true });
  }
  if (action === 'create_trainer') {
    const { data, error } = await adminDb
      .from('trainers')
      .insert({
        full_name: body.full_name,
        specialty: body.specialty,
        phone: body.phone,
        commission_pct: Number(body.commission_pct || 40),
      })
      .select()
      .single();
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ ok: true, trainer: data });
  }
  if (action === 'create_expense') {
    const { data, error } = await adminDb
      .from('expenses')
      .insert({
        title: body.title,
        category: body.category || 'Other',
        amount_inr: Number(body.amount_inr),
        expense_date: body.expense_date || toDateOnlyString(new Date()),
        notes: body.notes || null,
      })
      .select()
      .single();
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ ok: true, expense: data });
  }

  if (action === 'create_member') {
    const fullName = String(body.full_name || '').trim();
    const email = String(body.email || '').trim().toLowerCase();
    const rawPhone = String(body.phone_whatsapp || '').replace(/\D/g, '');
    const phone = rawPhone.length === 10 ? `91${rawPhone}` : rawPhone;
    if (!fullName || !email || phone.length < 10) {
      return NextResponse.json(
        { error: 'Full name, email, and valid 10-digit WhatsApp number are required.' },
        { status: 400 }
      );
    }

    const memberPassword = String(body.password || '').trim() || 'Gym@1234';
    if (memberPassword.length < 6) {
      return NextResponse.json({ error: 'Password must be at least 6 characters.' }, { status: 400 });
    }
    const { data: created, error: authErr } = await adminDb.auth.admin.createUser({
      email,
      password: memberPassword,
      email_confirm: true,
      user_metadata: { full_name: fullName, phone_whatsapp: phone },
    });
    if (authErr || !created?.user) {
      return NextResponse.json({ error: authErr?.message || 'Failed to create user' }, { status: 400 });
    }

    const userId = created.user.id;
    const { data: member, error: profErr } = await adminDb
      .from('profiles')
      .upsert({
        id: userId,
        full_name: fullName,
        email,
        phone_whatsapp: phone,
        role: 'member',
      })
      .select()
      .single();
    if (profErr) return NextResponse.json({ error: profErr.message }, { status: 400 });

    if (body.package_id) {
      const { data: pkg } = await adminDb
        .from('packages')
        .select('*')
        .eq('id', body.package_id)
        .single();
      if (pkg) {
        const nowIso = new Date().toISOString();
        const mode = ['cash', 'card', 'upi'].includes(body.payment_mode) ? body.payment_mode : 'cash';
        const { startDate, expiryDate } = calculateRenewalDates({
          oldExpiryDate: null,
          paidAtIso: nowIso,
          durationDays: pkg.duration_days,
        });
        await adminDb.from('subscriptions').upsert(
          {
            user_id: userId,
            package_id: pkg.id,
            status: 'active',
            start_date: startDate,
            expiry_date: expiryDate,
            is_frozen: false,
            updated_at: nowIso,
          },
          { onConflict: 'user_id' }
        );
        await adminDb.from('payments').insert({
          short_code: generateShortCode(),
          user_id: userId,
          package_id: pkg.id,
          amount_inr: pkg.price_inr,
          payment_mode: mode,
          utr_number: `${mode.toUpperCase()}-DESK`,
          status: 'approved',
          paid_at: nowIso,
          approved_at: nowIso,
          approved_by: auth.userId || null,
        });
      }
    }
    return NextResponse.json({ ok: true, member, credentials: { email, password: memberPassword } });
  }

  if (action === 'assign_pt') {
    const { data, error } = await adminDb
      .from('pt_assignments')
      .insert({
        member_id: body.member_id,
        trainer_id: body.trainer_id,
        package_name: String(body.package_name || '12-Session PT').trim(),
        total_sessions: Math.max(1, Number(body.total_sessions || 12)),
        used_sessions: 0,
        fee_inr: Math.max(1, Number(body.fee_inr || 5000)),
      })
      .select()
      .single();
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ ok: true, pt: data });
  }

  if (action === 'increment_pt_session') {
    const { data: pt, error: fetchErr } = await adminDb
      .from('pt_assignments')
      .select('*')
      .eq('id', body.id)
      .single();
    if (fetchErr || !pt) return NextResponse.json({ error: 'PT assignment not found' }, { status: 404 });
    const nextUsed = pt.used_sessions < pt.total_sessions ? pt.used_sessions + 1 : pt.used_sessions;
    const { error } = await adminDb
      .from('pt_assignments')
      .update({ used_sessions: nextUsed, updated_at: new Date().toISOString() })
      .eq('id', body.id);
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ ok: true });
  }

  if (action === 'create_plan') {
    const rawItems = String(body.items_text || '')
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const [label, ...rest] = line.split(':');
        return {
          label: (label || 'Note').trim(),
          details: (rest.join(':') || line).trim(),
        };
      });
    const items =
      rawItems.length > 0
        ? rawItems
        : [{ label: 'Overview', details: String(body.summary || 'Custom plan') }];
    const { data, error } = await adminDb
      .from('fitness_plans')
      .insert({
        title: String(body.title || '').trim(),
        category: body.category === 'diet' ? 'diet' : 'workout',
        goal: String(body.goal || 'General Fitness').trim(),
        member_id: body.member_id || null,
        summary: String(body.summary || '').trim(),
        items,
      })
      .select()
      .single();
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ ok: true, plan: data });
  }

  if (action === 'toggle_freeze') {
    const { data: sub, error: subErr } = await adminDb
      .from('subscriptions')
      .select('*')
      .eq('user_id', body.user_id)
      .single();
    if (subErr || !sub) {
      return NextResponse.json({ error: 'Member has no active subscription.' }, { status: 404 });
    }
    const nextFrozen = !sub.is_frozen;
    const { error } = await adminDb
      .from('subscriptions')
      .update({
        is_frozen: nextFrozen,
        freeze_reason: nextFrozen ? String(body.reason || 'Member requested pause') : null,
        updated_at: new Date().toISOString(),
      })
      .eq('user_id', body.user_id);
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ ok: true, isFrozen: nextFrozen });
  }

  if (action === 'record_manual_payment') {
    const { data: pkg } = await adminDb
      .from('packages')
      .select('*')
      .eq('id', body.package_id)
      .single();
    if (!pkg || !body.user_id) {
      return NextResponse.json({ error: 'Member and package are required.' }, { status: 400 });
    }
    const { data: existingSub } = await adminDb
      .from('subscriptions')
      .select('expiry_date')
      .eq('user_id', body.user_id)
      .maybeSingle();

    const nowIso = new Date().toISOString();
    const mode = ['cash', 'card', 'upi'].includes(body.payment_mode) ? body.payment_mode : 'cash';
    const { startDate, expiryDate } = calculateRenewalDates({
      oldExpiryDate: existingSub?.expiry_date ?? null,
      paidAtIso: nowIso,
      durationDays: pkg.duration_days,
    });

    const { data: payment, error: payErr } = await adminDb
      .from('payments')
      .insert({
        short_code: generateShortCode(),
        user_id: body.user_id,
        package_id: pkg.id,
        amount_inr: pkg.price_inr,
        payment_mode: mode,
        utr_number: mode === 'cash' ? 'CASH-DESK' : String(body.utr_number || 'CARD-DESK'),
        status: 'approved',
        paid_at: nowIso,
        approved_at: nowIso,
        approved_by: auth.userId || null,
      })
      .select()
      .single();
    if (payErr) return NextResponse.json({ error: payErr.message }, { status: 400 });

    const { error: subUpsertErr } = await adminDb.from('subscriptions').upsert(
      {
        user_id: body.user_id,
        package_id: pkg.id,
        status: 'active',
        start_date: startDate,
        expiry_date: expiryDate,
        is_frozen: false,
        updated_at: nowIso,
      },
      { onConflict: 'user_id' }
    );
    if (subUpsertErr) return NextResponse.json({ error: subUpsertErr.message }, { status: 400 });

    return NextResponse.json({ ok: true, payment, expiryDate });
  }

  return NextResponse.json({ error: `Unknown action: ${action}` }, { status: 400 });
}
