import { PersonRecord } from "@/components/record/record-pages";

export default async function Page({ params }: { params: Promise<{ code: string }> }) {
  const p = await params;
  return <PersonRecord code={p.code} />;
}
