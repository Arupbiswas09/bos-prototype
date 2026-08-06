import { ApplicationRecord } from "@/components/record/record-pages";

export default async function Page({ params }: { params: Promise<{ code: string }> }) {
  const p = await params;
  return <ApplicationRecord code={p.code} />;
}
