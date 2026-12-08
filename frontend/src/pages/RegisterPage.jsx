import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import api from '../api.js';

export default function RegisterPage() {
  const { token, role } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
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
      await api.post('/auth/register', form);
      navigate('/login', { replace: true, state: { message: 'Account created. Please log in.' } });
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to create your account. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="auth-layout auth-layout-register">
      <div className="auth-intro">
        <p className="eyebrow">Join MediSlot</p>
        <h1>Make time for what matters: your health.</h1>
        <p>Create a patient account to get started with clinic appointments.</p>
      </div>
      <div className="auth-card">
        <p className="eyebrow">Get started</p>
        <h2>Create your account</h2>
        <p className="form-hint">Your account will be set up as a patient.</p>
        <form onSubmit={handleSubmit}>
          <label htmlFor="name">Full name</label>
          <input id="name" name="name" type="text" autoComplete="name" value={form.name} onChange={updateField} minLength="2" maxLength="80" required />
          <label htmlFor="email">Email address</label>
          <input id="email" name="email" type="email" autoComplete="email" value={form.email} onChange={updateField} required />
          <label htmlFor="password">Password</label>
          <input id="password" name="password" type="password" autoComplete="new-password" value={form.password} onChange={updateField} minLength="8" required />
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="primary-button" type="submit" disabled={submitting}>{submitting ? 'Creating account…' : 'Create account'}</button>
        </form>
        <p className="form-footer">Already registered? <Link to="/login">Log in</Link></p>
      </div>
    </section>
  );
}
