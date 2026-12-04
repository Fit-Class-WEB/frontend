import { useEffect, useState } from 'react';
import { api } from './api';

export function useRequest(path) {
  const [request, setRequest] = useState({ path: null, data: null, error: '' });
  useEffect(() => {
    if (!path) return;
    const controller = new AbortController();
    api(path, { signal: controller.signal })
      .then(data => {
        if (!controller.signal.aborted) setRequest({ path, data, error: '' });
      })
      .catch(error => {
        if (!controller.signal.aborted) setRequest({ path, data: null, error: error.message });
      });
    return () => controller.abort();
  }, [path]);

  if (!path) return { data: null, loading: false, error: '' };
  if (request.path !== path) return { data: null, loading: true, error: '' };
  return { ...request, loading: false };
}
