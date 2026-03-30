'use client';

import { useRouter } from 'next/navigation';
import { useSelector, useDispatch } from './useSelector';
import { selectSession, selectIsSuperAdmin, selectIsEnterpriseAdmin, selectCurrentEnterpriseId } from '@/lib/store/selectors';
import { actions } from '@/lib/store/actions';
import { logout } from '@/lib/auth/auth';
import { readStorage } from '@/lib/db/db';
import { login } from '@/lib/auth/auth';

export function useAuth() {
  const session = useSelector(selectSession);
  const isSuperAdmin = useSelector(selectIsSuperAdmin);
  const isEnterpriseAdmin = useSelector(selectIsEnterpriseAdmin);
  const currentEnterpriseId = useSelector(selectCurrentEnterpriseId);
  const dispatch = useDispatch();
  const router = useRouter();

  const handleLogin = async (username: string, password: string) => {
    const stored = readStorage();
    if (!stored.success) {
      return { success: false as const, error: 'Storage unavailable' };
    }

    const result = login(username, password, stored.data);
    if (result.success) {
      dispatch(actions.setSession(result.session));
    }
    return result;
  };

  const handleLogout = () => {
    logout();
    dispatch(actions.clearSession());
    router.push('/login');
  };

  return {
    session,
    isSuperAdmin,
    isEnterpriseAdmin,
    currentEnterpriseId,
    isAuthenticated: session !== null,
    login: handleLogin,
    logout: handleLogout,
  };
}
