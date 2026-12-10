import { useCallback, useEffect, useState } from 'react';
import { getApplications } from '../services/api.js';

// Loads applications from the backend and reloads whenever the filters change
export default function useApplications(filters = {}) {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const { search = '', status = '', jobType = '', sort = 'desc' } = filters;

  const refetch = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      // Empty filters are left out of the query string
      const params = { sort };
      if (search) params.search = search;
      if (status) params.status = status;
      if (jobType) params.jobType = jobType;
      setApplications(await getApplications(params));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [search, status, jobType, sort]);

  useEffect(() => {
    refetch();
  }, [refetch]);

  return { applications, loading, error, refetch };
}
