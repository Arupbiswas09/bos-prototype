import { SettingsLayout } from "@/components/pages/settings-page";

export default function Layout({ children }: { children: React.ReactNode }) {
  return <SettingsLayout>{children}</SettingsLayout>;
}
