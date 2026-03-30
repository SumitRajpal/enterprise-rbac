'use client';

import React, { createContext, useContext, useEffect } from 'react';
import { getSessionFromCookie } from './auth';
import { useDispatch } from '@/hooks/useSelector';
import { actions } from '@/lib/store/actions';
import { useSelector } from '@/hooks/useSelector';
import { selectSession } from '@/lib/store/selectors';
import type { Session } from '@/lib/types';

interface AuthContextValue {
  session: Session | null;
}

const AuthContext = createContext<AuthContextValue>({ session: null });

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const dispatch = useDispatch();
  const session = useSelector(selectSession);

  // Rehydrate session from cookie on mount
  useEffect(() => {
    const cookieSession = getSessionFromCookie();
    if (cookieSession && !session) {
      dispatch(actions.setSession(cookieSession));
    }
  }, [dispatch, session]);

  return (
    <AuthContext.Provider value={{ session }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
