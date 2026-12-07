import type { EventCategory, Order, OrderStatus } from '../api/types';

const TZ = 'America/Monterrey';

export const money = (amount: number, currency = 'mxn') =>
  new Intl.NumberFormat('es-MX', { style: 'currency', currency: currency.toUpperCase() }).format(amount);

export const longDate = (date: string | null | undefined) =>
  date
    ? new Intl.DateTimeFormat('es-MX', { dateStyle: 'full', timeStyle: 'short', timeZone: TZ }).format(new Date(date))
    : '';

export const shortDate = (date: string | null | undefined) =>
  date
    ? new Intl.DateTimeFormat('es-MX', { dateStyle: 'medium', timeStyle: 'short', timeZone: TZ }).format(new Date(date))
    : '';

/** Partes para el bloque de fecha del boleto */
export const dateParts = (date: string) => {
  const d = new Date(date);
  const part = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat('es-MX', { ...options, timeZone: TZ }).format(d);
  return {
    day: part({ day: 'numeric' }),
    month: part({ month: 'short' }).replace('.', ''),
    weekday: part({ weekday: 'short' }).replace('.', ''),
    time: part({ hour: 'numeric', minute: '2-digit' }),
  };
};

export const CATEGORY_LABELS: Record<EventCategory, string> = {
  CONCIERTO: 'Conciertos',
  TEATRO: 'Teatro',
  DEPORTES: 'Deportes',
  CONFERENCIA: 'Conferencias',
  FESTIVAL: 'Festivales',
  OTRO: 'Otros',
};

export const CATEGORIES = Object.keys(CATEGORY_LABELS) as EventCategory[];

export const STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING: 'Pendiente de pago',
  PAID: 'Pagada',
  PROCESSING: 'En proceso',
  DELIVERED: 'Boletos entregados',
  CANCELLED: 'Cancelada',
};

export const STATUSES = Object.keys(STATUS_LABELS) as OrderStatus[];

export const shortId = (id: string) => id.slice(0, 8).toUpperCase();

/** Mismos códigos que manda mail-ms en el correo de confirmación */
export const ticketCodes = (order: Order) => {
  const codes: { code: string; title: string }[] = [];
  let n = 1;
  for (const item of order.orderItems) {
    for (let i = 0; i < item.quantity; i++) {
      codes.push({ code: `ARES-${shortId(order.id)}-${String(n++).padStart(2, '0')}`, title: item.eventTitle });
    }
  }
  return codes;
};

/** Para <input type="datetime-local"> */
export const toLocalInput = (date: string) => {
  const d = new Date(date);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};
