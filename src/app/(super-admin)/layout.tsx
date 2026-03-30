'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { SuperAdminSidebar } from '@/components/layout/SuperAdminSidebar';
import { TopBar } from '@/components/layout/TopBar';
import { useAuth } from '@/hooks/useAuth';
import { useSelector } from '@/hooks/useSelector';
import { selectIsEphemeralMode } from '@/lib/store/selectors';
import { AlertTriangle } from 'lucide-react';

export default function SuperAdminLayout({ children }: { children: React.ReactNode }) {
  const { session, isAuthenticated } = useAuth();
  const isEphemeral = useSelector(selectIsEphemeralMode);
  const router = useRouter();

  React.useEffect(() => {
    if (isAuthenticated && session?.userType !== 'super_admin') {
      router.replace('/enterprise/dashboard');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, session?.userType]);

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      <SuperAdminSidebar />
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        {isEphemeral && (
          <div className="bg-amber-50 border-b border-amber-200 px-4 py-2 flex items-center gap-2 text-amber-700 text-xs">
            <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
            <span>
              <strong>Ephemeral mode:</strong> Changes will not be saved (localStorage unavailable).
            </span>
          </div>
        )}
        <TopBar />
        <main className="flex-1 overflow-auto p-6">{children}</main>
      </div>
    </div>
  );
}
