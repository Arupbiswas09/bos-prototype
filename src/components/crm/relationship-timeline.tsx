/**
 * Workbook §9.4 Timeline view — relationship / project progression (not activity dots).
 */
export function RelationshipTimeline({
  title = 'Relationship timeline',
  milestones,
}: {
  title?: string;
  milestones: { id: string; when: string; label: string; detail?: string }[];
}) {
  return (
    <section>
      <h2 className="mb-4 text-label font-semi text-ink-1">{title}</h2>
      <div className="relative overflow-x-auto pb-2">
        <div className="relative flex min-w-[36rem] gap-0 px-1 pt-6">
          <span className="absolute left-4 right-4 top-[1.65rem] h-px bg-line-2" aria-hidden />
          {milestones.map((m) => (
            <div
              key={m.id}
              className="relative z-10 flex w-[9rem] shrink-0 flex-col items-center px-2"
            >
              <span
                className="mb-2 size-2.5 rounded-full bg-accent ring-4 ring-paper-0"
                aria-hidden
              />
              <p className="nums text-center text-micro font-medium text-ink-3">{m.when}</p>
              <p className="mt-1 text-center text-label font-medium text-ink-1">{m.label}</p>
              {m.detail ? (
                <p className="mt-0.5 text-center text-micro text-ink-4">{m.detail}</p>
              ) : null}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
