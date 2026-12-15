import React, { useId } from 'react';

/**
 * BEFA Press Brand Logo Component
 *
 * Editorial architectural press-pillar monogram ("B") paired with Sovereign Gold beacon
 * and wordmark lockups. Supports dark/light surfaces, responsive sizing, clear space,
 * and subtle interactive editorial motion (respecting prefers-reduced-motion).
 */
const BrandLogo = ({
  variant = 'horizontal', // 'horizontal' | 'mark' | 'stacked'
  theme = 'light',        // 'light' (dark ink on light bg) | 'dark' (white ink on dark bg)
  size = 'md',            // 'sm' | 'md' | 'lg' | 'xl'
  showTagline = false,
  interactive = true,
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const isDarkSurface = theme === 'dark';

  const markSizes = {
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-12 h-12',
    xl: 'w-16 h-16',
  };

  const wordmarkSizes = {
    sm: { main: 'text-lg', press: 'text-[10px]', rule: 'w-4', gap: 'gap-2.5', sub: 'text-[9px]' },
    md: { main: 'text-xl sm:text-2xl', press: 'text-[11px]', rule: 'w-6', gap: 'gap-3', sub: 'text-[10px]' },
    lg: { main: 'text-2xl sm:text-3xl', press: 'text-xs', rule: 'w-7', gap: 'gap-3.5', sub: 'text-[11px]' },
    xl: { main: 'text-3xl sm:text-4xl', press: 'text-sm', rule: 'w-9', gap: 'gap-4', sub: 'text-xs' },
  };

  const s = wordmarkSizes[size] || wordmarkSizes.md;
  const markSizeClass = markSizes[size] || markSizes.md;

  const MarkSvg = ({ customClass = markSizeClass }) => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 128 128"
      className={`${customClass} flex-shrink-0 transition-transform duration-300 ${
        interactive ? 'group-hover:scale-[1.03] motion-reduce:transform-none' : ''
      }`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`bg-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={isDarkSurface ? '#1E293B' : '#0F172A'} />
          <stop offset="100%" stopColor="#1E3A8A" />
        </linearGradient>
        <linearGradient id={`gold-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FBBF24" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
      </defs>

      {/* Monogram Plate */}
      <rect
        x="16"
        y="16"
        width="96"
        height="96"
        rx="20"
        fill={isDarkSurface ? '#0F172A' : `url(#bg-${uid})`}
        stroke={isDarkSurface ? '#334155' : '#1E3A8A'}
        strokeWidth="2"
      />
      <rect
        x="22"
        y="22"
        width="84"
        height="84"
        rx="15"
        fill="none"
        stroke={isDarkSurface ? '#475569' : '#3B82F6'}
        strokeOpacity="0.24"
        strokeWidth="1"
      />

      {/* Press Pillar Spine */}
      <rect x="38" y="34" width="13" height="60" rx="2.5" fill="#FFFFFF" />
      {/* Sovereign Gold Edition Beacon atop the Press Pillar */}
      <rect
        x="38"
        y="34"
        width="13"
        height="9"
        rx="2.5"
        fill={`url(#gold-${uid})`}
        className={interactive ? 'transition-transform duration-300 origin-top group-hover:scale-y-110 motion-reduce:transform-none' : ''}
      />
      {/* Upper & Lower Geometric Bowls of 'B' */}
      <path
        d="M55 34H73.5C82.6127 34 89 39.7157 89 48.2C89 54.4 85.2 58.9 79.4 60.8C86.6 62.6 91 68.1 91 75.8C91 85.4 83.9 94 73.5 94H55V81.5H72.2C76.7 81.5 79.5 78.9 79.5 75.1C79.5 71.2 76.7 68.7 72.2 68.7H55V57.3H71.2C75.2 57.3 77.8 54.9 77.8 51.4C77.8 47.9 75.2 45.6 71.2 45.6H55V34Z"
        fill="#FFFFFF"
      />
      {/* Central Press Rule Accent */}
      <rect
        x="55"
        y="60.5"
        width="16"
        height="5"
        rx="1.5"
        fill={`url(#gold-${uid})`}
        className={interactive ? 'transition-all duration-300 group-hover:w-5 motion-reduce:transition-none' : ''}
      />
    </svg>
  );

  if (variant === 'mark') {
    return (
      <span className={`inline-flex items-center justify-center group select-none ${className}`}>
        <MarkSvg />
      </span>
    );
  }

  if (variant === 'stacked') {
    return (
      <div className={`inline-flex flex-col items-center text-center group select-none ${className}`}>
        <MarkSvg customClass={size === 'xl' ? 'w-20 h-20' : 'w-14 h-14'} />
        <div className="mt-3 flex flex-col items-center">
          <div className="flex items-baseline gap-2">
            <span
              className={`font-serif font-extrabold tracking-tight leading-none ${s.main} ${
                isDarkSurface ? 'text-white' : 'text-slate-900'
              }`}
            >
              BEFA
            </span>
            <span className="font-sans font-bold uppercase tracking-[0.22em] text-amber-500 text-xs sm:text-sm">
              Press
            </span>
          </div>
          <div className="mt-2 flex items-center gap-2">
            <span
              className={`h-[2px] w-6 rounded-full bg-amber-500 transition-all duration-300 ${
                interactive ? 'group-hover:w-10 motion-reduce:transition-none' : ''
              }`}
            />
            {showTagline && (
              <span
                className={`font-sans uppercase tracking-[0.16em] font-semibold ${s.sub} ${
                  isDarkSurface ? 'text-slate-300' : 'text-slate-500'
                }`}
              >
                Breaking Ethiopian Facts &amp; Articles
              </span>
            )}
            <span
              className={`h-[2px] w-6 rounded-full bg-amber-500 transition-all duration-300 ${
                interactive ? 'group-hover:w-10 motion-reduce:transition-none' : ''
              }`}
            />
          </div>
        </div>
      </div>
    );
  }

  // Default: Horizontal Newsroom Lockup
  return (
    <div className={`inline-flex items-center ${s.gap} group select-none ${className}`}>
      <MarkSvg />
      <div className="flex flex-col justify-center leading-none">
        <div className="flex items-baseline gap-1.5">
          <span
            className={`font-serif font-extrabold tracking-tight ${s.main} ${
              isDarkSurface ? 'text-white' : 'text-slate-900'
            }`}
          >
            BEFA
          </span>
          <span
            className={`font-sans font-bold uppercase tracking-[0.2em] ${s.press} ${
              isDarkSurface ? 'text-amber-400' : 'text-blue-900'
            }`}
          >
            Press
          </span>
        </div>
        <div className="mt-1 flex items-center gap-2">
          <span
            className={`h-[2px] ${s.rule} rounded-full bg-amber-500 transition-all duration-300 ${
              interactive ? 'group-hover:w-10 motion-reduce:transition-none' : ''
            }`}
          />
          {showTagline && (
            <span
              className={`font-sans uppercase tracking-[0.14em] font-semibold ${s.sub} ${
                isDarkSurface ? 'text-slate-300' : 'text-slate-500'
              }`}
            >
              Breaking Ethiopian Facts &amp; Articles
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default BrandLogo;
