import { useCallback, useEffect, useState } from 'react';
import { authApi, userApi } from '../api';
import { TOKEN_KEY, USER_KEY } from '../api/client';
import { AuthContext } from './useAuth';

function readStoredUser() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [user, setUser] = useState(() => readStoredUser());
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem(TOKEN_KEY)));

  const persistAuth = useCallback((nextToken, nextUser) => {
    if (nextToken) {
      localStorage.setItem(TOKEN_KEY, nextToken);
      setToken(nextToken);
    }
    if (nextUser) {
      localStorage.setItem(USER_KEY, JSON.stringify(nextUser));
      setUser(nextUser);
    }
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setToken(null);
    setUser(null);
  }, []);

  const refreshUser = useCallback(async () => {
    const storedToken = localStorage.getItem(TOKEN_KEY);
    if (!storedToken) {
      setLoading(false);
      return null;
    }
    try {
      const me = await userApi.getMe();
      localStorage.setItem(USER_KEY, JSON.stringify(me));
      setUser(me);
      return me;
    } catch {
      logout();
      return null;
    } finally {
      setLoading(false);
    }
  }, [logout]);

  useEffect(() => {
    const storedToken = localStorage.getItem(TOKEN_KEY);
    if (!storedToken) {
      return undefined;
    }
    let cancelled = false;
    userApi
      .getMe()
      .then((me) => {
        if (!cancelled) {
          localStorage.setItem(USER_KEY, JSON.stringify(me));
          setUser(me);
        }
      })
      .catch(() => {
        if (!cancelled) {
          logout();
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [logout]);

  useEffect(() => {
    const handleUnauthorized = () => {
      logout();
      const { pathname } = window.location;
      if (pathname !== '/login' && pathname !== '/register') {
        const redirect = encodeURIComponent(pathname + window.location.search);
        window.location.assign(`/login?redirect=${redirect}`);
      }
    };
    window.addEventListener('htqltd:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('htqltd:unauthorized', handleUnauthorized);
  }, [logout]);

  const login = useCallback(
    async (credentials) => {
      const res = await authApi.login(credentials);
      persistAuth(res.token, res.user);
      return res.user;
    },
    [persistAuth],
  );

  const register = useCallback(
    async (payload) => {
      const res = await authApi.register(payload);
      persistAuth(res.token, res.user);
      return res.user;
    },
    [persistAuth],
  );

  const updateUserLocal = useCallback((nextUser) => {
    localStorage.setItem(USER_KEY, JSON.stringify(nextUser));
    setUser(nextUser);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        loading,
        isAuthenticated: Boolean(token && user),
        login,
        register,
        logout,
        refreshUser,
        updateUserLocal,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
