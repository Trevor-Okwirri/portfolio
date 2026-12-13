interface BrandLogoProps {
  variant?: 'header' | 'footer' | 'monogram';
  className?: string;
  tone?: 'light' | 'dark';
}

/**
 * Architectural Geometric Monogram & Executive Wordmark for Trevor Okwirri.
 * Pairs a precision-ruled "TO" structural mark with clean, upright architectural
 * typography suited to enterprise engineering leadership.
 */
export function BrandLogo({
  variant = 'header',
  className = '',
  tone = 'light',
}: BrandLogoProps) {
  const strokePrimary = tone === 'light' ? '#F5F0E6' : '#181512';
  const accent = tone === 'light' ? '#E08A3C' : '#B5581A';
  const borderColor =
    tone === 'light' ? 'rgba(245, 240, 230, 0.2)' : 'rgba(24, 21, 18, 0.22)';
  const textColor = tone === 'light' ? 'text-[#F5F0E6]' : 'text-[#181512]';
  const ruleColor =
    tone === 'light' ? 'bg-white/15' : 'bg-[#181512]/15';
  const subColor =
    tone === 'light' ? 'text-[#A99F92]' : 'text-[#59554E]';

  const monogramSvg = (
    <svg
      viewBox="0 0 38 30"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={variant === 'footer' ? 'h-8 w-10 shrink-0' : 'h-7 w-9 shrink-0'}
    >
      {/* Subtle architectural frame */}
      <rect
        x="1"
        y="1"
        width="36"
        height="28"
        rx="1.5"
        stroke={borderColor}
        strokeWidth="1"
      />
      {/* Precision geometric 'T' */}
      <path
        d="M7 9.5H20.5M13.75 9.5V21"
        stroke={strokePrimary}
        strokeWidth="2.3"
        strokeLinecap="square"
      />
      {/* Interlocking precision geometric 'O' ring */}
      <circle
        cx="25.5"
        cy="15.25"
        r="5.6"
        stroke={accent}
        strokeWidth="2.3"
      />
    </svg>
  );

  if (variant === 'monogram') {
    return (
      <span className={`inline-flex items-center justify-center shrink-0 ${className}`}>
        {monogramSvg}
      </span>
    );
  }

  if (variant === 'footer') {
    return (
      <div className={`inline-flex flex-col items-start ${className}`}>
        <div className="flex items-center gap-3">
          {monogramSvg}
          <span
            className={`font-sans text-[1.15rem] font-semibold tracking-[-0.025em] ${textColor}`}
          >
            Trevor Okwirri
          </span>
        </div>

        <div className={`mt-2.5 h-px w-full ${ruleColor}`} />

        <p
          className={`mt-2 font-mono text-[11px] tracking-[0.08em] ${subColor}`}
        >
          Software Engineering · Data Systems · ML
        </p>
      </div>
    );
  }

  return (
    <span className={`inline-flex items-center gap-3 whitespace-nowrap shrink-0 ${className}`}>
      {monogramSvg}
      <span
        className={`font-sans text-[1.02rem] font-semibold tracking-[-0.025em] sm:text-[1.08rem] ${textColor}`}
      >
        Trevor Okwirri
      </span>
    </span>
  );
}
