import { LogIn, Utensils } from 'lucide-react';
import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../auth/AuthContext.jsx';

export function LoginPage() {
  const auth = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({
    email: 'admin@schoolcanteen.test',
    password: 'Admin123!'
  });
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (auth.isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage('');
    setSubmitting(true);

    try {
      await auth.login(form);
      const destination = location.state?.from?.pathname || '/dashboard';
      navigate(destination, { replace: true });
    } catch (error) {
      setMessage(error.response?.data?.message || 'Unable to log in. Check backend server and credentials.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 px-4 py-8">
      <section className="grid w-full max-w-4xl overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl md:grid-cols-[0.9fr_1fr]">
        <div className="bg-[#082f5f] p-8 text-white">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/25 bg-white/10">
            <Utensils className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="mt-6 text-2xl font-semibold leading-tight">School Canteen Budget System</h1>
          <p className="mt-3 text-sm leading-6 text-blue-100">
            Internal admin access for annual budget setup, worksheets, records, and reports.
          </p>
          <div className="mt-8 rounded-lg border border-white/20 bg-white/10 p-4 text-xs text-blue-50">
            Seed account: admin@schoolcanteen.test / Admin123!
          </div>
        </div>

        <form className="p-8" onSubmit={handleSubmit}>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-700">Admin Login</p>
          <h2 className="mt-2 text-xl font-semibold text-slate-950">Sign in to continue</h2>
          <p className="mt-1 text-xs text-slate-600">Use the seeded admin account for local development.</p>

          <div className="mt-6 space-y-4">
            <label>
              <span className="field-label">Email</span>
              <input
                className="field-input h-10 text-sm"
                type="email"
                value={form.email}
                onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
                autoComplete="email"
                required
              />
            </label>
            <label>
              <span className="field-label">Password</span>
              <input
                className="field-input h-10 text-sm"
                type="password"
                value={form.password}
                onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
                autoComplete="current-password"
                required
              />
            </label>
          </div>

          {message && (
            <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
              {message}
            </div>
          )}

          <button type="submit" className="mt-6 h-10 w-full rounded-md bg-blue-700 px-4 text-sm font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-70" disabled={submitting}>
            <span className="inline-flex items-center justify-center gap-2">
              <LogIn className="h-4 w-4" aria-hidden="true" />
              {submitting ? 'Signing in...' : 'Sign In'}
            </span>
          </button>
        </form>
      </section>
    </main>
  );
}
