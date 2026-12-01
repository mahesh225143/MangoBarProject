import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  AUTH_TOKEN_KEY,
  fetchCurrentCustomer,
  logoutCustomer,
  requestCustomerOtp,
  verifyCustomerOtp,
  type AuthUser,
  type RequestOtpResponse,
} from '../utils/paymentApi';

export const GUEST_SKIP_KEY = 'mango_bar_guest_skipped_v1';

interface AuthContextValue {
  user: AuthUser | null;
  token: string | null;
  isLoading: boolean;
  guestSkipped: boolean;
  skipOnboarding: () => void;
  requestOtp: (payload: {
    mode: 'login' | 'register';
    firstName?: string;
    lastName?: string;
    phoneNumber?: string;
    email?: string;
    identifier?: string;
  }) => Promise<RequestOtpResponse>;
  verifyOtp: (identifier: string, code: string) => Promise<AuthUser>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(() => {
    try {
      return window.localStorage.getItem(AUTH_TOKEN_KEY);
    } catch {
      return null;
    }
  });
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(() => Boolean(token));
  const [guestSkipped, setGuestSkipped] = useState<boolean>(() => {
    try {
      return window.sessionStorage.getItem(GUEST_SKIP_KEY) === '1';
    } catch {
      return false;
    }
  });

  const skipOnboarding = useCallback(() => {
    setGuestSkipped(true);
    try {
      window.sessionStorage.setItem(GUEST_SKIP_KEY, '1');
    } catch {
      // ignore storage errors
    }
  }, []);

  const persistToken = useCallback((nextToken: string | null) => {
    setToken(nextToken);
    try {
      if (nextToken) {
        window.localStorage.setItem(AUTH_TOKEN_KEY, nextToken);
      } else {
        window.localStorage.removeItem(AUTH_TOKEN_KEY);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    if (!token) {
      setUser(null);
      setIsLoading(false);
      return;
    }

    let cancelled = false;
    setIsLoading(true);
    fetchCurrentCustomer()
      .then((me) => {
        if (!cancelled) setUser(me);
      })
      .catch(() => {
        if (!cancelled) {
          setUser(null);
          persistToken(null);
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [token, persistToken]);

  const requestOtp = useCallback(
    async (payload: {
      mode: 'login' | 'register';
      firstName?: string;
      lastName?: string;
      phoneNumber?: string;
      email?: string;
      identifier?: string;
    }) => requestCustomerOtp(payload),
    []
  );

  const verifyOtp = useCallback(
    async (identifier: string, code: string) => {
      const res = await verifyCustomerOtp({ identifier, code });
      persistToken(res.token);
      setUser(res.user);
      return res.user;
    },
    [persistToken]
  );

  const logout = useCallback(async () => {
    try {
      await logoutCustomer();
    } catch {
      // clear client session even if backend offline
    }
    setUser(null);
    persistToken(null);
  }, [persistToken]);

  const value = useMemo<AuthContextValue>(
    () => ({ user, token, isLoading, guestSkipped, skipOnboarding, requestOtp, verifyOtp, logout }),
    [user, token, isLoading, guestSkipped, skipOnboarding, requestOtp, verifyOtp, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside <AuthProvider>');
  }
  return ctx;
}
