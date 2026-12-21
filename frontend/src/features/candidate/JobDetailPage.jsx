import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  MapPin,
  Send,
} from 'lucide-react';
import api, { extractErrorMessage } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { AppShell } from '../../components/AppShell';
import { StatusBadge } from '../../components/StatusBadge';
import { LoadingSkeleton } from '../../components/LoadingSkeleton';
import { ApplyModal } from './ApplyModal';

export function JobDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isCandidate } = useAuth();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [applyOpen, setApplyOpen] = useState(false);

  const fetchJob = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get(`/jobs/${id}`);
      const loaded = response.data.data.job;
      setJob(loaded);
      document.title = `${loaded.title} | TalentGrid`;
    } catch (err) {
      setError(extractErrorMessage(err, 'Unable to load job details.'));
      document.title = 'Job Details | TalentGrid';
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchJob();
  }, [fetchJob]);

  const handleApplyClick = () => {
    if (!user) {
      navigate('/login', { state: { from: { pathname: `/jobs/${id}` } } });
      return;
    }
    setApplyOpen(true);
  };

  const handleApplicationCreated = (application) => {
    setJob((prev) => ({
      ...prev,
      myApplication: application,
    }));
  };

  const requirementLines = job?.requirements
    ? job.requirements.split('\n').map((line) => line.trim()).filter(Boolean)
    : [];

  return (
    <AppShell
      title={job ? job.title : 'Role Details'}
      subtitle={job ? `${job.company} • ${job.location}` : 'TalentGrid Opportunity'}
      actions={
        <Link to="/jobs" className="tg-btn-secondary">
          <ArrowLeft className="h-4 w-4" />
          Back to Jobs
        </Link>
      }
    >
      {loading ? (
        <LoadingSkeleton rows={2} />
      ) : error || !job ? (
        <div className="tg-card p-8 text-center">
          <p className="text-sm font-medium text-rose-700">{error || 'Job not found.'}</p>
          <Link to="/jobs" className="tg-btn-primary mt-4">
            Browse Open Jobs
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Primary Details */}
          <div className="space-y-6 lg:col-span-8">
            <div className="tg-card p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-warm-200 pb-5">
                <div className="flex items-center gap-2 text-sm font-semibold text-accent-600">
                  <Building2 className="h-4 w-4" />
                  <span>{job.company}</span>
                </div>
                <StatusBadge status={job.status} />
              </div>

              <h2 className="mt-5 font-display text-2xl font-bold text-navy-950">
                {job.title}
              </h2>

              <div className="mt-4 flex flex-wrap gap-3 text-xs font-medium text-ink-muted">
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-warm-200 bg-warm-50 px-3 py-1.5">
                  <MapPin className="h-3.5 w-3.5 text-accent-600" />
                  {job.location}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-warm-200 bg-warm-50 px-3 py-1.5">
                  <Briefcase className="h-3.5 w-3.5 text-accent-600" />
                  {job.employmentType}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-warm-200 bg-warm-50 px-3 py-1.5">
                  <Calendar className="h-3.5 w-3.5 text-accent-600" />
                  Posted{' '}
                  {new Date(job.createdAt).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </span>
              </div>

              <div className="mt-7 space-y-6">
                <div>
                  <h3 className="font-display text-base font-bold text-navy-950">
                    Role Overview
                  </h3>
                  <p className="mt-2.5 whitespace-pre-line text-sm leading-relaxed text-ink-muted">
                    {job.description}
                  </p>
                </div>

                <div>
                  <h3 className="font-display text-base font-bold text-navy-950">
                    Qualifications & Requirements
                  </h3>
                  <ul className="mt-3 space-y-2.5">
                    {requirementLines.map((reqLine, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2.5 text-sm leading-relaxed text-ink-muted"
                      >
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent-600" />
                        <span>{reqLine}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {/* Action Sidebar */}
          <div className="lg:col-span-4">
            <div className="tg-card sticky top-24 p-6">
              <h3 className="font-display text-base font-bold text-navy-950">
                Application Action
              </h3>

              {job.myApplication ? (
                <div className="mt-4 space-y-4">
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
                    <div className="flex items-center gap-2 text-sm font-semibold text-emerald-800">
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                      Application Submitted
                    </div>
                    <p className="mt-1.5 text-xs text-emerald-700">
                      Applied on{' '}
                      {new Date(job.myApplication.createdAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </p>
                    <div className="mt-3 flex items-center justify-between border-t border-emerald-200/80 pt-3">
                      <span className="text-xs font-medium text-emerald-800">Current Stage</span>
                      <StatusBadge status={job.myApplication.status} />
                    </div>
                  </div>

                  {job.myApplication.coverNote && (
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-ink-subtle">
                        Your Cover Note
                      </p>
                      <p className="mt-1.5 rounded-xl border border-warm-200 bg-warm-50 p-3 text-xs leading-relaxed text-ink-muted">
                        {job.myApplication.coverNote}
                      </p>
                    </div>
                  )}

                  <Link to="/applications" className="tg-btn-secondary w-full">
                    View All My Applications
                  </Link>
                </div>
              ) : job.status !== 'OPEN' ? (
                <div className="mt-4 rounded-xl border border-warm-200 bg-warm-50 p-4 text-sm text-ink-muted">
                  This position is closed and no longer accepting new applications.
                </div>
              ) : user && !isCandidate ? (
                <div className="mt-4 rounded-xl border border-warm-200 bg-warm-50 p-4 text-sm text-ink-muted">
                  Signed in as Administrator. Switch to a candidate account to submit an application.
                </div>
              ) : (
                <div className="mt-4 space-y-4">
                  <p className="text-sm text-ink-muted">
                    Interested in this opportunity? Submit a concise cover note directly to the hiring team.
                  </p>
                  <button
                    type="button"
                    onClick={handleApplyClick}
                    className="tg-btn-accent w-full py-3"
                  >
                    <Send className="h-4 w-4" />
                    {user ? 'Apply for this Role' : 'Sign In to Apply'}
                  </button>
                  <p className="text-xs text-ink-subtle">
                    TalentGrid protects your application privacy and prevents duplicate submissions automatically.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <ApplyModal
        open={applyOpen}
        onClose={() => setApplyOpen(false)}
        job={job}
        onApplied={handleApplicationCreated}
      />
    </AppShell>
  );
}
