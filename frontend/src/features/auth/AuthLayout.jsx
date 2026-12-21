import { Link } from 'react-router-dom';
import { CheckCircle2, Sparkles } from 'lucide-react';
import { BrandMark } from '../../components/BrandMark';

export function AuthLayout({
  title,
  subtitle,
  badge,
  highlights,
  children,
  footer,
}) {
  return (
    <div className="min-h-screen bg-canvas lg:grid lg:grid-cols-12">
      {/* Left Brand Showcase */}
      <div className="relative hidden overflow-hidden bg-navy-950 p-10 text-white lg:col-span-5 lg:flex lg:flex-col lg:justify-between xl:p-14">
        <div
          className="pointer-events-none absolute -top-28 -right-24 h-80 w-80 rounded-full bg-accent-600/25 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-28 -left-20 h-72 w-72 rounded-full bg-accent-500/15 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative z-10">
          <Link to="/jobs">
            <BrandMark variant="light" showTagline size="lg" />
          </Link>
        </div>

        <div className="relative z-10 my-auto py-12">
          <div className="inline-flex items-center gap-2 rounded-full border border-accent-400/30 bg-accent-500/10 px-3 py-1 text-xs font-semibold text-accent-200">
            <Sparkles className="h-3.5 w-3.5 text-accent-400" />
            {badge}
          </div>
          <h2 className="mt-5 font-display text-3xl font-bold leading-tight tracking-tight text-white xl:text-4xl">
            Precision hiring built for modern teams and ambitious talent.
          </h2>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-300">
            TalentGrid unifies role discovery, structured candidate applications, and transparent pipeline tracking in one focused workspace.
          </p>

          <ul className="mt-8 space-y-3.5">
            {highlights.map((item) => (
              <li key={item} className="flex items-start gap-3 text-sm text-slate-200">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent-400" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-6 text-xs text-slate-400">
          <span>TalentGrid Platform</span>
          <span>Where Talent Meets Opportunity.</span>
        </div>
      </div>

      {/* Right Auth Form */}
      <div className="flex min-h-screen flex-col justify-center px-4 py-10 sm:px-6 lg:col-span-7 lg:px-12">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <Link to="/jobs">
              <BrandMark showTagline />
            </Link>
          </div>

          <div className="tg-card p-7 sm:p-9">
            <div className="mb-6">
              <h1 className="font-display text-2xl font-bold text-navy-950">{title}</h1>
              <p className="mt-1.5 text-sm text-ink-muted">{subtitle}</p>
            </div>

            {children}

            {footer && (
              <div className="mt-6 border-t border-warm-200 pt-5 text-center text-sm text-ink-muted">
                {footer}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
