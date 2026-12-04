
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext.js';
import { errorMessage } from '../api';

export default function AuthPage({ mode }) {
  const isRegister = mode === 'register';
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
  });

  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const set = (field) => (e) =>
    setForm({ ...form, [field]: e.target.value });

  async function onSubmit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);

    try {
      if (isRegister) {
        await register(form.name, form.email, form.password);
      } else {
        await login(form.email, form.password);
      }

      navigate('/');
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="card auth" onSubmit={onSubmit} noValidate>
      <h1>{isRegister ? 'Create your account' : 'Welcome back'}</h1>

      {error && <p className="error" role="alert">{error}</p>}

      {isRegister && (
        <label>
          Name
          <input value={form.name} onChange={set('name')} />
        </label>
      )}

      <label>
        Email
        <input
          type="email"
          value={form.email}
          onChange={set('email')}
        />
      </label>

      <label>
        Password
        <input
          type="password"
          value={form.password}
          onChange={set('password')}
        />
      </label>

      <button disabled={busy}>
        {isRegister ? 'Sign up' : 'Log in'}
      </button>

      <p>
        {isRegister ? 'Already have an account? ' : 'New here? '}
        <Link to={isRegister ? '/login' : '/register'}>
          {isRegister ? 'Log in' : 'Create an account'}
        </Link>
      </p>
    </form>
  );
}
