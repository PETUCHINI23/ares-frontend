import { Link, NavLink, Outlet, useNavigate } from 'react-router';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Layout() {
  const { user, isAdmin, logout } = useAuth();
  const { totalTickets } = useCart();
  const navigate = useNavigate();

  return (
    <div className="shell">
      <a className="skip-link" href="#main">Saltar al contenido</a>
      <header className="topbar">
        <div className="topbar__inner">
          <Link to="/" className="brand" aria-label="ARES Tickets, inicio">
            <span className="brand__mark" aria-hidden="true" />
            <span className="brand__name">ARES Tickets</span>
          </Link>
          <nav className="nav" aria-label="Principal">
            <NavLink to="/" end>Cartelera</NavLink>
            {user && <NavLink to="/orders">Mis órdenes</NavLink>}
            {isAdmin && <NavLink to="/admin">Administrar</NavLink>}
            <NavLink to="/cart" className="nav__cart">
              Carrito
              {totalTickets > 0 && <span className="nav__count" aria-label={`${totalTickets} boletos`}>{totalTickets}</span>}
            </NavLink>
            {user ? (
              <>
                <NavLink to="/profile" className="nav__user">{user.name.split(' ')[0]}</NavLink>
                <button
                  type="button"
                  className="nav__logout"
                  onClick={() => {
                    logout();
                    navigate('/');
                  }}
                >
                  Cerrar sesión
                </button>
              </>
            ) : (
              <NavLink to="/login" className="nav__login">Iniciar sesión</NavLink>
            )}
          </nav>
        </div>
      </header>
      <main id="main" className="main">
        <Outlet />
      </main>
      <footer className="footer">
        <p>ARES Tickets es un proyecto de Sistemas Distribuidos: NestJS, NATS, Stripe y React.</p>
        <p>Los pagos usan el modo de prueba de Stripe. Tarjeta de prueba: 4242 4242 4242 4242.</p>
      </footer>
    </div>
  );
}
