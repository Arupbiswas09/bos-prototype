import { AppShell } from '@/components/layout/app-shell';

/**
 * Product route group — customer-facing screens only.
 */
export default function ProductLayout({ children }: { children: React.ReactNode }) {
  return <AppShell>{children}</AppShell>;
}
