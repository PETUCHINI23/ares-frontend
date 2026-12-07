import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { eventsApi } from '../api/endpoints';
import Notice from '../components/Notice';
import QuantityInput from '../components/QuantityInput';
import { MAX_PER_EVENT, useCart } from '../context/CartContext';
import { CATEGORY_LABELS, longDate, money } from '../utils/format';
import { useAsync } from '../utils/useAsync';

export default function EventDetail() {
  const { id } = useParams();
  const { data: event, error, loading } = useAsync(() => eventsApi.get(id!), [id]);
  const { add, items } = useCart();
  const navigate = useNavigate();
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  if (loading) return <p className="muted page-pad">Cargando evento…</p>;
  if (error || !event)
    return (
      <div className="page-pad">
        <Notice tone="error">{error ?? 'No encontramos este evento.'}</Notice>
        <Link to="/">Volver a la cartelera</Link>
      </div>
    );

  const inCart = items.find((item) => item.eventId === event.id)?.quantity ?? 0;
  const max = Math.max(0, Math.min(MAX_PER_EVENT, event.ticketsAvailable) - inCart);
  const soldOut = event.ticketsAvailable <= 0;

  return (
    <article className="detail page-pad">
      <Link to="/" className="back">Volver a la cartelera</Link>
      <div className="detail__grid">
        <div>
          {event.imageUrl && <img className="detail__img" src={event.imageUrl} alt={`Imagen de ${event.title}`} />}
          <p className="detail__category">{CATEGORY_LABELS[event.category]}</p>
          <h1 className="detail__title">{event.title}</h1>
          <p className="detail__description">{event.description}</p>
        </div>

        <aside className="buybox" aria-label="Comprar boletos">
          <dl className="facts">
            <div>
              <dt>Cuándo</dt>
              <dd>{longDate(event.date)}</dd>
            </div>
            <div>
              <dt>Dónde</dt>
              <dd>
                {event.venue}
                <br />
                {event.city}
              </dd>
            </div>
            <div>
              <dt>Precio por boleto</dt>
              <dd className="buybox__price">{money(event.price)}</dd>
            </div>
            <div>
              <dt>Disponibles</dt>
              <dd>
                {event.ticketsAvailable} de {event.capacity}
              </dd>
            </div>
          </dl>

          {soldOut ? (
            <Notice>Este evento está agotado.</Notice>
          ) : max === 0 ? (
            <Notice>Ya tienes el máximo de boletos para este evento en tu carrito.</Notice>
          ) : (
            <>
              <div className="buybox__row">
                <span>Boletos</span>
                <QuantityInput label="Cantidad de boletos" value={Math.min(quantity, max)} max={max} onChange={setQuantity} />
              </div>
              <p className="buybox__subtotal">
                Subtotal <strong>{money(event.price * Math.min(quantity, max))}</strong>
              </p>
              <button
                type="button"
                className="btn btn--marigold btn--block"
                onClick={() => {
                  add(event, Math.min(quantity, max));
                  setAdded(true);
                  setQuantity(1);
                }}
              >
                Agregar al carrito
              </button>
            </>
          )}
          {added && (
            <Notice tone="success">
              Boletos agregados.{' '}
              <button type="button" className="linklike" onClick={() => navigate('/cart')}>
                Ir al carrito
              </button>
            </Notice>
          )}
          {inCart > 0 && !added && <p className="muted">Tienes {inCart} en tu carrito.</p>}
        </aside>
      </div>
    </article>
  );
}
