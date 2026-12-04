import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { useSession } from '../services/sessionContext';

export function AuthForm({ register = false }) {
  const { user, signIn } = useSession();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  if (user) return <Navigate to="/dashboard" replace />;

  async function submit(event) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    if (register && values.password !== values.confirm_password) {
      setError('The passwords must match.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const profile = await signIn(register ? '/auth/register' : '/auth/login', values);
      navigate(profile ? '/dashboard' : '/onboarding', { replace: true });
    } catch (error) {
      setError(error.message);
    } finally {
      setBusy(false);
    }
  }

  return <><Navbar /><main className="auth-shell">
    <section className="card auth-card">
      <h1>{register ? 'Create your account' : 'Log in to FitClass'}</h1>
      <p className="muted">{register ? 'Set up your profile and plan your first week.' : 'Open your saved workouts and meals.'}</p>
      <form className="stack" onSubmit={submit}>
        {register && <label>Full name<input name="name" maxLength={100} autoComplete="name" required /></label>}
        <label>Email<input name="email" type="email" maxLength={255} autoComplete="email" required /></label>
        <div className="password-field">
          <label>Password<input name="password" type="password" minLength={register ? 8 : undefined} maxLength={72}
            aria-describedby={register ? 'password-hint' : undefined}
            autoComplete={register ? 'new-password' : 'current-password'} required /></label>
          {register && <small className="muted" id="password-hint">Use at least 8 characters.</small>}
        </div>
        {register && <label>Confirm password<input name="confirm_password" type="password" minLength={8} maxLength={72} autoComplete="new-password" required /></label>}
        {error && <p role="alert" className="notice error">{error}</p>}
        <button className="button primary" disabled={busy}>{busy ? 'Please wait…' : register ? 'Create Account' : 'Log in'}</button>
      </form>
      <p className="auth-switch">{register ? 'Already have an account? ' : 'New to FitClass? '}
        <Link to={register ? '/login' : '/register'}>{register ? 'Log in' : 'Create an account'}</Link></p>
    </section>
  </main></>;
}

export default function Login() {
  return <AuthForm />;
}
