import type {
  ActivityEntry,
  Approval,
  Asset,
  AuditEntry,
  AutomationRule,
  Budget,
  Campaign,
  Comment,
  Communication,
  ContentItem,
  DocumentRecord,
  FeedbackRecord,
  FinancialEvent,
  FormRecord,
  Integration,
  KnowledgeArticle,
  KpiDefinition,
  Meeting,
  NotificationItem,
} from "./types";

/* ============================================================================
   Operational records: the documents, meetings, approvals, money and evidence
   that hang off the core objects. Same week, same story.
   ========================================================================== */

export const APPROVALS: Approval[] = [
  {
    id: "ap-1", code: "APR-1001", title: "2026 rate card — Nord Logistics", type: "Rate Card",
    record: "ORG-102", recordHref: "/organizations/ORG-102", org: "Nord Logistics",
    requestedBy: "Milan Kovač", approver: "Femke Jansen", requested: "2026-08-01", due: "2026-08-06",
    priority: "urgent", amount: 240_000,
    reason: "Blocks the Nordics extension response and the surge-capacity milestone.",
    summary: "Uplift of 4.2% across senior engineering roles, flat on delivery management. Applies from 1 September for all Nord Logistics engagements. Two roles fall outside the standard band and are called out separately.",
    aiPrepared: false, status: "waiting",
    attachments: [{ name: "Rate card 2026 v4.xlsx", size: "84 KB" }, { name: "Margin analysis.pdf", size: "212 KB" }],
  },
  {
    id: "ap-2", code: "APR-1002", title: "Proposal v3 — Helix Soft integration platform", type: "Proposal",
    record: "PRO-501", recordHref: "/opportunities/OPP-238", org: "Helix Soft",
    requestedBy: "Milan Kovač", approver: "Arup Biswas", requested: "2026-08-03", due: "2026-08-06",
    priority: "urgent", amount: 186_000,
    reason: "Client expects the response before Thursday's steering call.",
    summary: "Phase 2 covering FHIR adapters, monitoring and a 12-month managed run service. Pricing revised down 6% from v2 after the scope split; payment terms unchanged at 30 days.",
    aiPrepared: true, status: "waiting",
    attachments: [{ name: "Proposal v3.pdf", size: "1.8 MB" }, { name: "Scope annex.docx", size: "126 KB" }],
  },
  {
    id: "ap-3", code: "APR-1003", title: "Candidate submission — Jonas Berg to Nord Logistics", type: "Candidate Submission",
    record: "APP-601", recordHref: "/applications/APP-601", org: "Nord Logistics",
    requestedBy: "Priya Nair", approver: "Sanne de Vries", requested: "2026-08-05", due: "2026-08-08",
    priority: "high",
    reason: "Client review slot is booked for 10 August.",
    summary: "Requirement checklist is complete except availability, which is marked needs-review. Consent for CV sharing is on file and valid until 30 November 2026. No AI ranking or scoring was applied.",
    aiPrepared: true, status: "waiting",
    attachments: [{ name: "Jonas Berg — CV.pdf", size: "340 KB" }, { name: "Requirement checklist.pdf", size: "88 KB" }],
  },
  {
    id: "ap-4", code: "APR-1004", title: "Engagement letter — Baltic Grid", type: "Document Version",
    record: "DOC-1404", recordHref: "/documents/DOC-1404", org: "Baltic Grid",
    requestedBy: "Tomas Berg", approver: "Arup Biswas", requested: "2026-08-06", due: "2026-08-08",
    priority: "high",
    reason: "Kickoff on 14 August cannot proceed without a countersigned letter.",
    summary: "Standard engagement letter, one deviation: notice period reduced from 60 to 30 days at the client's request. Legal reviewed 5 August with no further comments.",
    aiPrepared: false, status: "waiting",
    attachments: [{ name: "Engagement letter v2.pdf", size: "410 KB" }],
  },
  {
    id: "ap-5", code: "APR-1005", title: "Job posting — Integration Architect", type: "Job Posting",
    record: "JOB-403", recordHref: "/jobs/JOB-403", org: "Helix Soft",
    requestedBy: "Priya Nair", approver: "Sanne de Vries", requested: "2026-08-04", due: "2026-08-09",
    priority: "normal",
    reason: "Two required fields are missing; posting is blocked until they are confirmed.",
    summary: "Rate range and client hiring-manager confirmation are outstanding. Everything else on the posting checklist is complete.",
    aiPrepared: true, status: "waiting",
    attachments: [{ name: "Job description draft.docx", size: "64 KB" }],
  },
  {
    id: "ap-6", code: "APR-1006", title: "Client update — Vista Health milestone 3", type: "Client Update",
    record: "ENG-803", recordHref: "/engagements/ENG-803", org: "Vista Health",
    requestedBy: "Sanne de Vries", approver: "Arup Biswas", requested: "2026-08-06", due: "2026-08-09",
    priority: "normal",
    reason: "AI-drafted external communication — review required before sending.",
    summary: "Progress note covering milestone 3 completion, the two open questions from the last review, and the proposed sign-off date of 12 August. Drafted by the assistant from the 4 August meeting summary and reviewed by Sanne de Vries.",
    aiPrepared: true, status: "waiting",
    attachments: [],
  },
  {
    id: "ap-7", code: "APR-1007", title: "LinkedIn post — Vista Health case study", type: "Marketing Content",
    record: "CNT-1201", recordHref: "/marketing/CMP-1102", org: "Vista Health",
    requestedBy: "Nikhil Menon", approver: "Arup Biswas", requested: "2026-08-04", due: "2026-08-12",
    priority: "low",
    reason: "Uses a client testimonial — publishing needs permission confirmed.",
    summary: "Testimonial permission from Vista Health covers name, quote and logo. Draft is AI-assisted and has been edited by marketing.",
    aiPrepared: true, status: "waiting",
    attachments: [{ name: "Post draft.md", size: "6 KB" }],
  },
  {
    id: "ap-8", code: "APR-1008", title: "Contract extension — Luca Ferrari", type: "Contract",
    record: "PER-210", recordHref: "/people/PER-210", requestedBy: "Eva Larsen", approver: "Femke Jansen",
    requested: "2026-07-31", due: "2026-08-04", priority: "high", amount: 46_800,
    reason: "Extension already started; retro-approval required.",
    summary: "Three-month extension on the Nord Logistics surge engagement. This extension is one of the two that opened the budget gap flagged in RSK-901.",
    aiPrepared: false, status: "approved",
    attachments: [{ name: "Extension addendum.pdf", size: "180 KB" }],
  },
];

export const DOCUMENTS: DocumentRecord[] = [
  { id: "d-1", code: "DOC-1401", name: "Helix Soft — Proposal v3", kind: "Proposal", version: "v3", versions: 3, linkedTo: "OPP-238", linkedHref: "/opportunities/OPP-238", org: "Helix Soft", owner: "Milan Kovač", status: "in-review", updated: "2026-08-03", size: "1.8 MB", storage: "SharePoint", reviewers: ["Arup Biswas", "Femke Jansen"], aiSummary: "Phase 2 scope across FHIR adapters, monitoring and a 12-month run service. Total € 186,000, 6% below v2 after the scope split. Payment terms 30 days, notice 60 days." },
  { id: "d-2", code: "DOC-1402", name: "Nord Logistics — Master services agreement", kind: "Contract", version: "v1", versions: 1, linkedTo: "ORG-102", linkedHref: "/organizations/ORG-102", org: "Nord Logistics", owner: "Femke Jansen", status: "final", updated: "2025-09-02", size: "2.4 MB", storage: "SharePoint", reviewers: [] },
  { id: "d-3", code: "DOC-1403", name: "Jonas Berg — CV", kind: "CV", version: "v2", versions: 2, linkedTo: "APP-601", linkedHref: "/applications/APP-601", owner: "Priya Nair", status: "approved", updated: "2026-07-30", size: "340 KB", storage: "Business OS", reviewers: ["Priya Nair"], aiSummary: "9 years platform engineering, last 4 in Kubernetes-based logistics platforms. Terraform and Go throughout. No Azure certification listed." },
  { id: "d-4", code: "DOC-1404", name: "Baltic Grid — Engagement letter", kind: "Contract", version: "v2", versions: 2, linkedTo: "ENG-804", linkedHref: "/engagements/ENG-804", org: "Baltic Grid", owner: "Tomas Berg", status: "in-review", updated: "2026-08-06", size: "410 KB", storage: "SharePoint", reviewers: ["Arup Biswas"] },
  { id: "d-5", code: "DOC-1405", name: "Vista Health — Milestone 3 report", kind: "Report", version: "v1", versions: 1, linkedTo: "ENG-803", linkedHref: "/engagements/ENG-803", org: "Vista Health", owner: "Sanne de Vries", status: "draft", updated: "2026-08-05", size: "620 KB", storage: "OneDrive", reviewers: ["Marta Rosen"] },
  { id: "d-6", code: "DOC-1406", name: "Surge team — Statement of work", kind: "SoW", version: "v3", versions: 3, linkedTo: "ENG-802", linkedHref: "/engagements/ENG-802", org: "Nord Logistics", owner: "Tomas Berg", status: "approved", updated: "2026-05-02", size: "780 KB", storage: "SharePoint", reviewers: ["Femke Jansen"] },
  { id: "d-7", code: "DOC-1407", name: "Meridian Bank — Security assessment response", kind: "Report", version: "v1", versions: 1, linkedTo: "OPP-242", linkedHref: "/opportunities/OPP-242", org: "Meridian Bank", owner: "Julia Wolters", status: "draft", updated: "2026-08-05", size: "1.1 MB", storage: "Business OS", reviewers: ["Arup Biswas"], aiSummary: "22 of 38 questions answered. Outstanding sections: sub-processor list, AI model usage disclosure, and incident-response SLAs." },
  { id: "d-8", code: "DOC-1408", name: "ATCON — AI usage policy", kind: "Policy", version: "v4", versions: 4, linkedTo: "KB-1501", linkedHref: "/knowledge/KB-1501", owner: "Julia Wolters", status: "approved", updated: "2026-06-18", size: "240 KB", storage: "Business OS", reviewers: [] },
  { id: "d-9", code: "DOC-1409", name: "Orbit Retail — Closure report", kind: "Report", version: "v1", versions: 1, linkedTo: "ENG-805", linkedHref: "/engagements/ENG-805", org: "Orbit Retail", owner: "Tomas Berg", status: "draft", updated: "2026-08-06", size: "410 KB", storage: "OneDrive", reviewers: ["Ana Costa"] },
  { id: "d-10", code: "DOC-1410", name: "Helix Soft — July invoice", kind: "Invoice", version: "v1", versions: 1, linkedTo: "ENG-801", linkedHref: "/engagements/ENG-801", org: "Helix Soft", owner: "Femke Jansen", status: "final", updated: "2026-08-01", size: "96 KB", storage: "Business OS", reviewers: [] },
  { id: "d-11", code: "DOC-1411", name: "Kickoff pack template", kind: "Presentation", version: "v6", versions: 6, linkedTo: "KB-1503", linkedHref: "/knowledge/KB-1503", owner: "Sanne de Vries", status: "approved", updated: "2026-04-22", size: "3.2 MB", storage: "SharePoint", reviewers: [] },
  { id: "d-12", code: "DOC-1412", name: "Sofia Lind — CV", kind: "CV", version: "v1", versions: 1, linkedTo: "APP-602", linkedHref: "/applications/APP-602", owner: "Rahul Shetty", status: "in-review", updated: "2026-08-02", size: "290 KB", storage: "Business OS", reviewers: ["Rahul Shetty"] },
];

export const MEETINGS: Meeting[] = [
  { id: "mt-1", code: "MTG-1201", title: "Helix Soft — steering committee", date: "2026-08-05", time: "15:00", duration: 60, kind: "Client", org: "Helix Soft", participants: ["Sanne de Vries", "Deepak Rao", "Dana Weiss"], linkedTo: "ENG-801", linkedHref: "/engagements/ENG-801", status: "completed", hasRecording: true, summaryStatus: "draft", actionItems: 5, actionItemsApproved: 2 },
  { id: "mt-2", code: "MTG-1202", title: "Nord Logistics — budget review", date: "2026-08-07", time: "10:00", duration: 45, kind: "Client", org: "Nord Logistics", participants: ["Tomas Berg", "Femke Jansen", "Erik Lund"], linkedTo: "ENG-802", linkedHref: "/engagements/ENG-802", status: "scheduled", hasRecording: false, summaryStatus: "none", actionItems: 0, actionItemsApproved: 0 },
  { id: "mt-3", code: "MTG-1203", title: "Baltic Grid — kickoff", date: "2026-08-14", time: "09:30", duration: 90, kind: "Kickoff", org: "Baltic Grid", participants: ["Tomas Berg", "Bram Visser", "Milan Kovač"], linkedTo: "ENG-804", linkedHref: "/engagements/ENG-804", status: "scheduled", hasRecording: false, summaryStatus: "none", actionItems: 0, actionItemsApproved: 0 },
  { id: "mt-4", code: "MTG-1204", title: "Delivery stand-up", date: "2026-08-06", time: "09:15", duration: 15, kind: "Internal", participants: ["Sanne de Vries", "Tomas Berg", "Eva Larsen", "Deepak Rao"], linkedTo: "ENG-801", linkedHref: "/engagements/ENG-801", status: "completed", hasRecording: false, summaryStatus: "approved", actionItems: 3, actionItemsApproved: 3 },
  { id: "mt-5", code: "MTG-1205", title: "Vista Health — milestone 3 review", date: "2026-08-04", time: "13:00", duration: 60, kind: "Review", org: "Vista Health", participants: ["Sanne de Vries", "Eva Larsen", "Marta Rosen"], linkedTo: "ENG-803", linkedHref: "/engagements/ENG-803", status: "completed", hasRecording: true, summaryStatus: "reviewed", actionItems: 4, actionItemsApproved: 4 },
  { id: "mt-6", code: "MTG-1206", title: "Interview — Ahmed Cherif (technical)", date: "2026-08-11", time: "10:00", duration: 60, kind: "Interview", org: "Helix Soft", participants: ["Priya Nair", "Deepak Rao"], linkedTo: "APP-603", linkedHref: "/applications/APP-603", status: "scheduled", hasRecording: false, summaryStatus: "none", actionItems: 0, actionItemsApproved: 0 },
  { id: "mt-7", code: "MTG-1207", title: "Northwind — partner sync", date: "2026-08-05", time: "16:00", duration: 30, kind: "Partner", org: "Northwind Consulting", participants: ["Sanne de Vries", "Priya Nair", "Pieter Havel"], linkedTo: "ENG-806", linkedHref: "/engagements/ENG-806", status: "completed", hasRecording: false, summaryStatus: "reviewed", actionItems: 2, actionItemsApproved: 1 },
  { id: "mt-8", code: "MTG-1208", title: "Corveo Group — discovery call", date: "2026-08-10", time: "11:00", duration: 45, kind: "Client", org: "Corveo Group", participants: ["Milan Kovač"], linkedTo: "OPP-243", linkedHref: "/opportunities/OPP-243", status: "scheduled", hasRecording: false, summaryStatus: "none", actionItems: 0, actionItemsApproved: 0 },
  { id: "mt-9", code: "MTG-1209", title: "Leadership weekly", date: "2026-08-10", time: "08:30", duration: 60, kind: "Internal", participants: ["Arup Biswas", "Sanne de Vries", "Milan Kovač", "Femke Jansen"], linkedTo: "—", linkedHref: "/dashboard/cockpit", status: "scheduled", hasRecording: false, summaryStatus: "none", actionItems: 0, actionItemsApproved: 0 },
  { id: "mt-10", code: "MTG-1210", title: "Client interview — Jonas Berg", date: "2026-08-10", time: "09:30", duration: 60, kind: "Interview", org: "Nord Logistics", participants: ["Priya Nair", "Erik Lund"], linkedTo: "APP-601", linkedHref: "/applications/APP-601", status: "scheduled", hasRecording: false, summaryStatus: "none", actionItems: 0, actionItemsApproved: 0 },
];

export const COMMUNICATIONS: Communication[] = [
  { id: "c-1", channel: "Portal", direction: "in", subject: "Question about monitoring scope", withPerson: "Dana Weiss", org: "Helix Soft", at: "2026-07-31", linkedTo: "ENG-801", linkedHref: "/engagements/ENG-801", status: "awaiting-reply", preview: "Can you confirm whether the run service includes 24/7 monitoring or business hours only?" },
  { id: "c-2", channel: "Portal", direction: "in", subject: "Handover expectations", withPerson: "Dana Weiss", org: "Helix Soft", at: "2026-07-31", linkedTo: "ENG-801", linkedHref: "/engagements/ENG-801", status: "awaiting-reply", preview: "What does the handover pack contain and who signs it off on our side?" },
  { id: "c-3", channel: "Email", direction: "out", subject: "Nordics extension — commercial response", withPerson: "Erik Lund", org: "Nord Logistics", at: "2026-08-06", linkedTo: "OPP-239", linkedHref: "/opportunities/OPP-239", status: "draft", preview: "Draft prepared by the assistant, waiting on rate-card approval before sending." },
  { id: "c-4", channel: "Email", direction: "in", subject: "Re: Milestone 3 review notes", withPerson: "Marta Rosen", org: "Vista Health", at: "2026-08-05", linkedTo: "ENG-803", linkedHref: "/engagements/ENG-803", status: "logged", preview: "Thanks — the notes match our understanding. We can sign off on 12 August." },
  { id: "c-5", channel: "LinkedIn", direction: "out", subject: "Outreach — Senior Platform Engineer", withPerson: "Jonas Berg", at: "2026-07-29", linkedTo: "APP-601", linkedHref: "/applications/APP-601", status: "logged", preview: "Reference to LinkedIn message; content stored in the external tool." },
  { id: "c-6", channel: "Call", direction: "out", subject: "Consent follow-up", withPerson: "Sofia Lind", at: "2026-08-06", linkedTo: "APP-602", linkedHref: "/applications/APP-602", status: "logged", preview: "Explained the CV-sharing consent form; she will complete it today." },
  { id: "c-7", channel: "Teams", direction: "in", subject: "Partner submission — missing consent", withPerson: "Pieter Havel", org: "Northwind Consulting", at: "2026-08-05", linkedTo: "ENG-806", linkedHref: "/engagements/ENG-806", status: "awaiting-reply", preview: "Will chase the candidate for the signed consent form this week." },
  { id: "c-8", channel: "Email", direction: "out", subject: "Vista Health — milestone 3 client update", withPerson: "Marta Rosen", org: "Vista Health", at: "2026-08-06", linkedTo: "ENG-803", linkedHref: "/engagements/ENG-803", status: "needs-approval", preview: "AI-drafted client update awaiting approval before sending." },
  { id: "c-9", channel: "WhatsApp", direction: "in", subject: "Availability confirmation", withPerson: "Luca Ferrari", at: "2026-08-05", linkedTo: "ENG-802", linkedHref: "/engagements/ENG-802", status: "logged", preview: "Confirmed availability through December; asked about the second engineer." },
  { id: "c-10", channel: "Email", direction: "in", subject: "Vendor security assessment — reminder", withPerson: "Katrin Möller", org: "Meridian Bank", at: "2026-08-04", linkedTo: "OPP-242", linkedHref: "/opportunities/OPP-242", status: "awaiting-reply", preview: "Reminder that procurement needs the completed assessment by 11 August." },
];

export const FORMS: FormRecord[] = [
  { id: "f-1", code: "FRM-1301", name: "Client satisfaction — quarterly", purpose: "Collect structured client feedback at quarter end", audience: "Client", fields: 9, submissions: 34, newSubmissions: 2, status: "live", owner: "Lotte Smit", updated: "2026-07-01", routesTo: "Feedback → Engagement" },
  { id: "f-2", code: "FRM-1302", name: "Client request intake", purpose: "Capture new requests from the client portal", audience: "Client", fields: 7, submissions: 61, newSubmissions: 3, status: "live", owner: "Milan Kovač", updated: "2026-06-14", routesTo: "Request → Opportunity" },
  { id: "f-3", code: "FRM-1303", name: "Candidate consent & preferences", purpose: "CV sharing, data processing and marketing consent", audience: "Candidate", fields: 6, submissions: 128, newSubmissions: 5, status: "live", owner: "Priya Nair", updated: "2026-05-30", routesTo: "Consent Record → Person" },
  { id: "f-4", code: "FRM-1304", name: "HR request", purpose: "Internal people-operations requests", audience: "Employee", fields: 5, submissions: 44, newSubmissions: 1, status: "live", owner: "Lotte Smit", updated: "2026-03-11", routesTo: "Request → Work Item" },
  { id: "f-5", code: "FRM-1305", name: "Partner candidate submission", purpose: "Structured submission of candidate profiles by partners", audience: "Partner", fields: 11, submissions: 19, newSubmissions: 2, status: "live", owner: "Priya Nair", updated: "2026-07-18", routesTo: "Request → Application" },
  { id: "f-6", code: "FRM-1306", name: "Vendor renewal confirmation", purpose: "Confirm renewal terms and contacts", audience: "Vendor", fields: 8, submissions: 6, newSubmissions: 0, status: "live", owner: "Femke Jansen", updated: "2026-02-08", routesTo: "Asset Renewal" },
  { id: "f-7", code: "FRM-1307", name: "Engagement closure feedback", purpose: "Feedback and testimonial permission at closure", audience: "Client", fields: 10, submissions: 12, newSubmissions: 1, status: "live", owner: "Sanne de Vries", updated: "2026-07-25", routesTo: "Feedback → Testimonial Permission" },
  { id: "f-8", code: "FRM-1308", name: "Onboarding checklist — contractor", purpose: "Collect documents and confirm tool access", audience: "Employee", fields: 14, submissions: 0, newSubmissions: 0, status: "draft", owner: "Lotte Smit", updated: "2026-08-05", routesTo: "Checklist → Work Item" },
];

export const FEEDBACK: FeedbackRecord[] = [
  { id: "fb-1", code: "FBK-1601", from: "Marta Rosen", org: "Vista Health", type: "Client", linkedTo: "ENG-803", score: 9, received: "2026-07-30", themes: ["Responsiveness", "Domain knowledge"], quote: "The team understood our clinical reporting constraints faster than any partner we have worked with.", testimonialPermission: "granted", permissions: ["Use name", "Use quote", "Use company logo", "Publish on website"] },
  { id: "fb-2", code: "FBK-1602", from: "Erik Lund", org: "Nord Logistics", type: "Client", linkedTo: "ENG-802", score: 6, received: "2026-07-22", themes: ["Cost transparency", "Communication"], quote: "Delivery is solid but we want earlier warning when spend accelerates.", testimonialPermission: "not-requested" },
  { id: "fb-3", code: "FBK-1603", from: "Jonas Berg", type: "Candidate", linkedTo: "APP-606", score: 9, received: "2026-07-05", themes: ["Process clarity", "Speed"], quote: "Clear about every step and what was still missing. No guessing.", testimonialPermission: "requested" },
  { id: "fb-4", code: "FBK-1604", from: "Ana Costa", org: "Orbit Retail", type: "Client", linkedTo: "ENG-805", score: 8, received: "2026-06-28", themes: ["Reliability"], quote: "Support has been consistently dependable across the year.", testimonialPermission: "granted", permissions: ["Use quote", "Create case study"] },
  { id: "fb-5", code: "FBK-1605", from: "Pieter Havel", org: "Northwind Consulting", type: "Partner", linkedTo: "ENG-806", score: 7, received: "2026-07-16", themes: ["Coordination"], quote: "Submission process is clear; consent requirements could be flagged earlier.", testimonialPermission: "not-requested" },
  { id: "fb-6", code: "FBK-1606", from: "Bram Visser", type: "Employee", linkedTo: "ENG-807", score: 8, received: "2026-07-11", themes: ["Autonomy", "Tooling"], quote: "Good clarity on what is expected each week.", testimonialPermission: "not-requested" },
];

export const BUDGETS: Budget[] = [
  { id: "b-1", engagement: "ENG-801", org: "Helix Soft", planned: 240_000, committed: 186_000, spent: 158_400, currency: "EUR", burnRate: 66, timeElapsed: 68, status: "healthy", owner: "Sanne de Vries" },
  { id: "b-2", engagement: "ENG-802", org: "Nord Logistics", planned: 310_000, committed: 290_000, spent: 254_200, currency: "EUR", burnRate: 82, timeElapsed: 61, status: "risk", owner: "Tomas Berg" },
  { id: "b-3", engagement: "ENG-803", org: "Vista Health", planned: 195_000, committed: 150_000, spent: 128_700, currency: "EUR", burnRate: 66, timeElapsed: 72, status: "healthy", owner: "Sanne de Vries" },
  { id: "b-4", engagement: "ENG-804", org: "Baltic Grid", planned: 96_000, committed: 12_000, spent: 3_200, currency: "EUR", burnRate: 3, timeElapsed: 0, status: "healthy", owner: "Tomas Berg" },
  { id: "b-5", engagement: "ENG-805", org: "Orbit Retail", planned: 88_000, committed: 86_000, spent: 81_100, currency: "EUR", burnRate: 92, timeElapsed: 94, status: "healthy", owner: "Tomas Berg" },
  { id: "b-6", engagement: "ENG-806", org: "Northwind Consulting", planned: 62_000, committed: 30_000, spent: 18_600, currency: "EUR", burnRate: 30, timeElapsed: 30, status: "healthy", owner: "Priya Nair" },
  { id: "b-7", engagement: "ENG-807", org: "Nord Logistics", planned: 74_000, committed: 28_000, spent: 15_500, currency: "EUR", burnRate: 21, timeElapsed: 22, status: "healthy", owner: "Tomas Berg" },
  { id: "b-8", engagement: "ENG-808", org: "Vista Health", planned: 42_000, committed: 40_000, spent: 33_900, currency: "EUR", burnRate: 81, timeElapsed: 81, status: "watch", owner: "Sanne de Vries" },
];

export const FINANCIAL_EVENTS: FinancialEvent[] = [
  { id: "fe-1", code: "FIN-2001", kind: "Budget Risk Detected", engagement: "ENG-802", org: "Nord Logistics", amount: 41_000, currency: "EUR", at: "2026-08-03", status: "pending" },
  { id: "fe-2", code: "FIN-2002", kind: "Invoice Issued", engagement: "ENG-801", org: "Helix Soft", amount: 42_000, currency: "EUR", at: "2026-08-01", reference: "INV-2026-0714", status: "pending" },
  { id: "fe-3", code: "FIN-2003", kind: "Payment Received", engagement: "ENG-803", org: "Vista Health", amount: 39_000, currency: "EUR", at: "2026-07-28", reference: "INV-2026-0689", status: "paid" },
  { id: "fe-4", code: "FIN-2004", kind: "Cost Recorded", engagement: "ENG-802", org: "Nord Logistics", amount: 23_400, currency: "EUR", at: "2026-07-31", status: "recorded" },
  { id: "fe-5", code: "FIN-2005", kind: "Billing Milestone", engagement: "ENG-803", org: "Vista Health", amount: 39_000, currency: "EUR", at: "2026-08-12", status: "pending" },
  { id: "fe-6", code: "FIN-2006", kind: "Invoice Issued", engagement: "ENG-802", org: "Nord Logistics", amount: 58_000, currency: "EUR", at: "2026-07-15", reference: "INV-2026-0668", status: "overdue" },
  { id: "fe-7", code: "FIN-2007", kind: "Budget Allocated", engagement: "ENG-804", org: "Baltic Grid", amount: 96_000, currency: "EUR", at: "2026-07-30", status: "recorded" },
  { id: "fe-8", code: "FIN-2008", kind: "Expense Added", engagement: "ENG-801", org: "Helix Soft", amount: 2_140, currency: "EUR", at: "2026-08-04", status: "recorded" },
  { id: "fe-9", code: "FIN-2009", kind: "Payment Received", engagement: "ENG-805", org: "Orbit Retail", amount: 7_300, currency: "EUR", at: "2026-08-02", reference: "INV-2026-0702", status: "paid" },
  { id: "fe-10", code: "FIN-2010", kind: "Cost Recorded", engagement: "ENG-807", org: "Nord Logistics", amount: 8_200, currency: "EUR", at: "2026-08-05", status: "recorded" },
];

export const ASSETS: Asset[] = [
  { id: "as-1", code: "AST-1701", name: "Microsoft 365 E5", category: "SaaS Subscription", vendor: "Microsoft", cost: 34_800, currency: "EUR", cycle: "Yearly", renewal: "2026-11-01", status: "active", owner: "Julia Wolters", seats: { used: 58, total: 65 } },
  { id: "as-2", code: "AST-1702", name: "TalentBridge sourcing agreement", category: "Tool Access", vendor: "TalentBridge", cost: 12_000, currency: "EUR", cycle: "Yearly", renewal: "2026-09-01", status: "renewal-due", owner: "Priya Nair" },
  { id: "as-3", code: "AST-1703", name: "Azure — production subscription", category: "Cloud Account", vendor: "Lumen Cloud", cost: 96_400, currency: "EUR", cycle: "Yearly", renewal: "2027-02-15", status: "active", owner: "Julia Wolters" },
  { id: "as-4", code: "AST-1704", name: "MacBook Pro 16 — M4", category: "Laptop", assignedTo: "Deepak Rao", vendor: "Apple", cost: 3_200, currency: "EUR", cycle: "One-off", renewal: "2028-03-01", status: "active", owner: "Julia Wolters" },
  { id: "as-5", code: "AST-1705", name: "atconglobal.com", category: "Domain", vendor: "Cloudflare", cost: 42, currency: "EUR", cycle: "Yearly", renewal: "2026-08-28", status: "renewal-due", owner: "Nikhil Menon" },
  { id: "as-6", code: "AST-1706", name: "DocuSign Business Pro", category: "SaaS Subscription", vendor: "DocuSign", cost: 5_400, currency: "EUR", cycle: "Yearly", renewal: "2027-01-12", status: "active", owner: "Femke Jansen", seats: { used: 9, total: 12 } },
  { id: "as-7", code: "AST-1707", name: "LinkedIn Recruiter seats", category: "SaaS Subscription", vendor: "LinkedIn", cost: 21_600, currency: "EUR", cycle: "Yearly", renewal: "2026-10-04", status: "active", owner: "Priya Nair", seats: { used: 4, total: 4 } },
  { id: "as-8", code: "AST-1708", name: "MacBook Air 15 — M3", category: "Laptop", vendor: "Apple", cost: 1_800, currency: "EUR", cycle: "One-off", renewal: "2028-06-01", status: "unassigned", owner: "Julia Wolters" },
  { id: "as-9", code: "AST-1709", name: "Figma Organization", category: "SaaS Subscription", vendor: "Figma", cost: 7_200, currency: "EUR", cycle: "Yearly", renewal: "2026-12-01", status: "active", owner: "Nikhil Menon", seats: { used: 11, total: 15 } },
  { id: "as-10", code: "AST-1710", name: "Legacy VPN licence", category: "Software License", vendor: "Fortinet", cost: 2_400, currency: "EUR", cycle: "Yearly", renewal: "2026-07-15", status: "expired", owner: "Julia Wolters" },
];

export const CAMPAIGNS: Campaign[] = [
  { id: "cp-1", code: "CMP-1101", name: "Nordics logistics expertise", channel: "LinkedIn", status: "published", owner: "Nikhil Menon", start: "2026-06-01", end: "2026-08-31", contentItems: 6, approvals: 6, published: 5, reach: 18_400 },
  { id: "cp-2", code: "CMP-1102", name: "Q3 client stories", channel: "Case Study", status: "in-review", owner: "Nikhil Menon", start: "2026-07-15", end: "2026-09-30", contentItems: 4, approvals: 1, published: 0 },
  { id: "cp-3", code: "CMP-1103", name: "September hiring push", channel: "LinkedIn", status: "drafting", owner: "Priya Nair", start: "2026-08-10", end: "2026-09-20", contentItems: 3, approvals: 0, published: 0 },
  { id: "cp-4", code: "CMP-1104", name: "Operational intelligence newsletter", channel: "Newsletter", status: "approved", owner: "Nikhil Menon", start: "2026-08-01", end: "2026-08-14", contentItems: 1, approvals: 1, published: 0 },
  { id: "cp-5", code: "CMP-1105", name: "Automation webinar", channel: "Event", status: "idea", owner: "Nikhil Menon", start: "2026-10-01", end: "2026-10-31", contentItems: 0, approvals: 0, published: 0 },
];

export const CONTENT: ContentItem[] = [
  { id: "ct-1", code: "CNT-1201", title: "Vista Health — clinical reporting in 9 months", campaign: "CMP-1102", type: "Case Study", status: "in-review", author: "Nikhil Menon", aiDrafted: true, updated: "2026-08-04" },
  { id: "ct-2", code: "CNT-1202", title: "What peak season taught us about surge capacity", campaign: "CMP-1101", type: "LinkedIn Post", status: "published", author: "Nikhil Menon", aiDrafted: true, updated: "2026-07-28", publishedUrl: "linkedin.com/company/atcon/posts/7148" },
  { id: "ct-3", code: "CNT-1203", title: "Three questions before you automate goods-in", campaign: "CMP-1101", type: "LinkedIn Post", status: "published", author: "Nikhil Menon", aiDrafted: false, updated: "2026-07-14", publishedUrl: "linkedin.com/company/atcon/posts/7102" },
  { id: "ct-4", code: "CNT-1204", title: "We are hiring — Senior Platform Engineers", campaign: "CMP-1103", type: "LinkedIn Post", status: "draft", author: "Priya Nair", aiDrafted: true, updated: "2026-08-05" },
  { id: "ct-5", code: "CNT-1205", title: "August operational intelligence digest", campaign: "CMP-1104", type: "Newsletter", status: "approved", author: "Nikhil Menon", aiDrafted: true, updated: "2026-08-03" },
  { id: "ct-6", code: "CNT-1206", title: "Orbit Retail — a year of dependable support", campaign: "CMP-1102", type: "Testimonial Post", status: "draft", author: "Nikhil Menon", aiDrafted: true, updated: "2026-08-06" },
];

export const KNOWLEDGE: KnowledgeArticle[] = [
  { id: "kb-1", code: "KB-1501", title: "AI usage policy and responsible-AI boundaries", category: "Policy", owner: "Julia Wolters", updated: "2026-06-18", status: "approved", views: 214, usedByAssistant: true, excerpt: "What the assistant may and may not do. AI never ranks, rejects, selects or scores people; recruitment, performance and compensation decisions stay with authorised humans." },
  { id: "kb-2", code: "KB-1502", title: "Candidate consent and data-retention guideline", category: "Guideline", owner: "Priya Nair", updated: "2026-05-30", status: "approved", views: 168, usedByAssistant: true, excerpt: "Consent must be on file and unexpired before any CV is shared with a client. Retention is 24 months from the last candidate interaction." },
  { id: "kb-3", code: "KB-1503", title: "Engagement kickoff playbook", category: "Playbook", owner: "Sanne de Vries", updated: "2026-04-22", status: "approved", views: 302, usedByAssistant: true, excerpt: "Agenda, RACI, scope confirmation and the first three milestones — prepared five working days before the kickoff." },
  { id: "kb-4", code: "KB-1504", title: "Budget risk thresholds and escalation", category: "Process", owner: "Femke Jansen", updated: "2026-07-02", status: "approved", views: 97, usedByAssistant: true, excerpt: "A burn-to-elapsed gap above 15 percentage points raises a budget risk signal and creates a finance review task." },
  { id: "kb-5", code: "KB-1505", title: "Client portal — what external users can see", category: "FAQ", owner: "Julia Wolters", updated: "2026-03-14", status: "review-due", views: 141, usedByAssistant: true, excerpt: "Portal users see only their own shared records. Internal notes, unrelated records, private financial detail and AI reasoning are never exposed." },
  { id: "kb-6", code: "KB-1506", title: "Proposal approval matrix", category: "Process", owner: "Femke Jansen", updated: "2026-02-20", status: "review-due", views: 88, usedByAssistant: false, excerpt: "Approval thresholds by value and margin, and who signs at each level." },
  { id: "kb-7", code: "KB-1507", title: "Meeting-to-action workflow", category: "Playbook", owner: "Sanne de Vries", updated: "2026-06-30", status: "approved", views: 126, usedByAssistant: true, excerpt: "Every meeting summary is drafted, reviewed by a human, then approved before its action items become work items." },
  { id: "kb-8", code: "KB-1508", title: "Integration runbook — Azure adapters", category: "Technical Note", owner: "Deepak Rao", updated: "2026-08-01", status: "draft", views: 34, usedByAssistant: false, excerpt: "Retry semantics, dead-letter handling and monitoring hooks for the FHIR adapter set." },
];

export const KPIS: KpiDefinition[] = [
  { id: "k-1", code: "KPI-1801", name: "Candidates added", unit: "candidates", cadence: "Weekly", assignedTo: "Priya Nair", team: "Talent", target: 12, actual: 9, trend: [7, 11, 8, 13, 10, 9], evidence: "Person records created with a candidate relationship", period: "active" },
  { id: "k-2", code: "KPI-1802", name: "Candidates contacted", unit: "contacts", cadence: "Weekly", assignedTo: "Priya Nair", team: "Talent", target: 40, actual: 44, trend: [31, 38, 42, 35, 47, 44], evidence: "Logged communications to candidate contacts", period: "active" },
  { id: "k-3", code: "KPI-1803", name: "Profiles submitted", unit: "submissions", cadence: "Weekly", assignedTo: "Rahul Shetty", team: "Talent", target: 5, actual: 2, trend: [4, 3, 5, 2, 3, 2], evidence: "Approved submissions to clients", period: "active" },
  { id: "k-4", code: "KPI-1804", name: "Client follow-ups completed", unit: "follow-ups", cadence: "Weekly", assignedTo: "Milan Kovač", team: "Revenue", target: 18, actual: 16, trend: [14, 19, 15, 17, 18, 16], evidence: "Work items of type follow-up marked done", period: "active" },
  { id: "k-5", code: "KPI-1805", name: "Proposals sent", unit: "proposals", cadence: "Monthly", assignedTo: "Milan Kovač", team: "Revenue", target: 6, actual: 4, trend: [5, 7, 4, 6, 5, 4], evidence: "Proposal records moved to sent", period: "active" },
  { id: "k-6", code: "KPI-1806", name: "Client updates sent", unit: "updates", cadence: "Weekly", assignedTo: "Sanne de Vries", team: "Delivery", target: 8, actual: 8, trend: [6, 8, 7, 9, 8, 8], evidence: "Approved client updates per engagement", period: "active" },
  { id: "k-7", code: "KPI-1807", name: "Meetings summarised and approved", unit: "summaries", cadence: "Weekly", assignedTo: "Sanne de Vries", team: "Delivery", target: 10, actual: 7, trend: [8, 9, 6, 10, 8, 7], evidence: "Meeting summaries with approved status", period: "active" },
  { id: "k-8", code: "KPI-1808", name: "Feedback forms collected", unit: "responses", cadence: "Monthly", assignedTo: "Lotte Smit", team: "People", target: 10, actual: 6, trend: [9, 11, 7, 8, 10, 6], evidence: "Feedback records received", period: "active" },
  { id: "k-9", code: "KPI-1809", name: "Interviews scheduled", unit: "interviews", cadence: "Weekly", assignedTo: "Priya Nair", team: "Talent", target: 6, actual: 4, trend: [5, 7, 4, 6, 5, 4], evidence: "Interview records created", period: "past" },
  { id: "k-10", code: "KPI-1810", name: "Documents reviewed on time", unit: "documents", cadence: "Monthly", assignedTo: "Julia Wolters", team: "Operations", target: 20, actual: 22, trend: [18, 21, 19, 23, 20, 22], evidence: "Document reviews completed within SLA", period: "past" },
];

export const NOTIFICATIONS: NotificationItem[] = [
  { id: "n-1", kind: "approval", title: "Rate card is waiting for your decision", detail: "Femke Jansen · due today", at: "2026-08-06", href: "/approvals", read: false, actor: "Milan Kovač" },
  { id: "n-2", kind: "client-waiting", title: "Helix Soft has been waiting 6 days", detail: "Two portal questions from Dana Weiss", at: "2026-08-06", href: "/engagements/ENG-801", read: false, actor: "Dana Weiss" },
  { id: "n-3", kind: "budget", title: "Budget risk detected on Peak-season surge team", detail: "82% consumed at 61% elapsed · projected overrun € 41,000", at: "2026-08-03", href: "/engagements/ENG-802", read: false },
  { id: "n-4", kind: "mention", title: "Eva Larsen mentioned you", detail: "\"@Arup can you confirm the UAT scope split?\" on BOS-112", at: "2026-08-06", href: "/work/BOS-112", read: false, actor: "Eva Larsen" },
  { id: "n-5", kind: "meeting", title: "Meeting summary ready for review", detail: "Helix Soft — steering committee · 5 action items", at: "2026-08-05", href: "/meetings/MTG-1201", read: false, actor: "Business OS Assistant" },
  { id: "n-6", kind: "task-due", title: "3 work items are due today", detail: "BOS-105, BOS-106, BOS-118", at: "2026-08-06", href: "/dashboard/my-work", read: false },
  { id: "n-7", kind: "candidate", title: "Consent missing on a partner submission", detail: "Northwind Consulting · Data engineering squad", at: "2026-08-05", href: "/engagements/ENG-806", read: false, actor: "Pieter Havel" },
  { id: "n-8", kind: "document", title: "Engagement letter needs approval", detail: "Baltic Grid · kickoff on 14 August", at: "2026-08-06", href: "/documents/DOC-1404", read: true, actor: "Tomas Berg" },
  { id: "n-9", kind: "missing-update", title: "No update on Grid telemetry automation for 5 days", detail: "Kickoff pack still incomplete", at: "2026-08-06", href: "/engagements/ENG-804", read: true },
  { id: "n-10", kind: "integration", title: "SharePoint sync completed", detail: "142 documents indexed", at: "2026-08-06", href: "/integrations", read: true },
];

export const AUTOMATIONS: AutomationRule[] = [
  { id: "au-1", code: "AUT-1901", name: "Remind owner when a work item is overdue", trigger: "Work item passes its due date", action: "Notify the assignee and the engagement manager", needsApproval: false, enabled: true, runs30d: 46, lastRun: "2026-08-06", owner: "Julia Wolters", scope: "All work items" },
  { id: "au-2", code: "AUT-1902", name: "Create approval when a proposal is marked ready", trigger: "Proposal status → awaiting-approval", action: "Create an approval for the configured approver", needsApproval: false, enabled: true, runs30d: 7, lastRun: "2026-08-03", owner: "Femke Jansen", scope: "Proposals over € 50,000" },
  { id: "au-3", code: "AUT-1903", name: "Raise budget risk when burn exceeds elapsed by 15 pts", trigger: "Nightly budget evaluation", action: "Create a risk signal and a finance review task", needsApproval: false, enabled: true, runs30d: 3, lastRun: "2026-08-03", owner: "Femke Jansen", scope: "All engagements" },
  { id: "au-4", code: "AUT-1904", name: "Request feedback when an engagement closes", trigger: "Engagement status → closed", action: "Send the closure feedback form to the client contact", needsApproval: false, enabled: true, runs30d: 2, lastRun: "2026-08-03", owner: "Sanne de Vries", scope: "Client engagements" },
  { id: "au-5", code: "AUT-1905", name: "Turn approved meeting actions into work items", trigger: "Meeting summary approved", action: "Create a work item per approved action item", needsApproval: false, enabled: true, runs30d: 18, lastRun: "2026-08-06", owner: "Sanne de Vries", scope: "All meetings" },
  { id: "au-6", code: "AUT-1906", name: "Send AI-drafted client update", trigger: "Client update draft is ready", action: "Send to the client contact", needsApproval: true, enabled: true, runs30d: 0, lastRun: "—", owner: "Sanne de Vries", scope: "External communication — approval always required" },
  { id: "au-7", code: "AUT-1907", name: "Notify owner 30 days before an asset renewal", trigger: "Asset renewal date minus 30 days", action: "Notify the asset owner and create a renewal task", needsApproval: false, enabled: true, runs30d: 4, lastRun: "2026-08-02", owner: "Julia Wolters", scope: "All assets" },
  { id: "au-8", code: "AUT-1908", name: "Block submission when consent is missing", trigger: "Submission requested without valid consent", action: "Block the action and notify the recruiter", needsApproval: false, enabled: true, runs30d: 2, lastRun: "2026-08-05", owner: "Priya Nair", scope: "All candidate submissions" },
];

export const INTEGRATIONS: Integration[] = [
  { id: "in-1", name: "Outlook", brand: "microsoftoutlook", category: "Email", status: "connected", account: "arup.biswas@atconglobal.com", lastSync: "2026-08-06", note: "Two-way email logging against organizations and people." },
  { id: "in-2", name: "Microsoft Calendar", brand: "microsoftoutlook", category: "Calendar", status: "connected", account: "atconglobal.com", lastSync: "2026-08-06", note: "Meeting sync with automatic record linking." },
  { id: "in-3", name: "Microsoft Teams", brand: "microsoftteams", category: "Meetings", status: "connected", account: "atconglobal.com", lastSync: "2026-08-06", note: "Recording and transcript ingestion for summarisation." },
  { id: "in-4", name: "SharePoint", brand: "microsoftsharepoint", category: "Storage", status: "connected", account: "atcon.sharepoint.com", lastSync: "2026-08-06", note: "Document storage of record; Business OS holds context and versions." },
  { id: "in-5", name: "OneDrive", brand: "microsoftonedrive", category: "Storage", status: "syncing", account: "atconglobal.com", lastSync: "2026-08-05", note: "Personal working files linked to records." },
  { id: "in-6", name: "DocuSign", brand: "docusign", category: "E-Signature", status: "connected", account: "ATCON Global BV", lastSync: "2026-08-04", note: "Signature status written back to the document record." },
  { id: "in-7", name: "LinkedIn", brand: "linkedin", category: "Job Boards", status: "connected", account: "ATCON Global", lastSync: "2026-08-05", note: "Approved job postings only; message content stays in LinkedIn." },
  { id: "in-8", name: "Exact Online", brand: "xero", category: "Accounting", status: "error", account: "ATCON Global BV", lastSync: "2026-08-02", note: "Token expired 2 August — invoice status has not refreshed since." },
  { id: "in-9", name: "Slack", brand: "slack", category: "Messaging", status: "not-connected", note: "Available for tenants that use Slack instead of Teams." },
  { id: "in-10", name: "Gmail", brand: "gmail", category: "Email", status: "not-connected", note: "Alternative to Outlook for tenants on Google Workspace." },
  { id: "in-11", name: "WhatsApp Business", brand: "whatsapp", category: "Messaging", status: "syncing", account: "+31 20 808 4412", lastSync: "2026-08-06", note: "Initial history import in progress." },
  { id: "in-12", name: "Azure OpenAI", brand: "microsoftazure", category: "AI", status: "connected", account: "West Europe", lastSync: "2026-08-06", note: "Assistant inference within the EU data boundary." },
  { id: "in-13", name: "Google Calendar", brand: "googlecalendar", category: "Calendar", status: "not-connected", note: "For tenants on Google Workspace instead of Microsoft 365." },
  { id: "in-14", name: "Google Drive", brand: "googledrive", category: "Storage", status: "not-connected", note: "Alternative document store to SharePoint." },
  { id: "in-15", name: "Zoom", brand: "zoom", category: "Meetings", status: "error", account: "atconglobal.com", lastSync: "2026-07-28", note: "Recording webhook rejected since 28 July — reconnect to resume transcripts." },
  { id: "in-16", name: "Telegram", brand: "telegram", category: "Messaging", status: "not-connected", note: "Used by two partner organisations for candidate contact." },
];

export const AUDIT: AuditEntry[] = [
  { id: "ad-1", at: "2026-08-06 09:42", actor: "Sanne de Vries", action: "Approved AI output", record: "MTG-1204", detail: "Meeting summary approved; 3 action items became work items", aiInvolved: true, ip: "82.174.11.4" },
  { id: "ad-2", at: "2026-08-06 09:05", actor: "Business OS Assistant", action: "Generated draft", record: "ENG-803", detail: "Client update drafted from the 4 August meeting summary", aiInvolved: true, ip: "—" },
  { id: "ad-3", at: "2026-08-06 08:51", actor: "Femke Jansen", action: "Field updated", record: "ENG-802", detail: "Forecast at completion changed from € 310,000 to € 351,000", aiInvolved: false, ip: "82.174.11.9" },
  { id: "ad-4", at: "2026-08-05 17:20", actor: "Priya Nair", action: "Document shared", record: "DOC-1403", detail: "CV shared with Nord Logistics — consent verified", aiInvolved: false, ip: "82.174.11.22" },
  { id: "ad-5", at: "2026-08-05 16:44", actor: "System", action: "Automation blocked action", record: "APP-604", detail: "Submission blocked — candidate consent expired", aiInvolved: false, ip: "—" },
  { id: "ad-6", at: "2026-08-05 14:12", actor: "Julia Wolters", action: "Permission changed", record: "ROLE-Recruiter", detail: "Removed export permission on Finance objects", aiInvolved: false, ip: "82.174.11.31" },
  { id: "ad-7", at: "2026-08-05 11:30", actor: "Arup Biswas", action: "External access granted", record: "PORTAL-Helix Soft", detail: "Dana Weiss granted client portal access", aiInvolved: false, ip: "82.174.11.2" },
  { id: "ad-8", at: "2026-08-04 15:55", actor: "Business OS Assistant", action: "Prepared checklist", record: "APP-601", detail: "Requirement checklist prepared — no ranking or scoring applied", aiInvolved: true, ip: "—" },
  { id: "ad-9", at: "2026-08-03 10:08", actor: "System", action: "Risk signal created", record: "ENG-802", detail: "Budget burn exceeded elapsed timeline by 21 points", aiInvolved: true, ip: "—" },
  { id: "ad-10", at: "2026-08-01 09:14", actor: "Milan Kovač", action: "Record created", record: "PRO-501", detail: "Proposal v3 created from template", aiInvolved: false, ip: "82.174.11.17" },
];

/* --------------------------------------------------------------------------
   Activity timelines. Keyed by record code so any record page can render its
   own history without a bespoke fixture.
   -------------------------------------------------------------------------- */

export const ACTIVITY: Record<string, ActivityEntry[]> = {
  "ENG-801": [
    { id: "ac-1", at: "2026-08-06", actor: "Eva Larsen", kind: "comment", summary: "Asked whether UAT scope can be split", detail: "Two integration items are still in validation and will not clear before 24 August." },
    { id: "ac-2", at: "2026-08-05", actor: "Business OS Assistant", kind: "ai", summary: "Prepared meeting summary with 5 action items", detail: "Drafted from the steering committee recording.", aiReviewedBy: "Sanne de Vries" },
    { id: "ac-3", at: "2026-08-05", actor: "Sanne de Vries", kind: "meeting", summary: "Steering committee completed" },
    { id: "ac-4", at: "2026-08-04", actor: "Deepak Rao", kind: "status", summary: "BOS-113 moved to In progress" },
    { id: "ac-5", at: "2026-08-01", actor: "Femke Jansen", kind: "document", summary: "July invoice issued — € 42,000" },
    { id: "ac-6", at: "2026-07-31", actor: "Dana Weiss", kind: "comment", summary: "Posted two questions in the client portal" },
    { id: "ac-7", at: "2026-07-10", actor: "Eva Larsen", kind: "approval", summary: "Adapters delivery signed off", detail: "Milestone billing of € 72,000 released." },
    { id: "ac-8", at: "2026-03-02", actor: "Sanne de Vries", kind: "created", summary: "Engagement created from OPP-231" },
  ],
  "ENG-802": [
    { id: "ac-9", at: "2026-08-06", actor: "Femke Jansen", kind: "field", summary: "Forecast at completion updated to € 351,000" },
    { id: "ac-10", at: "2026-08-03", actor: "System", kind: "ai", summary: "Budget risk signal created", detail: "Burn 82% against 61% elapsed timeline.", aiReviewedBy: "Tomas Berg" },
    { id: "ac-11", at: "2026-07-31", actor: "Tomas Berg", kind: "field", summary: "July costs recorded — € 23,400" },
    { id: "ac-12", at: "2026-07-22", actor: "Erik Lund", kind: "feedback", summary: "Client feedback received — score 6/10" },
    { id: "ac-13", at: "2026-05-04", actor: "Tomas Berg", kind: "created", summary: "Engagement created from contract CTR-118" },
  ],
  "OPP-238": [
    { id: "ac-14", at: "2026-08-05", actor: "Milan Kovač", kind: "comment", summary: "Chased internal approval on proposal v3" },
    { id: "ac-15", at: "2026-08-03", actor: "Business OS Assistant", kind: "ai", summary: "Proposal v3 draft prepared from template", aiReviewedBy: "Milan Kovač" },
    { id: "ac-16", at: "2026-08-03", actor: "Milan Kovač", kind: "approval", summary: "Approval requested from Arup Biswas" },
    { id: "ac-17", at: "2026-07-22", actor: "Milan Kovač", kind: "status", summary: "Stage moved from Qualify to Proposal" },
    { id: "ac-18", at: "2026-07-15", actor: "Milan Kovač", kind: "created", summary: "Opportunity created from REQ-302" },
  ],
  "APP-601": [
    { id: "ac-19", at: "2026-08-05", actor: "Priya Nair", kind: "approval", summary: "Submission sent for approval" },
    { id: "ac-20", at: "2026-08-04", actor: "Business OS Assistant", kind: "ai", summary: "Requirement checklist prepared", detail: "Factual comparison only — no ranking, scoring or recommendation.", aiReviewedBy: "Priya Nair" },
    { id: "ac-21", at: "2026-08-02", actor: "Priya Nair", kind: "consent", summary: "CV sharing consent verified — valid to 30 Nov 2026" },
    { id: "ac-22", at: "2026-07-30", actor: "Priya Nair", kind: "document", summary: "CV v2 uploaded" },
    { id: "ac-23", at: "2026-07-30", actor: "Priya Nair", kind: "created", summary: "Application created for JOB-401" },
  ],
  "ORG-101": [
    { id: "ac-24", at: "2026-08-05", actor: "Sanne de Vries", kind: "meeting", summary: "Steering committee completed" },
    { id: "ac-25", at: "2026-08-03", actor: "Milan Kovač", kind: "approval", summary: "Proposal v3 sent for approval" },
    { id: "ac-26", at: "2026-07-31", actor: "Dana Weiss", kind: "comment", summary: "Two portal questions raised" },
    { id: "ac-27", at: "2026-07-15", actor: "Milan Kovač", kind: "created", summary: "Request REQ-302 received and converted" },
  ],
};

export const COMMENTS: Record<string, Comment[]> = {
  "ENG-801": [
    { id: "cm-1", author: "Eva Larsen", at: "2026-08-06", body: "@Arup can you confirm the UAT scope split? If we hold both integration items we miss 24 August.", mentions: ["Arup Biswas"] },
    { id: "cm-2", author: "Deepak Rao", at: "2026-08-06", body: "Retry handling fix is in review. Realistically clear by Monday, not before." },
    { id: "cm-3", author: "Sanne de Vries", at: "2026-08-05", body: "Dana raised the monitoring-scope question again in steering. We need a position before Thursday." },
  ],
  "OPP-238": [
    { id: "cm-4", author: "Femke Jansen", at: "2026-08-04", body: "Margin on v3 is 31%, within band. No finance objection." },
    { id: "cm-5", author: "Milan Kovač", at: "2026-08-05", body: "Client expects this before Thursday's steering call — flagging as urgent." },
  ],
  "BOS-104": [
    { id: "cm-6", author: "Tomas Berg", at: "2026-08-06", body: "Agenda skeleton is in the kickoff template. Still need the RACI and scope confirmation." },
    { id: "cm-7", author: "Bram Visser", at: "2026-08-06", body: "I can take the RACI today if you draft the scope section." },
  ],
};

export const ASSISTANT_SUGGESTIONS = [
  { label: "Which projects are at risk?", prompt: "Which client projects are at risk?" },
  { label: "What is waiting on me?", prompt: "What is waiting for my approval or response?" },
  { label: "Summarise Helix Soft", prompt: "Summarise what happened with Helix Soft in the last two weeks." },
  { label: "Draft the client update", prompt: "Draft a client update for Vista Health milestone 3." },
  { label: "Where is consent missing?", prompt: "Which candidates or submissions are missing consent?" },
  { label: "Explain the budget signal", prompt: "Explain the budget risk on the Nord Logistics surge team." },
];
