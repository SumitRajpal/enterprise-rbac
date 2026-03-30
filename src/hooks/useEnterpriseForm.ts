'use client';

import { useState, useCallback } from 'react';
import { useDispatch } from './useSelector';
import { useEnterpriseSlugs } from './useEnterprises';
import { actions } from '@/lib/store/actions';
import { generateId, generateSlug, hashPassword, now, slugify } from '@/lib/utils';
import { validateEnterpriseName, validateAdminUsername, validateAdminPassword } from '@/lib/validators';
import type { Enterprise, EnterpriseAdmin } from '@/lib/types';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';

interface AdminDraft {
  id: string;
  username: string;
  password: string;
  usernameError: string | null;
  passwordError: string | null;
}

interface EnterpriseFormState {
  name: string;
  slug: string;
  nameError: string | null;
  admins: AdminDraft[];
  selectedEntityIds: string[];
  selectedFeatures: Record<string, string[]>;
  isSubmitting: boolean;
}

export function useEnterpriseForm(existingEnterprise?: Enterprise) {
  const dispatch = useDispatch();
  const router = useRouter();
  const existingSlugs = useEnterpriseSlugs();

  const [state, setState] = useState<EnterpriseFormState>(() => ({
    name: existingEnterprise?.name ?? '',
    slug: existingEnterprise?.slug ?? '',
    nameError: null,
    admins: existingEnterprise
      ? [] // Don't show existing admins with passwords in edit form
      : [{ id: generateId(), username: '', password: '', usernameError: null, passwordError: null }],
    selectedEntityIds: existingEnterprise?.availableEntities ?? [],
    selectedFeatures: existingEnterprise?.availableFeatures ?? {},
    isSubmitting: false,
  }));

  const setName = useCallback((name: string) => {
    setState((s) => ({
      ...s,
      name,
      nameError: null,
      // Auto-generate slug if not editing existing
      slug: existingEnterprise ? s.slug : generateSlug(name, existingSlugs),
    }));
  }, [existingEnterprise, existingSlugs]);

  const setSlug = useCallback((slug: string) => {
    setState((s) => ({ ...s, slug: slugify(slug) }));
  }, []);

  const addAdmin = useCallback(() => {
    setState((s) => ({
      ...s,
      admins: [...s.admins, { id: generateId(), username: '', password: '', usernameError: null, passwordError: null }],
    }));
  }, []);

  const removeAdmin = useCallback((id: string) => {
    setState((s) => ({ ...s, admins: s.admins.filter((a) => a.id !== id) }));
  }, []);

  const updateAdmin = useCallback((id: string, field: 'username' | 'password', value: string) => {
    setState((s) => ({
      ...s,
      admins: s.admins.map((a) =>
        a.id === id
          ? {
              ...a,
              [field]: value,
              [`${field}Error`]: null,
            }
          : a
      ),
    }));
  }, []);

  const setEntitySelection = useCallback(
    (entityIds: string[], features: Record<string, string[]>) => {
      setState((s) => ({ ...s, selectedEntityIds: entityIds, selectedFeatures: features }));
    },
    []
  );

  const validate = (): boolean => {
    let valid = true;
    const nameError = validateEnterpriseName(state.name);
    if (nameError) {
      setState((s) => ({ ...s, nameError }));
      valid = false;
    }

    if (!existingEnterprise && state.admins.length === 0) {
      toast.error('Add at least one admin account');
      valid = false;
    }

    const updatedAdmins = state.admins.map((a) => {
      const usernameError = validateAdminUsername(a.username);
      const passwordError = validateAdminPassword(a.password);
      if (usernameError || passwordError) valid = false;
      return { ...a, usernameError, passwordError };
    });

    setState((s) => ({ ...s, admins: updatedAdmins }));
    return valid;
  };

  const handleSubmit = useCallback(async () => {
    if (!validate()) return;

    setState((s) => ({ ...s, isSubmitting: true }));

    try {
      if (existingEnterprise) {
        // Update only name/slug
        dispatch(
          actions.updateEnterprise(existingEnterprise.id, {
            name: state.name.trim(),
            slug: state.slug,
          })
        );
        toast.success('Enterprise updated');
        router.push(`/super-admin/enterprises/${existingEnterprise.id}`);
      } else {
        const admins: EnterpriseAdmin[] = state.admins.map((a) => ({
          id: a.id,
          username: a.username.trim(),
          passwordHash: hashPassword(a.password),
        }));

        const enterprise: Enterprise = {
          id: generateId(),
          name: state.name.trim(),
          slug: state.slug,
          createdAt: now(),
          updatedAt: now(),
          enterpriseAdmins: admins,
          availableEntities: state.selectedEntityIds,
          availableFeatures: state.selectedFeatures,
          roles: [],
        };

        dispatch(actions.createEnterprise(enterprise));
        toast.success(`Enterprise "${enterprise.name}" created`);
        router.push(`/super-admin/enterprises/${enterprise.id}`);
      }
    } finally {
      setState((s) => ({ ...s, isSubmitting: false }));
    }
  }, [state, existingEnterprise, dispatch, router]);

  return {
    state,
    setName,
    setSlug,
    addAdmin,
    removeAdmin,
    updateAdmin,
    setEntitySelection,
    handleSubmit,
  };
}
