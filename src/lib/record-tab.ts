/** Resolve ?tab= against known ids; fall back to the first id. */
export function resolveRecordTab(
  requested: string | string[] | undefined,
  ids: readonly string[],
): string {
  const raw = Array.isArray(requested) ? requested[0] : requested;
  if (raw && ids.includes(raw)) return raw;
  return ids[0] ?? 'overview';
}
