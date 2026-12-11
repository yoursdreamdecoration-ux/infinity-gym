import { Dumbbell } from 'lucide-react';

export function PageLoader({ label = 'Loading Infinity Gym...' }: { label?: string }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-white px-4 text-slate-900">
      <div className="relative flex h-20 w-20 items-center justify-center">
        <span className="absolute inset-0 animate-ping rounded-full bg-emerald-400/25" />
        <span className="absolute inset-0 animate-spin rounded-full border-4 border-slate-100 border-t-emerald-600" />
        <div className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-sm">
          <Dumbbell className="h-6 w-6 animate-pulse" />
        </div>
      </div>
      <p className="mt-5 text-sm font-semibold tracking-tight text-slate-700">{label}</p>
      <div className="mt-3 h-1.5 w-40 overflow-hidden rounded-full bg-slate-100">
        <div className="h-full w-1/2 animate-pulse rounded-full bg-emerald-600" />
      </div>
    </div>
  );
}
