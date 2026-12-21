import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BriefcaseBusiness, Search, SlidersHorizontal, X } from 'lucide-react';
import api, { extractErrorMessage } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { AppShell } from '../../components/AppShell';
import { EmptyState } from '../../components/EmptyState';
import { LoadingSkeleton } from '../../components/LoadingSkeleton';
import { JobCard } from './JobCard';

const EMPLOYMENT_TYPES = ['ALL', 'Full-Time', 'Part-Time', 'Contract', 'Internship'];

export function CandidateJobsPage() {
  const { user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchInput, setSearchInput] = useState('');
  const [query, setQuery] = useState('');
  const [employmentType, setEmploymentType] = useState('ALL');

  useEffect(() => {
    document.title = 'Explore Open Roles | TalentGrid';
  }, []);

  const fetchJobs = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (query.trim()) params.q = query.trim();
      if (employmentType !== 'ALL') params.employmentType = employmentType;
      const response = await api.get('/jobs', { params });
      setJobs(response.data.data.jobs);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load open jobs.'));
    } finally {
      setLoading(false);
    }
  }, [query, employmentType]);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setQuery(searchInput);
  };

  const clearFilters = () => {
    setSearchInput('');
    setQuery('');
    setEmploymentType('ALL');
  };

  const hasActiveFilters = Boolean(query.trim()) || employmentType !== 'ALL';

  return (
    <AppShell
      title="Open Opportunities"
      subtitle="Where Talent Meets Opportunity — discover curated open positions."
      actions={
        user ? (
          <Link to="/applications" className="tg-btn-secondary">
            My Applications
          </Link>
        ) : (
          <Link to="/register" className="tg-btn-accent">
            Get Started
          </Link>
        )
      }
    >
      {/* Search & Filter Panel */}
      <section className="tg-card mb-6 p-5">
        <form onSubmit={handleSearchSubmit} className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-ink-subtle" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search by job title, company, location, or skill..."
              className="tg-input pl-10"
            />
          </div>
          <button type="submit" className="tg-btn-primary sm:px-6">
            Search Jobs
          </button>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="tg-btn-secondary"
            >
              <X className="h-4 w-4" />
              Reset
            </button>
          )}
        </form>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-warm-200 pt-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-ink-subtle mr-1">
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Type
            </span>
            {EMPLOYMENT_TYPES.map((type) => {
              const active = employmentType === type;
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() => setEmploymentType(type)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                    active
                      ? 'bg-navy-950 text-white shadow-sm'
                      : 'border border-warm-200 bg-warm-50 text-ink-muted hover:border-warm-300 hover:text-ink'
                  }`}
                >
                  {type === 'ALL' ? 'All Types' : type}
                </button>
              );
            })}
          </div>

          <p className="font-mono text-xs text-ink-subtle tabular-nums">
            {loading ? 'Loading...' : `${jobs.length} open ${jobs.length === 1 ? 'role' : 'roles'}`}
          </p>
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
          title="No matching open positions"
          description={
            hasActiveFilters
              ? 'Try adjusting your search keywords or clearing the employment type filter.'
              : 'New opportunities are published regularly. Check back soon.'
          }
          action={
            hasActiveFilters && (
              <button type="button" onClick={clearFilters} className="tg-btn-secondary">
                Clear All Filters
              </button>
            )
          }
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {jobs.map((job) => (
            <JobCard key={job.id} job={job} />
          ))}
        </div>
      )}
    </AppShell>
  );
}
