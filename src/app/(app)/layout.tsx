import { Sidebar } from "@/components/shell/sidebar";
import { Topbar } from "@/components/shell/topbar";
import { MobileNav } from "@/components/shell/mobile-nav";
import { CommandPalette } from "@/components/shell/command-palette";
import { AssistantDrawer } from "@/components/assistant/assistant-panel";
import { Toaster } from "@/components/shell/toaster";
import { AreaGuard } from "@/components/shell/area-guard";
import { AskBar } from "@/components/assistant/ask-bar";

/**
 * The workspace frame: a quiet app-coloured surround with the working surface
 * floating inside it. The inset is what gives dark mode its separation — panels
 * lift by luminance, not by shadow, which is the only way a near-black UI keeps
 * a readable hierarchy.
 */
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-dvh w-full overflow-hidden bg-app">
      <div className="hidden md:flex">
        <Sidebar />
      </div>

      <main className="flex min-w-0 flex-1 flex-col overflow-hidden md:py-1.5 md:pr-1.5">
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden border-line bg-canvas md:rounded-xl md:border md:shadow-xs">
          <Topbar />
          <div className="min-h-0 flex-1 overflow-y-auto">
            <div className="mx-auto w-full max-w-[1560px] px-4 pb-24 md:px-6 md:pb-10">
              <AreaGuard>{children}</AreaGuard>
              {/* The assistant's front door lives in the shell. Scoping it to
                  one tab of one page meant it vanished the moment anyone
                  navigated anywhere. */}
              <AskBar />
            </div>
          </div>
        </div>
      </main>

      <MobileNav />
      <CommandPalette />
      <AssistantDrawer />
      <Toaster />
    </div>
  );
}

