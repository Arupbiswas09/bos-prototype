"use client";

import * as React from "react";
import { PageHeader, ViewBar } from "@/components/shell/page-header";
import { ViewSwitcher, ViewTools, type ViewKind } from "@/components/views/view-switcher";
import { AssistantConversation } from "@/components/assistant/assistant-panel";
import { StatStrip } from "@/components/dashboard/widgets";

/**
 * Every list screen in the product is this component with different content
 * plugged into it. "One workspace, many views" only holds if the workspace is
 * literally one thing — so the header, the stat strip, the view tabs and the
 * conversation tab are shared, and each area supplies only what is specific to
 * its object.
 */
export function RecordListPage({
  title,
  description,
  people,
  stats,
  views,
  defaultView,
  actions,
  extraTools,
  savedView,
}: {
  title: string;
  description: string;
  people?: string[];
  stats?: React.ComponentProps<typeof StatStrip>["items"];
  views: Partial<Record<ViewKind, React.ReactNode>>;
  defaultView?: ViewKind;
  actions?: React.ReactNode;
  extraTools?: React.ReactNode;
  savedView?: string;
}) {
  const available = React.useMemo(
    () => (Object.keys(views) as ViewKind[]).filter((k) => views[k] !== undefined),
    [views],
  );
  const [view, setView] = React.useState<ViewKind>(defaultView ?? available[0]);

  return (
    <>
      <PageHeader
        title={title}
        description={description}
        people={people}
        actions={actions}
        // The numbers belong to the title block, not to a band of their own —
        // one region of "what this page is", then the work itself.
        footer={stats && <StatStrip items={stats} variant="plain" className="mt-5" />}
      />
      <div className="h-1" />
      <ViewBar
        left={<ViewSwitcher views={available} value={view} onChange={setView} />}
        right={<ViewTools extra={extraTools} savedView={savedView ?? "All records"} />}
      />
      {view === "conversation" && !views.conversation ? (
        <div className="mx-auto h-[calc(100dvh-320px)] max-w-3xl overflow-hidden rounded-xl border border-line bg-surface">
          <AssistantConversation contextLabel={title.toLowerCase()} />
        </div>
      ) : (
        views[view]
      )}
    </>
  );
}
