import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Lock, Mail, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { extractErrorMessage } from '../../api/client';
import { AuthLayout } from './AuthLayout';

export function LoginPage() {
  const { login, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    document.title = 'Candidate Sign In | TalentGrid';
  }, []);

  useEffect(() => {
    if (user) {
      navigate(user.role === 'ADMIN' ? '/admin' : '/jobs', { replace: true });
    }
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const authenticated = await login({ email, password });
      const from = location.state?.from?.pathname;
      if (authenticated.role === 'ADMIN') {
        navigate('/admin', { replace: true });
      } else {
        navigate(from && !from.startsWith('/admin') ? from : '/jobs', { replace: true });
      }
    } catch (err) {
      setError(extractErrorMessage(err, 'Unable to sign in. Check your credentials.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to browse open roles and track your applications."
      badge="Candidate Portal"
      highlights={[
        'Search curated engineering, design, and operations openings',
        'Apply with a tailored cover note in under a minute',
        'Track real-time hiring decisions from Applied to Selected',
      ]}
      footer={
        <div className="space-y-2.5">
          <p>
            New to TalentGrid?{' '}
            <Link to="/register" className="font-semibold text-accent-600 hover:text-accent-700">
              Create a candidate account
            </Link>
          </p>
          <p className="text-xs">
            Hiring team?{' '}
            <Link
              to="/admin/login"
              className="inline-flex items-center gap-1 font-semibold text-navy-950 hover:text-accent-600"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Go to Admin Sign In
            </Link>
          </p>
        </div>
      }
    >
      {error && (
        <div role="alert" className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="login-email" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-muted">
            Email Address
          </label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-ink-subtle" />
            <input
              id="login-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="tg-input pl-10"
            />
          </div>
        </div>

        <div>
          <label htmlFor="login-password" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-muted">
            Password
          </label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-ink-subtle" />
            <input
              id="login-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="tg-input pl-10"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="tg-btn-primary w-full py-3"
        >
          {submitting ? 'Signing in...' : 'Sign In to TalentGrid'}
          <ArrowRight className="h-4 w-4" />
        </button>
      </form>
    </AuthLayout>
  );
}
