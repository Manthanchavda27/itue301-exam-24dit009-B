import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function LoginPage() {
  const { login, token, role } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (token) return <Navigate to={role === 'doctor' ? '/doctor' : '/book-appointment'} replace />;

  function updateField(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const user = await login(form.email, form.password);
      const target = user.role === 'doctor' ? '/doctor' : '/book-appointment';
      navigate(location.state?.from?.pathname || target, { replace: true });
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to log in. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="auth-layout">
      <div className="auth-intro">
        <p className="eyebrow">Care, made easier</p>
        <h1>Your health deserves a simpler schedule.</h1>
        <p>Sign in to manage your clinic appointments with MediSlot.</p>
      </div>
      <div className="auth-card">
        <p className="eyebrow">Welcome back</p>
        <h2>Log in</h2>
        <p className="form-hint">Enter your account details to continue.</p>
        {location.state?.message && <p className="form-success" role="status">{location.state.message}</p>}
        <form onSubmit={handleSubmit}>
          <label htmlFor="email">Email address</label>
          <input id="email" name="email" type="email" autoComplete="email" value={form.email} onChange={updateField} required />
          <label htmlFor="password">Password</label>
          <input id="password" name="password" type="password" autoComplete="current-password" value={form.password} onChange={updateField} required />
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="primary-button" type="submit" disabled={submitting}>{submitting ? 'Logging in…' : 'Log in'}</button>
        </form>
        <p className="form-footer">New to MediSlot? <Link to="/register">Create an account</Link></p>
      </div>
    </section>
  );
}
