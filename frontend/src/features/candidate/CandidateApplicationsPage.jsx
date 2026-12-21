import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, BriefcaseBusiness, Building2, FileCheck2, MapPin } from 'lucide-react';
import api, { extractErrorMessage } from '../../api/client';
import { AppShell } from '../../components/AppShell';
import { StatusBadge } from '../../components/StatusBadge';
import { EmptyState } from '../../components/EmptyState';
import { LoadingSkeleton } from '../../components/LoadingSkeleton';

const PIPELINE_STEPS = ['APPLIED', 'SHORTLISTED', 'INTERVIEW', 'SELECTED'];

function StatusTimeline({ status }) {
  if (status === 'REJECTED') {
    return (
      <div className="mt-4 rounded-xl border border-rose-200/80 bg-rose-50/70 px-3.5 py-2 text-xs font-medium text-rose-700">
        Application closed by the hiring team.
      </div>
    );
  }

  const currentIdx = PIPELINE_STEPS.indexOf(status);

  return (
    <div className="mt-4 grid grid-cols-4 gap-2">
      {PIPELINE_STEPS.map((step, index) => {
        const completed = index <= currentIdx;
        return (
          <div key={step} className="space-y-1.5">
            <div
              className={`h-1.5 rounded-full transition-colors ${
                completed ? 'bg-accent-600' : 'bg-warm-200'
              }`}
            />
            <p
              className={`text-[11px] font-semibold tracking-tight ${
                completed ? 'text-navy-950' : 'text-ink-subtle'
              }`}
            >
              {step.charAt(0) + step.slice(1).toLowerCase()}
            </p>
          </div>
        );
      })}
    </div>
  );
}

export function CandidateApplicationsPage() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    document.title = 'My Applications | TalentGrid';
  }, []);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const response = await api.get('/applications/me');
        if (active) {
          setApplications(response.data.data.applications);
        }
      } catch (err) {
        if (active) {
          setError(extractErrorMessage(err, 'Failed to load your applications.'));
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const activeCount = applications.filter((a) => a.status !== 'REJECTED').length;
  const interviewCount = applications.filter((a) => a.status === 'INTERVIEW').length;
  const selectedCount = applications.filter((a) => a.status === 'SELECTED').length;

  return (
    <AppShell
      title="My Applications"
      subtitle="Track every role you have applied to and follow your hiring stage."
      actions={
        <Link to="/jobs" className="tg-btn-primary">
          <BriefcaseBusiness className="h-4 w-4" />
          Browse Open Jobs
        </Link>
      }
    >
      {/* Real Summary Strip */}
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <div className="tg-card p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-ink-subtle">
            Total Submitted
          </p>
          <p className="mt-2 font-display text-3xl font-bold text-navy-950 tabular-nums">
            {applications.length}
          </p>
        </div>
        <div className="tg-card p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-ink-subtle">
            Active Pipeline
          </p>
          <p className="mt-2 font-display text-3xl font-bold text-accent-600 tabular-nums">
            {activeCount}
          </p>
        </div>
        <div className="tg-card p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-ink-subtle">
            Interviews & Offers
          </p>
          <p className="mt-2 font-display text-3xl font-bold text-emerald-700 tabular-nums">
            {interviewCount + selectedCount}
          </p>
        </div>
      </div>

      {error && (
        <div className="mb-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
          {error}
        </div>
      )}

      {loading ? (
        <LoadingSkeleton rows={3} />
      ) : applications.length === 0 ? (
        <EmptyState
          icon={FileCheck2}
          title="No applications yet"
          description="Explore open positions across TalentGrid and submit your first application."
          action={
            <Link to="/jobs" className="tg-btn-accent">
              Explore Open Roles
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {applications.map((app) => (
            <article key={app.id} className="tg-card p-6 transition hover:border-warm-300">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-accent-600">
                    <Building2 className="h-3.5 w-3.5" />
                    <span>{app.job.company}</span>
                  </div>
                  <Link
                    to={`/jobs/${app.job.id}`}
                    className="mt-1.5 inline-flex items-center gap-1.5 font-display text-lg font-bold text-navy-950 hover:text-accent-600"
                  >
                    {app.job.title}
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                  <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-muted">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-ink-subtle" />
                      {app.job.location}
                    </span>
                    <span>{app.job.employmentType}</span>
                    <span>
                      Submitted{' '}
                      {new Date(app.createdAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </span>
                  </div>
                </div>

                <StatusBadge status={app.status} />
              </div>

              <StatusTimeline status={app.status} />

              <div className="mt-4 rounded-xl border border-warm-200 bg-warm-50 p-3.5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-subtle">
                  Cover Note
                </p>
                <p className="mt-1 text-sm leading-relaxed text-ink-muted">{app.coverNote}</p>
              </div>
            </article>
          ))}
        </div>
      )}
    </AppShell>
  );
}
