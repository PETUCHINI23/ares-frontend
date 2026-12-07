import { useState } from 'react';
import { Link, useLocation, useParams } from 'react-router';
import { ordersApi } from '../api/endpoints';
import Notice from '../components/Notice';
import StatusBadge from '../components/StatusBadge';
import { longDate, money, shortDate, shortId, ticketCodes } from '../utils/format';
import { useAsync } from '../utils/useAsync';

export default function OrderDetail() {
  const { id } = useParams();
  const location = useLocation();
  const paymentPending = (location.state as { paymentPending?: boolean } | null)?.paymentPending;
  const { data: order, error, loading, setData } = useAsync(() => ordersApi.get(id!), [id]);
  const [actionError, setActionError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (loading && !order) return <p className="muted page-pad">Cargando orden…</p>;
  if (error || !order)
    return (
      <div className="page-pad narrow">
        <Notice tone="error">{error ?? 'No encontramos esta orden.'}</Notice>
        <Link to="/orders">Ver mis órdenes</Link>
      </div>
    );

  const pay = async () => {
    setBusy(true);
    setActionError(null);
    try {
      const { paymentSession } = await ordersApi.pay(order.id);
      if (paymentSession?.url) window.location.assign(paymentSession.url);
    } catch (err) {
      setActionError((err as Error).message);
      setBusy(false);
    }
  };

  const cancel = async () => {
    if (!window.confirm('¿Cancelar esta orden? Los boletos se liberan.')) return;
    setBusy(true);
    setActionError(null);
    try {
      setData(await ordersApi.cancel(order.id));
    } catch (err) {
      setActionError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const codes = order.paid ? ticketCodes(order) : [];

  return (
    <section className="page-pad narrow" aria-labelledby="order-title">
      <Link to="/orders" className="back">Mis órdenes</Link>
      <div className="order-head">
        <h1 id="order-title" className="section-title">Orden #{shortId(order.id)}</h1>
        <StatusBadge status={order.status} />
      </div>
      <p className="muted">
        Creada el {shortDate(order.createdAt)}
        {order.paidAt && `; pagada el ${shortDate(order.paidAt)}`}
        {order.cancelledAt && `; cancelada el ${shortDate(order.cancelledAt)}`}
      </p>

      {paymentPending && order.status === 'PENDING' && (
        <Notice>Creamos tu orden pero no se pudo abrir el pago. Inténtalo de nuevo con el botón Pagar ahora.</Notice>
      )}

      <ul className="lines">
        {order.orderItems.map((item) => (
          <li key={item.eventId} className="line line--static">
            <div>
              <Link to={`/events/${item.eventId}`} className="line__title">{item.eventTitle}</Link>
              <p className="muted">{longDate(item.eventDate)}</p>
            </div>
            <span>
              {item.quantity} × {money(item.price, order.currency)}
            </span>
            <span className="line__amount">{money(item.quantity * item.price, order.currency)}</span>
          </li>
        ))}
      </ul>
      <div className="total">
        <span>Total</span>
        <strong>{money(order.totalAmount, order.currency)}</strong>
      </div>
      {order.notes && <p className="muted">Nota: {order.notes}</p>}

      {actionError && <Notice tone="error">{actionError}</Notice>}

      {order.status === 'PENDING' && (
        <div className="actions">
          <button type="button" className="btn btn--marigold" onClick={pay} disabled={busy}>
            Pagar ahora
          </button>
          <button type="button" className="btn btn--ghost" onClick={cancel} disabled={busy}>
            Cancelar orden
          </button>
        </div>
      )}

      {codes.length > 0 && (
        <section className="tickets" aria-labelledby="tickets-title">
          <h2 id="tickets-title" className="subsection-title">Tus boletos</h2>
          <p className="muted">Presenta estos códigos en la entrada. También te los enviamos por correo.</p>
          <ul className="tickets__list">
            {codes.map(({ code, title }) => (
              <li key={code} className="mini-ticket">
                <code>{code}</code>
                <span>{title}</span>
              </li>
            ))}
          </ul>
          {order.orderReceipts?.receiptUrl && (
            <a href={order.orderReceipts.receiptUrl} target="_blank" rel="noreferrer">
              Ver recibo de Stripe
            </a>
          )}
        </section>
      )}
    </section>
  );
}
