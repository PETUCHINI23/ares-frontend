import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import Notice from '../components/Notice';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? '/';
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const phone = String(form.get('phone') ?? '').trim();
    setSending(true);
    setError(null);
    try {
      await register({
        name: String(form.get('name')).trim(),
        email: String(form.get('email')).trim(),
        password: String(form.get('password')),
        phone: phone || undefined,
      });
      navigate(from, { replace: true });
    } catch (err) {
      const message = (err as Error).message;
      setError(message === 'User already exists' ? 'Ya existe una cuenta con ese correo.' : message);
      setSending(false);
    }
  };

  return (
    <section className="auth page-pad">
      <h1 className="section-title">Crear cuenta</h1>
      <form className="form" onSubmit={submit}>
        <label className="field">
          <span>Nombre</span>
          <input name="name" autoComplete="name" minLength={2} required />
        </label>
        <label className="field">
          <span>Correo</span>
          <input name="email" type="email" autoComplete="email" required />
        </label>
        <label className="field">
          <span>Teléfono (opcional)</span>
          <input name="phone" type="tel" autoComplete="tel" placeholder="844 123 4567" />
        </label>
        <label className="field">
          <span>Contraseña</span>
          <input
            name="password"
            type="password"
            autoComplete="new-password"
            minLength={8}
            required
            aria-describedby="password-hint"
          />
          <small id="password-hint" className="muted">
            Mínimo 8 caracteres con mayúscula, minúscula, número y símbolo.
          </small>
        </label>
        {error && <Notice tone="error">{error}</Notice>}
        <button className="btn btn--ink btn--block" type="submit" disabled={sending}>
          {sending ? 'Creando cuenta…' : 'Crear cuenta'}
        </button>
      </form>
      <p>
        ¿Ya tienes cuenta? <Link to="/login" state={location.state}>Inicia sesión</Link>
      </p>
    </section>
  );
}
