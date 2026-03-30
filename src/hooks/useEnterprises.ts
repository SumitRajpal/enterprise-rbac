'use client';

import { useMemo } from 'react';
import { useSelector } from './useSelector';
import {
  selectEnterprises,
  selectEnterpriseById,
  selectEnterpriseSlugs,
  selectEnterpriseCount,
  selectTotalAdminCount,
  selectTotalRoleCount,
} from '@/lib/store/selectors';

export function useEnterprises() {
  return useSelector(selectEnterprises);
}

export function useEnterprise(id: string) {
  const selector = useMemo(() => selectEnterpriseById(id), [id]);
  return useSelector(selector);
}

export function useEnterpriseSlugs() {
  return useSelector(selectEnterpriseSlugs);
}

export function useEnterpriseStats() {
  const enterpriseCount = useSelector(selectEnterpriseCount);
  const adminCount = useSelector(selectTotalAdminCount);
  const roleCount = useSelector(selectTotalRoleCount);
  return { enterpriseCount, adminCount, roleCount };
}
