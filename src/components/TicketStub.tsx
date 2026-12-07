import { Link } from 'react-router';
import type { TicketEvent } from '../api/types';
import { CATEGORY_LABELS, dateParts, money } from '../utils/format';

/** Un evento de la cartelera dibujado como boleto con talón perforado */
export default function TicketStub({ event }: { event: TicketEvent }) {
  const { day, month, weekday, time } = dateParts(event.date);
  const soldOut = event.ticketsAvailable <= 0;
  const fewLeft = !soldOut && event.ticketsAvailable <= Math.max(10, event.capacity * 0.1);

  return (
    <article className={`stub${soldOut ? ' stub--soldout' : ''}`}>
      <div className="stub__date">
        <span className="stub__weekday">{weekday}</span>
        <span className="stub__day">{day}</span>
        <span className="stub__month">{month}</span>
      </div>
      <div className="stub__body">
        <p className="stub__category">{CATEGORY_LABELS[event.category]}</p>
        <h3 className="stub__title">
          <Link to={`/events/${event.id}`} className="stub__link">
            {event.title}
          </Link>
        </h3>
        <p className="stub__place">
          {event.venue}, {event.city}. {time}
        </p>
      </div>
      <div className="stub__tear">
        <span className="stub__price">{money(event.price)}</span>
        <span className={`stub__stock${fewLeft ? ' stub__stock--low' : ''}`}>
          {soldOut ? 'Agotado' : fewLeft ? `Quedan ${event.ticketsAvailable}` : `${event.ticketsAvailable} disponibles`}
        </span>
      </div>
    </article>
  );
}
