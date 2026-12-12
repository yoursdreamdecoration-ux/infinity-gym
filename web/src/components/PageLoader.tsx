import { Dumbbell } from 'lucide-react';

export function PageLoader({ label = 'Loading Infinity Gym...' }: { label?: string }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#0a0a0a] px-4 text-white">
      <div className="relative flex h-20 w-20 items-center justify-center">
        <span className="absolute inset-0 animate-ping rounded-full bg-[#f36100]/25" />
        <span className="absolute inset-0 animate-spin rounded-full border-4 border-[#252525] border-t-[#f36100]" />
        <div className="relative flex h-12 w-12 items-center justify-center rounded-sm bg-[#f36100] text-white shadow-sm">
          <Dumbbell className="h-6 w-6 animate-pulse" />
        </div>
      </div>
      <p className="font-oswald mt-5 text-sm font-semibold uppercase tracking-wider text-white/80">
        {label}
      </p>
      <div className="mt-3 h-1.5 w-40 overflow-hidden rounded-full bg-[#252525]">
        <div className="h-full w-1/2 animate-pulse rounded-full bg-[#f36100]" />
      </div>
    </div>
  );
}
