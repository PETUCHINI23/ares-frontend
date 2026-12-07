import { useState } from 'react';
import { authApi } from '../../api/endpoints';
import type { User } from '../../api/types';
import Notice from '../../components/Notice';
import Pagination from '../../components/Pagination';
import { useAuth } from '../../context/AuthContext';
import { shortDate } from '../../utils/format';
import { useAsync } from '../../utils/useAsync';

export default function AdminUsers() {
  const { user: me } = useAuth();
  const [page, setPage] = useState(1);
  const [notice, setNotice] = useState<string | null>(null);
  const { data, error, reload } = useAsync(() => authApi.users(page), [page]);

  const update = async (user: User, changes: { role?: User['role']; isActive?: boolean }) => {
    try {
      await authApi.changeUser(user.id, changes);
      setNotice(null);
      void reload();
    } catch (err) {
      setNotice((err as Error).message);
    }
  };

  return (
    <div className="admin-panel">
      {notice && <Notice tone="error">{notice}</Notice>}
      {error && <Notice tone="error">{error}</Notice>}
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th scope="col">Usuario</th>
              <th scope="col">Teléfono</th>
              <th scope="col">Último acceso</th>
              <th scope="col">Rol</th>
              <th scope="col">Cuenta</th>
            </tr>
          </thead>
          <tbody>
            {data?.data.map((user) => {
              const isMe = user.id === me?.id;
              return (
                <tr key={user.id} className={user.isActive ? undefined : 'is-muted'}>
                  <td>
                    <strong>{user.name}</strong>
                    <br />
                    <small className="muted">{user.email}</small>
                  </td>
                  <td>{user.phone ?? <span className="muted">Sin teléfono</span>}</td>
                  <td>{shortDate(user.lastLoginAt) || <span className="muted">Nunca</span>}</td>
                  <td>
                    <select
                      aria-label={`Rol de ${user.name}`}
                      value={user.role}
                      disabled={isMe}
                      onChange={(e) => update(user, { role: e.target.value as User['role'] })}
                    >
                      <option value="USER">Cliente</option>
                      <option value="ADMIN">Administrador</option>
                    </select>
                  </td>
                  <td>
                    <button
                      type="button"
                      className={`linklike${user.isActive ? ' linklike--danger' : ''}`}
                      disabled={isMe}
                      onClick={() => update(user, { isActive: !user.isActive })}
                    >
                      {user.isActive ? 'Desactivar' : 'Activar'}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {data && <Pagination page={data.meta.page} lastPage={data.meta.lastPage} onChange={setPage} />}
    </div>
  );
}
