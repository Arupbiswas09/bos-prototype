import { ENGAGEMENTS, OPPORTUNITIES, RISKS, WORK_ITEMS } from "@/data/records";
import { APPROVALS } from "@/data/ops";

/* ============================================================================
   The assistant's answer shape, straight out of the UX document: never just
   prose. Every answer carries a summary, the records it drew on, the actions a
   human could take next, what was missing, and where the answer came from.

   Answers are matched deterministically from the record set — this is a
   prototype of the *interaction*, so the content has to be defensibly derived
   from data on screen rather than invented at render time.
   ========================================================================== */

export interface AnswerRecord {
  code: string;
  label: string;
  detail: string;
  href: string;
  tone?: "danger" | "warning" | "success" | "neutral";
}

export interface AnswerAction {
  label: string;
  kind: "task" | "draft" | "approve" | "open" | "share";
  detail?: string;
}

export interface Answer {
  summary: string;
  records?: AnswerRecord[];
  actions?: AnswerAction[];
  draft?: { title: string; body: string };
  missing?: string[];
  sources: string[];
  /** Rendered as a standing reminder when the question brushes a boundary the
   *  platform will not cross (ranking people, deciding pay, judging work). */
  boundary?: string;
}

const money = (n: number) => `€ ${n.toLocaleString("en-US")}`;

function riskAnswer(): Answer {
  const atRisk = ENGAGEMENTS.filter((e) => e.health !== "green");
  return {
    summary: `${atRisk.length} engagements are showing risk signals. The largest exposure is the Nord Logistics surge team, where ${money(254_200)} of a ${money(310_000)} budget is consumed at 61% of elapsed timeline — a projected overrun of ${money(41_000)}. Helix Soft is amber on timeline: two integration items required for UAT entry are still in validation with UAT scheduled for 24 August.`,
    records: atRisk.map((e) => ({
      code: e.code,
      label: e.name,
      detail: `${e.org} · ${e.health === "red" ? "Budget and dependency risk" : "Timeline risk"} · owner ${e.manager}`,
      href: `/engagements/${e.code}`,
      tone: e.health === "red" ? "danger" : "warning",
    })),
    actions: [
      { label: "Create finance review task for ENG-802", kind: "task", detail: "Assign to Femke Jansen, due 8 August" },
      { label: "Open the budget risk explanation", kind: "open", detail: "RSK-901" },
      { label: "Draft a client update for Helix Soft", kind: "draft" },
    ],
    missing: ["No mitigation owner recorded on RSK-907 (single-person dependency)"],
    sources: ["ENG-802 budget", "ENG-801 work items", "RSK-901", "RSK-902", "Nightly budget evaluation (AUT-1903)"],
  };
}

function waitingAnswer(): Answer {
  const waiting = APPROVALS.filter((a) => a.status === "waiting");
  return {
    summary: `${waiting.length} items are waiting on a human decision. Two are due today: the 2026 rate card for Nord Logistics, which blocks both the extension response and the 19 August milestone, and proposal v3 for Helix Soft, which the client expects before Thursday's steering call.`,
    records: waiting.slice(0, 5).map((a) => ({
      code: a.code,
      label: a.title,
      detail: `${a.type} · requested by ${a.requestedBy} · due ${a.due}`,
      href: "/approvals",
      tone: a.priority === "urgent" ? "danger" : a.priority === "high" ? "warning" : "neutral",
    })),
    actions: [
      { label: "Open the approvals queue", kind: "open" },
      { label: "Approve the rate card", kind: "approve", detail: "APR-1001 — € 240,000" },
      { label: "Create a follow-up task for the Meridian questionnaire", kind: "task" },
    ],
    sources: ["Approvals queue", "APR-1001", "APR-1002", "OPP-239"],
  };
}

function clientAnswer(): Answer {
  const org = "Helix Soft";
  return {
    summary: `${org} over the last two weeks: proposal v3 for the phase 2 integration platform (${money(186_000)}) went for internal approval on 3 August and is still waiting. The steering committee met on 5 August; the summary is drafted with 5 action items, 2 approved so far. Two client questions posted in the portal on 31 July are still unanswered — six days, and this account has historically escalated at seven.`,
    records: [
      { code: "OPP-238", label: "Integration platform — phase 2", detail: "Proposal stage · € 186,000 · 65% · closes 28 August", href: "/opportunities/OPP-238", tone: "warning" },
      { code: "ENG-801", label: "Integration platform — phase 1", detail: "Active · 68% complete · UAT entry at risk", href: "/engagements/ENG-801", tone: "warning" },
      { code: "MTG-1201", label: "Steering committee — 5 August", detail: "Summary drafted · 5 action items, 2 approved", href: "/meetings/MTG-1201" },
      { code: "APR-1002", label: "Proposal v3 approval", detail: "Waiting since 3 August · due today", href: "/approvals", tone: "danger" },
    ],
    actions: [
      { label: "Draft a portal reply to Dana Weiss", kind: "draft" },
      { label: "Approve proposal v3", kind: "approve" },
      { label: "Create a follow-up task before Thursday's call", kind: "task" },
    ],
    missing: ["No position recorded on monitoring scope — the question Dana asked on 31 July"],
    sources: ["ORG-101 activity", "OPP-238", "ENG-801", "MTG-1201", "Client portal thread"],
  };
}

function draftAnswer(): Answer {
  return {
    summary: "Here is a client update for Vista Health milestone 3, drafted from the 4 August review meeting summary and the current milestone status. It has not been sent — external communication requires your approval first.",
    draft: {
      title: "Client update — Vista Health, milestone 3",
      body: `Hello Marta,

A short update ahead of the 12 August sign-off.

Milestone 3 is complete. The reporting layer passed internal validation on 4 August and the two open items from our last review — the retention rule on archived records, and the export window for the audit report — are both resolved.

Two things for your side before sign-off:
• Confirmation that the 90-day export window meets your audit requirement.
• A named approver for the milestone certificate.

We remain on plan for the 30 October programme close.

Kind regards,
Sanne`,
    },
    actions: [
      { label: "Send for approval", kind: "approve", detail: "External communication — approval required" },
      { label: "Edit before approving", kind: "draft" },
      { label: "Create a follow-up task to chase the approver name", kind: "task" },
    ],
    sources: ["MTG-1205 summary", "ENG-803 milestone 3", "Client update template"],
  };
}

function consentAnswer(): Answer {
  return {
    summary: "Two candidate records cannot progress on consent grounds. Sofia Lind's CV-sharing consent is pending, which blocks the submission on the Northwind data engineer mandate. Nadia Haddad's data-processing consent expired, so her application cannot be reviewed until it is renewed. One partner submission from Northwind Consulting also arrived without consent evidence.",
    records: [
      { code: "APP-602", label: "Sofia Lind — Data Engineer", detail: "Checklist stage · consent pending · submission blocked", href: "/applications/APP-602", tone: "warning" },
      { code: "APP-604", label: "Nadia Haddad — Data Engineer", detail: "Screening · consent expired · review blocked", href: "/applications/APP-604", tone: "danger" },
      { code: "ENG-806", label: "Data engineering squad", detail: "Partner submission missing consent evidence", href: "/engagements/ENG-806", tone: "warning" },
    ],
    actions: [
      { label: "Send the consent form to Sofia Lind", kind: "draft" },
      { label: "Request renewed consent from Nadia Haddad", kind: "draft" },
      { label: "Create a task to chase Northwind for evidence", kind: "task" },
    ],
    missing: ["Consent evidence for one Northwind-submitted profile"],
    sources: ["APP-602", "APP-604", "Consent records", "AUT-1908 (submission block rule)"],
    boundary:
      "Consent status is a factual check. Nothing here ranks, scores or filters these candidates — a recruiter decides who progresses.",
  };
}

function budgetAnswer(): Answer {
  const r = RISKS[0];
  return {
    summary: r.aiExplanation,
    records: [
      { code: "ENG-802", label: "Peak-season surge team", detail: "Nord Logistics · budget € 310,000 · spent € 254,200", href: "/engagements/ENG-802", tone: "danger" },
      { code: "APR-1008", label: "Contract extension — Luca Ferrari", detail: "Approved 31 July · € 46,800 · one of the two extensions", href: "/approvals" },
      { code: "RSK-901", label: "Budget consumption ahead of progress", detail: "High severity · raised 3 August · owner Tomas Berg", href: "/engagements/ENG-802", tone: "danger" },
    ],
    actions: [
      { label: r.suggestedAction, kind: "task" },
      { label: "Open the engagement finance view", kind: "open" },
      { label: "Draft a change-request note for Erik Lund", kind: "draft" },
    ],
    missing: ["No change request raised for the July extensions"],
    sources: ["ENG-802 budget", "Cost records July", "AUT-1903 threshold rule", "KB-1504"],
    boundary:
      "This explains the signal and prepares a review. Pricing, scope and staffing changes stay with an authorised human.",
  };
}

function myWorkAnswer(): Answer {
  const mine = WORK_ITEMS.filter((w) => w.status !== "done").slice(0, 5);
  return {
    summary: `You have 3 work items due today and 6 due this week. The three today are BOS-105 (answer the Helix Soft portal questions), BOS-106 (proposal v3 pricing table) and BOS-118 (approve the 2026 rate card). BOS-118 is the one with knock-on effects: it blocks a milestone and an opportunity.`,
    records: mine.map((w) => ({
      code: w.code,
      label: w.title,
      detail: `${w.subLabel} · due ${w.due} · ${w.priority}`,
      href: `/work/item/${w.code}`,
      tone: w.priority === "urgent" ? "danger" : "neutral",
    })),
    actions: [
      { label: "Open My Work", kind: "open" },
      { label: "Draft the portal reply for BOS-105", kind: "draft" },
    ],
    sources: ["Work items assigned to you", "Due dates", "Dependency links"],
  };
}

function pipelineAnswer(): Answer {
  const open = OPPORTUNITIES.filter((o) => o.stage !== "won" && o.stage !== "lost");
  const total = open.reduce((s, o) => s + o.value, 0);
  const weighted = Math.round(open.reduce((s, o) => s + (o.value * o.probability) / 100, 0));
  return {
    summary: `${open.length} open opportunities worth ${money(total)}, weighted ${money(weighted)}. Two are blocked on internal action rather than on the client: the Nordics extension is waiting on the rate card, and Meridian Bank will not progress until the security assessment is returned on 11 August.`,
    records: open.slice(0, 5).map((o) => ({
      code: o.code,
      label: o.name,
      detail: `${o.org} · ${money(o.value)} · ${o.probability}% · closes ${o.closeDate}`,
      href: `/opportunities/${o.code}`,
      tone: o.priority === "urgent" ? "danger" : o.priority === "high" ? "warning" : "neutral",
    })),
    actions: [
      { label: "Open the pipeline board", kind: "open" },
      { label: "Create a task to finish the Meridian questionnaire", kind: "task" },
    ],
    sources: ["Opportunity records", "Stage history", "Approval queue"],
  };
}

const FALLBACK: Answer = {
  summary:
    "I can search, summarise, draft, prepare checklists and flag what is missing across the records you have access to. I do not make decisions — anything that leaves the building, or affects a person, comes back to you for approval first.",
  actions: [
    { label: "Show what is waiting on me", kind: "open" },
    { label: "Summarise today across the business", kind: "open" },
  ],
  sources: ["Your permissions", "Enabled capabilities"],
};

const MATCHERS: { test: RegExp; answer: () => Answer }[] = [
  { test: /risk|at risk|problem|escalat|delay/i, answer: riskAnswer },
  { test: /approv|waiting|pending|decision|sign.?off/i, answer: waitingAnswer },
  { test: /helix|client last|what happened|account summary|summari[sz]e .*(helix|client)/i, answer: clientAnswer },
  { test: /draft|write|prepare .*(update|email|message)|client update/i, answer: draftAnswer },
  { test: /consent|gdpr|missing consent|candidate.*(consent|missing)/i, answer: consentAnswer },
  { test: /budget|burn|overrun|cost|spend/i, answer: budgetAnswer },
  { test: /my (work|tasks|day)|assigned to me|due today|today/i, answer: myWorkAnswer },
  { test: /pipeline|opportunit|deal|forecast|revenue/i, answer: pipelineAnswer },
];

export function answerFor(question: string): Answer {
  const match = MATCHERS.find((m) => m.test.test(question));
  return match ? match.answer() : FALLBACK;
}

/** Questions the platform declines, with the reason. Typing one of these shows
 *  the refusal rather than an answer — the boundary is part of the product. */
export const REFUSALS: { test: RegExp; message: string }[] = [
  {
    test: /best candidate|rank|score .*(candidate|people|employee)|who should we (hire|pick|reject)|shortlist automatically/i,
    message:
      "I do not rank, score, select or reject candidates. I can prepare a factual requirement checklist showing what is found, not found, unknown or needs review, and you decide from there.",
  },
  {
    test: /performance|underperform|promote|terminate|fire |salary|raise|rate for .*person/i,
    message:
      "I do not judge performance or make people decisions. I can summarise objective activity — for example, records created, contacts logged, tasks completed — without drawing a conclusion about the person.",
  },
  {
    test: /sentiment|emotion|personality|how does .* feel/i,
    message:
      "I do not perform sentiment, emotion or personality analysis. I can summarise what was said and what was decided in a meeting or thread.",
  },
];

export function refusalFor(question: string) {
  return REFUSALS.find((r) => r.test.test(question))?.message ?? null;
}
