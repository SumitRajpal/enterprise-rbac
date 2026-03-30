'use client';

import { useMemo } from 'react';
import { useSelector } from './useSelector';
import {
  selectRolesByEnterpriseId,
  selectRoleById,
  selectCurrentEnterpriseRoles,
  selectCurrentEnterprise,
} from '@/lib/store/selectors';

export function useRoles(enterpriseId: string) {
  const selector = useMemo(() => selectRolesByEnterpriseId(enterpriseId), [enterpriseId]);
  return useSelector(selector);
}

export function useRole(enterpriseId: string, roleId: string) {
  const selector = useMemo(() => selectRoleById(enterpriseId, roleId), [enterpriseId, roleId]);
  return useSelector(selector);
}

export function useCurrentEnterpriseRoles() {
  return useSelector(selectCurrentEnterpriseRoles);
}

export function useCurrentEnterprise() {
  return useSelector(selectCurrentEnterprise);
}
