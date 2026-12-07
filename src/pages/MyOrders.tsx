import { useState } from 'react';
import { Link } from 'react-router';
import { ordersApi } from '../api/endpoints';
import Notice from '../components/Notice';
import Pagination from '../components/Pagination';
import StatusBadge from '../components/StatusBadge';
import { money, shortDate, shortId } from '../utils/format';
import { useAsync } from '../utils/useAsync';

export default function MyOrders() {
  const [page, setPage] = useState(1);
  const { data, error, loading } = useAsync(() => ordersApi.mine(page), [page]);

  return (
    <section className="page-pad narrow" aria-labelledby="orders-title">
      <h1 id="orders-title" className="section-title">Mis órdenes</h1>
      {error && <Notice tone="error">{error}</Notice>}
      {loading && !data && <p className="muted">Cargando órdenes…</p>}
      {data && data.data.length === 0 && (
        <div className="empty">
          <p>Todavía no compras boletos.</p>
          <Link to="/" className="btn btn--marigold">Ver cartelera</Link>
        </div>
      )}
      <ul className="orders">
        {data?.data.map((order) => (
          <li key={order.id}>
            <Link to={`/orders/${order.id}`} className="order-row">
              <span className="order-row__id">#{shortId(order.id)}</span>
              <span className="order-row__events">
                {order.orderItems.map((item) => item.eventTitle).join(', ')}
                <small className="muted">{shortDate(order.createdAt)}</small>
              </span>
              <StatusBadge status={order.status} />
              <span className="order-row__amount">{money(order.totalAmount, order.currency)}</span>
            </Link>
          </li>
        ))}
      </ul>
      {data && <Pagination page={data.meta.page} lastPage={data.meta.lastPage} onChange={setPage} />}
    </section>
  );
}
