import Link from "next/link";

export function LogoMark({ className = "h-10 w-10" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <rect width="40" height="40" rx="12" fill="#0B2545" />
      <path
        d="M20 7.5l10 4v7.2c0 6.6-4.2 11.8-10 13.3-5.8-1.5-10-6.7-10-13.3v-7.2z"
        fill="#FFFFFF"
      />
      <circle cx="20" cy="19" r="6.2" fill="#0B2545" />
      <circle cx="20" cy="19" r="3.4" fill="#2D7DD2" />
      <circle cx="18.3" cy="17.3" r="1.2" fill="#CFE4F6" />
    </svg>
  );
}

export function Logo({
  compact = false,
  light = false,
}: {
  compact?: boolean;
  light?: boolean;
}) {
  return (
    <Link href="/" className="group inline-flex items-center gap-2.5" aria-label="SecureView home">
      <LogoMark className="h-10 w-10 transition-transform duration-300 group-hover:-rotate-3" />
      {!compact && (
        <span className="flex flex-col leading-none">
          <span
            className={`text-[21px] font-extrabold tracking-tight ${
              light ? "text-white" : "text-navy"
            }`}
          >
            Secure<span className="text-accent">View</span>
          </span>
          <span
            className={`mt-1 text-[9px] font-semibold uppercase tracking-[0.22em] ${
              light ? "text-navy-200" : "text-slate-400"
            }`}
          >
            Security Systems
          </span>
        </span>
      )}
    </Link>
  );
}
