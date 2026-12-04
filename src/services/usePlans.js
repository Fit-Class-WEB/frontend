import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from './api';
import { useRequest } from './useRequest';

export function usePlans(path, key) {
  const [params, setParams] = useSearchParams();
  const [revision, setRevision] = useState(0);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState({ message: '', error: '' });
  const list = useRequest(path + '?revision=' + revision);
  const proposedId = Number(params.get('plan'));
  const active = list.data?.find(plan => plan[key] === proposedId) || list.data?.[0];
  const detail = useRequest(active ? path + '/' + active[key] + '?revision=' + revision : null);

  function choose(planId) {
    setNotice({ message: '', error: '' });
    setParams(planId ? { plan: String(planId) } : {}, { replace: true });
  }

  function clearNotice() {
    setNotice({ message: '', error: '' });
  }

  async function change(endpoint, options, message, close, selectGenerated = false) {
    setBusy(true);
    setNotice({ message: '', error: '' });
    try {
      const result = await api(endpoint, options);
      close?.();
      if (selectGenerated) choose(result[key]);
      setRevision(revision => revision + 1);
      setNotice({ message, error: '' });
    } catch (error) {
      setNotice({ message: '', error: error.message });
    } finally {
      setBusy(false);
    }
  }

  return { list, detail, choose, change, busy, notice, clearNotice };
}
