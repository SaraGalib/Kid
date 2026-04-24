// frontend/src/hooks/useKidAuth.js
import { useState, useEffect, useCallback } from 'react';
import { api } from '../utils/api';

let globalKid = null;
const listeners = new Set();

function notify() { listeners.forEach(fn => fn(globalKid)); }

export function useKidAuth() {
  const [kid, setKid] = useState(globalKid);
  const [loading, setLoading] = useState(!globalKid);

  useEffect(() => {
    listeners.add(setKid);
    return () => listeners.delete(setKid);
  }, []);

  useEffect(() => {
    if (globalKid) { setLoading(false); return; }
    const token = localStorage.getItem('kidlink_token');
    if (!token) { setLoading(false); return; }

    api.get('/users/me')
      .then(({ kid }) => { globalKid = kid; notify(); setLoading(false); })
      .catch(() => { localStorage.removeItem('kidlink_token'); setLoading(false); });
  }, []);

  const login = useCallback(async (username, pin) => {
    const { token, kid: k } = await api.post('/auth/kid/login', { username, pin });
    localStorage.setItem('kidlink_token', token);
    globalKid = k;
    notify();
    return k;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('kidlink_token');
    globalKid = null;
    notify();
  }, []);

  const updateKid = useCallback((updates) => {
    globalKid = { ...globalKid, ...updates };
    notify();
  }, []);

  return { kid, loading, login, logout, updateKid };
}
