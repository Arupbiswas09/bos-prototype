import type { Metadata, Viewport } from "next";
import { display, mono, sans } from "@/lib/fonts";
import { WorkspaceProvider, themeBootScript } from "@/components/workspace-provider";
import { TooltipProvider } from "@/components/ui/controls";
import "./globals.css";

export const metadata: Metadata = {
  title: "Business OS — ATCON",
  description:
    "AI-assisted Operational Intelligence Hub for service companies. One connected workspace for clients, people, projects, recruitment, documents and money.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F6F7F9" },
    { media: "(prefers-color-scheme: dark)", color: "#080809" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${sans.variable} ${display.variable} ${mono.variable}`}
    >
      <head>
        {/* Applies the stored theme before first paint. */}
        <script dangerouslySetInnerHTML={{ __html: themeBootScript }} />
      </head>
      <body>
        <WorkspaceProvider>
          <TooltipProvider>{children}</TooltipProvider>
        </WorkspaceProvider>
      </body>
    </html>
  );
}
