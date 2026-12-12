export function PageLoader({ label = 'Loading Infinity Gym...' }: { label?: string }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#0a0a0a] px-4 text-white">
      <div className="relative flex h-32 w-32 items-center justify-center">
        <span className="absolute inset-0 animate-ping rounded-full bg-[#f36100]/20" />
        <span className="absolute inset-0 animate-spin rounded-full border-4 border-[#252525] border-t-[#f36100]" />
        <img
          src="/infinity-logo.png"
          alt="Infinity Gym"
          className="relative h-24 w-24 rounded-full bg-white/95 object-contain p-1.5 shadow-lg"
        />
      </div>
      <p className="font-oswald mt-6 text-base font-semibold uppercase tracking-wider text-white/85">
        {label}
      </p>
      <div className="mt-3 h-1.5 w-48 overflow-hidden rounded-full bg-[#252525]">
        <div className="h-full w-1/2 animate-pulse rounded-full bg-[#f36100]" />
      </div>
    </div>
  );
}
