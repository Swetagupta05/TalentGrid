import { useCallback, useEffect, useState } from 'react';
import {
  BriefcaseBusiness,
  Building2,
  Lock,
  MapPin,
  Pencil,
  Plus,
  RotateCcw,
  Search,
} from 'lucide-react';
import api, { extractErrorMessage } from '../../api/client';
import { AppShell } from '../../components/AppShell';
import { StatusBadge } from '../../components/StatusBadge';
import { EmptyState } from '../../components/EmptyState';
import { LoadingSkeleton } from '../../components/LoadingSkeleton';
import { JobFormModal } from './JobFormModal';

export function AdminJobsPage() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [searchInput, setSearchInput] = useState('');
  const [query, setQuery] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingJob, setEditingJob] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    document.title = 'Manage Jobs | TalentGrid Admin';
  }, []);

  const fetchJobs = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { status: statusFilter };
      if (query.trim()) params.q = query.trim();
      const response = await api.get('/jobs', { params });
      setJobs(response.data.data.jobs);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load job postings.'));
    } finally {
      setLoading(false);
    }
  }, [statusFilter, query]);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  const handleOpenCreate = () => {
    setEditingJob(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (job) => {
    setEditingJob(job);
    setModalOpen(true);
  };

  const handleSaved = (savedJob, isEditing) => {
    if (isEditing) {
      setJobs((prev) =>
        prev.map((j) => (j.id === savedJob.id ? { ...j, ...savedJob } : j))
      );
    } else {
      fetchJobs();
    }
  };

  const handleToggleStatus = async (job) => {
    const nextStatus = job.status === 'OPEN' ? 'CLOSED' : 'OPEN';
    setUpdatingId(job.id);
    setError('');
    try {
      const response = await api.patch(`/jobs/${job.id}`, { status: nextStatus });
      const updated = response.data.data.job;
      setJobs((prev) => prev.map((j) => (j.id === job.id ? updated : j)));
    } catch (err) {
      setError(extractErrorMessage(err, 'Unable to update job status.'));
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <AppShell
      title="Job Postings"
      subtitle="Create, refine, and close recruitment requisitions."
      actions={
        <button type="button" onClick={handleOpenCreate} className="tg-btn-accent">
          <Plus className="h-4 w-4" />
          New Job Posting
        </button>
      }
    >
      <section className="tg-card mb-6 p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setQuery(searchInput);
            }}
            className="flex flex-1 gap-2"
          >
            <div className="relative flex-1 max-w-md">
              <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-ink-subtle" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search title, company, or location..."
                className="tg-input pl-10"
              />
            </div>
            <button type="submit" className="tg-btn-primary">
              Search
            </button>
          </form>

          <div className="flex items-center gap-2">
            {['ALL', 'OPEN', 'CLOSED'].map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  statusFilter === status
                    ? 'bg-navy-950 text-white'
                    : 'border border-warm-200 bg-warm-50 text-ink-muted hover:text-ink'
                }`}
              >
                {status === 'ALL' ? 'All Roles' : status}
              </button>
            ))}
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
      ) : jobs.length === 0 ? (
        <EmptyState
          icon={BriefcaseBusiness}
          title="No job postings found"
          description="Create your first job posting or adjust the active status filter."
          action={
            <button type="button" onClick={handleOpenCreate} className="tg-btn-accent">
              <Plus className="h-4 w-4" />
              Create Job Posting
            </button>
          }
        />
      ) : (
        <div className="space-y-4">
          {jobs.map((job) => (
            <div
              key={job.id}
              className="tg-card flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <StatusBadge status={job.status} />
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-accent-600">
                    <Building2 className="h-3.5 w-3.5" />
                    {job.company}
                  </span>
                  <span className="text-xs text-ink-subtle">• {job.employmentType}</span>
                </div>

                <h2 className="mt-2 font-display text-lg font-bold text-navy-950">
                  {job.title}
                </h2>

                <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-muted">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-ink-subtle" />
                    {job.location}
                  </span>
                  <span className="font-mono tabular-nums">
                    {job.applicationCount ?? 0} applications
                  </span>
                </div>
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => handleOpenEdit(job)}
                  className="tg-btn-secondary py-2 text-xs"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit
                </button>
                <button
                  type="button"
                  disabled={updatingId === job.id}
                  onClick={() => handleToggleStatus(job)}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                    job.status === 'OPEN'
                      ? 'border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100'
                      : 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                  }`}
                >
                  {job.status === 'OPEN' ? (
                    <>
                      <Lock className="h-3.5 w-3.5" />
                      Close Job
                    </>
                  ) : (
                    <>
                      <RotateCcw className="h-3.5 w-3.5" />
                      Reopen Job
                    </>
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <JobFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        job={editingJob}
        onSaved={handleSaved}
      />
    </AppShell>
  );
}
