import type { AutomationRule } from "./types";

/* ============================================================================
   Automation flows.

   A rule table can say "when a proposal is ready, create an approval". It
   cannot show that the approval branches, that one branch waits on a human, and
   that the other one stops. Every real automation has a branch, which is why
   the canvas exists.

   Positions are authored, not laid out at runtime: a deterministic graph is
   readable, and a force-directed one is a different picture every render.
   ========================================================================== */

export type NodeKind = "trigger" | "condition" | "action" | "approval" | "stop" | "notify";

export interface FlowNode {
  id: string;
  kind: NodeKind;
  label: string;
  sub: string;
  /** Grid coordinates, not pixels — the canvas multiplies by its own step. */
  x: number;
  y: number;
  /** Simple Icons slug, when the step happens in a partner tool. */
  brand?: string;
  state?: "idle" | "ran" | "blocked";
  /** Runs in the last 30 days that reached this node. */
  runs?: number;
}

export interface FlowEdge {
  from: string;
  to: string;
  label?: string;
  tone?: "default" | "yes" | "no";
}

export interface Flow {
  code: string;
  nodes: FlowNode[];
  edges: FlowEdge[];
}

export const FLOWS: Record<string, Flow> = {
  "AUT-1902": {
    code: "AUT-1902",
    nodes: [
      { id: "t", kind: "trigger", label: "Proposal ready", sub: "Status → awaiting-approval", x: 0, y: 1, state: "ran", runs: 7 },
      { id: "c", kind: "condition", label: "Value over € 50,000?", sub: "Proposal.value", x: 1, y: 1, state: "ran", runs: 7 },
      { id: "a1", kind: "approval", label: "Create approval", sub: "Route to Finance", x: 2, y: 0, state: "ran", runs: 5 },
      { id: "a2", kind: "action", label: "Auto-mark ready to send", sub: "No approval needed", x: 2, y: 2, state: "ran", runs: 2 },
      { id: "n", kind: "notify", label: "Notify owner", sub: "In-app and email", x: 3, y: 0, brand: "microsoftoutlook", state: "ran", runs: 5 },
    ],
    edges: [
      { from: "t", to: "c" },
      { from: "c", to: "a1", label: "Yes", tone: "yes" },
      { from: "c", to: "a2", label: "No", tone: "no" },
      { from: "a1", to: "n" },
    ],
  },
  "AUT-1903": {
    code: "AUT-1903",
    nodes: [
      { id: "t", kind: "trigger", label: "Nightly budget check", sub: "02:00 · every engagement", x: 0, y: 1, state: "ran", runs: 30 },
      { id: "c", kind: "condition", label: "Burn − elapsed > 15 pts?", sub: "Budget threshold · KB-1504", x: 1, y: 1, state: "ran", runs: 30 },
      { id: "s", kind: "stop", label: "Nothing to do", sub: "Within tolerance", x: 2, y: 2, state: "ran", runs: 27 },
      { id: "a1", kind: "action", label: "Raise risk signal", sub: "Category: Budget", x: 2, y: 0, state: "ran", runs: 3 },
      { id: "a2", kind: "action", label: "Create finance review task", sub: "Assign to budget owner", x: 3, y: 0, state: "ran", runs: 3 },
      { id: "n", kind: "notify", label: "Notify manager", sub: "Teams and in-app", x: 4, y: 0, brand: "microsoftteams", state: "ran", runs: 3 },
    ],
    edges: [
      { from: "t", to: "c" },
      { from: "c", to: "a1", label: "Yes", tone: "yes" },
      { from: "c", to: "s", label: "No", tone: "no" },
      { from: "a1", to: "a2" },
      { from: "a2", to: "n" },
    ],
  },
  "AUT-1905": {
    code: "AUT-1905",
    nodes: [
      { id: "t", kind: "trigger", label: "Meeting summary approved", sub: "Human review complete", x: 0, y: 1, state: "ran", runs: 18 },
      { id: "a1", kind: "action", label: "Read approved actions", sub: "Only items a human ticked", x: 1, y: 1, state: "ran", runs: 18 },
      { id: "a2", kind: "action", label: "Create work item per action", sub: "Linked to the meeting", x: 2, y: 1, state: "ran", runs: 18 },
      { id: "n", kind: "notify", label: "Notify assignees", sub: "In-app", x: 3, y: 1, state: "ran", runs: 18 },
    ],
    edges: [
      { from: "t", to: "a1" },
      { from: "a1", to: "a2" },
      { from: "a2", to: "n" },
    ],
  },
  "AUT-1906": {
    code: "AUT-1906",
    nodes: [
      { id: "t", kind: "trigger", label: "Client update drafted", sub: "By the assistant", x: 0, y: 1, state: "ran", runs: 6 },
      { id: "g", kind: "approval", label: "Human approval", sub: "Cannot be skipped", x: 1, y: 1, state: "blocked", runs: 6 },
      { id: "a", kind: "action", label: "Send to client contact", sub: "Via Outlook", x: 2, y: 0, brand: "microsoftoutlook", state: "idle", runs: 0 },
      { id: "s", kind: "stop", label: "Returned to author", sub: "With the reviewer's note", x: 2, y: 2, state: "idle", runs: 0 },
    ],
    edges: [
      { from: "t", to: "g" },
      { from: "g", to: "a", label: "Approved", tone: "yes" },
      { from: "g", to: "s", label: "Rejected", tone: "no" },
    ],
  },
  "AUT-1908": {
    code: "AUT-1908",
    nodes: [
      { id: "t", kind: "trigger", label: "Submission requested", sub: "Recruiter presses submit", x: 0, y: 1, state: "ran", runs: 11 },
      { id: "c", kind: "condition", label: "Valid consent on file?", sub: "CV sharing, unexpired", x: 1, y: 1, state: "ran", runs: 11 },
      { id: "a", kind: "action", label: "Build submission pack", sub: "CV plus checklist", x: 2, y: 0, state: "ran", runs: 9 },
      { id: "b", kind: "stop", label: "Block the action", sub: "Consent Missing", x: 2, y: 2, state: "blocked", runs: 2 },
      { id: "n", kind: "notify", label: "Ask candidate for consent", sub: "Consent form link", x: 3, y: 2, state: "ran", runs: 2 },
    ],
    edges: [
      { from: "t", to: "c" },
      { from: "c", to: "a", label: "Yes", tone: "yes" },
      { from: "c", to: "b", label: "No", tone: "no" },
      { from: "b", to: "n" },
    ],
  },
};

/** Rules with no authored flow fall back to a straight trigger → action pair,
 *  so the canvas never has an empty state for a rule that plainly exists. */
export function flowFor(rule: AutomationRule): Flow {
  return (
    FLOWS[rule.code] ?? {
      code: rule.code,
      nodes: [
        { id: "t", kind: "trigger", label: rule.trigger, sub: rule.scope, x: 0, y: 1, state: "ran", runs: rule.runs30d },
        { id: "a", kind: "action", label: rule.action, sub: rule.needsApproval ? "Requires approval" : "Runs automatically", x: 1, y: 1, state: "ran", runs: rule.runs30d },
      ],
      edges: [{ from: "t", to: "a" }],
    }
  );
}

/** The palette on the right. Grouped exactly the way the builder thinks:
 *  what starts it, what it does, and what it must ask a human first. */
export const PALETTE = [
  {
    group: "Triggers",
    items: [
      { name: "Record created", hint: "Any object, filtered by type" },
      { name: "Field changed", hint: "Status, owner, date or amount" },
      { name: "Date reached", hint: "Due date, renewal, milestone" },
      { name: "Schedule", hint: "Nightly, weekly or monthly" },
      { name: "Form submitted", hint: "From a portal or intake form" },
      { name: "Approval decided", hint: "Approved, rejected or changes requested" },
    ],
  },
  {
    group: "Logic",
    items: [
      { name: "Condition", hint: "Branch on a field or a signal" },
      { name: "Wait", hint: "Pause for a period or until a date" },
      { name: "Stop", hint: "End the run and log why" },
    ],
  },
  {
    group: "Actions",
    items: [
      { name: "Create work item", hint: "Assigned, dated, linked" },
      { name: "Update record", hint: "Set a field or a status" },
      { name: "Raise signal", hint: "Budget, timeline, client waiting" },
      { name: "Send notification", hint: "In-app, email, Teams or Slack" },
      { name: "Generate document", hint: "From an approved template" },
      { name: "Ask the assistant", hint: "Summarise, draft or check" },
    ],
  },
  {
    group: "Human in the loop",
    items: [
      { name: "Request approval", hint: "Route to a role or a named person" },
      { name: "Request consent", hint: "Send a consent form and wait" },
      { name: "Ask for review", hint: "Hold AI output until a human reads it" },
    ],
  },
];
