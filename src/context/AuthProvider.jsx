import { useCallback, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { api, errorMessage, session, SESSION_EXPIRED } from '../services/api';
import { AuthContext } from './auth';

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  // checking: há um token salvo e ainda não sabemos se ele vale.
  const [status, setStatus] = useState(() => (session.get() ? 'checking' : 'ready'));
  const [error, setError] = useState('');

  const checkSession = useCallback(() => {
    if (!session.get()) return;
    setStatus('checking');
    api.me()
      .then((me) => {
        setUser(me);
        setStatus('ready');
      })
      .catch((failure) => {
        // Um 401 já limpou o token; qualquer outra falha é do servidor ou da rede.
        setError(errorMessage(failure));
        setStatus(session.get() ? 'failed' : 'ready');
      });
  }, []);

  useEffect(checkSession, [checkSession]);

  useEffect(() => {
    const handleExpired = () => {
      setUser(null);
      toast.error('Sua sessão expirou. Entre novamente.', { id: 'expired' });
    };
    window.addEventListener(SESSION_EXPIRED, handleExpired);
    return () => window.removeEventListener(SESSION_EXPIRED, handleExpired);
  }, []);

  const value = useMemo(() => {
    const start = async (request) => {
      const result = await request;
      session.save(result.token);
      setUser(result.user);
    };
    return {
      user,
      status,
      error,
      setUser,
      retry: checkSession,
      login: (body) => start(api.login(body)),
      register: (body) => start(api.register(body)),
      enterAsGuest: () => start(api.guest()),
      logout: () => {
        session.clear();
        setUser(null);
        setStatus('ready');
      },
    };
  }, [user, status, error, checkSession]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
