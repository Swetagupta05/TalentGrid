import { Link } from 'react-router-dom';
import { ArrowUpRight, Building2, Clock, MapPin } from 'lucide-react';
import { StatusBadge } from '../../components/StatusBadge';

function formatRelativeDate(iso) {
  const date = new Date(iso);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function JobCard({ job }) {
  return (
    <Link
      to={`/jobs/${job.id}`}
      className="tg-card group flex flex-col justify-between p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-accent-300 hover:shadow-elevated"
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-accent-600">
            <Building2 className="h-3.5 w-3.5" />
            <span>{job.company}</span>
          </div>
          {job.myApplication ? (
            <StatusBadge status={job.myApplication.status} />
          ) : (
            <span className="rounded-full border border-warm-200 bg-warm-50 px-2.5 py-0.5 text-xs font-semibold text-ink-muted">
              {job.employmentType}
            </span>
          )}
        </div>

        <h2 className="mt-3 font-display text-lg font-bold text-navy-950 transition-colors group-hover:text-accent-600">
          {job.title}
        </h2>

        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-ink-muted">
          {job.description}
        </p>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-warm-200 pt-4 text-xs text-ink-subtle">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span className="inline-flex items-center gap-1.5 font-medium text-ink-muted">
            <MapPin className="h-3.5 w-3.5 text-accent-500" />
            {job.location}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5" />
            {formatRelativeDate(job.createdAt)}
          </span>
        </div>

        <span className="inline-flex items-center gap-1 font-semibold text-navy-950 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-accent-600">
          {job.myApplication ? 'Applied' : 'View'}
          <ArrowUpRight className="h-4 w-4" />
        </span>
      </div>
    </Link>
  );
}
