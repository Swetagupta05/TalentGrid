import { useCallback, useEffect, useState } from 'react';
import { Eye, Search, Users, X } from 'lucide-react';
import api, { extractErrorMessage } from '../../api/client';
import { AppShell } from '../../components/AppShell';
import { StatusBadge } from '../../components/StatusBadge';
import { EmptyState } from '../../components/EmptyState';
import { LoadingSkeleton } from '../../components/LoadingSkeleton';
import { Modal } from '../../components/Modal';

const STATUS_OPTIONS = [
  'APPLIED',
  'SHORTLISTED',
  'INTERVIEW',
  'SELECTED',
  'REJECTED',
];

export function AdminApplicationsPage() {
  const [applications, setApplications] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [jobFilter, setJobFilter] = useState('ALL');

  const [updatingId, setUpdatingId] = useState(null);
  const [selectedApplication, setSelectedApplication] = useState(null);

  useEffect(() => {
    document.title = 'Candidate Applications | TalentGrid Admin';
  }, []);

  useEffect(() => {
    async function loadJobsFilter() {
      try {
        const res = await api.get('/jobs', { params: { status: 'ALL' } });
        setJobs(res.data.data.jobs);
      } catch {
        // Non-blocking filter dropdown load
      }
    }
    loadJobsFilter();
  }, []);

  const fetchApplications = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (search.trim()) params.search = search.trim();
      if (statusFilter !== 'ALL') params.status = statusFilter;
      if (jobFilter !== 'ALL') params.jobId = jobFilter;
      const response = await api.get('/applications', { params });
      setApplications(response.data.data.applications);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load candidate applications.'));
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, jobFilter]);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  const handleStatusChange = async (applicationId, nextStatus) => {
    setUpdatingId(applicationId);
    setError('');
    try {
      const response = await api.patch(`/applications/${applicationId}/status`, {
        status: nextStatus,
      });
      const updated = response.data.data.application;
      setApplications((prev) =>
        prev.map((app) => (app.id === applicationId ? updated : app))
      );
      if (selectedApplication?.id === applicationId) {
        setSelectedApplication(updated);
      }
    } catch (err) {
      setError(extractErrorMessage(err, 'Unable to update application status.'));
    } finally {
      setUpdatingId(null);
    }
  };

  const resetFilters = () => {
    setSearchInput('');
    setSearch('');
    setStatusFilter('ALL');
    setJobFilter('ALL');
  };

  const hasFilters =
    Boolean(search.trim()) || statusFilter !== 'ALL' || jobFilter !== 'ALL';

  return (
    <AppShell
      title="Candidate Applications"
      subtitle="Search candidates, review cover notes, and advance pipeline stages."
    >
      {/* Filters */}
      <section className="tg-card mb-6 p-5">
        <div className="grid gap-3 lg:grid-cols-12">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setSearch(searchInput);
            }}
            className="flex gap-2 lg:col-span-6"
          >
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-ink-subtle" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search candidate name, email, or job title..."
                className="tg-input pl-10"
              />
            </div>
            <button type="submit" className="tg-btn-primary">
              Search
            </button>
          </form>

          <div className="lg:col-span-3">
            <select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="tg-input"
            >
              <option value="ALL">All Stages</option>
              {STATUS_OPTIONS.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>

          <div className="flex gap-2 lg:col-span-3">
            <select
              aria-label="Filter by job"
              value={jobFilter}
              onChange={(e) => setJobFilter(e.target.value)}
              className="tg-input"
            >
              <option value="ALL">All Jobs</option>
              {jobs.map((job) => (
                <option key={job.id} value={job.id}>
                  {job.title}
                </option>
              ))}
            </select>
            {hasFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="tg-btn-secondary px-3"
                aria-label="Reset filters"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </section>

      {error && (
        <div className="mb-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
          {error}
        </div>
      )}

      {loading ? (
        <LoadingSkeleton rows={4} />
      ) : applications.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No matching candidate applications"
          description={
            hasFilters
              ? 'No candidates match your current search or filter criteria.'
              : 'Applications submitted by candidates will appear here.'
          }
          action={
            hasFilters && (
              <button type="button" onClick={resetFilters} className="tg-btn-secondary">
                Reset Filters
              </button>
            )
          }
        />
      ) : (
        <div className="tg-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-warm-200 bg-warm-50 text-xs font-semibold uppercase tracking-wider text-ink-subtle">
                <tr>
                  <th className="px-6 py-3.5">Candidate</th>
                  <th className="px-6 py-3.5">Position</th>
                  <th className="px-6 py-3.5">Current Status</th>
                  <th className="px-6 py-3.5">Update Stage</th>
                  <th className="px-6 py-3.5 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-warm-200">
                {applications.map((app) => (
                  <tr key={app.id} className="hover:bg-warm-50/70">
                    <td className="px-6 py-4">
                      <p className="font-semibold text-navy-950">{app.candidate.name}</p>
                      <p className="text-xs text-ink-muted">{app.candidate.email}</p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-medium text-ink">{app.job.title}</p>
                      <p className="text-xs text-ink-subtle">
                        {app.job.company} • {app.job.location}
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge status={app.status} />
                    </td>
                    <td className="px-6 py-4">
                      <select
                        aria-label={`Update status for ${app.candidate.name}`}
                        disabled={updatingId === app.id}
                        value={app.status}
                        onChange={(e) => handleStatusChange(app.id, e.target.value)}
                        className="rounded-xl border border-warm-200 bg-white px-3 py-1.5 text-xs font-semibold text-navy-950 focus:border-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-500/20 disabled:opacity-60"
                      >
                        {STATUS_OPTIONS.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedApplication(app)}
                        className="tg-btn-secondary py-1.5 px-3 text-xs"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Review
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal
        open={Boolean(selectedApplication)}
        onClose={() => setSelectedApplication(null)}
        title={selectedApplication?.candidate.name || 'Candidate Review'}
        subtitle={
          selectedApplication
            ? `${selectedApplication.candidate.email} • Applied for ${selectedApplication.job.title}`
            : ''
        }
      >
        {selectedApplication && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-warm-200 bg-warm-50 p-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-ink-subtle">
                  Current Pipeline Stage
                </p>
                <div className="mt-1.5">
                  <StatusBadge status={selectedApplication.status} />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-ink-subtle">
                  Change Stage
                </label>
                <select
                  disabled={updatingId === selectedApplication.id}
                  value={selectedApplication.status}
                  onChange={(e) =>
                    handleStatusChange(selectedApplication.id, e.target.value)
                  }
                  className="tg-input py-1.5 text-xs font-semibold"
                >
                  {STATUS_OPTIONS.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-ink-subtle">
                Candidate Cover Note
              </p>
              <div className="mt-2 rounded-xl border border-warm-200 bg-white p-4 text-sm leading-relaxed text-ink-muted whitespace-pre-line">
                {selectedApplication.coverNote}
              </div>
            </div>

            <div className="flex justify-between text-xs text-ink-subtle border-t border-warm-200 pt-4">
              <span>Role: {selectedApplication.job.title}</span>
              <span>
                Submitted{' '}
                {new Date(selectedApplication.createdAt).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </span>
            </div>
          </div>
        )}
      </Modal>
    </AppShell>
  );
}
