import { MobileChrome } from '@/components/layout/mobile-nav';
import { CommandPalette } from '@/components/layout/command-palette';
import { AssistantDrawer, NotificationsPanel } from '@/components/layout/overlays';
import { RoleProvider } from '@/components/layout/role-context';
import { Sidebar } from '@/components/layout/sidebar';
import { WorkTopbar } from '@/components/layout/work-topbar';

/**
 * Product shell — cool paper stage, tinted rail, teal brand.
 */
export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <RoleProvider>
      <div className="canvas-glow min-h-dvh">
        <aside
          className="fixed inset-y-0 left-0 z-30 hidden w-rail lg:block"
          aria-label="App navigation"
        >
          <div className="h-full border-r border-line-1 bg-paper-2/80">
            <Sidebar />
          </div>
        </aside>

        <div className="lg:pl-rail">
          <MobileChrome />
          <WorkTopbar />
          <main className="stage mx-auto w-full max-w-content px-4 py-7 sm:px-6 lg:px-8 lg:py-9">
            {children}
          </main>
        </div>
        <CommandPalette />
        <NotificationsPanel />
        <AssistantDrawer />
      </div>
    </RoleProvider>
  );
}
