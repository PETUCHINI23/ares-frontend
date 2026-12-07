export default function Pagination({
  page,
  lastPage,
  onChange,
}: {
  page: number;
  lastPage: number;
  onChange: (page: number) => void;
}) {
  if (lastPage <= 1) return null;
  return (
    <nav className="pagination" aria-label="Paginación">
      <button type="button" className="btn btn--ghost" disabled={page <= 1} onClick={() => onChange(page - 1)}>
        Anterior
      </button>
      <span className="muted">
        Página {page} de {lastPage}
      </span>
      <button type="button" className="btn btn--ghost" disabled={page >= lastPage} onClick={() => onChange(page + 1)}>
        Siguiente
      </button>
    </nav>
  );
}
