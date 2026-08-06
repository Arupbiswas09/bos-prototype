'use client';

import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';

import { type Role, ROLE_LABELS } from '@/lib/nav';

export type { Role };
export { ROLE_LABELS };

type RoleContextValue = {
  role: Role;
  setRole: (role: Role) => void;
  label: string;
};

const RoleContext = createContext<RoleContextValue | null>(null);

export function RoleProvider({ children }: { children: ReactNode }) {
  const [role, setRole] = useState<Role>('leadership');
  const value = useMemo(
    () => ({ role, setRole, label: ROLE_LABELS[role] }),
    [role],
  );
  return <RoleContext.Provider value={value}>{children}</RoleContext.Provider>;
}

export function useRole() {
  const ctx = useContext(RoleContext);
  if (!ctx) throw new Error('useRole must be used inside RoleProvider');
  return ctx;
}
