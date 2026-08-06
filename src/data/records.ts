import type {
  Application,
  Engagement,
  Interview,
  Job,
  Milestone,
  Opportunity,
  Organization,
  Person,
  Proposal,
  RequestRecord,
  RiskItem,
  WorkItem,
} from "./types";

/* ============================================================================
   The ATCON operating picture.

   One coherent week of a real service business: eight live engagements, a
   pipeline mid-quarter, two recruitment mandates in flight, and enough friction
   (a budget burning ahead of schedule, a client waiting six days, a submission
   missing consent) that every signal, risk and approval surface in the product
   has something true to point at.

   Records cross-reference by code, never by array index, so a screen can start
   from any object and walk the graph the way the object model describes.
   ========================================================================== */

export const ORGANIZATIONS: Organization[] = [
  {
    id: "org-1", code: "ORG-101", name: "Helix Soft", types: ["Client", "Prospect"],
    industry: "Health technology", country: "Netherlands", owner: "Milan Kovač",
    health: "watch", since: "2024-03-11", arr: 480_000, openOpportunities: 2,
    activeEngagements: 2, people: 6, lastActivity: "2026-08-05",
    nextStep: "Proposal v3 decision expected after Thursday steering call",
    tags: ["Strategic", "EU", "Platform"],
    signals: [
      { kind: "approval", label: "Proposal waiting", tone: "warning", detail: "Proposal v3 has been awaiting internal approval for 3 days." },
      { kind: "waiting", label: "Client waiting 6 days", tone: "danger", detail: "Two portal questions from Dana Weiss are unanswered since 31 July." },
    ],
  },
  {
    id: "org-2", code: "ORG-102", name: "Nord Logistics", types: ["Client"],
    industry: "Logistics & supply chain", country: "Sweden", owner: "Milan Kovač",
    health: "at-risk", since: "2023-09-02", arr: 620_000, openOpportunities: 1,
    activeEngagements: 2, people: 8, lastActivity: "2026-08-06",
    nextStep: "Rate card approval, then confirm surge team start date",
    tags: ["Enterprise", "Nordics", "Managed service"],
    signals: [
      { kind: "budget", label: "Budget burn 82%", tone: "danger", detail: "Surge team engagement has consumed 82% of budget at 61% of elapsed timeline." },
      { kind: "approval", label: "Rate card waiting", tone: "warning", detail: "2026 rate card needs Finance approval before the extension can be signed." },
    ],
  },
  {
    id: "org-3", code: "ORG-103", name: "Vista Health", types: ["Client"],
    industry: "Healthcare provider", country: "Netherlands", owner: "Sanne de Vries",
    health: "healthy", since: "2025-01-20", arr: 310_000, openOpportunities: 1,
    activeEngagements: 1, people: 5, lastActivity: "2026-08-04",
    nextStep: "Milestone 3 sign-off scheduled for 12 August",
    tags: ["Healthcare", "Compliance"],
    signals: [{ kind: "timeline", label: "On track", tone: "success", detail: "All milestones on schedule; last client update sent 4 August." }],
  },
  {
    id: "org-4", code: "ORG-104", name: "Baltic Grid", types: ["Client", "Prospect"],
    industry: "Energy", country: "Estonia", owner: "Milan Kovač",
    health: "healthy", since: "2026-06-30", arr: 145_000, openOpportunities: 2,
    activeEngagements: 1, people: 4, lastActivity: "2026-08-06",
    nextStep: "Kickoff agenda due before Friday's session",
    tags: ["New logo", "Energy", "Automation"],
    signals: [{ kind: "missing", label: "Missing kickoff pack", tone: "warning", detail: "Kickoff agenda and scope confirmation not yet uploaded." }],
  },
  {
    id: "org-5", code: "ORG-105", name: "Meridian Bank", types: ["Prospect"],
    industry: "Financial services", country: "Germany", owner: "Milan Kovač",
    health: "watch", since: "2026-05-14", arr: 0, openOpportunities: 1,
    activeEngagements: 0, people: 3, lastActivity: "2026-07-29",
    nextStep: "Security questionnaire response due 11 August",
    tags: ["Regulated", "DACH", "Long cycle"],
    signals: [{ kind: "missing", label: "Security questionnaire", tone: "warning", detail: "38-question vendor assessment outstanding; blocks procurement." }],
  },
  {
    id: "org-6", code: "ORG-106", name: "Orbit Retail", types: ["Client"],
    industry: "Retail", country: "Belgium", owner: "Sanne de Vries",
    health: "healthy", since: "2025-04-08", arr: 96_000, openOpportunities: 0,
    activeEngagements: 1, people: 3, lastActivity: "2026-08-03",
    nextStep: "Collect closing feedback, request testimonial permission",
    tags: ["Retail", "Closing"],
    signals: [{ kind: "waiting", label: "Feedback requested", tone: "info", detail: "Closing feedback form sent 3 August, no response yet." }],
  },
  {
    id: "org-7", code: "ORG-107", name: "Northwind Consulting", types: ["Partner", "Delivery Partner"],
    industry: "Consulting", country: "Denmark", owner: "Sanne de Vries",
    health: "healthy", since: "2024-11-19", arr: 0, openOpportunities: 1,
    activeEngagements: 1, people: 4, lastActivity: "2026-08-05",
    nextStep: "Partner submission review for the Nord Logistics mandate",
    tags: ["Partner", "Nordics"],
    signals: [],
  },
  {
    id: "org-8", code: "ORG-108", name: "TalentBridge", types: ["Vendor", "Recruitment Source"],
    industry: "Recruitment", country: "Poland", owner: "Priya Nair",
    health: "watch", since: "2025-08-01", arr: 0, openOpportunities: 0,
    activeEngagements: 0, people: 2, lastActivity: "2026-08-02",
    nextStep: "Confirm 2026 sourcing terms before renewal on 1 September",
    tags: ["Vendor", "Sourcing"],
    signals: [{ kind: "renewal", label: "Renewal 1 Sep", tone: "warning", detail: "Sourcing agreement renews in 26 days; terms not confirmed." }],
  },
  {
    id: "org-9", code: "ORG-109", name: "Lumen Cloud", types: ["Supplier", "Technology Provider"],
    industry: "Cloud infrastructure", country: "Ireland", owner: "Julia Wolters",
    health: "healthy", since: "2023-02-15", arr: 0, openOpportunities: 0,
    activeEngagements: 0, people: 2, lastActivity: "2026-07-31",
    nextStep: "Review committed spend against 2026 forecast",
    tags: ["Supplier", "Infrastructure"],
    signals: [],
  },
  {
    id: "org-10", code: "ORG-110", name: "Corveo Group", types: ["Prospect"],
    industry: "Manufacturing", country: "Netherlands", owner: "Milan Kovač",
    health: "healthy", since: "2026-07-21", arr: 0, openOpportunities: 1,
    activeEngagements: 0, people: 2, lastActivity: "2026-08-06",
    nextStep: "Discovery call booked for 10 August",
    tags: ["New logo", "Automation"],
    signals: [],
  },
];

export const PEOPLE: Person[] = [
  { id: "p-1", code: "PER-201", name: "Dana Weiss", relationships: ["Client Contact"], title: "CTO", org: "Helix Soft", email: "d.weiss@helixsoft.io", phone: "+31 6 2214 8890", location: "Amsterdam, NL", owner: "Milan Kovač", lastActivity: "2026-07-31", consent: "granted", tags: ["Decision maker", "Technical"],  timezone: "Europe/Amsterdam", firstInteraction: "2024-03-11",},
  { id: "p-2", code: "PER-202", name: "Erik Lund", relationships: ["Client Contact"], title: "Head of Operations", org: "Nord Logistics", email: "erik.lund@nordlogistics.se", phone: "+46 70 118 2244", location: "Stockholm, SE", owner: "Milan Kovač", lastActivity: "2026-08-06", consent: "granted", tags: ["Economic buyer"],  timezone: "Europe/Stockholm", firstInteraction: "2023-09-02",},
  { id: "p-3", code: "PER-203", name: "Marta Rosen", relationships: ["Client Contact", "External Reviewer"], title: "Programme Director", org: "Vista Health", email: "m.rosen@vistahealth.nl", phone: "+31 6 4451 7723", location: "Utrecht, NL", owner: "Sanne de Vries", lastActivity: "2026-08-04", consent: "granted", tags: ["Sponsor"],  timezone: "Europe/Amsterdam", firstInteraction: "2025-01-20",},
  { id: "p-4", code: "PER-204", name: "Jonas Berg", relationships: ["Candidate", "Freelancer"], title: "Senior Platform Engineer", org: "—", email: "jonas.berg@proton.me", phone: "+46 73 990 1122", location: "Gothenburg, SE", owner: "Priya Nair", lastActivity: "2026-08-05", consent: "granted", availability: "2 weeks", rate: "€ 78 / hour", skills: ["Kubernetes", "Go", "Terraform", "Azure"], tags: ["Placed before", "Nordics"],  timezone: "Europe/Stockholm", firstInteraction: "2026-06-14",},
  { id: "p-5", code: "PER-205", name: "Sofia Lind", relationships: ["Candidate"], title: "Senior Consultant", org: "—", email: "sofia.lind@gmail.com", phone: "+46 76 335 8890", location: "Malmö, SE", owner: "Rahul Shetty", lastActivity: "2026-08-06", consent: "pending", availability: "Immediate", rate: "€ 71 / hour", skills: ["Data platform", "Snowflake", "dbt", "Python"], tags: ["Shortlist"],  timezone: "Europe/Stockholm", firstInteraction: "2026-07-22",},
  { id: "p-6", code: "PER-206", name: "Ahmed Cherif", relationships: ["Candidate"], title: "Integration Architect", org: "—", email: "a.cherif@outlook.com", phone: "+31 6 8890 4412", location: "Rotterdam, NL", owner: "Priya Nair", lastActivity: "2026-08-04", consent: "granted", availability: "1 month", rate: "€ 85 / hour", skills: ["MuleSoft", "Azure Integration", "API design"], tags: [],  timezone: "Europe/Amsterdam", firstInteraction: "2026-07-25",},
  { id: "p-7", code: "PER-207", name: "Katrin Möller", relationships: ["Client Contact"], title: "Procurement Lead", org: "Meridian Bank", email: "k.moeller@meridianbank.de", phone: "+49 151 2244 8890", location: "Frankfurt, DE", owner: "Milan Kovač", lastActivity: "2026-07-29", consent: "granted", tags: ["Procurement", "Blocker"],  timezone: "Europe/Berlin", firstInteraction: "2026-05-14",},
  { id: "p-8", code: "PER-208", name: "Pieter Havel", relationships: ["Partner Contact"], title: "Managing Partner", org: "Northwind Consulting", email: "p.havel@northwind.dk", phone: "+45 40 118 776", location: "Copenhagen, DK", owner: "Sanne de Vries", lastActivity: "2026-08-05", consent: "granted", tags: ["Partner"],  timezone: "Europe/Copenhagen", firstInteraction: "2024-11-19",},
  { id: "p-9", code: "PER-209", name: "Ingrid Solberg", relationships: ["Client Contact"], title: "Delivery Lead", org: "Nord Logistics", email: "i.solberg@nordlogistics.se", phone: "+46 70 553 2288", location: "Stockholm, SE", owner: "Tomas Berg", lastActivity: "2026-08-06", consent: "granted", tags: ["Day-to-day"],  timezone: "Europe/Stockholm", firstInteraction: "2024-02-08",},
  { id: "p-10", code: "PER-210", name: "Luca Ferrari", relationships: ["Freelancer"], title: "Cloud Engineer", org: "—", email: "luca.ferrari@mail.com", phone: "+39 340 118 9922", location: "Milan, IT", owner: "Eva Larsen", lastActivity: "2026-08-05", consent: "granted", availability: "Engaged", rate: "€ 72 / hour", skills: ["AWS", "Terraform", "Python"], tags: ["Active on BOS-ENG-3"],  timezone: "Europe/Rome", firstInteraction: "2025-06-30",},
  { id: "p-11", code: "PER-211", name: "Nadia Haddad", relationships: ["Candidate"], title: "Data Engineer", org: "—", email: "nadia.haddad@gmail.com", phone: "+31 6 1177 3388", location: "Amsterdam, NL", owner: "Rahul Shetty", lastActivity: "2026-08-03", consent: "expired", availability: "3 weeks", rate: "€ 68 / hour", skills: ["Databricks", "Spark", "Python"], tags: ["Consent expired"],  timezone: "Europe/Amsterdam", firstInteraction: "2026-08-03",},
  { id: "p-12", code: "PER-212", name: "Bram Visser", relationships: ["Employee"], title: "Senior Consultant", org: "ATCON", email: "bram.visser@atconglobal.com", phone: "+31 6 3344 2211", location: "Amsterdam, NL", owner: "Lotte Smit", lastActivity: "2026-08-06", consent: "n/a", tags: ["Delivery"],  timezone: "Europe/Amsterdam", firstInteraction: "2024-01-15",},
  { id: "p-13", code: "PER-213", name: "Ana Costa", relationships: ["Client Contact"], title: "Head of Digital", org: "Orbit Retail", email: "ana.costa@orbitretail.be", phone: "+32 470 118 223", location: "Brussels, BE", owner: "Sanne de Vries", lastActivity: "2026-08-03", consent: "granted", tags: ["Reference candidate"],  timezone: "Europe/Brussels", firstInteraction: "2025-04-08",},
  { id: "p-14", code: "PER-214", name: "Stefan Novak", relationships: ["Vendor Contact"], title: "Account Manager", org: "TalentBridge", email: "s.novak@talentbridge.pl", phone: "+48 601 223 445", location: "Kraków, PL", owner: "Priya Nair", lastActivity: "2026-08-02", consent: "granted", tags: ["Vendor"],  timezone: "Europe/Warsaw", firstInteraction: "2025-08-01",},
];

export const REQUESTS: RequestRecord[] = [
  { id: "r-1", code: "REQ-301", title: "Two senior platform engineers for Q4 surge", org: "Nord Logistics", requester: "Erik Lund", channel: "Portal", type: "Talent request", status: "converted", priority: "urgent", received: "2026-07-27", owner: "Priya Nair", due: "2026-08-08", summary: "Client needs two senior platform engineers on a 6-month contract starting September to absorb peak-season load.", convertedTo: "JOB-401" },
  { id: "r-2", code: "REQ-302", title: "Proposal for integration platform phase 2", org: "Helix Soft", requester: "Dana Weiss", channel: "Meeting", type: "Proposal request", status: "converted", priority: "high", received: "2026-07-15", owner: "Milan Kovač", due: "2026-08-07", summary: "Follow-on scope covering FHIR adapters, monitoring and a managed run service.", convertedTo: "OPP-238" },
  { id: "r-3", code: "REQ-303", title: "Access review for departing contractor", org: "ATCON", requester: "Lotte Smit", channel: "Form", type: "HR request", status: "reviewing", priority: "normal", received: "2026-08-04", owner: "Julia Wolters", due: "2026-08-09", summary: "Revoke tool access and reassign three open work items before the contract ends on 15 August." },
  { id: "r-4", code: "REQ-304", title: "Support: reporting export fails for large date ranges", org: "Vista Health", requester: "Marta Rosen", channel: "Portal", type: "Support", status: "new", priority: "high", received: "2026-08-06", owner: "Tomas Berg", due: "2026-08-07", summary: "Client reports that exporting more than 90 days of activity times out in the reporting module." },
  { id: "r-5", code: "REQ-305", title: "Automation discovery for warehouse intake", org: "Corveo Group", requester: "Jeroen Bakker", channel: "Form", type: "New business", status: "reviewing", priority: "normal", received: "2026-08-06", owner: "Milan Kovač", due: "2026-08-10", summary: "Inbound website enquiry about automating goods-in reconciliation across three sites." },
  { id: "r-6", code: "REQ-306", title: "Candidate submission for Data Engineer mandate", org: "Northwind Consulting", requester: "Pieter Havel", channel: "Partner", type: "Partner submission", status: "waiting", priority: "normal", received: "2026-08-05", owner: "Priya Nair", due: "2026-08-08", summary: "Partner submitted two profiles; consent evidence is missing on one of them." },
  { id: "r-7", code: "REQ-307", title: "Extend managed service to Nordics region", org: "Nord Logistics", requester: "Erik Lund", channel: "Email", type: "Change request", status: "new", priority: "high", received: "2026-08-05", owner: "Sanne de Vries", due: "2026-08-11", summary: "Add Norway and Finland to the existing managed service scope from October." },
  { id: "r-8", code: "REQ-308", title: "Vendor security assessment response", org: "Meridian Bank", requester: "Katrin Möller", channel: "Email", type: "Compliance", status: "reviewing", priority: "high", received: "2026-07-29", owner: "Julia Wolters", due: "2026-08-11", summary: "38-question assessment covering hosting, sub-processors, AI usage and data residency." },
];

export const OPPORTUNITIES: Opportunity[] = [
  {
    id: "o-1", code: "OPP-238", name: "Integration platform — phase 2", org: "Helix Soft", stage: "proposal",
    value: 186_000, currency: "EUR", probability: 65, owner: "Milan Kovač", closeDate: "2026-08-28",
    lastActivity: "2026-08-05", nextStep: "Internal approval of proposal v3, then send to Dana Weiss",
    source: "Existing client", priority: "urgent", contacts: ["Dana Weiss"],
    signals: [{ kind: "approval", label: "Approval waiting 3d", tone: "warning", detail: "Proposal v3 has been awaiting approval since 3 August." }],
  },
  {
    id: "o-2", code: "OPP-239", name: "Nordics managed service extension", org: "Nord Logistics", stage: "negotiate",
    value: 240_000, currency: "EUR", probability: 70, owner: "Milan Kovač", closeDate: "2026-09-15",
    lastActivity: "2026-08-06", nextStep: "Rate card approval unblocks the commercial response",
    source: "Change request", priority: "high", contacts: ["Erik Lund", "Ingrid Solberg"],
    signals: [{ kind: "approval", label: "Rate card blocked", tone: "danger", detail: "Commercial response cannot go out until the 2026 rate card is approved." }],
  },
  {
    id: "o-3", code: "OPP-240", name: "Clinical data warehouse", org: "Vista Health", stage: "qualify",
    value: 128_000, currency: "EUR", probability: 40, owner: "Sanne de Vries", closeDate: "2026-10-02",
    lastActivity: "2026-08-04", nextStep: "Confirm data-residency requirements with Marta Rosen",
    source: "Existing client", priority: "normal", contacts: ["Marta Rosen"], signals: [],
  },
  {
    id: "o-4", code: "OPP-241", name: "Grid telemetry automation", org: "Baltic Grid", stage: "won",
    value: 96_000, currency: "EUR", probability: 100, owner: "Milan Kovač", closeDate: "2026-07-30",
    lastActivity: "2026-08-06", nextStep: "Engagement created — kickoff on 14 August",
    source: "Referral", priority: "normal", contacts: [], signals: [],
  },
  {
    id: "o-5", code: "OPP-242", name: "Core banking integration assessment", org: "Meridian Bank", stage: "discover",
    value: 310_000, currency: "EUR", probability: 20, owner: "Milan Kovač", closeDate: "2026-11-20",
    lastActivity: "2026-07-29", nextStep: "Return the vendor security assessment by 11 August",
    source: "Outbound", priority: "high", contacts: ["Katrin Möller"],
    signals: [{ kind: "missing", label: "Security questionnaire", tone: "warning", detail: "Procurement will not progress until the assessment is returned." }],
  },
  {
    id: "o-6", code: "OPP-243", name: "Goods-in reconciliation automation", org: "Corveo Group", stage: "discover",
    value: 74_000, currency: "EUR", probability: 25, owner: "Milan Kovač", closeDate: "2026-10-16",
    lastActivity: "2026-08-06", nextStep: "Discovery call 10 August", source: "Inbound", priority: "normal", contacts: [], signals: [],
  },
  {
    id: "o-7", code: "OPP-244", name: "Data engineering squad", org: "Northwind Consulting", stage: "qualify",
    value: 152_000, currency: "EUR", probability: 45, owner: "Sanne de Vries", closeDate: "2026-09-30",
    lastActivity: "2026-08-05", nextStep: "Align on partner delivery split", source: "Partner", priority: "normal", contacts: ["Pieter Havel"], signals: [],
  },
  {
    id: "o-8", code: "OPP-245", name: "Store analytics refresh", org: "Orbit Retail", stage: "lost",
    value: 58_000, currency: "EUR", probability: 0, owner: "Sanne de Vries", closeDate: "2026-07-18",
    lastActivity: "2026-07-18", nextStep: "Lost to incumbent — revisit in Q1", source: "Existing client", priority: "low", contacts: ["Ana Costa"], signals: [],
  },
  {
    id: "o-9", code: "OPP-246", name: "Compliance reporting add-on", org: "Vista Health", stage: "proposal",
    value: 44_000, currency: "EUR", probability: 60, owner: "Sanne de Vries", closeDate: "2026-08-21",
    lastActivity: "2026-08-03", nextStep: "Send short-form proposal after milestone 3 sign-off",
    source: "Existing client", priority: "normal", contacts: ["Marta Rosen"], signals: [],
  },
  {
    id: "o-10", code: "OPP-247", name: "Platform support retainer", org: "Baltic Grid", stage: "qualify",
    value: 66_000, currency: "EUR", probability: 35, owner: "Milan Kovač", closeDate: "2026-11-06",
    lastActivity: "2026-08-06", nextStep: "Scope the run-service after go-live", source: "Existing client", priority: "low", contacts: [], signals: [],
  },
];

export const PROPOSALS: Proposal[] = [
  { id: "pr-1", code: "PRO-501", name: "Integration platform phase 2 — v3", opportunity: "OPP-238", org: "Helix Soft", version: "v3", value: 186_000, status: "awaiting-approval", owner: "Milan Kovač", approver: "Arup Biswas", updated: "2026-08-03", validUntil: "2026-09-04" },
  { id: "pr-2", code: "PRO-502", name: "Nordics managed service extension", opportunity: "OPP-239", org: "Nord Logistics", version: "v1", value: 240_000, status: "draft", owner: "Milan Kovač", approver: "Arup Biswas", updated: "2026-08-06", validUntil: "2026-09-20" },
  { id: "pr-3", code: "PRO-503", name: "Compliance reporting add-on", opportunity: "OPP-246", org: "Vista Health", version: "v1", value: 44_000, status: "internal-review", owner: "Sanne de Vries", approver: "Arup Biswas", updated: "2026-08-03", validUntil: "2026-09-01" },
  { id: "pr-4", code: "PRO-504", name: "Grid telemetry automation", opportunity: "OPP-241", org: "Baltic Grid", version: "v2", value: 96_000, status: "accepted", owner: "Milan Kovač", approver: "Arup Biswas", updated: "2026-07-29", validUntil: "2026-08-29" },
  { id: "pr-5", code: "PRO-505", name: "Store analytics refresh", opportunity: "OPP-245", org: "Orbit Retail", version: "v1", value: 58_000, status: "declined", owner: "Sanne de Vries", approver: "Arup Biswas", updated: "2026-07-18", validUntil: "2026-08-18" },
];

export const JOBS: Job[] = [
  {
    id: "j-1", code: "JOB-401", title: "Senior Platform Engineer (x2)", org: "Nord Logistics",
    hiringManager: "Erik Lund", recruiter: "Priya Nair", location: "Stockholm", workMode: "Hybrid",
    contractType: "Contract · 6 months", rateRange: "€ 75 – 90 / hour", startDate: "2026-09-01",
    status: "open", posted: "2026-07-29", boards: ["LinkedIn", "Nordic Tech Jobs"],
    applications: 14, submitted: 3, interviews: 4, priority: "urgent",
    skills: ["Kubernetes", "Go", "Terraform", "Azure", "Observability"], missing: [],
  },
  {
    id: "j-2", code: "JOB-402", title: "Data Engineer", org: "Northwind Consulting",
    hiringManager: "Pieter Havel", recruiter: "Rahul Shetty", location: "Copenhagen", workMode: "Remote",
    contractType: "Contract · 9 months", rateRange: "€ 65 – 78 / hour", startDate: "2026-09-15",
    status: "open", posted: "2026-08-01", boards: ["LinkedIn"], applications: 9, submitted: 1,
    interviews: 2, priority: "high", skills: ["dbt", "Snowflake", "Python", "Airflow"], missing: [],
  },
  {
    id: "j-3", code: "JOB-403", title: "Integration Architect", org: "Helix Soft",
    hiringManager: "Dana Weiss", recruiter: "Priya Nair", location: "Amsterdam", workMode: "Hybrid",
    contractType: "Contract · 12 months", rateRange: "€ 82 – 95 / hour", startDate: "2026-10-01",
    status: "awaiting-approval", boards: [], applications: 4, submitted: 0, interviews: 1,
    priority: "high", skills: ["Azure Integration", "FHIR", "API design"],
    missing: ["Rate range approval", "Client hiring-manager confirmation"],
  },
  {
    id: "j-4", code: "JOB-404", title: "Cloud Engineer", org: "Baltic Grid",
    hiringManager: "Sanne de Vries", recruiter: "Rahul Shetty", location: "Tallinn", workMode: "Remote",
    contractType: "Contract · 6 months", rateRange: "€ 62 – 74 / hour", startDate: "2026-09-08",
    status: "draft", boards: [], applications: 0, submitted: 0, interviews: 0, priority: "normal",
    skills: ["AWS", "Terraform", "Python"], missing: ["Job description", "Rate range", "Posting approval"],
  },
  {
    id: "j-5", code: "JOB-405", title: "Delivery Manager", org: "ATCON",
    hiringManager: "Sanne de Vries", recruiter: "Priya Nair", location: "Amsterdam", workMode: "Hybrid",
    contractType: "Permanent", rateRange: "€ 78 – 92k / year", startDate: "2026-10-01",
    status: "open", posted: "2026-07-20", boards: ["LinkedIn", "Careers site"], applications: 21,
    submitted: 0, interviews: 3, priority: "normal", skills: ["Delivery management", "Client leadership"], missing: [],
  },
  {
    id: "j-6", code: "JOB-406", title: "Automation Consultant", org: "Corveo Group",
    hiringManager: "Milan Kovač", recruiter: "Rahul Shetty", location: "Eindhoven", workMode: "Onsite",
    contractType: "Contract · 4 months", rateRange: "€ 70 – 80 / hour", startDate: "2026-10-15",
    status: "on-hold", boards: [], applications: 2, submitted: 0, interviews: 0, priority: "low",
    skills: ["RPA", "Process mining"], missing: ["Opportunity not yet won"],
  },
  {
    id: "j-7", code: "JOB-407", title: "FinOps Analyst", org: "Nord Logistics",
    hiringManager: "Erik Lund", recruiter: "Priya Nair", location: "Stockholm", workMode: "Remote",
    contractType: "Contract · 6 months", rateRange: "€ 58 – 68 / hour", startDate: "2026-09-22",
    status: "filled", posted: "2026-06-12", boards: ["LinkedIn"], applications: 17, submitted: 4,
    interviews: 6, priority: "normal", skills: ["FinOps", "Azure cost", "Reporting"], missing: [],
  },
  {
    id: "j-8", code: "JOB-408", title: "QA Automation Engineer", org: "Vista Health",
    hiringManager: "Marta Rosen", recruiter: "Rahul Shetty", location: "Utrecht", workMode: "Hybrid",
    contractType: "Contract · 5 months", rateRange: "€ 60 – 70 / hour", startDate: "2026-09-01",
    status: "closed", posted: "2026-05-04", boards: ["LinkedIn"], applications: 12, submitted: 2,
    interviews: 3, priority: "low", skills: ["Playwright", "TypeScript"], missing: [],
  },
];

export const APPLICATIONS: Application[] = [
  {
    id: "a-1", code: "APP-601", candidate: "Jonas Berg", job: "JOB-401", org: "Nord Logistics",
    stage: "submitted", recruiter: "Priya Nair", applied: "2026-07-30", lastActivity: "2026-08-05",
    consent: "granted", documents: 3, nextStep: "Client review scheduled for 10 August",
    checklist: [
      { requirement: "Kubernetes (3+ yrs)", status: "found" },
      { requirement: "Go", status: "found" },
      { requirement: "Terraform", status: "found" },
      { requirement: "Azure certification", status: "unknown" },
      { requirement: "Swedish working rights", status: "found" },
      { requirement: "Available from 1 Sep", status: "needs-review" },
    ],
  },
  {
    id: "a-2", code: "APP-602", candidate: "Sofia Lind", job: "JOB-402", org: "Northwind Consulting",
    stage: "checklist", recruiter: "Rahul Shetty", applied: "2026-08-02", lastActivity: "2026-08-06",
    consent: "pending", documents: 2, nextStep: "Consent must be granted before submission",
    checklist: [
      { requirement: "dbt", status: "found" },
      { requirement: "Snowflake", status: "found" },
      { requirement: "Airflow", status: "not-found" },
      { requirement: "Python", status: "found" },
      { requirement: "CV sharing consent", status: "not-found" },
    ],
  },
  {
    id: "a-3", code: "APP-603", candidate: "Ahmed Cherif", job: "JOB-403", org: "Helix Soft",
    stage: "interview", recruiter: "Priya Nair", applied: "2026-07-25", lastActivity: "2026-08-04",
    consent: "granted", documents: 4, nextStep: "Technical interview on 11 August",
    checklist: [
      { requirement: "Azure Integration Services", status: "found" },
      { requirement: "FHIR / HL7", status: "needs-review" },
      { requirement: "API design", status: "found" },
      { requirement: "Dutch working rights", status: "found" },
    ],
  },
  {
    id: "a-4", code: "APP-604", candidate: "Nadia Haddad", job: "JOB-402", org: "Northwind Consulting",
    stage: "screening", recruiter: "Rahul Shetty", applied: "2026-08-03", lastActivity: "2026-08-03",
    consent: "expired", documents: 1, nextStep: "Re-request data-processing consent before any review",
    checklist: [
      { requirement: "Databricks", status: "found" },
      { requirement: "Spark", status: "found" },
      { requirement: "Consent valid", status: "not-found" },
    ],
  },
  {
    id: "a-5", code: "APP-605", candidate: "Luca Ferrari", job: "JOB-404", org: "Baltic Grid",
    stage: "new", recruiter: "Rahul Shetty", applied: "2026-08-05", lastActivity: "2026-08-05",
    consent: "granted", documents: 2, nextStep: "Job description must be approved before screening",
    checklist: [
      { requirement: "AWS", status: "found" },
      { requirement: "Terraform", status: "found" },
      { requirement: "Availability from 8 Sep", status: "unknown" },
    ],
  },
  {
    id: "a-6", code: "APP-606", candidate: "Jonas Berg", job: "JOB-407", org: "Nord Logistics",
    stage: "placed", recruiter: "Priya Nair", applied: "2026-06-14", lastActivity: "2026-07-02",
    consent: "granted", documents: 5, nextStep: "Placement active — first review 15 September",
    checklist: [{ requirement: "FinOps experience", status: "found" }, { requirement: "References", status: "found" }],
  },
  {
    id: "a-7", code: "APP-607", candidate: "Sofia Lind", job: "JOB-405", org: "ATCON",
    stage: "client-review", recruiter: "Priya Nair", applied: "2026-07-22", lastActivity: "2026-08-01",
    consent: "granted", documents: 3, nextStep: "Panel feedback due from Sanne de Vries",
    checklist: [{ requirement: "Delivery management", status: "found" }, { requirement: "Client leadership", status: "needs-review" }],
  },
  {
    id: "a-8", code: "APP-608", candidate: "Ahmed Cherif", job: "JOB-401", org: "Nord Logistics",
    stage: "closed", recruiter: "Priya Nair", applied: "2026-07-28", lastActivity: "2026-08-02",
    consent: "granted", documents: 2, nextStep: "Withdrew — prefers Amsterdam-based work",
    checklist: [{ requirement: "Kubernetes", status: "needs-review" }, { requirement: "Location", status: "not-found" }],
  },
];

export const INTERVIEWS: Interview[] = [
  { id: "iv-1", code: "INT-701", candidate: "Ahmed Cherif", job: "JOB-403", org: "Helix Soft", date: "2026-08-11", time: "10:00", duration: 60, kind: "Technical", participants: ["Priya Nair", "Deepak Rao"], status: "scheduled" },
  { id: "iv-2", code: "INT-702", candidate: "Sofia Lind", job: "JOB-402", org: "Northwind Consulting", date: "2026-08-07", time: "14:30", duration: 45, kind: "Screening", participants: ["Rahul Shetty"], status: "scheduled" },
  { id: "iv-3", code: "INT-703", candidate: "Jonas Berg", job: "JOB-401", org: "Nord Logistics", date: "2026-08-10", time: "09:30", duration: 60, kind: "Client", participants: ["Priya Nair", "Erik Lund"], status: "scheduled" },
  { id: "iv-4", code: "INT-704", candidate: "Sofia Lind", job: "JOB-405", org: "ATCON", date: "2026-08-04", time: "11:00", duration: 60, kind: "Final", participants: ["Sanne de Vries", "Arup Biswas"], status: "awaiting-outcome" },
  { id: "iv-5", code: "INT-705", candidate: "Nadia Haddad", job: "JOB-402", org: "Northwind Consulting", date: "2026-08-12", time: "16:00", duration: 45, kind: "Screening", participants: ["Rahul Shetty"], status: "scheduled" },
  { id: "iv-6", code: "INT-706", candidate: "Jonas Berg", job: "JOB-407", org: "Nord Logistics", date: "2026-06-26", time: "13:00", duration: 60, kind: "Client", participants: ["Priya Nair", "Erik Lund"], status: "completed", outcome: "Selected by client — placement created" },
];

export const ENGAGEMENTS: Engagement[] = [
  {
    id: "e-1", code: "ENG-801", name: "Integration platform — phase 1", org: "Helix Soft", type: "Project",
    manager: "Sanne de Vries", members: ["Deepak Rao", "Eva Larsen", "Bram Visser"],
    start: "2026-03-02", end: "2026-09-30", status: "active", progress: 68, budget: 240_000,
    spent: 158_400, currency: "EUR", health: "amber", openRisks: 2, openWork: 9,
    nextMilestone: "UAT started", nextMilestoneDate: "2026-08-24", clientWaiting: true,
    signals: [
      { kind: "waiting", label: "Client waiting 6d", tone: "danger", detail: "Two portal questions unanswered since 31 July." },
      { kind: "timeline", label: "UAT date at risk", tone: "warning", detail: "Two integration work items in validation are blocking the UAT entry criteria." },
    ],
  },
  {
    id: "e-2", code: "ENG-802", name: "Peak-season surge team", org: "Nord Logistics", type: "Managed Service",
    manager: "Tomas Berg", members: ["Luca Ferrari", "Bram Visser"], start: "2026-05-04", end: "2026-12-18",
    status: "at-risk", progress: 44, budget: 310_000, spent: 254_200, currency: "EUR", health: "red",
    openRisks: 3, openWork: 12, nextMilestone: "Surge capacity confirmed", nextMilestoneDate: "2026-08-19",
    clientWaiting: false,
    signals: [
      { kind: "budget", label: "Burn 82% at 61%", tone: "danger", detail: "€ 254,200 of € 310,000 consumed with 61% of the timeline elapsed. Projected overrun € 41,000." },
      { kind: "approval", label: "Rate card blocked", tone: "warning", detail: "Extension pricing cannot be confirmed until the 2026 rate card is approved." },
    ],
  },
  {
    id: "e-3", code: "ENG-803", name: "Clinical reporting programme", org: "Vista Health", type: "Consulting",
    manager: "Sanne de Vries", members: ["Deepak Rao", "Eva Larsen"], start: "2026-01-15", end: "2026-10-30",
    status: "active", progress: 72, budget: 195_000, spent: 128_700, currency: "EUR", health: "green",
    openRisks: 0, openWork: 6, nextMilestone: "Milestone 3 sign-off", nextMilestoneDate: "2026-08-12",
    clientWaiting: false, signals: [],
  },
  {
    id: "e-4", code: "ENG-804", name: "Grid telemetry automation", org: "Baltic Grid", type: "Automation",
    manager: "Tomas Berg", members: ["Bram Visser"], start: "2026-08-14", end: "2027-01-30",
    status: "planning", progress: 6, budget: 96_000, spent: 3_200, currency: "EUR", health: "green",
    openRisks: 1, openWork: 5, nextMilestone: "Kickoff completed", nextMilestoneDate: "2026-08-14",
    clientWaiting: false,
    signals: [{ kind: "missing", label: "Kickoff pack missing", tone: "warning", detail: "Agenda, scope confirmation and RACI not yet uploaded." }],
  },
  {
    id: "e-5", code: "ENG-805", name: "Store analytics support", org: "Orbit Retail", type: "Managed Service",
    manager: "Tomas Berg", members: ["Luca Ferrari"], start: "2025-09-01", end: "2026-08-31",
    status: "closing", progress: 94, budget: 88_000, spent: 81_100, currency: "EUR", health: "green",
    openRisks: 0, openWork: 3, nextMilestone: "Closure report approved", nextMilestoneDate: "2026-08-26",
    clientWaiting: false,
    signals: [{ kind: "waiting", label: "Feedback pending", tone: "info", detail: "Closing feedback form sent 3 August." }],
  },
  {
    id: "e-6", code: "ENG-806", name: "Data engineering squad", org: "Northwind Consulting", type: "Recruitment Delivery",
    manager: "Priya Nair", members: ["Rahul Shetty"], start: "2026-07-01", end: "2026-12-31",
    status: "active", progress: 30, budget: 62_000, spent: 18_600, currency: "EUR", health: "amber",
    openRisks: 1, openWork: 4, nextMilestone: "Two profiles submitted", nextMilestoneDate: "2026-08-15",
    clientWaiting: false,
    signals: [{ kind: "consent", label: "Consent missing", tone: "warning", detail: "One partner-submitted profile has no consent evidence on file." }],
  },
  {
    id: "e-7", code: "ENG-807", name: "FinOps enablement", org: "Nord Logistics", type: "Consulting",
    manager: "Tomas Berg", members: ["Bram Visser"], start: "2026-07-14", end: "2026-11-28",
    status: "active", progress: 22, budget: 74_000, spent: 15_500, currency: "EUR", health: "green",
    openRisks: 0, openWork: 4, nextMilestone: "Baseline report shared", nextMilestoneDate: "2026-08-21",
    clientWaiting: false, signals: [],
  },
  {
    id: "e-8", code: "ENG-808", name: "Compliance readiness review", org: "Vista Health", type: "Consulting",
    manager: "Sanne de Vries", members: ["Eva Larsen"], start: "2026-06-02", end: "2026-08-29",
    status: "active", progress: 81, budget: 42_000, spent: 33_900, currency: "EUR", health: "green",
    openRisks: 0, openWork: 2, nextMilestone: "Final report delivered", nextMilestoneDate: "2026-08-27",
    clientWaiting: false, signals: [],
  },
];

export const MILESTONES: Milestone[] = [
  { id: "m-1", engagement: "ENG-801", name: "Kickoff completed", due: "2026-03-06", status: "done", owner: "Sanne de Vries" },
  { id: "m-2", engagement: "ENG-801", name: "Requirements approved", due: "2026-04-17", status: "done", owner: "Deepak Rao", billing: 48_000 },
  { id: "m-3", engagement: "ENG-801", name: "Adapters delivered", due: "2026-07-10", status: "done", owner: "Eva Larsen", billing: 72_000 },
  { id: "m-4", engagement: "ENG-801", name: "UAT started", due: "2026-08-24", status: "in-progress", owner: "Deepak Rao" },
  { id: "m-5", engagement: "ENG-801", name: "Go-live completed", due: "2026-09-25", status: "planned", owner: "Sanne de Vries", billing: 60_000 },
  { id: "m-6", engagement: "ENG-802", name: "Surge capacity confirmed", due: "2026-08-19", status: "late", owner: "Tomas Berg" },
  { id: "m-7", engagement: "ENG-802", name: "Peak readiness review", due: "2026-09-30", status: "planned", owner: "Tomas Berg", billing: 55_000 },
  { id: "m-8", engagement: "ENG-803", name: "Milestone 3 sign-off", due: "2026-08-12", status: "in-progress", owner: "Sanne de Vries", billing: 39_000 },
  { id: "m-9", engagement: "ENG-803", name: "Reporting handover", due: "2026-10-20", status: "planned", owner: "Eva Larsen" },
  { id: "m-10", engagement: "ENG-804", name: "Kickoff completed", due: "2026-08-14", status: "planned", owner: "Tomas Berg" },
  { id: "m-11", engagement: "ENG-804", name: "Telemetry pilot live", due: "2026-10-09", status: "planned", owner: "Bram Visser", billing: 32_000 },
  { id: "m-12", engagement: "ENG-805", name: "Closure report approved", due: "2026-08-26", status: "in-progress", owner: "Tomas Berg" },
  { id: "m-13", engagement: "ENG-806", name: "Two profiles submitted", due: "2026-08-15", status: "in-progress", owner: "Priya Nair" },
  { id: "m-14", engagement: "ENG-807", name: "Baseline report shared", due: "2026-08-21", status: "planned", owner: "Bram Visser" },
  { id: "m-15", engagement: "ENG-808", name: "Final report delivered", due: "2026-08-27", status: "planned", owner: "Eva Larsen", billing: 14_000 },
];

export const RISKS: RiskItem[] = [
  {
    id: "rk-1", code: "RSK-901", engagement: "ENG-802", org: "Nord Logistics",
    title: "Budget consumption ahead of delivery progress", category: "Budget", severity: "high",
    status: "open", owner: "Tomas Berg", raised: "2026-08-03",
    aiExplanation: "82% of the € 310,000 budget is consumed at 61% of elapsed timeline. The gap opened in July when two contractors were extended without a corresponding scope change. At the current run rate the engagement exceeds budget by roughly € 41,000 before the December end date.",
    suggestedAction: "Create a finance review task and confirm whether the July extension should be billed as a change request.",
  },
  {
    id: "rk-2", code: "RSK-902", engagement: "ENG-801", org: "Helix Soft",
    title: "UAT entry criteria not met", category: "Timeline", severity: "high", status: "mitigating",
    owner: "Deepak Rao", raised: "2026-08-04",
    aiExplanation: "Two integration work items required for UAT entry are still in validation. UAT is scheduled to start on 24 August; both items have been in validation for over five working days.",
    suggestedAction: "Review the two blocked items in today's stand-up and decide whether UAT scope can be split.",
  },
  {
    id: "rk-3", code: "RSK-903", engagement: "ENG-801", org: "Helix Soft",
    title: "Client questions unanswered for 6 days", category: "Client", severity: "medium",
    status: "open", owner: "Sanne de Vries", raised: "2026-08-05",
    aiExplanation: "Dana Weiss posted two questions in the client portal on 31 July about monitoring scope and the run-service handover. Neither has a reply. Historically this account escalates after 7 days without response.",
    suggestedAction: "Draft a portal reply and confirm the monitoring scope position before Thursday's steering call.",
  },
  {
    id: "rk-4", code: "RSK-904", engagement: "ENG-802", org: "Nord Logistics",
    title: "Surge capacity depends on unapproved rate card", category: "Dependency", severity: "high",
    status: "open", owner: "Tomas Berg", raised: "2026-08-02",
    aiExplanation: "The September surge capacity confirmation requires the 2026 rate card, which has been awaiting Finance approval since 1 August. The milestone due 19 August is already marked late.",
    suggestedAction: "Escalate the rate-card approval; it blocks both the milestone and the extension opportunity.",
  },
  {
    id: "rk-5", code: "RSK-905", engagement: "ENG-806", org: "Northwind Consulting",
    title: "Partner submission missing consent evidence", category: "Quality", severity: "medium",
    status: "open", owner: "Priya Nair", raised: "2026-08-05",
    aiExplanation: "One of two profiles submitted by Northwind Consulting has no CV-sharing consent record. Under the tenant's governance rules the profile cannot be forwarded to the client.",
    suggestedAction: "Request consent evidence from the partner before the 15 August submission milestone.",
  },
  {
    id: "rk-6", code: "RSK-906", engagement: "ENG-804", org: "Baltic Grid",
    title: "Kickoff pack incomplete four working days out", category: "Scope", severity: "medium",
    status: "mitigating", owner: "Tomas Berg", raised: "2026-08-06",
    aiExplanation: "Kickoff is on 14 August. The agenda, scope confirmation and RACI are not yet uploaded to the engagement. Comparable kickoffs had these documents ready five working days ahead.",
    suggestedAction: "Assign the kickoff agenda task today and share the draft with Baltic Grid by 11 August.",
  },
  {
    id: "rk-7", code: "RSK-907", engagement: "ENG-802", org: "Nord Logistics",
    title: "Single-person dependency on cloud engineering", category: "Resource", severity: "medium",
    status: "open", owner: "Eva Larsen", raised: "2026-07-28",
    aiExplanation: "Luca Ferrari is the only assigned engineer with production access on this engagement. Six open work items are assigned to him and none has a secondary owner.",
    suggestedAction: "Pair a second engineer onto the two highest-priority items this sprint.",
  },
];

/* --------------------------------------------------------------------------
   Work items. These populate the board, the timeline, My Work, and the work
   sections of every record page — so the set is sized and dated to look like a
   real sprint rather than a demo fixture.
   -------------------------------------------------------------------------- */

export const WORK_ITEMS: WorkItem[] = [
  { id: "w-1", code: "BOS-104", title: "Prepare kickoff agenda", subLabel: "Grid telemetry automation", subIcon: "engagement", status: "in-progress", priority: "urgent", assignees: ["Tomas Berg", "Bram Visser"], due: "2026-08-11", created: "2026-08-03", updated: "2026-08-06", comments: 4, checklist: { done: 3, total: 7 }, linkedTo: "ENG-804", linkedHref: "/engagements/ENG-804", labels: ["Kickoff"], estimate: 5, description: "Agenda, scope confirmation and RACI for the 14 August kickoff with Baltic Grid." },
  { id: "w-2", code: "BOS-105", title: "Answer client portal questions", subLabel: "Helix Soft · Portal", subIcon: "org", status: "in-progress", priority: "urgent", assignees: ["Sanne de Vries"], due: "2026-08-06", created: "2026-08-01", updated: "2026-08-06", comments: 7, linkedTo: "ORG-101", linkedHref: "/organizations/ORG-101", labels: ["Client waiting"], estimate: 2, dependsOn: [], description: "Two unanswered questions from Dana Weiss about monitoring scope and run-service handover." },
  { id: "w-3", code: "BOS-106", title: "Finalise proposal v3 pricing table", subLabel: "Integration platform — phase 2", subIcon: "opportunity", status: "validation", priority: "urgent", assignees: ["Milan Kovač", "Femke Jansen"], due: "2026-08-06", created: "2026-07-30", updated: "2026-08-05", comments: 11, linkedTo: "OPP-238", linkedHref: "/opportunities/OPP-238", labels: ["Proposal"], estimate: 3, dependsOn: ["BOS-118"] },
  { id: "w-4", code: "BOS-107", title: "Review budget variance and prepare finance note", subLabel: "Peak-season surge team", subIcon: "finance", status: "in-progress", priority: "urgent", assignees: ["Femke Jansen", "Tomas Berg"], due: "2026-08-08", created: "2026-08-03", updated: "2026-08-06", comments: 5, checklist: { done: 1, total: 4 }, linkedTo: "ENG-802", linkedHref: "/engagements/ENG-802", labels: ["Budget risk"], estimate: 5 },
  { id: "w-5", code: "BOS-108", title: "Collect consent evidence from Northwind", subLabel: "Data engineering squad", subIcon: "engagement", status: "in-progress", priority: "high", assignees: ["Priya Nair"], due: "2026-08-08", created: "2026-08-05", updated: "2026-08-06", comments: 2, linkedTo: "ENG-806", linkedHref: "/engagements/ENG-806", labels: ["Compliance"], estimate: 2 },
  { id: "w-6", code: "BOS-109", title: "Draft client update for milestone 3", subLabel: "Clinical reporting programme", subIcon: "engagement", status: "validation", priority: "high", assignees: ["Sanne de Vries"], due: "2026-08-09", created: "2026-08-04", updated: "2026-08-06", comments: 3, linkedTo: "ENG-803", linkedHref: "/engagements/ENG-803", labels: ["Client update", "AI drafted"], estimate: 2 },
  { id: "w-7", code: "BOS-110", title: "Schedule client interview with Jonas Berg", subLabel: "Senior Platform Engineer (x2)", subIcon: "job", status: "done", priority: "high", assignees: ["Priya Nair"], due: "2026-08-05", created: "2026-08-02", updated: "2026-08-05", comments: 1, linkedTo: "JOB-401", linkedHref: "/jobs/JOB-401", labels: ["Talent"], estimate: 1 },
  { id: "w-8", code: "BOS-111", title: "Return Meridian security questionnaire", subLabel: "Core banking integration assessment", subIcon: "opportunity", status: "in-progress", priority: "high", assignees: ["Julia Wolters", "Arup Biswas"], due: "2026-08-11", created: "2026-07-30", updated: "2026-08-05", comments: 6, checklist: { done: 22, total: 38 }, linkedTo: "OPP-242", linkedHref: "/opportunities/OPP-242", labels: ["Compliance", "Blocker"], estimate: 8 },
  { id: "w-9", code: "BOS-112", title: "Complete UAT entry checklist", subLabel: "Integration platform — phase 1", subIcon: "engagement", status: "validation", priority: "urgent", assignees: ["Deepak Rao", "Eva Larsen"], due: "2026-08-14", created: "2026-07-28", updated: "2026-08-06", comments: 9, checklist: { done: 6, total: 11 }, linkedTo: "ENG-801", linkedHref: "/engagements/ENG-801", labels: ["UAT"], estimate: 8, dependsOn: ["BOS-113"] },
  { id: "w-10", code: "BOS-113", title: "Fix FHIR adapter retry handling", subLabel: "Integration platform — phase 1", subIcon: "engagement", status: "in-progress", priority: "high", assignees: ["Deepak Rao"], due: "2026-08-10", created: "2026-07-27", updated: "2026-08-06", comments: 12, linkedTo: "ENG-801", linkedHref: "/engagements/ENG-801", labels: ["Engineering"], estimate: 5 },
  { id: "w-11", code: "BOS-114", title: "Publish Integration Architect job posting", subLabel: "Integration Architect", subIcon: "job", status: "backlog", priority: "high", assignees: ["Priya Nair"], due: "2026-08-12", created: "2026-08-04", updated: "2026-08-04", comments: 0, linkedTo: "JOB-403", linkedHref: "/jobs/JOB-403", labels: ["Blocked by approval"], estimate: 2 },
  { id: "w-12", code: "BOS-115", title: "Write case study draft — Vista Health", subLabel: "Q3 client stories", subIcon: "marketing", status: "backlog", priority: "low", assignees: ["Nikhil Menon"], due: "2026-08-21", created: "2026-08-01", updated: "2026-08-03", comments: 1, linkedTo: "CMP-1102", linkedHref: "/marketing/CMP-1102", labels: ["Content", "AI drafted"], estimate: 3 },
  { id: "w-13", code: "BOS-116", title: "Onboarding checklist for September starters", subLabel: "People operations", subIcon: "hr", status: "backlog", priority: "normal", assignees: ["Lotte Smit"], due: "2026-08-19", created: "2026-08-02", updated: "2026-08-05", comments: 2, checklist: { done: 4, total: 12 }, linkedTo: "REQ-303", linkedHref: "/requests/REQ-303", labels: ["HR"], estimate: 5 },
  { id: "w-14", code: "BOS-117", title: "Reconcile July costs against engagement budgets", subLabel: "Finance close", subIcon: "finance", status: "in-progress", priority: "normal", assignees: ["Femke Jansen"], due: "2026-08-13", created: "2026-08-01", updated: "2026-08-06", comments: 0, linkedTo: "FIN-2001", linkedHref: "/finance", labels: ["Finance"], estimate: 8 },
  { id: "w-15", code: "BOS-118", title: "Approve 2026 rate card", subLabel: "Nord Logistics · Commercial", subIcon: "org", status: "validation", priority: "urgent", assignees: ["Femke Jansen"], due: "2026-08-06", created: "2026-08-01", updated: "2026-08-06", comments: 8, linkedTo: "ORG-102", linkedHref: "/organizations/ORG-102", labels: ["Approval", "Blocker"], estimate: 1 },
  { id: "w-16", code: "BOS-119", title: "Upload signed engagement letter", subLabel: "Grid telemetry automation", subIcon: "document", status: "backlog", priority: "normal", assignees: ["Tomas Berg"], due: "2026-08-15", created: "2026-08-05", updated: "2026-08-05", comments: 0, linkedTo: "ENG-804", linkedHref: "/engagements/ENG-804", labels: ["Documents"], estimate: 1 },
  { id: "w-17", code: "BOS-120", title: "Review meeting summary and confirm action items", subLabel: "Helix Soft steering", subIcon: "meeting", status: "validation", priority: "normal", assignees: ["Sanne de Vries"], due: "2026-08-07", created: "2026-08-05", updated: "2026-08-06", comments: 2, linkedTo: "MTG-1201", linkedHref: "/meetings/MTG-1201", labels: ["AI drafted"], estimate: 1 },
  { id: "w-18", code: "BOS-121", title: "Pair second engineer onto surge workstream", subLabel: "Peak-season surge team", subIcon: "engagement", status: "backlog", priority: "normal", assignees: ["Eva Larsen"], due: "2026-08-18", created: "2026-07-28", updated: "2026-08-04", comments: 3, linkedTo: "ENG-802", linkedHref: "/engagements/ENG-802", labels: ["Resource risk"], estimate: 3 },
  { id: "w-19", code: "BOS-122", title: "Prepare closure report", subLabel: "Store analytics support", subIcon: "engagement", status: "in-progress", priority: "normal", assignees: ["Tomas Berg"], due: "2026-08-20", created: "2026-08-03", updated: "2026-08-06", comments: 1, checklist: { done: 2, total: 6 }, linkedTo: "ENG-805", linkedHref: "/engagements/ENG-805", labels: ["Closure"], estimate: 5 },
  { id: "w-20", code: "BOS-123", title: "Request testimonial permission from Orbit Retail", subLabel: "Q3 client stories", subIcon: "marketing", status: "backlog", priority: "low", assignees: ["Nikhil Menon"], due: "2026-08-25", created: "2026-08-04", updated: "2026-08-04", comments: 0, linkedTo: "CMP-1102", linkedHref: "/marketing/CMP-1102", labels: ["Consent"], estimate: 1 },
  { id: "w-21", code: "BOS-124", title: "Renew TalentBridge sourcing agreement", subLabel: "TalentBridge", subIcon: "org", status: "backlog", priority: "normal", assignees: ["Priya Nair", "Femke Jansen"], due: "2026-08-24", created: "2026-08-02", updated: "2026-08-02", comments: 0, linkedTo: "ORG-108", linkedHref: "/organizations/ORG-108", labels: ["Renewal"], estimate: 2 },
  { id: "w-22", code: "BOS-125", title: "Draft FinOps baseline report", subLabel: "FinOps enablement", subIcon: "engagement", status: "in-progress", priority: "normal", assignees: ["Bram Visser"], due: "2026-08-19", created: "2026-08-01", updated: "2026-08-05", comments: 2, linkedTo: "ENG-807", linkedHref: "/engagements/ENG-807", labels: ["Report"], estimate: 8 },
  { id: "w-23", code: "BOS-126", title: "Confirm data residency requirements", subLabel: "Clinical data warehouse", subIcon: "opportunity", status: "backlog", priority: "normal", assignees: ["Sanne de Vries"], due: "2026-08-17", created: "2026-08-04", updated: "2026-08-04", comments: 1, linkedTo: "OPP-240", linkedHref: "/opportunities/OPP-240", labels: ["Discovery"], estimate: 2 },
  { id: "w-24", code: "BOS-127", title: "Compliance readiness — final report", subLabel: "Compliance readiness review", subIcon: "engagement", status: "in-progress", priority: "normal", assignees: ["Eva Larsen"], due: "2026-08-26", created: "2026-08-05", updated: "2026-08-06", comments: 0, checklist: { done: 5, total: 9 }, linkedTo: "ENG-808", linkedHref: "/engagements/ENG-808", labels: ["Report"], estimate: 8 },
  { id: "w-25", code: "BOS-128", title: "Import candidate list from TalentBridge", subLabel: "Data Engineer", subIcon: "job", status: "backlog", priority: "low", assignees: ["Rahul Shetty"], due: "2026-08-20", created: "2026-08-03", updated: "2026-08-03", comments: 0, linkedTo: "JOB-402", linkedHref: "/jobs/JOB-402", labels: ["Import"], estimate: 2 },
  { id: "w-26", code: "BOS-129", title: "Set up monitoring dashboards", subLabel: "Integration platform — phase 1", subIcon: "engagement", status: "backlog", priority: "normal", assignees: ["Deepak Rao"], due: "2026-08-28", created: "2026-08-05", updated: "2026-08-05", comments: 0, linkedTo: "ENG-801", linkedHref: "/engagements/ENG-801", labels: ["Engineering"], estimate: 5, dependsOn: ["BOS-112"] },
  { id: "w-27", code: "BOS-101", title: "Approve July timesheets", subLabel: "Finance close", subIcon: "finance", status: "done", priority: "normal", assignees: ["Femke Jansen"], due: "2026-08-03", created: "2026-07-30", updated: "2026-08-03", comments: 1, linkedTo: "FIN-2001", linkedHref: "/finance", labels: ["Finance"], estimate: 2 },
  { id: "w-28", code: "BOS-102", title: "Publish Senior Platform Engineer posting", subLabel: "Senior Platform Engineer (x2)", subIcon: "job", status: "done", priority: "urgent", assignees: ["Priya Nair"], due: "2026-07-29", created: "2026-07-27", updated: "2026-07-29", comments: 2, linkedTo: "JOB-401", linkedHref: "/jobs/JOB-401", labels: ["Talent"], estimate: 2 },
  { id: "w-29", code: "BOS-103", title: "Adapters delivery sign-off", subLabel: "Integration platform — phase 1", subIcon: "engagement", status: "done", priority: "high", assignees: ["Eva Larsen", "Deepak Rao"], due: "2026-07-10", created: "2026-06-20", updated: "2026-07-10", comments: 6, linkedTo: "ENG-801", linkedHref: "/engagements/ENG-801", labels: ["Milestone"], estimate: 13 },
  { id: "w-30", code: "BOS-100", title: "Send Q2 client satisfaction forms", subLabel: "Feedback programme", subIcon: "org", status: "done", priority: "low", assignees: ["Lotte Smit"], due: "2026-07-04", created: "2026-06-28", updated: "2026-07-04", comments: 0, linkedTo: "FRM-1301", linkedHref: "/forms", labels: ["Feedback"], estimate: 1 },
];

export const WORK_STATUS_META = {
  backlog: { label: "Backlog", tone: "neutral" as const, color: "#8A94A3" },
  "in-progress": { label: "In progress", tone: "warning" as const, color: "#E0A03E" },
  validation: { label: "Validation", tone: "info" as const, color: "#3FA9BE" },
  done: { label: "Done", tone: "success" as const, color: "#4FBA85" },
};

export const workCounts = {
  backlog: WORK_ITEMS.filter((w) => w.status === "backlog").length,
  "in-progress": WORK_ITEMS.filter((w) => w.status === "in-progress").length,
  validation: WORK_ITEMS.filter((w) => w.status === "validation").length,
  done: WORK_ITEMS.filter((w) => w.status === "done").length,
};

/* --- Lookup helpers -------------------------------------------------------- */

export const byCode = <T extends { code: string }>(list: T[], code: string) =>
  list.find((x) => x.code === code);

export const orgByName = (name: string) => ORGANIZATIONS.find((o) => o.name === name);
export const personByName = (name: string) => PEOPLE.find((p) => p.name === name);
