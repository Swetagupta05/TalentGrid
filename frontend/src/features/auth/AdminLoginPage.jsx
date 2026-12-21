import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Lock, Mail, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { extractErrorMessage } from '../../api/client';
import { AuthLayout } from './AuthLayout';

export function AdminLoginPage() {
  const { login, user } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    document.title = 'Admin Sign In | TalentGrid';
  }, []);

  useEffect(() => {
    if (user?.role === 'ADMIN') {
      navigate('/admin', { replace: true });
    }
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login({ email, password, portal: 'ADMIN' });
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(extractErrorMessage(err, 'Administrator authentication failed.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Administrator Console"
      subtitle="Restricted sign in for TalentGrid hiring leads and admins."
      badge="Admin Security Gate"
      highlights={[
        'Real-time recruitment funnel metrics backed by PostgreSQL',
        'Create, edit, and close active job requisitions',
        'Search applicants and advance statuses across hiring stages',
      ]}
      footer={
        <p>
          Looking for open roles?{' '}
          <Link to="/login" className="font-semibold text-accent-600 hover:text-accent-700">
            Candidate Sign In
          </Link>
        </p>
      }
    >
      <div className="mb-5 flex items-center gap-2.5 rounded-xl border border-accent-200 bg-accent-50 px-3.5 py-2.5 text-xs font-medium text-accent-700">
        <ShieldCheck className="h-4 w-4 shrink-0 text-accent-600" />
        Role-verified access. Candidate accounts cannot enter this console.
      </div>

      {error && (
        <div role="alert" className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="admin-email" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-muted">
            Admin Email
          </label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-ink-subtle" />
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@talentgrid.io"
              className="tg-input pl-10"
            />
          </div>
        </div>

        <div>
          <label htmlFor="admin-password" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-muted">
            Password
          </label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-ink-subtle" />
            <input
              id="admin-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter admin password"
              className="tg-input pl-10"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="tg-btn-primary w-full py-3"
        >
          {submitting ? 'Verifying access...' : 'Sign In to Admin Console'}
          <ArrowRight className="h-4 w-4" />
        </button>
      </form>
    </AuthLayout>
  );
}
