import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BriefcaseBusiness,
  CheckCircle2,
  FileCheck2,
  Plus,
  Users,
} from 'lucide-react';
import api, { extractErrorMessage } from '../../api/client';
import { AppShell } from '../../components/AppShell';
import { StatusBadge } from '../../components/StatusBadge';
import { LoadingSkeleton } from '../../components/LoadingSkeleton';

const STATUS_META = [
  { key: 'APPLIED', label: 'Applied', barColor: 'bg-slate-600' },
  { key: 'SHORTLISTED', label: 'Shortlisted', barColor: 'bg-accent-600' },
  { key: 'INTERVIEW', label: 'Interview', barColor: 'bg-amber-500' },
  { key: 'SELECTED', label: 'Selected', barColor: 'bg-emerald-600' },
  { key: 'REJECTED', label: 'Rejected', barColor: 'bg-rose-500' },
];

export function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    document.title = 'Admin Overview | TalentGrid';
  }, []);

  useEffect(() => {
    let active = true;
    async function loadStats() {
      setLoading(true);
      try {
        const response = await api.get('/admin/stats');
        if (active) {
          setStats(response.data.data);
        }
      } catch (err) {
        if (active) {
          setError(extractErrorMessage(err, 'Failed to load dashboard statistics.'));
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    loadStats();
    return () => {
      active = false;
    };
  }, []);

  const summary = stats?.summary;
  const totalApps = summary?.totalApplications || 0;

  return (
    <AppShell
      title="Recruitment Overview"
      subtitle="Live operational metrics across your TalentGrid requisitions and pipeline."
      actions={
        <Link to="/admin/jobs" className="tg-btn-accent">
          <Plus className="h-4 w-4" />
          Manage Jobs
        </Link>
      }
    >
      {error && (
        <div className="mb-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
          {error}
        </div>
      )}

      {loading || !stats ? (
        <LoadingSkeleton rows={3} />
      ) : (
        <div className="space-y-6">
          {/* KPI Grid */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="tg-card p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-ink-subtle">
                  Open Jobs
                </span>
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                  <BriefcaseBusiness className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 font-display text-3xl font-bold text-navy-950 tabular-nums">
                {summary.openJobs}
              </p>
              <p className="mt-1 text-xs text-ink-muted tabular-nums">
                {summary.closedJobs} closed • {summary.totalJobs} total postings
              </p>
            </div>

            <div className="tg-card p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-ink-subtle">
                  Total Applications
                </span>
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent-50 text-accent-600">
                  <FileCheck2 className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 font-display text-3xl font-bold text-navy-950 tabular-nums">
                {summary.totalApplications}
              </p>
              <p className="mt-1 text-xs text-ink-muted tabular-nums">
                {stats.statusBreakdown.SHORTLISTED + stats.statusBreakdown.INTERVIEW} in active review
              </p>
            </div>

            <div className="tg-card p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-ink-subtle">
                  Registered Candidates
                </span>
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-navy-950/5 text-navy-950">
                  <Users className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 font-display text-3xl font-bold text-navy-950 tabular-nums">
                {summary.totalCandidates}
              </p>
              <p className="mt-1 text-xs text-ink-muted">
                Verified candidate accounts
              </p>
            </div>

            <div className="tg-card p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-ink-subtle">
                  Candidates Selected
                </span>
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                  <CheckCircle2 className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 font-display text-3xl font-bold text-navy-950 tabular-nums">
                {stats.statusBreakdown.SELECTED}
              </p>
              <p className="mt-1 text-xs text-ink-muted tabular-nums">
                {totalApps > 0
                  ? `${Math.round((stats.statusBreakdown.SELECTED / totalApps) * 100)}% selection rate`
                  : 'No applications recorded yet'}
              </p>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            {/* Pipeline Distribution */}
            <section className="tg-card p-6 lg:col-span-5">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-display text-base font-bold text-navy-950">
                    Pipeline Breakdown
                  </h2>
                  <p className="mt-0.5 text-xs text-ink-muted">
                    Real-time application distribution by stage
                  </p>
                </div>
                <Link
                  to="/admin/applications"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-accent-600 hover:text-accent-700"
                >
                  Review all
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <div className="mt-6 space-y-4">
                {STATUS_META.map(({ key, label, barColor }) => {
                  const count = stats.statusBreakdown[key] || 0;
                  const pct = totalApps > 0 ? Math.round((count / totalApps) * 100) : 0;
                  return (
                    <div key={key}>
                      <div className="mb-1.5 flex items-center justify-between text-xs">
                        <span className="font-semibold text-ink">{label}</span>
                        <span className="font-mono text-ink-muted tabular-nums">
                          {count} ({pct}%)
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-warm-100">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${barColor}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Top Roles by Volume */}
            <section className="tg-card p-6 lg:col-span-7">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-display text-base font-bold text-navy-950">
                    Top Requisitions by Applicant Volume
                  </h2>
                  <p className="mt-0.5 text-xs text-ink-muted">
                    Most active job postings in your workspace
                  </p>
                </div>
                <Link
                  to="/admin/jobs"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-accent-600 hover:text-accent-700"
                >
                  All jobs
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              {stats.topJobs.length === 0 ? (
                <p className="mt-6 text-sm text-ink-muted">No job postings created yet.</p>
              ) : (
                <div className="mt-5 divide-y divide-warm-200">
                  {stats.topJobs.map((job) => (
                    <div
                      key={job.id}
                      className="flex items-center justify-between gap-4 py-3.5 first:pt-0 last:pb-0"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-navy-950">
                          {job.title}
                        </p>
                        <p className="truncate text-xs text-ink-muted">
                          {job.company} • {job.location}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-3">
                        <StatusBadge status={job.status} />
                        <span className="rounded-lg bg-warm-100 px-2.5 py-1 font-mono text-xs font-semibold text-navy-950 tabular-nums">
                          {job.applicationCount} {job.applicationCount === 1 ? 'app' : 'apps'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* Recent Applications */}
          <section className="tg-card overflow-hidden">
            <div className="flex items-center justify-between border-b border-warm-200 px-6 py-4">
              <div>
                <h2 className="font-display text-base font-bold text-navy-950">
                  Recent Candidate Activity
                </h2>
                <p className="mt-0.5 text-xs text-ink-muted">
                  Latest applications submitted on TalentGrid
                </p>
              </div>
              <Link to="/admin/applications" className="tg-btn-secondary py-2 text-xs">
                Open Candidate Queue
              </Link>
            </div>

            {stats.recentApplications.length === 0 ? (
              <div className="p-6 text-sm text-ink-muted">
                No candidate applications have been submitted yet.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-warm-50 text-xs font-semibold uppercase tracking-wider text-ink-subtle">
                    <tr>
                      <th className="px-6 py-3">Candidate</th>
                      <th className="px-6 py-3">Role</th>
                      <th className="px-6 py-3">Stage</th>
                      <th className="px-6 py-3">Submitted</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-warm-200">
                    {stats.recentApplications.map((app) => (
                      <tr key={app.id} className="hover:bg-warm-50/70">
                        <td className="px-6 py-3.5">
                          <p className="font-semibold text-navy-950">{app.candidate.name}</p>
                          <p className="text-xs text-ink-muted">{app.candidate.email}</p>
                        </td>
                        <td className="px-6 py-3.5">
                          <p className="font-medium text-ink">{app.job.title}</p>
                          <p className="text-xs text-ink-subtle">{app.job.company}</p>
                        </td>
                        <td className="px-6 py-3.5">
                          <StatusBadge status={app.status} />
                        </td>
                        <td className="px-6 py-3.5 font-mono text-xs text-ink-subtle">
                          {new Date(app.createdAt).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      )}
    </AppShell>
  );
}
