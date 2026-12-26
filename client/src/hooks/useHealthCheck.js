import { useCallback, useEffect, useState } from 'react';
import { fetchHealthStatus } from '../services/healthService';

export function useHealthCheck() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const checkHealth = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchHealthStatus();
      setData(result);
    } catch (err) {
      setData(null);
      setError(
        err.response?.data?.message ||
          err.message ||
          'Unable to reach the NEON backend API.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkHealth();
  }, [checkHealth]);

  return { data, loading, error, checkHealth };
}
