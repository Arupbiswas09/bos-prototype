import { notFound } from "next/navigation";
import { DashboardView, type DashboardKey } from "@/components/dashboard/dashboard-view";

const VIEWS: DashboardKey[] = [
  "pulse", "cockpit", "my-work", "risks", "kpi",
  "recruiter", "delivery", "finance", "client",
];

export function generateStaticParams() {
  return VIEWS.map((view) => ({ view }));
}

export default async function DashboardPage({ params }: { params: Promise<{ view: string }> }) {
  const { view } = await params;
  if (!VIEWS.includes(view as DashboardKey)) notFound();
  return <DashboardView view={view as DashboardKey} />;
}
