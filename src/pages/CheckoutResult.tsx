import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { ordersApi } from '../api/endpoints';
import type { Order } from '../api/types';
import Notice from '../components/Notice';
import StatusBadge from '../components/StatusBadge';
import { money, shortId } from '../utils/format';

/**
 * Stripe regresa aquí con ?orderId=... El pago se confirma por el webhook
 * (payments-ms -> NATS -> orders-ms), así que consultamos la orden unos
 * segundos hasta que aparezca como pagada.
 */
export default function CheckoutResult({ result }: { result: 'success' | 'cancel' }) {
  const [params] = useSearchParams();
  const orderId = params.get('orderId');
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [gaveUp, setGaveUp] = useState(false);

  useEffect(() => {
    if (!orderId) return;
    let attempts = 0;
    let timer: number | undefined;
    let cancelled = false;

    const poll = async () => {
      try {
        const current = await ordersApi.get(orderId);
        if (cancelled) return;
        setOrder(current);
        if (result === 'success' && !current.paid && attempts++ < 15) {
          timer = window.setTimeout(poll, 2000);
        } else if (result === 'success' && !current.paid) {
          setGaveUp(true);
        }
      } catch (err) {
        if (!cancelled) setError((err as Error).message);
      }
    };
    void poll();
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [orderId, result]);

  if (!orderId) return <div className="page-pad narrow"><Notice tone="error">Falta el número de orden.</Notice></div>;

  return (
    <section className="page-pad narrow checkout">
      {result === 'success' ? (
        <>
          <h1 className="section-title">{order?.paid ? '¡Listo, tienes tus boletos!' : 'Confirmando tu pago…'}</h1>
          {!order?.paid && !gaveUp && <p className="muted">Stripe nos avisa en unos segundos. No cierres esta página.</p>}
          {gaveUp && (
            <Notice>
              Stripe aprobó el cobro pero aún no recibimos la confirmación. Revisa tu orden en un momento; también te
              llegará un correo.
            </Notice>
          )}
        </>
      ) : (
        <>
          <h1 className="section-title">Pago cancelado</h1>
          <p>Tu orden sigue apartada como pendiente. Puedes pagarla o cancelarla desde su detalle.</p>
        </>
      )}

      {error && <Notice tone="error">{error}</Notice>}

      {order && (
        <div className="checkout__summary">
          <span>Orden #{shortId(order.id)}</span>
          <StatusBadge status={order.status} />
          <strong>{money(order.totalAmount, order.currency)}</strong>
        </div>
      )}
      <Link to={`/orders/${orderId}`} className="btn btn--marigold">
        Ver la orden
      </Link>
    </section>
  );
}
