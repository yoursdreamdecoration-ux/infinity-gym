export function PageLoader({ label = 'Loading Infinity Gym...' }: { label?: string }) {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#0a0a0a] px-4 text-white">
      {/* Subtle website hero background */}
      <div
        aria-hidden="true"
        className="absolute inset-0 scale-105 bg-cover bg-center opacity-25 blur-[2px]"
        style={{
          backgroundImage:
            "url('https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1920&q=80')",
        }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-black/75 via-black/65 to-[#0a0a0a]/90"
      />

      <div className="relative z-10 flex flex-col items-center">
        <div className="relative flex h-32 w-32 items-center justify-center">
          <span className="absolute inset-0 animate-ping rounded-full bg-[#f36100]/20" />
          <span className="absolute inset-0 animate-spin rounded-full border-4 border-[#252525] border-t-[#f36100]" />
          <img
            src="/infinity-logo.png"
            alt="Infinity Gym"
            className="relative h-24 w-24 rounded-full bg-white/95 object-contain p-1.5 shadow-lg"
          />
        </div>
        <p className="font-oswald mt-6 text-base font-semibold uppercase tracking-wider text-white/90">
          {label}
        </p>
        <div className="mt-3 h-1.5 w-48 overflow-hidden rounded-full bg-[#252525]">
          <div className="h-full w-1/2 animate-pulse rounded-full bg-[#f36100]" />
        </div>
      </div>
    </div>
  );
}
