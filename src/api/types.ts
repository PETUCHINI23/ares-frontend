export type Role = 'USER' | 'ADMIN';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  phone?: string | null;
  avatarUrl?: string | null;
  isActive?: boolean;
  lastLoginAt?: string | null;
  createdAt?: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export type EventCategory =
  | 'CONCIERTO'
  | 'TEATRO'
  | 'DEPORTES'
  | 'CONFERENCIA'
  | 'FESTIVAL'
  | 'OTRO';

export interface TicketEvent {
  id: number;
  title: string;
  description: string;
  category: EventCategory;
  venue: string;
  city: string;
  date: string;
  price: number;
  capacity: number;
  ticketsSold: number;
  ticketsAvailable: number;
  imageUrl?: string | null;
}

export interface Paginated<T> {
  data: T[];
  meta: { total: number; page: number; lastPage: number };
}

export type OrderStatus =
  | 'PENDING'
  | 'PAID'
  | 'PROCESSING'
  | 'DELIVERED'
  | 'CANCELLED';

export interface OrderItem {
  eventId: number;
  eventTitle: string;
  eventDate: string | null;
  quantity: number;
  price: number;
}

export interface Order {
  id: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  totalAmount: number;
  totalItems: number;
  currency: string;
  notes?: string | null;
  status: OrderStatus;
  paid: boolean;
  paidAt: string | null;
  cancelledAt: string | null;
  createdAt: string;
  orderItems: OrderItem[];
  orderReceipts: { receiptUrl: string } | null;
}

export interface PaymentSession {
  url: string;
  success_url: string;
  cancel_url: string;
}

export interface OrderWithPayment {
  order: Order;
  paymentSession: PaymentSession | null;
}

export interface EventInput {
  title: string;
  description: string;
  category: EventCategory;
  venue: string;
  city: string;
  date: string;
  price: number;
  capacity: number;
  imageUrl?: string;
}
