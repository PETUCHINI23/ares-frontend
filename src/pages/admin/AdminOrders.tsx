import { useState } from 'react';
import { Link } from 'react-router';
import { ordersApi } from '../../api/endpoints';
import type { Order, OrderStatus } from '../../api/types';
import Notice from '../../components/Notice';
import Pagination from '../../components/Pagination';
import StatusBadge from '../../components/StatusBadge';
import { money, shortDate, shortId, STATUSES, STATUS_LABELS } from '../../utils/format';
import { useAsync } from '../../utils/useAsync';

// Transiciones que el admin puede hacer a mano (PAID solo lo pone Stripe)
const nextStatuses = (order: Order): OrderStatus[] => {
  if (order.status === 'CANCELLED' || order.status === 'DELIVERED') return [];
  if (!order.paid) return ['CANCELLED'];
  return (['PROCESSING', 'DELIVERED', 'CANCELLED'] as OrderStatus[]).filter((s) => s !== order.status);
};

export default function AdminOrders() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<OrderStatus | ''>('');
  const [notice, setNotice] = useState<{ tone: 'success' | 'error'; text: string } | null>(null);
  const { data, error, reload } = useAsync(() => ordersApi.all(page, status || undefined), [page, status]);

  const change = async (order: Order, next: OrderStatus) => {
    try {
      await ordersApi.changeStatus(order.id, next);
      setNotice({
        tone: 'success',
        text: `Orden #${shortId(order.id)}: ${STATUS_LABELS[next]}. Se envió un correo a ${order.customerEmail}.`,
      });
      void reload();
    } catch (err) {
      setNotice({ tone: 'error', text: (err as Error).message });
    }
  };

  return (
    <div className="admin-panel">
      <div className="admin-panel__head">
        <label className="field field--inline">
          <span>Estado</span>
          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value as OrderStatus | '');
              setPage(1);
            }}
          >
            <option value="">Todos</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>{STATUS_LABELS[s]}</option>
            ))}
          </select>
        </label>
        {data && <p className="muted">{data.meta.total} órdenes</p>}
      </div>
      {notice && <Notice tone={notice.tone}>{notice.text}</Notice>}
      {error && <Notice tone="error">{error}</Notice>}
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th scope="col">Orden</th>
              <th scope="col">Cliente</th>
              <th scope="col">Boletos</th>
              <th scope="col">Total</th>
              <th scope="col">Estado</th>
              <th scope="col">Cambiar a</th>
            </tr>
          </thead>
          <tbody>
            {data?.data.map((order) => (
              <tr key={order.id}>
                <td>
                  <Link to={`/orders/${order.id}`}>#{shortId(order.id)}</Link>
                  <br />
                  <small className="muted">{shortDate(order.createdAt)}</small>
                </td>
                <td>
                  {order.customerName}
                  <br />
                  <small className="muted">{order.customerEmail}</small>
                </td>
                <td>{order.totalItems}</td>
                <td>{money(order.totalAmount, order.currency)}</td>
                <td><StatusBadge status={order.status} /></td>
                <td>
                  {nextStatuses(order).length > 0 ? (
                    <select
                      aria-label={`Cambiar estado de la orden ${shortId(order.id)}`}
                      value=""
                      onChange={(e) => e.target.value && change(order, e.target.value as OrderStatus)}
                    >
                      <option value="">Elegir…</option>
                      {nextStatuses(order).map((s) => (
                        <option key={s} value={s}>{STATUS_LABELS[s]}</option>
                      ))}
                    </select>
                  ) : (
                    <span className="muted">Sin cambios</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {data && <Pagination page={data.meta.page} lastPage={data.meta.lastPage} onChange={setPage} />}
    </div>
  );
}
