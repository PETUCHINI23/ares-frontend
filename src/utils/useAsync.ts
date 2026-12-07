import { useCallback, useEffect, useState } from 'react';

/** Carga datos y expone loading / error / reload */
export function useAsync<T>(loader: () => Promise<T>, deps: unknown[]) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const run = useCallback(loader, deps);

  const reload = useCallback(() => {
    setLoading(true);
    setError(null);
    return run()
      .then((result) => {
        setData(result);
        return result;
      })
      .catch((err: Error) => {
        setError(err.message);
        return null;
      })
      .finally(() => setLoading(false));
  }, [run]);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { data, error, loading, reload, setData };
}
