import type { Role } from "@/lib/nav";
import type { Approval, WorkItem } from "./types";
import { TEAM } from "./workspace";
import { APPROVALS, KPIS, MEETINGS, NOTIFICATIONS } from "./ops";
import { ENGAGEMENTS, JOBS, OPPORTUNITIES, ORGANIZATIONS, RISKS, WORK_ITEMS } from "./records";

/* ============================================================================
   Role scoping.

   Switching role has to change what is *in* the screens, not just which screens
   exist. A recruiter who still sees a rate-card approval and a budget briefing
   has not switched role — they have switched menus.

   Everything here answers one of four questions for the active role:
     who am I, who is my team, what is mine, and what can I decide.
   ========================================================================== */

/** The person each role signs in as. The prototype has one seat per role so
 *  "my work" can mean something concrete rather than "all work". */
export const PERSONA: Record<Role, string> = {
  leadership: "Arup Biswas",
  admin: "Julia Wolters",
  manager: "Eva Larsen",
  sales: "Milan Kovač",
  recruiter: "Priya Nair",
  delivery: "Sanne de Vries",
  employee: "Deepak Rao",
  hr: "Lotte Smit",
  finance: "Femke Jansen",
  marketing: "Nikhil Menon",
};

/** The team a role manages or belongs to — drives "my team" widgets. */
export const TEAM_OF: Record<Role, string> = {
  leadership: "Leadership",
  admin: "Operations",
  manager: "Delivery",
  sales: "Revenue",
  recruiter: "Talent",
  delivery: "Delivery",
  employee: "Delivery",
  hr: "People",
  finance: "Finance",
  marketing: "Marketing",
};

export const teamMembers = (role: Role) =>
  role === "leadership" || role === "admin" ? TEAM : TEAM.filter((m) => m.team === TEAM_OF[role]);

/* --- What is mine ---------------------------------------------------------- */

/** Work assigned to me. Leadership and admin see everything, because their job
 *  genuinely is the whole board — for everyone else "my work" means theirs. */
export function myWork(role: Role): WorkItem[] {
  if (role === "leadership" || role === "admin") return WORK_ITEMS;
  const me = PERSONA[role];
  const team = new Set(teamMembers(role).map((m) => m.name));
  const mine = WORK_ITEMS.filter((w) => w.assignees.includes(me));
  // A manager's queue is the team's queue; an individual's is their own.
  if (role === "manager" || role === "delivery") {
    return WORK_ITEMS.filter((w) => w.assignees.some((a) => team.has(a) || a === me));
  }
  return mine.length ? mine : WORK_ITEMS.filter((w) => w.assignees.some((a) => team.has(a)));
}

export const myEngagements = (role: Role) =>
  role === "leadership" || role === "admin" || role === "finance"
    ? ENGAGEMENTS
    : ENGAGEMENTS.filter(
        (e) => e.manager === PERSONA[role] || e.members.includes(PERSONA[role]) || role === "manager",
      );

export const myOpportunities = (role: Role) =>
  role === "sales" ? OPPORTUNITIES.filter((o) => o.owner === PERSONA[role]) : OPPORTUNITIES;

export const myOrganizations = (role: Role) =>
  role === "sales" ? ORGANIZATIONS.filter((o) => o.owner === PERSONA[role]) : ORGANIZATIONS;

export const myJobs = (role: Role) =>
  role === "recruiter" ? JOBS.filter((j) => j.recruiter === PERSONA[role] || j.recruiter === "Rahul Shetty") : JOBS;

export const myKpis = (role: Role) =>
  role === "leadership" || role === "admin"
    ? KPIS.filter((k) => k.period === "active")
    : KPIS.filter((k) => k.period === "active" && k.team === TEAM_OF[role]);

export const myMeetings = (role: Role) =>
  role === "leadership" || role === "admin"
    ? MEETINGS
    : MEETINGS.filter((m) => m.participants.includes(PERSONA[role])).length
      ? MEETINGS.filter((m) => m.participants.includes(PERSONA[role]))
      : MEETINGS;

export const myRisks = (role: Role) => {
  if (role === "leadership" || role === "admin" || role === "manager") return RISKS;
  if (role === "finance") return RISKS.filter((r) => r.category === "Budget" || r.category === "Dependency");
  if (role === "recruiter") return RISKS.filter((r) => r.category === "Quality" || r.category === "Resource");
  if (role === "sales") return RISKS.filter((r) => r.category === "Client" || r.category === "Budget");
  return RISKS.filter((r) => r.owner === PERSONA[role] || myEngagements(role).some((e) => e.code === r.engagement));
};

/* --- What I can decide ----------------------------------------------------- */

const APPROVES: Record<Role, Approval["type"][] | "all" | "none"> = {
  leadership: "all",
  admin: "all",
  manager: ["Candidate Submission", "Job Posting", "Client Update", "Document Version"],
  delivery: ["Candidate Submission", "Client Update", "Document Version", "AI Record Update"],
  finance: ["Rate Card", "Contract", "Proposal"],
  recruiter: ["Candidate Submission", "Job Posting"],
  sales: ["Proposal", "External Email"],
  marketing: ["Marketing Content"],
  hr: ["Document Version"],
  employee: "none",
};

const roleOf = (name: string): Role | undefined => TEAM.find((m) => m.name === name)?.role;

/** Approvals this role decides, plus anything they raised — you should always
 *  be able to see the state of your own request. */
export function approvalsForRole(role: Role) {
  const scope = APPROVES[role];
  return APPROVALS.filter((a) => {
    if (scope === "all") return true;
    const raisedByMe = roleOf(a.requestedBy) === role;
    if (scope === "none") return raisedByMe;
    return scope.includes(a.type) || roleOf(a.approver) === role || raisedByMe;
  });
}

/* --- What I create --------------------------------------------------------- */

export interface QuickAction {
  label: string;
  href: string;
  shortcut?: string;
}

/** The Create menu, written from the role's job rather than from the object
 *  model. A recruiter does not think "create a work item", they think
 *  "add a candidate". */
export const QUICK_CREATE: Record<Role, QuickAction[]> = {
  leadership: [
    { label: "Opportunity", href: "/opportunities", shortcut: "O" },
    { label: "Engagement", href: "/engagements", shortcut: "E" },
    { label: "Work item", href: "/work", shortcut: "T" },
    { label: "Meeting", href: "/meetings", shortcut: "M" },
  ],
  admin: [
    { label: "User", href: "/settings/users" },
    { label: "Automation rule", href: "/automations" },
    { label: "Form", href: "/forms" },
    { label: "Knowledge article", href: "/knowledge" },
  ],
  manager: [
    { label: "Work item", href: "/work", shortcut: "T" },
    { label: "Meeting", href: "/meetings", shortcut: "M" },
    { label: "Engagement", href: "/engagements" },
  ],
  sales: [
    { label: "Opportunity", href: "/opportunities", shortcut: "O" },
    { label: "Organization", href: "/organizations" },
    { label: "Contact", href: "/people" },
    { label: "Proposal", href: "/opportunities" },
    { label: "Meeting", href: "/meetings", shortcut: "M" },
  ],
  recruiter: [
    { label: "Candidate", href: "/people", shortcut: "C" },
    { label: "Job", href: "/jobs", shortcut: "J" },
    { label: "Application", href: "/applications" },
    { label: "Interview", href: "/calendar" },
    { label: "Submission", href: "/applications" },
  ],
  delivery: [
    { label: "Engagement", href: "/engagements", shortcut: "E" },
    { label: "Work item", href: "/work", shortcut: "T" },
    { label: "Milestone", href: "/engagements" },
    { label: "Risk or issue", href: "/dashboard/risks" },
    { label: "Client update", href: "/communications" },
  ],
  employee: [
    { label: "Work item", href: "/work", shortcut: "T" },
    { label: "Comment", href: "/work" },
    { label: "Document", href: "/documents" },
  ],
  hr: [
    { label: "HR request", href: "/requests" },
    { label: "Onboarding checklist", href: "/forms" },
    { label: "HR document", href: "/documents" },
    { label: "Feedback form", href: "/forms" },
  ],
  finance: [
    { label: "Budget", href: "/finance" },
    { label: "Cost record", href: "/finance" },
    { label: "Finance review task", href: "/work" },
  ],
  marketing: [
    { label: "Campaign", href: "/marketing" },
    { label: "Content draft", href: "/marketing" },
    { label: "Case study", href: "/marketing" },
  ],
};

/* --- The morning briefing -------------------------------------------------- */

export const ROLE_BRIEFING: Record<Role, { text: string; highlights: string[]; actions: string[] }> = {
  leadership: {
    text: "Three things stand out this morning. The rate card is the highest-leverage decision — it blocks a milestone and a €240k extension. Helix Soft has been waiting six days on two portal questions, and this account has historically escalated at seven. The surge team budget gap widened again after the July cost run.",
    highlights: ["rate card", "Helix Soft", "surge team"],
    actions: ["Approve the rate card", "Draft the Helix reply", "Open the budget explanation"],
  },
  admin: {
    text: "The Exact Online token expired on 2 August, so invoice status has not refreshed for four days. Two knowledge articles are past their review date and are still being used as assistant sources. One permission change was made yesterday — export on Finance objects was removed from the Recruiter role.",
    highlights: ["Exact Online", "assistant sources", "Recruiter role"],
    actions: ["Reconnect Exact Online", "Review stale knowledge", "Open the audit log"],
  },
  manager: {
    text: "Two of your team's items have been in validation for over five working days, and both are on the UAT critical path for Helix Soft. Luca Ferrari is the only engineer with production access on the surge engagement and holds six open items with no second owner.",
    highlights: ["validation", "UAT critical path", "no second owner"],
    actions: ["Review the blocked items", "Pair a second engineer", "Ask for a team summary"],
  },
  sales: {
    text: "Proposal v3 for Helix Soft has been waiting on internal approval for three days and the client expects it before Thursday's steering call. The Nordics extension is blocked on the rate card, not on the client. Meridian will not progress until the security questionnaire is returned on 11 August.",
    highlights: ["Proposal v3", "Nordics extension", "Meridian"],
    actions: ["Chase the proposal approval", "Draft the Helix reply", "Finish the questionnaire"],
  },
  recruiter: {
    text: "Jonas Berg's submission to Nord Logistics is waiting on approval and the client review slot is on 10 August. Two candidates are blocked on consent — Sofia Lind's is pending and Nadia Haddad's has expired. The Integration Architect posting still needs a rate range and a hiring-manager confirmation.",
    highlights: ["Jonas Berg", "blocked on consent", "Integration Architect"],
    actions: ["Chase the submission approval", "Send the consent form", "Complete the posting checklist"],
  },
  delivery: {
    text: "Helix Soft has been waiting six days on two portal questions and UAT entry on 24 August is at risk — two integration items are still in validation. The Baltic Grid kickoff is on 14 August and the agenda, scope confirmation and RACI are not uploaded yet.",
    highlights: ["waiting six days", "UAT entry", "Baltic Grid kickoff"],
    actions: ["Draft the portal reply", "Review the UAT blockers", "Assign the kickoff pack"],
  },
  employee: {
    text: "You have three items due today, and one of them — the FHIR adapter retry fix — is blocking the UAT entry checklist. Eva Larsen mentioned you on BOS-112 asking whether the UAT scope can be split.",
    highlights: ["three items due today", "blocking", "mentioned you"],
    actions: ["Open my work", "Reply to the mention", "Update BOS-113"],
  },
  hr: {
    text: "The contractor access review is due on 9 August and three of that person's work items still need reassigning before the contract ends on 15 August. The September onboarding checklist is 4 of 12 complete.",
    highlights: ["access review", "reassigning", "4 of 12"],
    actions: ["Open the access review", "Reassign the open items", "Finish the checklist"],
  },
  finance: {
    text: "The rate card has been waiting on you since 1 August and it blocks both the Nordics extension and the 19 August milestone. The surge team is projected €41,000 over budget. One invoice is 22 days overdue at €58,000.",
    highlights: ["rate card", "€41,000 over budget", "22 days overdue"],
    actions: ["Approve the rate card", "Open the budget explanation", "Chase the overdue invoice"],
  },
  marketing: {
    text: "The Vista Health case study is waiting on approval and the testimonial permission covering name, quote and logo is already granted. The Orbit Retail testimonial post is still a draft, and that permission covers quote and case study only — not the logo.",
    highlights: ["Vista Health case study", "already granted", "not the logo"],
    actions: ["Chase the content approval", "Check testimonial permissions", "Draft post variations"],
  },
};

/** What the assistant offers to do, per role. */
export const ROLE_PROMPTS: Record<Role, string[]> = {
  leadership: ["Which client projects are at risk?", "What is waiting for my approval?", "Summarise the business this week"],
  admin: ["Which integrations need attention?", "What changed in permissions this week?", "Which knowledge articles are stale?"],
  manager: ["What is my team blocked on?", "Summarise my team's activity this week", "Which items have no second owner?"],
  sales: ["Which opportunities are blocked on us?", "Summarise Helix Soft", "Draft a follow-up to Erik Lund"],
  recruiter: ["Which candidates are missing consent?", "What is blocking my job postings?", "Prepare a submission pack for Jonas Berg"],
  delivery: ["Which engagements are at risk?", "Draft the client update for Vista Health", "What is blocking UAT entry?"],
  employee: ["What is assigned to me today?", "Summarise the Helix Soft steering meeting", "What am I blocking?"],
  hr: ["Which onboarding tasks are open?", "Which documents are missing?", "Summarise open HR requests"],
  finance: ["Explain the budget signal on Nord Logistics", "Which invoices are overdue?", "Which engagements will overrun?"],
  marketing: ["Which testimonials can we publish?", "Draft a LinkedIn post from the Vista case study", "What content is waiting for approval?"],
};

/* --- Identity -------------------------------------------------------------- */

/** The signed-in person for the active role. Nothing that says "mine" can be
 *  true until the app knows who "me" is. */
export const currentUserFor = (role: Role) =>
  TEAM.find((m) => m.name === PERSONA[role]) ?? TEAM[0];

/* --- Money ----------------------------------------------------------------- */

/** Commercial figures — client value, budgets, rates, deal size. Everyone else
 *  sees the record without the number, not an error. */
export const canSeeMoney = (role: Role) =>
  role === "leadership" || role === "admin" || role === "finance" ||
  role === "sales" || role === "delivery" || role === "manager";

/** Candidate and contractor rates, which are personal data as well as money. */
export const canSeeRates = (role: Role) =>
  role === "leadership" || role === "admin" || role === "finance" || role === "recruiter";

/** Cross-team visibility — other people's KPIs, other teams' work evidence. */
export const canSeeCrossTeam = (role: Role) =>
  role === "leadership" || role === "admin" || role === "manager";

/* --- Live counts ----------------------------------------------------------- */

/** Badge counts have to agree with the pages they point at. Computing them per
 *  role stops the sidebar claiming seven approvals while the queue shows two. */
export function roleCounts(role: Role) {
  const work = myWork(role);
  return {
    approvals: approvalsForRole(role).filter((a) => a.status === "waiting").length,
    notifications: NOTIFICATIONS.filter((n) => !n.read).length,
    risks: myRisks(role).filter((r) => r.status !== "closed").length,
    kpis: myKpis(role).length,
    work: {
      backlog: work.filter((w) => w.status === "backlog").length,
      "in-progress": work.filter((w) => w.status === "in-progress").length,
      validation: work.filter((w) => w.status === "validation").length,
      done: work.filter((w) => w.status === "done").length,
    },
  };
}

/* --- Copy ------------------------------------------------------------------ */

export interface ScreenCopy {
  title?: string;
  description: string;
  empty?: string;
}

/**
 * Per-role wording for the screens more than one role reaches. The same table
 * of work items is "everything happening in the business" to a CEO and "what
 * you have to do" to a consultant — and the page should say so.
 */
export const ROLE_COPY: Record<string, Partial<Record<Role, ScreenCopy>>> = {
  pulse: {
    leadership: { description: "What needs a decision today, what is waiting on you, and what the assistant has already prepared." },
    admin: { description: "Platform health this morning: integrations, access changes and anything configured that has started misbehaving." },
    manager: { description: "Where your team is today — what is late, what is blocked, and who is carrying too much." },
    sales: { description: "Your accounts this morning: what is blocked on us rather than on the client, and what closes this month." },
    recruiter: { description: "Your mandates this morning: where each candidate has got to, what consent is blocking, and what cannot be posted yet." },
    delivery: { description: "Your engagements this morning: what the client is waiting on, what is at risk, and which milestone moves next." },
    employee: { description: "What is assigned to you today, what you are blocking, and who has asked you something." },
    hr: { description: "People operations this morning: onboarding, access changes, requests and the documents still missing." },
    finance: { description: "Money this morning: what is waiting on your approval, which budget is drifting, and what is overdue." },
    marketing: { description: "Content this morning: what is waiting for approval, and which testimonial permissions cover it." },
  },
  work: {
    leadership: { description: "Every task, checklist item and follow-up across the business, linked back to the record it moves forward." },
    manager: { title: "Team work", description: "What your team is carrying right now, what is late, and what is blocked on somebody else." },
    employee: { title: "My work", description: "Everything assigned to you, in the order it is due. Anything you are blocking is marked.", empty: "Nothing assigned to you right now." },
    recruiter: { title: "Recruitment work", description: "Sourcing, screening, submissions and the follow-ups attached to your jobs and candidates." },
    delivery: { description: "Delivery work across your engagements, with the items on a critical path called out." },
    finance: { title: "Finance work", description: "Reviews, reconciliations and approvals attached to budgets, costs and invoices." },
    hr: { title: "People work", description: "Onboarding, access changes, HR requests and document chasing." },
    marketing: { title: "Marketing work", description: "Content, campaign tasks and the permissions you need before publishing." },
    sales: { description: "Follow-ups, proposals and the internal work standing between a deal and a decision." },
    admin: { description: "Platform work — configuration, access reviews and integration fixes." },
  },
  approvals: {
    leadership: { description: "Everything in the business waiting on a human decision, with the reason it matters now." },
    finance: { description: "Rate cards, contracts and proposals waiting on Finance. Each shows the commercial impact of saying yes." },
    recruiter: { description: "Candidate submissions and job postings waiting on a decision before they can go out." },
    delivery: { description: "Client updates, documents and submissions waiting on delivery sign-off." },
    marketing: { description: "Content waiting on approval, with the testimonial permission that covers it." },
    employee: { title: "Your requests", description: "The approvals you have asked for and where each one has got to. Nothing here is yours to decide.", empty: "You have not requested any approvals." },
    sales: { description: "Proposals and external messages waiting on a decision before they reach a client." },
  },
  people: {
    recruiter: { title: "Candidates & contacts", description: "One record per person, whatever their relationship. Consent status is shown because it decides what you can do next." },
    hr: { title: "People", description: "Employees, freelancers and the records behind onboarding, documents and requests." },
    sales: { description: "Client contacts and the relationship history behind each one." },
  },
  organizations: {
    recruiter: { description: "The clients and partners behind your mandates. Commercial detail is not shown to Talent." },
    sales: { title: "Accounts", description: "Your accounts, what they are waiting on, and what is at risk on each." },
  },
  notifications: {
    employee: { description: "Mentions, assignments and due dates — the things that need you specifically." },
    finance: { description: "Budget signals, approval requests and invoice events." },
  },
};

export const copyFor = (screen: string, role: Role, fallback: ScreenCopy): ScreenCopy => ({
  ...fallback,
  ...(ROLE_COPY[screen]?.[role] ?? {}),
});
