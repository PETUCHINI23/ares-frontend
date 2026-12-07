import { api } from './client';
import type {
  AuthResponse,
  EventCategory,
  EventInput,
  Order,
  OrderStatus,
  OrderWithPayment,
  Paginated,
  Role,
  TicketEvent,
  User,
} from './types';

// ---- Auth ----
export const authApi = {
  login: (email: string, password: string) =>
    api<AuthResponse>('/auth/login', { method: 'POST', body: { email, password } }),
  register: (data: { name: string; email: string; password: string; phone?: string }) =>
    api<AuthResponse>('/auth/register', { method: 'POST', body: data }),
  verify: () => api<AuthResponse>('/auth/verify'),
  profile: () => api<User>('/auth/profile'),
  updateProfile: (data: { name?: string; phone?: string; avatarUrl?: string }) =>
    api<AuthResponse>('/auth/profile', { method: 'PATCH', body: data }),
  users: (page = 1) => api<Paginated<User>>('/auth/users', { query: { page, limit: 20 } }),
  changeUser: (id: string, data: { role?: Role; isActive?: boolean }) =>
    api<User>(`/auth/users/${id}`, { method: 'PATCH', body: data }),
};

// ---- Eventos ----
export const eventsApi = {
  list: (params: { page?: number; limit?: number; category?: EventCategory; search?: string }) =>
    api<Paginated<TicketEvent>>('/events', { query: params }),
  get: (id: number | string) => api<TicketEvent>(`/events/${id}`),
  create: (data: EventInput) => api<TicketEvent>('/events', { method: 'POST', body: data }),
  update: (id: number, data: Partial<EventInput>) =>
    api<TicketEvent>(`/events/${id}`, { method: 'PATCH', body: data }),
  remove: (id: number) => api<unknown>(`/events/${id}`, { method: 'DELETE' }),
};

// ---- Órdenes ----
export const ordersApi = {
  create: (items: { eventId: number; quantity: number }[], notes?: string) =>
    api<OrderWithPayment>('/orders', { method: 'POST', body: { items, notes: notes || undefined } }),
  mine: (page = 1, status?: OrderStatus) =>
    api<Paginated<Order>>('/orders/me', { query: { page, status } }),
  all: (page = 1, status?: OrderStatus) =>
    api<Paginated<Order>>('/orders', { query: { page, status, limit: 15 } }),
  get: (id: string) => api<Order>(`/orders/id/${id}`),
  cancel: (id: string) => api<Order>(`/orders/${id}/cancel`, { method: 'POST' }),
  pay: (id: string) => api<OrderWithPayment>(`/orders/${id}/pay`, { method: 'POST' }),
  changeStatus: (id: string, status: OrderStatus) =>
    api<Order>(`/orders/${id}`, { method: 'PATCH', body: { status } }),
};
