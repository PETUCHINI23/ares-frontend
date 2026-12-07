import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { ordersApi } from '../api/endpoints';
import Notice from '../components/Notice';
import QuantityInput from '../components/QuantityInput';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { money, shortDate } from '../utils/format';

export default function Cart() {
  const { items, totalAmount, totalTickets, setQuantity, remove, clear } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  const checkout = async () => {
    if (!user) {
      navigate('/login', { state: { from: '/cart' } });
      return;
    }
    setSending(true);
    setError(null);
    try {
      const { order, paymentSession } = await ordersApi.create(
        items.map(({ eventId, quantity }) => ({ eventId, quantity })),
        notes.trim(),
      );
      clear();
      if (paymentSession?.url) {
        // Stripe Checkout; al terminar regresa a /checkout/success?orderId=...
        window.location.assign(paymentSession.url);
      } else {
        navigate(`/orders/${order.id}`, { state: { paymentPending: true } });
      }
    } catch (err) {
      setError((err as Error).message);
      setSending(false);
    }
  };

  if (items.length === 0) {
    return (
      <section className="page-pad narrow">
        <h1 className="section-title">Tu carrito está vacío</h1>
        <p>Elige un evento de la cartelera para agregar boletos.</p>
        <Link to="/" className="btn btn--marigold">Ver cartelera</Link>
      </section>
    );
  }

  return (
    <section className="page-pad narrow" aria-labelledby="cart-title">
      <h1 id="cart-title" className="section-title">Tu carrito</h1>
      <ul className="lines">
        {items.map((item) => (
          <li key={item.eventId} className="line">
            <div>
              <Link to={`/events/${item.eventId}`} className="line__title">{item.title}</Link>
              <p className="muted">
                {shortDate(item.date)}. {item.venue}
              </p>
            </div>
            <QuantityInput
              label={`Boletos para ${item.title}`}
              value={item.quantity}
              max={item.maxQuantity}
              onChange={(q) => setQuantity(item.eventId, q)}
            />
            <span className="line__amount">{money(item.price * item.quantity)}</span>
            <button type="button" className="linklike linklike--danger" onClick={() => remove(item.eventId)}>
              Quitar
            </button>
          </li>
        ))}
      </ul>

      <label className="field">
        <span>Nota para la orden (opcional)</span>
        <textarea
          maxLength={300}
          rows={2}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Por ejemplo: vamos con una persona en silla de ruedas"
        />
      </label>

      <div className="total">
        <span>
          {totalTickets} {totalTickets === 1 ? 'boleto' : 'boletos'}
        </span>
        <strong>{money(totalAmount)}</strong>
      </div>

      {error && <Notice tone="error">{error}</Notice>}

      <button type="button" className="btn btn--marigold btn--block" onClick={checkout} disabled={sending}>
        {sending ? 'Creando tu orden…' : user ? 'Pagar con Stripe' : 'Inicia sesión para pagar'}
      </button>
      <p className="muted small">
        Te llevaremos al checkout de Stripe. Los boletos se confirman cuando Stripe aprueba el pago.
      </p>
    </section>
  );
}
