import Link from 'next/link';
import { cn } from '@/lib/utils';

interface LogoProps {
  className?: string;
  showTagline?: boolean;
  companyName?: string;
}

export function Logo({
  className,
  showTagline = false,
  companyName = 'Anuvex Technologies',
}: LogoProps) {
  return (
    <Link
      href="/"
      className={cn(
        'group inline-flex items-center gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-lg',
        className
      )}
    >
      <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-violet-600 shadow-lg shadow-blue-600/25 ring-1 ring-white/15 transition-transform duration-200 group-hover:scale-105">
        <svg
          viewBox="0 0 32 32"
          fill="none"
          className="h-6 w-6"
          aria-hidden="true"
        >
          <path
            d="M16 5L26 26H21.2L16 14.5L10.8 26H6L16 5Z"
            fill="white"
          />
          <path d="M11.5 21.5H20.5L18.8 25H13.2L11.5 21.5Z" fill="#BFDBFE" />
        </svg>
      </div>
      <div className="flex flex-col">
        <span className="font-display text-base font-bold tracking-tight text-foreground sm:text-lg">
          {companyName}
        </span>
        {showTagline && (
          <span className="text-[11px] font-medium text-muted-foreground">
            Digital Engineering Studio
          </span>
        )}
      </div>
    </Link>
  );
}
