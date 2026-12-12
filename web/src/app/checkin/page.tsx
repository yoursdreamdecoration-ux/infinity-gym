'use client';

import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { CheckCircle2, Loader2, XCircle, ArrowLeft } from 'lucide-react';

function CheckinContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('token') || '';

  const [state, setState] = useState<'loading' | 'success' | 'denied' | 'error'>('loading');
  const [info, setInfo] = useState<{
    memberName?: string;
    packageName?: string;
    expiryDate?: string | null;
    message?: string;
    isGrace?: boolean;
  }>({});

  useEffect(() => {
    let active = true;

    async function runCheckin() {
      if (process.env.NEXT_PUBLIC_DEMO_MODE !== 'true') {
        const supabase = createClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (!user) {
          const nextUrl = `/checkin${token ? `?token=${encodeURIComponent(token)}` : ''}`;
          router.replace(`/?next=${encodeURIComponent(nextUrl)}`);
          return;
        }
      }

      const res = await fetch('/api/checkin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token }),
      });

      if (res.status === 401) {
        const nextUrl = `/checkin${token ? `?token=${encodeURIComponent(token)}` : ''}`;
        router.replace(`/?next=${encodeURIComponent(nextUrl)}`);
        return;
      }

      const data = await res.json().catch(() => ({}));
      if (!active) return;

      if (res.ok && data.allowed) {
        setState('success');
        setInfo({
          memberName: data.memberName,
          packageName: data.packageName,
          expiryDate: data.expiryDate,
          isGrace: data.status?.code === 'grace_period',
        });
      } else if (res.status === 403) {
        setState('denied');
        setInfo({
          memberName: data.memberName,
          expiryDate: data.expiryDate,
          message: data.message,
        });
      } else {
        setState('error');
        setInfo({ message: data.error || 'Unable to verify desk QR code.' });
      }
    }

    runCheckin();
    return () => {
      active = false;
    };
  }, [token, router]);

  return (
    <main className="portal-theme flex min-h-screen items-center justify-center bg-[#0a0a0a] px-4 text-white">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-xl shadow-slate-200/60">
        {state === 'loading' && (
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="h-10 w-10 animate-spin text-orange-600" />
            <p className="text-sm text-slate-600">Logging your Infinity Gym entry...</p>
          </div>
        )}

        {state === 'success' && (
          <div className="space-y-4">
            <CheckCircle2 className="mx-auto h-16 w-16 text-orange-600" />
            <h1 className="text-2xl font-bold text-slate-900">Entry Logged!</h1>
            <p className="text-sm text-slate-600">
              Welcome, <span className="font-semibold text-slate-900">{info.memberName}</span>
            </p>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-600 space-y-1">
              <div>
                Plan: <span className="text-slate-900 font-semibold">{info.packageName}</span>
              </div>
              <div>
                Valid Until: <span className="text-slate-900 font-semibold">{info.expiryDate}</span>
              </div>
            </div>
            {info.isGrace && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
                Reminder: You are in your 7-day grace period. Renew soon to continue from your expiry date!
              </div>
            )}
            <Link
              href="/dashboard"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#f36100] px-4 py-3 text-sm font-semibold text-white hover:bg-[#bf4b00]"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Dashboard
            </Link>
          </div>
        )}

        {(state === 'denied' || state === 'error') && (
          <div className="space-y-4">
            <XCircle className="mx-auto h-16 w-16 text-rose-500" />
            <h1 className="text-2xl font-bold text-slate-900">
              {state === 'denied' ? 'Check-In Blocked' : 'Check-In Error'}
            </h1>
            <p className="text-sm text-slate-600">{info.message}</p>
            <div className="flex flex-col gap-2.5">
              <Link
                href="/dashboard/renew"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#f36100] px-4 py-3 text-sm font-semibold text-white hover:bg-[#bf4b00]"
              >
                Renew / View Packages
              </Link>
              <Link
                href="/dashboard"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to Dashboard
              </Link>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

export default function CheckinPage() {
  return (
    <Suspense
      fallback={
        <main className="portal-theme flex min-h-screen items-center justify-center bg-[#0a0a0a] text-white">
          <Loader2 className="h-8 w-8 animate-spin text-orange-400" />
        </main>
      }
    >
      <CheckinContent />
    </Suspense>
  );
}
