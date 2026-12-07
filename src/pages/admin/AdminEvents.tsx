import { useState } from 'react';
import { eventsApi } from '../../api/endpoints';
import type { TicketEvent } from '../../api/types';
import Notice from '../../components/Notice';
import Pagination from '../../components/Pagination';
import { CATEGORY_LABELS, money, shortDate } from '../../utils/format';
import { useAsync } from '../../utils/useAsync';
import EventForm from './EventForm';

export default function AdminEvents() {
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<TicketEvent | 'new' | null>(null);
  const [notice, setNotice] = useState<{ tone: 'success' | 'error'; text: string } | null>(null);
  const { data, error, reload } = useAsync(() => eventsApi.list({ page, limit: 10 }), [page]);

  const remove = async (event: TicketEvent) => {
    if (!window.confirm(`¿Quitar “${event.title}” de la cartelera?`)) return;
    try {
      await eventsApi.remove(event.id);
      setNotice({ tone: 'success', text: 'Evento quitado de la cartelera.' });
      void reload();
    } catch (err) {
      setNotice({ tone: 'error', text: (err as Error).message });
    }
  };

  return (
    <div className="admin-panel">
      {editing ? (
        <>
          <h2 className="subsection-title">{editing === 'new' ? 'Nuevo evento' : `Editar “${editing.title}”`}</h2>
          <EventForm
            initial={editing === 'new' ? undefined : editing}
            onCancel={() => setEditing(null)}
            onSubmit={async (input) => {
              if (editing === 'new') await eventsApi.create(input);
              else await eventsApi.update(editing.id, input);
              setNotice({ tone: 'success', text: editing === 'new' ? 'Evento creado.' : 'Cambios guardados.' });
              setEditing(null);
              void reload();
            }}
          />
        </>
      ) : (
        <>
          <div className="admin-panel__head">
            <p className="muted">Eventos próximos en cartelera.</p>
            <button type="button" className="btn btn--marigold" onClick={() => setEditing('new')}>
              Nuevo evento
            </button>
          </div>
          {notice && <Notice tone={notice.tone}>{notice.text}</Notice>}
          {error && <Notice tone="error">{error}</Notice>}
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th scope="col">Evento</th>
                  <th scope="col">Fecha</th>
                  <th scope="col">Precio</th>
                  <th scope="col">Vendidos</th>
                  <th scope="col"><span className="sr-only">Acciones</span></th>
                </tr>
              </thead>
              <tbody>
                {data?.data.map((event) => (
                  <tr key={event.id}>
                    <td>
                      <strong>{event.title}</strong>
                      <br />
                      <small className="muted">
                        {CATEGORY_LABELS[event.category]}, {event.venue}, {event.city}
                      </small>
                    </td>
                    <td>{shortDate(event.date)}</td>
                    <td>{money(event.price)}</td>
                    <td>
                      <meter min={0} max={event.capacity} value={event.ticketsSold} aria-label="Boletos vendidos" />{' '}
                      {event.ticketsSold}/{event.capacity}
                    </td>
                    <td className="table__actions">
                      <button type="button" className="linklike" onClick={() => setEditing(event)}>Editar</button>
                      <button type="button" className="linklike linklike--danger" onClick={() => remove(event)}>
                        Quitar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {data && <Pagination page={data.meta.page} lastPage={data.meta.lastPage} onChange={setPage} />}
        </>
      )}
    </div>
  );
}
