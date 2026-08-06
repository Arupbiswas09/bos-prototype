import { notFound } from "next/navigation";
import { WorkPage } from "@/components/pages/work-page";
import type { WorkStatus } from "@/data/types";

const STATUSES: WorkStatus[] = ["backlog", "in-progress", "validation", "done"];

export function generateStaticParams() {
  return STATUSES.map((status) => ({ status }));
}

export default async function Page({ params }: { params: Promise<{ status: string }> }) {
  const { status } = await params;
  if (!STATUSES.includes(status as WorkStatus)) notFound();
  return <WorkPage status={status as WorkStatus} />;
}
