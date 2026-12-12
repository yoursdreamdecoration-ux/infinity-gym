'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import type { GymPackage } from '@/lib/types';
import {
  getPasswordChecks,
  validateIndianMobile,
  validateStrongPassword,
} from '@/lib/validation';
import { Check, Dumbbell, Eye, EyeOff, Loader2 } from 'lucide-react';

export function AuthCard({
  packages,
  nextPath,
  initialMode = 'login',
}: {
  packages: GymPackage[];
  nextPath?: string;
  initialMode?: 'login' | 'register';
}) {
  const router = useRouter();
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);

  useEffect(() => {
    setMode(initialMode);
    setError(null);
  }, [initialMode]);
  const [fullName, setFullName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [packageId, setPackageId] = useState(packages[0]?.id || '');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const passwordChecks = getPasswordChecks(password);
  const mobileCheck = validateIndianMobile(whatsapp);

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
        let cleanPhone = '';
        if (mode === 'register') {
          if (!mobileCheck.valid) throw new Error(mobileCheck.error);
          const passCheck = validateStrongPassword(password);
          if (!passCheck.valid) throw new Error(passCheck.error);
          cleanPhone = `91${mobileCheck.digits}`;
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

      // Register flow via server route (avoids Supabase client email rate limit)
      if (!mobileCheck.valid) {
        throw new Error(mobileCheck.error);
      }
      const passCheck = validateStrongPassword(password);
      if (!passCheck.valid) {
        throw new Error(passCheck.error);
      }
      const cleanPhone = `91${mobileCheck.digits}`;

      const regRes = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: email.trim(),
          password,
          whatsapp: cleanPhone,
          packageId,
        }),
      });
      const regData = await regRes.json();
      if (!regRes.ok) {
        throw new Error(regData.error || 'Registration failed');
      }

      const { error: signInErr } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
      });
      if (signInErr) throw signInErr;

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
    <div className="w-full max-w-md rounded-2xl border border-white/20 bg-[#0a0a0a]/70 p-6 text-white shadow-[0_24px_64px_rgba(0,0,0,0.7)] backdrop-blur-xl">
      <div className="flex items-center gap-3">
        <img
          src="/infinity-logo.png"
          alt="Infinity Gym"
          className="h-11 w-11 rounded-lg bg-white/95 object-contain p-0.5 shadow-sm"
        />
        <div>
          <h2 className="font-oswald text-xl font-bold uppercase tracking-wider text-white">
            Infinity <span className="text-[#f36100]">Gym</span>
          </h2>
          <p className="text-xs text-white/60">Member Portal &amp; CRM</p>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 rounded-xl border border-white/10 bg-white/5 p-1">
        <button
          type="button"
          onClick={() => {
            setMode('login');
            setError(null);
          }}
          className={`font-oswald rounded-lg py-2 text-sm font-semibold uppercase tracking-wider transition ${
            mode === 'login' ? 'bg-[#f36100] text-white shadow-sm' : 'text-white/60 hover:text-white'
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
          className={`font-oswald rounded-lg py-2 text-sm font-semibold uppercase tracking-wider transition ${
            mode === 'register' ? 'bg-[#f36100] text-white shadow-sm' : 'text-white/60 hover:text-white'
          }`}
        >
          Register (Email)
        </button>
      </div>

      <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
        {mode === 'register' && (
          <>
            <div>
              <label className="block text-xs font-medium text-white/75">Full Name</label>
              <input
                type="text"
                name="fullName"
                autoComplete="name"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Rahul Sharma"
                className="mt-1 w-full rounded-xl border border-white/15 bg-white/10 px-3.5 py-2.5 text-sm text-white placeholder-white/40 focus:border-[#f36100] focus:bg-white/15 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-white/75">
                WhatsApp Number (for reminders &amp; ID activation)
              </label>
              <input
                type="tel"
                name="whatsapp"
                autoComplete="tel"
                inputMode="numeric"
                maxLength={10}
                minLength={10}
                pattern="[6-9][0-9]{9}"
                title="Please enter a valid 10-digit Indian mobile number starting with 6-9"
                required
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value.replace(/\D/g, '').slice(0, 10))}
                placeholder="9876543210 (10 digits)"
                className="mt-1 w-full rounded-xl border border-white/15 bg-white/10 px-3.5 py-2.5 text-sm text-white placeholder-white/40 focus:border-[#f36100] focus:bg-white/15 focus:outline-none"
              />
              {whatsapp.length > 0 && !mobileCheck.valid && (
                <p className="mt-1 text-[11px] text-rose-300">{mobileCheck.error}</p>
              )}
            </div>
          </>
        )}

        <div>
          <label className="block text-xs font-medium text-white/75">Email</label>
          <input
            type="email"
            name="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="mt-1 w-full rounded-xl border border-white/15 bg-white/10 px-3.5 py-2.5 text-sm text-white placeholder-white/40 focus:border-[#f36100] focus:bg-white/15 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-white/75">Password</label>
          <div className="relative mt-1">
            <input
              type={showPassword ? 'text' : 'password'}
              name="password"
              autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
              required
              minLength={mode === 'register' ? 8 : 6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-white/15 bg-white/10 px-3.5 py-2.5 pr-10 text-sm text-white placeholder-white/40 focus:border-[#f36100] focus:bg-white/15 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-white/50 hover:text-white"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {mode === 'register' && (
            <div className="mt-2 grid grid-cols-2 gap-x-2 gap-y-1 text-[11px]">
              {[
                { ok: passwordChecks.minLength, label: '8+ characters' },
                { ok: passwordChecks.hasUpper, label: 'Uppercase (A-Z)' },
                { ok: passwordChecks.hasLower, label: 'Lowercase (a-z)' },
                { ok: passwordChecks.hasNumber, label: 'Number (0-9)' },
                { ok: passwordChecks.hasSpecial, label: 'Special (@#$!)' },
              ].map((rule) => (
                <div
                  key={rule.label}
                  className={`flex items-center gap-1 ${
                    rule.ok ? 'text-orange-400' : 'text-white/45'
                  }`}
                >
                  <Check className="h-3 w-3 shrink-0" />
                  <span>{rule.label}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {mode === 'register' && packages.length > 0 && (
          <div>
            <label className="block text-xs font-medium text-white/75">Select Package</label>
            <select
              value={packageId}
              onChange={(e) => setPackageId(e.target.value)}
              className="mt-1 w-full rounded-xl border border-white/15 bg-[#151515]/90 px-3.5 py-2.5 text-sm text-white focus:border-[#f36100] focus:outline-none"
            >
              {packages.map((pkg) => (
                <option key={pkg.id} value={pkg.id} className="bg-[#151515] text-white">
                  {pkg.name} — ₹{pkg.price_inr} ({pkg.duration_days} days)
                </option>
              ))}
            </select>
          </div>
        )}

        {error && (
          <div className="rounded-xl border border-rose-500/40 bg-rose-500/15 px-3.5 py-2.5 text-sm text-rose-200">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="font-oswald flex w-full items-center justify-center gap-2 rounded-xl bg-[#f36100] px-4 py-3 text-sm font-bold uppercase tracking-wider text-white shadow-sm transition hover:bg-[#bf4b00] disabled:opacity-50"
        >
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          {mode === 'login' ? 'Sign In' : 'Create Account & Proceed to UPI Pay'}
        </button>

        {process.env.NEXT_PUBLIC_DEMO_MODE === 'true' && (
          <div className="space-y-2.5 rounded-xl border border-white/15 bg-white/5 p-3.5 text-xs text-white/75">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-[#f36100]">Quick Demo Access</span>
              <span className="text-[11px] text-white/45">1-click login</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={loading}
                onClick={() => handleDemoQuickLogin('admin@infinitygym.com', 'admin123')}
                className="rounded-lg border border-[#f36100]/50 bg-[#f36100]/15 px-2.5 py-2 text-xs font-semibold text-white transition hover:bg-[#f36100]/30"
              >
                Owner / Admin CRM
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={() => handleDemoQuickLogin('member@infinitygym.com', 'member123')}
                className="rounded-lg border border-white/15 bg-white/10 px-2.5 py-2 text-xs font-semibold text-white transition hover:bg-white/20"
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
