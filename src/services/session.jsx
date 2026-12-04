import { useEffect, useState } from 'react';
import { api, tokenKey } from './api';

import { Session } from './sessionContext';

export function SessionProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(Boolean(localStorage.getItem(tokenKey)));
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);

  function logout() {
    localStorage.removeItem(tokenKey);
    setUser(null);
    setProfile(null);
    setLoading(false);
    setError('');
  }

  useEffect(() => {
    const controller = new AbortController();
    window.addEventListener('fitclass-session-ended', logout);
    if (localStorage.getItem(tokenKey)) {
      const options = { signal: controller.signal };
      Promise.all([api('/auth/me', options), api('/profile', options)]).then(([account, info]) => {
        if (controller.signal.aborted) return;
        setUser(account);
        setProfile(info);
      }).catch(error => {
        if (!controller.signal.aborted && error.status !== 401) setError(error.message);
      }).finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    }
    return () => {
      controller.abort();
      window.removeEventListener('fitclass-session-ended', logout);
    };
  }, [attempt]);

  async function signIn(path, body) {
    const { user, token } = await api(path, { method: 'POST', body });
    localStorage.setItem(tokenKey, token);
    try {
      const profile = path === '/auth/register' ? null : await api('/profile');
      setUser(user);
      setProfile(profile);
      return profile;
    } catch (error) {
      logout();
      throw error;
    }
  }

  function retry() {
    setLoading(true);
    setError('');
    setAttempt(previous => previous + 1);
  }

  return <Session.Provider value={{ user, profile, loading, error, retry, logout, signIn, setUser, setProfile }}>{children}</Session.Provider>;
}
