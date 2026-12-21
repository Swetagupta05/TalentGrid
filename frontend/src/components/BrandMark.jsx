export function BrandMark({
  variant = 'dark',
  showTagline = false,
  size = 'md',
}) {
  const isLightText = variant === 'light';
  const iconDimensions = size === 'lg' ? 'h-11 w-11' : size === 'sm' ? 'h-8 w-8' : 'h-9 w-9';
  const titleSize = size === 'lg' ? 'text-xl' : size === 'sm' ? 'text-base' : 'text-lg';

  return (
    <div className="inline-flex items-center gap-3 select-none">
      <div
        className={`${iconDimensions} relative flex shrink-0 items-center justify-center rounded-xl ${
          isLightText
            ? 'bg-white/10 ring-1 ring-white/15'
            : 'bg-navy-950 shadow-sm ring-1 ring-navy-950/10'
        }`}
      >
        <svg
          viewBox="0 0 40 40"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-full w-full p-1.5"
          aria-hidden="true"
        >
          {/* Subtle grid anchor dots */}
          <circle cx="8" cy="8" r="1.4" fill="#8B5CF6" fillOpacity="0.65" />
          <circle cx="32" cy="32" r="1.4" fill="#8B5CF6" fillOpacity="0.65" />
          {/* Architectural T */}
          <path
            d="M8.5 12H22.5M15.5 12V28.5"
            stroke="#FFFFFF"
            strokeWidth="3.1"
            strokeLinecap="round"
          />
          {/* Interlocking G in refined violet */}
          <path
            d="M31.5 15.2C30.1 13.1 27.7 12 25 12C20.9 12 18.2 15.2 18.2 20.2C18.2 25.3 21 28.5 25.3 28.5C28.9 28.5 31.5 26.2 31.5 22.8V20.5H25.7"
            stroke="#A78BFA"
            strokeWidth="3.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      <div className="flex flex-col leading-none">
        <span
          className={`font-display font-bold tracking-tight ${titleSize} ${
            isLightText ? 'text-white' : 'text-navy-950'
          }`}
        >
          Talent<span className={isLightText ? 'text-accent-400' : 'text-accent-600'}>Grid</span>
        </span>
        {showTagline && (
          <span
            className={`mt-1 text-[11px] font-medium tracking-wide ${
              isLightText ? 'text-slate-300/80' : 'text-ink-subtle'
            }`}
          >
            Where Talent Meets Opportunity.
          </span>
        )}
      </div>
    </div>
  );
}
