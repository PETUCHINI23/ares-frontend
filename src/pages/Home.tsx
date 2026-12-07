import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { eventsApi } from '../api/endpoints';
import type { EventCategory, TicketEvent } from '../api/types';
import TicketStub from '../components/TicketStub';
import Pagination from '../components/Pagination';
import Notice from '../components/Notice';
import { CATEGORIES, CATEGORY_LABELS, dateParts, longDate, money } from '../utils/format';
import { useAsync } from '../utils/useAsync';

function Marquee({ event }: { event: TicketEvent }) {
  const { day, month } = dateParts(event.date);
  return (
    <section className="marquee" aria-labelledby="marquee-title">
      {event.imageUrl && <img className="marquee__img" src={event.imageUrl} alt="" />}
      <div className="marquee__inner">
        <p className="marquee__kicker">Lo que sigue en cartelera</p>
        <h1 id="marquee-title" className="marquee__title">{event.title}</h1>
        <p className="marquee__meta">
          {longDate(event.date)}
          <br />
          {event.venue}, {event.city}
        </p>
        <div className="marquee__actions">
          <Link to={`/events/${event.id}`} className="btn btn--marigold">
            Comprar boletos desde {money(event.price)}
          </Link>
        </div>
      </div>
      <div className="marquee__day" aria-hidden="true">
        <span>{day}</span>
        <span>{month}</span>
      </div>
    </section>
  );
}

export default function Home() {
  const [params, setParams] = useSearchParams();
  const category = (params.get('category') ?? undefined) as EventCategory | undefined;
  const search = params.get('search') ?? '';
  const page = Number(params.get('page') ?? 1);
  const [searchDraft, setSearchDraft] = useState(search);

  useEffect(() => setSearchDraft(search), [search]);

  const { data, error, loading } = useAsync(
    () => eventsApi.list({ page, limit: 8, category, search: search || undefined }),
    [page, category, search],
  );
  // El hero muestra siempre el próximo evento, sin filtros
  const { data: next } = useAsync(() => eventsApi.list({ page: 1, limit: 1 }), []);

  const update = (changes: Record<string, string | undefined>) => {
    const nextParams = new URLSearchParams(params);
    Object.entries(changes).forEach(([key, value]) => (value ? nextParams.set(key, value) : nextParams.delete(key)));
    if (!('page' in changes)) nextParams.delete('page');
    setParams(nextParams);
  };

  return (
    <>
      {next?.data[0] ? (
        <Marquee event={next.data[0]} />
      ) : (
        <section className="marquee marquee--empty">
          <div className="marquee__inner">
            <h1 className="marquee__title">Cartelera ARES</h1>
            <p className="marquee__meta">Conciertos, teatro, deportes y conferencias en el norte de México.</p>
          </div>
        </section>
      )}

      <section className="board page-pad" aria-labelledby="board-title">
        <div className="board__head">
          <h2 id="board-title" className="section-title">Cartelera</h2>
          <form
            className="search"
            role="search"
            onSubmit={(e) => {
              e.preventDefault();
              update({ search: searchDraft.trim() || undefined });
            }}
          >
            <label htmlFor="search" className="sr-only">Buscar por evento, recinto o ciudad</label>
            <input
              id="search"
              type="search"
              placeholder="Evento, recinto o ciudad"
              value={searchDraft}
              onChange={(e) => setSearchDraft(e.target.value)}
            />
            <button className="btn btn--ink" type="submit">Buscar</button>
          </form>
        </div>

        <div className="chips" role="group" aria-label="Filtrar por categoría">
          <button type="button" className="chip" aria-pressed={!category} onClick={() => update({ category: undefined })}>
            Todo
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              className="chip"
              aria-pressed={category === cat}
              onClick={() => update({ category: cat })}
            >
              {CATEGORY_LABELS[cat]}
            </button>
          ))}
        </div>

        {error && <Notice tone="error">{error}</Notice>}
        {loading && !data && <p className="muted">Cargando cartelera…</p>}

        {data && data.data.length === 0 && (
          <div className="empty">
            <p>No hay eventos que coincidan{search ? ` con “${search}”` : ''}.</p>
            <button type="button" className="btn btn--ghost" onClick={() => setParams({})}>
              Ver toda la cartelera
            </button>
          </div>
        )}

        <div className="stubs">
          {data?.data.map((event) => <TicketStub key={event.id} event={event} />)}
        </div>

        {data && (
          <Pagination
            page={data.meta.page}
            lastPage={data.meta.lastPage}
            onChange={(p) => update({ page: String(p) })}
          />
        )}
      </section>
    </>
  );
}
