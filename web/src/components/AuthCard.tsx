'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import type { GymPackage } from '@/lib/types';
import { Dumbbell, Loader2 } from 'lucide-react';

export function AuthCard({
  packages,
  nextPath,
}: {
  packages: GymPackage[];
  nextPath?: string;
}) {
  const router = useRouter();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [fullName, setFullName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [packageId, setPackageId] = useState(packages[0]?.id || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function normalizePhone(raw: string): string {
    const digits = raw.replace(/\D/g, '');
    if (digits.length === 10) return `91${digits}`;
    return digits;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    if (process.env.NEXT_PUBLIC_DEMO_MODE === 'true') {
      try {
        const cleanPhone = mode === 'register' ? normalizePhone(whatsapp) : '';
        if (mode === 'register' && cleanPhone.length < 10) {
          throw new Error('Please enter a valid 10-digit WhatsApp number.');
        }
        const res = await fetch('/api/demo/auth', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            mode,
            email: email.trim(),
            password,
            fullName: fullName.trim(),
            whatsapp: cleanPhone,
            packageId,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Authentication failed');
        if (nextPath) {
          router.push(nextPath);
        } else if (data.role === 'admin') {
          router.push('/admin');
        } else {
          router.push(`/dashboard?pkg=${encodeURIComponent(data.packageId || packageId)}`);
        }
        router.refresh();
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Authentication failed');
      } finally {
        setLoading(false);
      }
      return;
    }

    const supabase = createClient();

    try {
      if (mode === 'login') {
        const { data, error: signInErr } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (signInErr) throw signInErr;

        const { data: profile } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', data.user.id)
          .maybeSingle();

        if (nextPath) {
          router.push(nextPath);
        } else if (profile?.role === 'admin') {
          router.push('/admin');
        } else {
          router.push('/dashboard');
        }
        router.refresh();
        return;
      }

      // Register flow
      const cleanPhone = normalizePhone(whatsapp);
      if (cleanPhone.length < 10) {
        throw new Error('Please enter a valid 10-digit WhatsApp number.');
      }

      const { data: signUpData, error: signUpErr } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            full_name: fullName.trim(),
            phone_whatsapp: cleanPhone,
          },
        },
      });
      if (signUpErr) throw signUpErr;

      const userId = signUpData.user?.id;
      if (!userId) {
        throw new Error('Check your email to confirm your account, then log in.');
      }

      // Create profile & initial pending subscription
      const { error: profileErr } = await supabase.from('profiles').upsert({
        id: userId,
        full_name: fullName.trim(),
        email: email.trim(),
        phone_whatsapp: cleanPhone,
        role: 'member',
      });
      if (profileErr) throw profileErr;

      if (packageId) {
        await supabase.from('subscriptions').upsert(
          {
            user_id: userId,
            package_id: packageId,
            status: 'pending',
          },
          { onConflict: 'user_id' }
        );
      }

      router.push(nextPath || `/dashboard?pkg=${encodeURIComponent(packageId)}`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed');
    } finally {
      setLoading(false);
    }
  }

  async function handleDemoQuickLogin(demoEmail: string, demoPass: string) {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch('/api/demo/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: 'login', email: demoEmail, password: demoPass }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Demo login failed');
      router.push(data.role === 'admin' ? '/admin' : '/dashboard');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Demo login failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/60">
      <div className="flex items-center gap-2.5">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm">
          <Dumbbell className="h-5 w-5" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-slate-900">Infinity Gym</h2>
          <p className="text-xs text-slate-500">Member Portal &amp; CRM</p>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 rounded-xl bg-slate-100 p-1">
        <button
          type="button"
          onClick={() => {
            setMode('login');
            setError(null);
          }}
          className={`rounded-lg py-2 text-sm font-semibold transition ${
            mode === 'login' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-900'
          }`}
        >
          Login
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('register');
            setError(null);
          }}
          className={`rounded-lg py-2 text-sm font-semibold transition ${
            mode === 'register' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-900'
          }`}
        >
          Register (Email)
        </button>
      </div>

      <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
        {mode === 'register' && (
          <>
            <div>
              <label className="block text-xs font-medium text-slate-600">Full Name</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Rahul Sharma"
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600">
                WhatsApp Number (for reminders &amp; ID activation)
              </label>
              <input
                type="tel"
                required
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                placeholder="9876543210"
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none"
              />
            </div>
          </>
        )}

        <div>
          <label className="block text-xs font-medium text-slate-600">Email</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-600">Password</label>
          <input
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none"
          />
        </div>

        {mode === 'register' && packages.length > 0 && (
          <div>
            <label className="block text-xs font-medium text-slate-600">Select Package</label>
            <select
              value={packageId}
              onChange={(e) => setPackageId(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
            >
              {packages.map((pkg) => (
                <option key={pkg.id} value={pkg.id}>
                  {pkg.name} — ₹{pkg.price_inr} ({pkg.duration_days} days)
                </option>
              ))}
            </select>
          </div>
        )}

        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-50"
        >
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          {mode === 'login' ? 'Sign In' : 'Create Account & Proceed to UPI Pay'}
        </button>

        {process.env.NEXT_PUBLIC_DEMO_MODE === 'true' && (
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-600 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-emerald-700">Quick Demo Access</span>
              <span className="text-[11px] text-slate-400">1-click login</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={loading}
                onClick={() => handleDemoQuickLogin('admin@infinitygym.com', 'admin123')}
                className="rounded-lg border border-emerald-200 bg-white px-2.5 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-50 transition"
              >
                Owner / Admin CRM
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={() => handleDemoQuickLogin('member@infinitygym.com', 'member123')}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition"
              >
                Member Portal
              </button>
            </div>
          </div>
        )}
      </form>
    </div>
  );
}
