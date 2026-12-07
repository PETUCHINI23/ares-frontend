import { useSearchParams } from 'react-router';
import AdminEvents from './AdminEvents';
import AdminOrders from './AdminOrders';
import AdminUsers from './AdminUsers';

const TABS = [
  { id: 'events', label: 'Eventos' },
  { id: 'orders', label: 'Órdenes' },
  { id: 'users', label: 'Usuarios' },
] as const;

export default function Admin() {
  const [params, setParams] = useSearchParams();
  const tab = params.get('tab') ?? 'events';

  return (
    <section className="page-pad admin" aria-labelledby="admin-title">
      <h1 id="admin-title" className="section-title">Administrar</h1>
      <div className="tabs" role="tablist" aria-label="Secciones de administración">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            id={`tab-${t.id}`}
            aria-selected={tab === t.id}
            aria-controls={`panel-${t.id}`}
            className="tab"
            onClick={() => setParams({ tab: t.id })}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`}>
        {tab === 'events' && <AdminEvents />}
        {tab === 'orders' && <AdminOrders />}
        {tab === 'users' && <AdminUsers />}
      </div>
    </section>
  );
}
