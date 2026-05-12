import { useState, useEffect, useCallback } from 'react';
import { api } from '../lib/api';

export function useApi(endpoint, deps = []) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    if (!endpoint) { setLoading(false); return; }
    let cancelled = false;
    setLoading(true);
    setError(null);
    api.get(endpoint)
      .then(res => { if (!cancelled) setData(res.data); })
      .catch(err => { if (!cancelled) setError(err.message); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [endpoint, refresh, ...deps]);

  const refetch = useCallback(() => setRefresh(r => r + 1), []);
  return { data, loading, error, refetch };
}
