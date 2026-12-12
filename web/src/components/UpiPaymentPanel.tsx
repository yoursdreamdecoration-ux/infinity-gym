'use client';

import { useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { buildUpiUri } from '@/lib/subscription';
import type { GymPackage, GymSettings } from '@/lib/types';
import { QrCodeImage } from './QrCodeImage';
import { CheckCircle2, Upload, Loader2, Sparkles, X } from 'lucide-react';

export function UpiPaymentPanel({
  packages,
  settings,
  userId,
  defaultPackageId,
  onSubmitted,
}: {
  packages: GymPackage[];
  settings: GymSettings;
  userId: string;
  defaultPackageId?: string | null;
  onSubmitted?: () => void;
}) {
  const [selectedId, setSelectedId] = useState<string>(
    defaultPackageId || packages[0]?.id || ''
  );
  const [utrNumber, setUtrNumber] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [submittedModal, setSubmittedModal] = useState<{
    shortCode: string;
    amountInr: number;
    packageName: string;
  } | null>(null);

  const selectedPkg = packages.find((p) => p.id === selectedId) || packages[0];
  if (!selectedPkg) {
    return <p className="text-sm text-zinc-400">No active packages available.</p>;
  }

  const upiUri = buildUpiUri({
    upiId: settings.upi_id,
    merchantName: settings.upi_merchant_name,
    amountInr: selectedPkg.price_inr,
    shortCode: 'INFINITY',
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);

    if (!file) {
      setMessage({
        type: 'err',
        text: 'Payment screenshot is mandatory. Please upload your UPI payment screenshot.',
      });
      return;
    }

    setSubmitting(true);
    try {
      let screenshotUrl: string | undefined;

      if (process.env.NEXT_PUBLIC_DEMO_MODE === 'true') {
        screenshotUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result || ''));
          reader.onerror = () => reject(new Error('Failed to read screenshot file'));
          reader.readAsDataURL(file);
        });
      } else {
        const supabase = createClient();
        const ext = file.name.split('.').pop() || 'png';
        const path = `${userId}/${Date.now()}.${ext}`;
        const { error: uploadErr } = await supabase.storage
          .from('payment-screenshots')
          .upload(path, file, { upsert: true });

        if (uploadErr) {
          throw new Error(`Screenshot upload failed: ${uploadErr.message}`);
        }
        const { data: pub } = supabase.storage
          .from('payment-screenshots')
          .getPublicUrl(path);
        screenshotUrl = pub.publicUrl;
      }

      const res = await fetch('/api/payments/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          packageId: selectedPkg.id,
          utrNumber: utrNumber.trim(),
          screenshotUrl,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to submit payment');
      }

      setUtrNumber('');
      setFile(null);
      setMessage(null);
      setSubmittedModal({
        shortCode: data.payment.short_code,
        amountInr: selectedPkg.price_inr,
        packageName: selectedPkg.name,
      });
      onSubmitted?.();
    } catch (err) {
      setMessage({
        type: 'err',
        text: err instanceof Error ? err.message : 'Something went wrong',
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm">
      <h2 className="text-lg font-bold text-slate-900">Select Package &amp; Pay via UPI</h2>
      <p className="mt-1 text-sm text-slate-500">
        The QR code updates automatically with the exact amount for your chosen plan.
      </p>

      <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {packages.map((pkg) => {
          const active = pkg.id === selectedPkg.id;
          return (
            <button
              key={pkg.id}
              type="button"
              onClick={() => setSelectedId(pkg.id)}
              className={`rounded-xl border p-4 text-left transition ${
                active
                  ? 'border-orange-600 bg-orange-500/15 ring-1 ring-orange-600'
                  : 'border-slate-200 bg-slate-50/70 hover:border-slate-300'
              }`}
            >
              <div className="text-sm font-semibold text-slate-800">{pkg.name}</div>
              <div className="mt-1 text-2xl font-bold text-slate-900">₹{pkg.price_inr}</div>
              <div className="mt-1 text-xs text-slate-500">{pkg.duration_days} Days</div>
            </button>
          );
        })}
      </div>

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-slate-50 p-5">
          <QrCodeImage value={upiUri} size={200} alt={`UPI QR for ₹${selectedPkg.price_inr}`} />
          <div className="mt-3 text-center">
            <p className="text-sm font-semibold text-slate-900">
              Scan to Pay ₹{selectedPkg.price_inr}
            </p>
            <p className="text-xs text-slate-500">UPI ID: {settings.upi_id}</p>
            <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
              <a
                href={upiUri.replace('upi://pay', 'tez://upi/pay')}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-800 hover:border-orange-500"
              >
                GPay
              </a>
              <a
                href={upiUri.replace('upi://pay', 'phonepe://pay')}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-800 hover:border-orange-500"
              >
                PhonePe
              </a>
              <a
                href={upiUri.replace('upi://pay', 'paytmmp://pay')}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-800 hover:border-orange-500"
              >
                Paytm
              </a>
              <a
                href={upiUri}
                className="rounded-lg bg-[#f36100] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-[#bf4b00]"
              >
                Any UPI App
              </a>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col justify-between space-y-4">
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
                Payment Screenshot <span className="text-rose-600">* (Required)</span>
              </label>
              <label className="mt-1.5 flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-3.5 py-3 text-sm text-slate-600 hover:border-orange-500">
                <Upload className="h-4 w-4 text-orange-600" />
                <span className="truncate">
                  {file ? file.name : 'Upload payment screenshot (PNG/JPG) *'}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  required
                  className="hidden"
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                />
              </label>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
                12-Digit UTR / Transaction ID <span className="text-slate-400">(Optional)</span>
              </label>
              <input
                type="text"
                value={utrNumber}
                onChange={(e) => setUtrNumber(e.target.value)}
                placeholder="e.g. 432198765432 (optional)"
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:border-orange-500 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {message && (
            <div
              className={`rounded-xl px-3.5 py-2.5 text-sm ${
                message.type === 'ok'
                  ? 'bg-orange-500/15 text-orange-400 border border-orange-500/30'
                  : 'bg-rose-50 text-rose-700 border border-rose-200'
              }`}
            >
              {message.text}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#f36100] px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#bf4b00] disabled:opacity-50"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Sending to Admin...
              </>
            ) : (
              <>
                <CheckCircle2 className="h-4 w-4" />
                I Have Paid ₹{selectedPkg.price_inr}
              </>
            )}
          </button>
        </form>
      </div>

      {/* Centered Animated Payment Submitted Modal */}
      {submittedModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4"
          onClick={() => setSubmittedModal(null)}
        >
          <div
            className="animate-pop-in relative w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 text-center shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSubmittedModal(null)}
              aria-label="Close popup"
              className="absolute right-4 top-4 rounded-full p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="relative mx-auto flex h-20 w-20 items-center justify-center">
              <span className="absolute inset-0 animate-ping rounded-full bg-orange-400/30" />
              <div className="relative flex h-16 w-16 items-center justify-center rounded-full bg-orange-500/15 border border-orange-500/30">
                <CheckCircle2 className="h-9 w-9 text-orange-600" />
              </div>
            </div>

            <div className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-orange-500/15 px-3 py-1 text-xs font-bold text-orange-400">
              <Sparkles className="h-3.5 w-3.5" />
              {submittedModal.shortCode}
            </div>

            <h3 className="mt-3 text-xl font-extrabold text-slate-900">
              Payment Submitted!
            </h3>
            <p className="mt-1.5 text-sm text-slate-600">
              <span className="font-semibold text-slate-900">
                ₹{submittedModal.amountInr} ({submittedModal.packageName})
              </span>{' '}
              has been sent to the Admin for approval.
            </p>
            <p className="mt-2 rounded-xl border border-slate-100 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-500">
              You&apos;ll get an instant WhatsApp confirmation as soon as the admin approves your payment.
            </p>

            <div className="mt-6 grid grid-cols-2 gap-2.5">
              <Link
                href="/dashboard/history"
                onClick={() => setSubmittedModal(null)}
                className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
              >
                View History
              </Link>
              <button
                type="button"
                onClick={() => setSubmittedModal(null)}
                className="inline-flex items-center justify-center rounded-xl bg-[#f36100] px-4 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-[#bf4b00]"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
