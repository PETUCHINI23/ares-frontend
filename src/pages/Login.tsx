import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import Notice from '../components/Notice';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? '/';
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setSending(true);
    setError(null);
    try {
      await login(String(form.get('email')), String(form.get('password')));
      navigate(from, { replace: true });
    } catch (err) {
      setError((err as Error).message === 'Invalid credentials' ? 'Correo o contraseña incorrectos.' : (err as Error).message);
      setSending(false);
    }
  };

  return (
    <section className="auth page-pad">
      <h1 className="section-title">Iniciar sesión</h1>
      <form className="form" onSubmit={submit}>
        <label className="field">
          <span>Correo</span>
          <input name="email" type="email" autoComplete="email" required />
        </label>
        <label className="field">
          <span>Contraseña</span>
          <input name="password" type="password" autoComplete="current-password" required />
        </label>
        {error && <Notice tone="error">{error}</Notice>}
        <button className="btn btn--ink btn--block" type="submit" disabled={sending}>
          {sending ? 'Entrando…' : 'Iniciar sesión'}
        </button>
      </form>
      <p>
        ¿No tienes cuenta? <Link to="/register" state={location.state}>Crea una</Link>
      </p>
    </section>
  );
}
