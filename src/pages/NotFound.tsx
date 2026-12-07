import { Link } from 'react-router';

export default function NotFound() {
  return (
    <section className="page-pad narrow">
      <h1 className="section-title">Esta página no existe</h1>
      <Link to="/" className="btn btn--marigold">Ir a la cartelera</Link>
    </section>
  );
}
