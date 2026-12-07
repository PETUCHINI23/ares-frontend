import { useState } from 'react';
import type { FormEvent } from 'react';
import { authApi } from '../api/endpoints';
import Notice from '../components/Notice';
import { useAuth } from '../context/AuthContext';
import { shortDate } from '../utils/format';
import { useAsync } from '../utils/useAsync';

export default function Profile() {
  const { applySession } = useAuth();
  const { data: profile, error, loading, setData } = useAsync(() => authApi.profile(), []);
  const [message, setMessage] = useState<{ tone: 'success' | 'error'; text: string } | null>(null);
  const [saving, setSaving] = useState(false);

  if (loading && !profile) return <p className="muted page-pad">Cargando perfil…</p>;
  if (error || !profile) return <div className="page-pad"><Notice tone="error">{error}</Notice></div>;

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const value = (key: string) => String(form.get(key) ?? '').trim() || undefined;
    setSaving(true);
    setMessage(null);
    try {
      const session = await authApi.updateProfile({
        name: value('name'),
        phone: value('phone'),
        avatarUrl: value('avatarUrl'),
      });
      applySession(session);
      setData(session.user);
      setMessage({ tone: 'success', text: 'Perfil guardado.' });
    } catch (err) {
      setMessage({ tone: 'error', text: (err as Error).message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="page-pad narrow" aria-labelledby="profile-title">
      <div className="profile-head">
        {profile.avatarUrl ? (
          <img className="avatar" src={profile.avatarUrl} alt="" />
        ) : (
          <span className="avatar avatar--initial" aria-hidden="true">
            {profile.name.charAt(0).toUpperCase()}
          </span>
        )}
        <div>
          <h1 id="profile-title" className="section-title">{profile.name}</h1>
          <p className="muted">
            {profile.email}
            {profile.role === 'ADMIN' && <span className="badge badge--admin">Administrador</span>}
          </p>
        </div>
      </div>

      <dl className="facts facts--inline">
        <div>
          <dt>Cliente desde</dt>
          <dd>{shortDate(profile.createdAt)}</dd>
        </div>
        <div>
          <dt>Último inicio de sesión</dt>
          <dd>{shortDate(profile.lastLoginAt) || 'Nunca'}</dd>
        </div>
      </dl>

      <form className="form" onSubmit={submit}>
        <label className="field">
          <span>Nombre</span>
          <input name="name" defaultValue={profile.name} minLength={2} maxLength={80} required />
        </label>
        <label className="field">
          <span>Teléfono</span>
          <input name="phone" type="tel" defaultValue={profile.phone ?? ''} placeholder="844 123 4567" />
        </label>
        <label className="field">
          <span>URL de tu foto</span>
          <input name="avatarUrl" type="url" defaultValue={profile.avatarUrl ?? ''} placeholder="https://…" />
        </label>
        {message && <Notice tone={message.tone}>{message.text}</Notice>}
        <button className="btn btn--ink" type="submit" disabled={saving}>
          {saving ? 'Guardando…' : 'Guardar cambios'}
        </button>
      </form>
    </section>
  );
}
