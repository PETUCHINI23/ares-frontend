# ARES Tickets: front-end

React 19 + Vite + TypeScript + React Router. Consume el `client-gateway` (`/api`).

## Pantallas

- **Cartelera**: próximo evento en grande, búsqueda, filtros por categoría y lista de boletos.
- **Detalle del evento**: cupo disponible y selector de boletos (máx. 10 por evento).
- **Carrito**: crea la orden y redirige a Stripe Checkout.
- **Regreso de Stripe** (`/checkout/success|cancel`): espera la confirmación del webhook.
- **Mis órdenes / detalle**: pagar o cancelar órdenes pendientes y ver los códigos de boleto.
- **Perfil**: nombre, teléfono y foto (columnas nuevas de auth-ms).
- **Administrar** (solo ADMIN): CRUD de eventos, cambio de estado de órdenes, roles y
  activación de usuarios.

## Desarrollo

```bash
npm install
cp .env.template .env      # VITE_API_URL=http://localhost:3000/api
npm run dev                # http://localhost:5173
```

El token JWT se guarda en `localStorage` y se valida al abrir la app con `GET /auth/verify`.
