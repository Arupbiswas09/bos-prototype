import type {
  AiActionLogEntry,
  AiUseCase,
  ConsentRecord,
  DataSubjectRequest,
  DeletedRecord,
  DuplicatePair,
  ExportJob,
  ExternalAccessGrant,
  FieldAccessRule,
  RetentionRule,
  SecurityIncident,
} from "./types";

/* ============================================================================
   Privacy & compliance fixtures.

   Same ATCON week as the rest of the prototype. The three frictions that
   already exist elsewhere in the story show up here as evidence rather than as
   new drama: Sofia Lind's CV-sharing consent is still pending and is blocking
   her submission, Nadia Haddad's data-processing consent expired on 31 July,
   and the Northwind partner submission arrived without consent evidence.
   ========================================================================== */

export const CONSENTS: ConsentRecord[] = [
  {
    id: "cs-1", code: "CON-2101", subject: "Jonas Berg", subjectRef: "PER-204", subjectKind: "Person",
    type: "CV sharing", status: "granted", granted: "2026-07-30", expires: "2026-11-30",
    source: "Form", linkedRecord: "APP-601", linkedHref: "/applications/APP-601",
  },
  {
    id: "cs-2", code: "CON-2102", subject: "Jonas Berg", subjectRef: "PER-204", subjectKind: "Person",
    type: "Talent pool", status: "granted", granted: "2026-07-30", expires: "2028-07-30",
    source: "Form", linkedRecord: "PER-204", linkedHref: "/people/PER-204",
  },
  {
    id: "cs-3", code: "CON-2103", subject: "Sofia Lind", subjectRef: "PER-205", subjectKind: "Person",
    type: "CV sharing", status: "pending", source: "Email",
    linkedRecord: "APP-602", linkedHref: "/applications/APP-602",
    blocks: "Submission of this CV to a client is blocked until the form is returned.",
  },
  {
    id: "cs-4", code: "CON-2104", subject: "Sofia Lind", subjectRef: "PER-205", subjectKind: "Person",
    type: "Talent pool", status: "granted", granted: "2026-07-24", expires: "2028-07-24",
    source: "Portal", linkedRecord: "PER-205", linkedHref: "/people/PER-205",
  },
  {
    id: "cs-5", code: "CON-2105", subject: "Nadia Haddad", subjectRef: "PER-211", subjectKind: "Person",
    type: "External sharing", status: "expired", granted: "2024-07-31", expires: "2026-07-31",
    source: "Form", linkedRecord: "APP-604", linkedHref: "/applications/APP-604",
    blocks: "Data processing lapsed on 31 July. Submission APP-604 was blocked on 5 August.",
  },
  {
    id: "cs-6", code: "CON-2106", subject: "Nadia Haddad", subjectRef: "PER-211", subjectKind: "Person",
    type: "Talent pool", status: "expired", granted: "2024-07-31", expires: "2026-07-31",
    source: "Form", linkedRecord: "PER-211", linkedHref: "/people/PER-211",
    blocks: "The record is read-only for sourcing until consent is renewed.",
  },
  {
    id: "cs-7", code: "CON-2107", subject: "Northwind Consulting", subjectRef: "ORG-107", subjectKind: "Organization",
    org: "Northwind Consulting", type: "External sharing", status: "pending", source: "Portal",
    linkedRecord: "ENG-806", linkedHref: "/engagements/ENG-806",
    blocks: "Partner submission arrived without candidate consent evidence — the profile cannot be forwarded.",
  },
  {
    id: "cs-8", code: "CON-2108", subject: "Marta Rosen", subjectRef: "PER-203", subjectKind: "Person",
    org: "Vista Health", type: "Testimonial", status: "granted", granted: "2026-07-30", expires: "2027-07-30",
    source: "Form", linkedRecord: "FBK-1601", linkedHref: "/feedback",
  },
  {
    id: "cs-9", code: "CON-2109", subject: "Vista Health", subjectRef: "ORG-103", subjectKind: "Organization",
    org: "Vista Health", type: "Logo use", status: "granted", granted: "2026-07-30", expires: "2027-07-30",
    source: "Email", linkedRecord: "CMP-1102", linkedHref: "/marketing/CMP-1102",
  },
  {
    id: "cs-10", code: "CON-2110", subject: "Ana Costa", subjectRef: "PER-213", subjectKind: "Person",
    org: "Orbit Retail", type: "Case study", status: "granted", granted: "2026-06-28", expires: "2027-06-28",
    source: "Form", linkedRecord: "FBK-1604", linkedHref: "/feedback",
  },
  {
    id: "cs-11", code: "CON-2111", subject: "Dana Weiss", subjectRef: "PER-201", subjectKind: "Person",
    org: "Helix Soft", type: "Recording", status: "granted", granted: "2026-08-05", expires: "2027-08-05",
    source: "Verbal", linkedRecord: "MTG-1201", linkedHref: "/meetings/MTG-1201",
  },
  {
    id: "cs-12", code: "CON-2112", subject: "Erik Lund", subjectRef: "PER-202", subjectKind: "Person",
    org: "Nord Logistics", type: "Newsletter", status: "withdrawn", granted: "2025-02-14",
    expires: "2027-02-14", withdrawn: "2026-07-22", source: "Portal",
    linkedRecord: "CMP-1104", linkedHref: "/marketing/CMP-1104",
    blocks: "Erik is excluded from the operational intelligence newsletter send list.",
  },
  {
    id: "cs-13", code: "CON-2113", subject: "Luca Ferrari", subjectRef: "PER-210", subjectKind: "Person",
    type: "WhatsApp", status: "granted", granted: "2026-05-04", expires: "2027-05-04",
    source: "Verbal", linkedRecord: "PER-210", linkedHref: "/people/PER-210",
  },
  {
    id: "cs-14", code: "CON-2114", subject: "Stefan Novak", subjectRef: "PER-214", subjectKind: "Person",
    org: "TalentBridge", type: "Marketing", status: "granted", granted: "2026-03-02", expires: "2026-09-02",
    source: "Email", linkedRecord: "ORG-108", linkedHref: "/organizations/ORG-108",
  },
];

export const DATA_REQUESTS: DataSubjectRequest[] = [
  {
    id: "dr-1", code: "DSR-2201", person: "Nadia Haddad", type: "Deletion",
    received: "2026-07-28", due: "2026-08-27", reviewer: "Julia Wolters", status: "in-progress",
    summary:
      "Asked for her candidate record and CV to be deleted after her consent lapsed on 31 July. Two of the four objects can be deleted now; the interview notes fall under a retention rule and are held for review.",
    stages: [
      { name: "Received", status: "done", at: "2026-07-28", by: "Portal form" },
      { name: "Identity verified", status: "done", at: "2026-07-29", by: "Julia Wolters", note: "Matched against the email on the original consent form." },
      { name: "Records located", status: "done", at: "2026-08-03", by: "Julia Wolters", note: "4 objects across Person, Application, Document and Communication." },
      { name: "Reviewed", status: "current", at: "2026-08-06", by: "Julia Wolters", note: "Retention rule RET-2303 holds the interview notes until 12 January 2027." },
      { name: "Fulfilled", status: "pending" },
    ],
    evidence: [
      { name: "Identity check", detail: "Verified 29 July against the email address on CON-2105." },
      { name: "Record inventory", detail: "PER-211, APP-604, DOC-1414, 3 logged communications." },
      { name: "Retention conflict", detail: "RET-2303 — interview notes retained 18 months from the last interaction." },
    ],
    auditNote: "Every step is written to the audit log against DSR-2201. The deletion itself will record which objects were removed and which were held under a retention rule, with the rule code.",
  },
  {
    id: "dr-2", code: "DSR-2202", person: "Sofia Lind", type: "Access",
    received: "2026-08-01", due: "2026-08-31", reviewer: "Julia Wolters", status: "in-progress",
    summary:
      "Asked for a copy of everything held about her. The export covers her person record, one application, one CV and the logged call from 6 August. Internal recruiter notes about other candidates are excluded.",
    stages: [
      { name: "Received", status: "done", at: "2026-08-01", by: "Email" },
      { name: "Identity verified", status: "done", at: "2026-08-02", by: "Rahul Shetty" },
      { name: "Records located", status: "current", at: "2026-08-05", by: "Rahul Shetty", note: "Awaiting confirmation that no partner-held copies exist." },
      { name: "Reviewed", status: "pending" },
      { name: "Fulfilled", status: "pending" },
    ],
    evidence: [
      { name: "Identity check", detail: "Verified 2 August against the phone number on PER-205." },
      { name: "Scope note", detail: "Third-party data and internal assessment of other candidates excluded." },
    ],
    auditNote: "Export packages are generated once and expire after 14 days. The download is logged with the requester's name and the time.",
  },
  {
    id: "dr-3", code: "DSR-2203", person: "Erik Lund", org: "Nord Logistics", type: "Objection",
    received: "2026-07-22", due: "2026-08-21", reviewer: "Nikhil Menon", status: "fulfilled",
    summary:
      "Objected to receiving the operational intelligence newsletter. Marketing consent CON-2112 was withdrawn the same day and his address was removed from every send list.",
    stages: [
      { name: "Received", status: "done", at: "2026-07-22", by: "Client portal" },
      { name: "Identity verified", status: "done", at: "2026-07-22", by: "Nikhil Menon" },
      { name: "Records located", status: "done", at: "2026-07-23", by: "Nikhil Menon" },
      { name: "Reviewed", status: "done", at: "2026-07-23", by: "Julia Wolters" },
      { name: "Fulfilled", status: "done", at: "2026-07-24", by: "Nikhil Menon", note: "Consent CON-2112 marked withdrawn; suppression applied to all campaigns." },
    ],
    evidence: [
      { name: "Withdrawal record", detail: "CON-2112 withdrawn 22 July 2026." },
      { name: "Suppression confirmation", detail: "Excluded from CMP-1104 and all future newsletter sends." },
      { name: "Confirmation sent", detail: "Written confirmation to Erik Lund on 24 July 2026." },
    ],
    auditNote: "Objections to direct marketing are actioned immediately and the client relationship record is unaffected. Recorded against DSR-2203 and CON-2112.",
  },
  {
    id: "dr-4", code: "DSR-2204", person: "Jonas Berg", type: "Correction",
    received: "2026-08-04", due: "2026-09-03", reviewer: "Priya Nair", status: "in-progress",
    summary:
      "Reported that his availability is two weeks, not four, and that the Azure certification listed on the parsed CV summary is not his. Both fields came from document extraction and are being corrected at source.",
    stages: [
      { name: "Received", status: "done", at: "2026-08-04", by: "Email" },
      { name: "Identity verified", status: "done", at: "2026-08-04", by: "Priya Nair" },
      { name: "Records located", status: "done", at: "2026-08-05", by: "Priya Nair", note: "PER-204 availability field and the DOC-1403 AI summary." },
      { name: "Reviewed", status: "current", at: "2026-08-06", by: "Priya Nair" },
      { name: "Fulfilled", status: "pending" },
    ],
    evidence: [
      { name: "Source of the error", detail: "Extraction from CV v1; corrected in v2 but the summary was not regenerated." },
      { name: "Downstream check", detail: "APP-601 checklist references the same field — will be re-prepared after the correction." },
    ],
    auditNote: "Corrections to AI-extracted fields record the previous value, the new value, who approved the change, and that the source was an extraction rather than a human entry.",
  },
  {
    id: "dr-5", code: "DSR-2205", person: "Ahmed Cherif", type: "Portability",
    received: "2026-07-30", due: "2026-08-29", reviewer: "Priya Nair", status: "in-progress",
    summary:
      "Asked for his profile in a machine-readable format so he can hand it to another agency. Structured fields export as JSON; the CV is returned in its original format.",
    stages: [
      { name: "Received", status: "done", at: "2026-07-30", by: "Portal form" },
      { name: "Identity verified", status: "done", at: "2026-07-31", by: "Priya Nair" },
      { name: "Records located", status: "done", at: "2026-08-04", by: "Priya Nair" },
      { name: "Reviewed", status: "current", at: "2026-08-06", by: "Julia Wolters", note: "Checking that no ATCON-generated assessment is included in the package." },
      { name: "Fulfilled", status: "pending" },
    ],
    evidence: [
      { name: "Package contents", detail: "PER-206 fields, 1 application, 1 CV, 4 logged communications." },
      { name: "Exclusions", detail: "Internal notes and client feedback about him are not portable data." },
    ],
    auditNote: "Portability exports carry a manifest listing every object included, so the scope of what left the platform is provable afterwards.",
  },
  {
    id: "dr-6", code: "DSR-2206", person: "Nadia Haddad", type: "Consent withdrawal",
    received: "2026-07-27", due: "2026-08-26", reviewer: "Rahul Shetty", status: "fulfilled",
    summary:
      "Withdrew consent for talent-pool sourcing one day before submitting the deletion request. Sourcing access was removed immediately; the deletion request continues separately as DSR-2201.",
    stages: [
      { name: "Received", status: "done", at: "2026-07-27", by: "Email" },
      { name: "Identity verified", status: "done", at: "2026-07-27", by: "Rahul Shetty" },
      { name: "Records located", status: "done", at: "2026-07-27", by: "Rahul Shetty" },
      { name: "Reviewed", status: "done", at: "2026-07-28", by: "Julia Wolters" },
      { name: "Fulfilled", status: "done", at: "2026-07-28", by: "Rahul Shetty", note: "CON-2106 marked expired; PER-211 excluded from sourcing." },
    ],
    evidence: [
      { name: "Consent state", detail: "CON-2106 no longer valid — sourcing and submission blocked from 28 July." },
      { name: "Linked request", detail: "Deletion request DSR-2201 covers the underlying records." },
    ],
    auditNote: "A withdrawal takes effect the moment it is recorded. The blocked submission on 5 August is visible in the audit log as an automation block, not as a user error.",
  },
  {
    id: "dr-7", code: "DSR-2207", person: "Pieter Havel", org: "Northwind Consulting", type: "Restriction",
    received: "2026-08-05", due: "2026-09-04", reviewer: "Julia Wolters", status: "on-hold",
    summary:
      "Asked that the candidate profile submitted through the partner form is not processed further until the signed consent form reaches us. The record is frozen rather than deleted, so the submission can resume once evidence arrives.",
    stages: [
      { name: "Received", status: "done", at: "2026-08-05", by: "Teams message" },
      { name: "Identity verified", status: "done", at: "2026-08-05", by: "Sanne de Vries" },
      { name: "Records located", status: "current", at: "2026-08-06", by: "Julia Wolters", note: "Waiting on Northwind to confirm which candidate the submission relates to." },
      { name: "Reviewed", status: "pending" },
      { name: "Fulfilled", status: "pending" },
    ],
    evidence: [
      { name: "Missing evidence", detail: "CON-2107 is pending — no candidate consent form on file." },
      { name: "Restriction applied", detail: "Profile marked do-not-process; forwarding to the client is blocked." },
    ],
    auditNote: "A restriction is reversible and is recorded as such. The record stays intact so that nothing is lost if the consent form arrives.",
  },
  {
    id: "dr-8", code: "DSR-2208", person: "Katrin Möller", org: "Meridian Bank", type: "Access",
    received: "2026-07-15", due: "2026-08-14", reviewer: "Julia Wolters", status: "fulfilled",
    summary:
      "Procurement contact asked what ATCON holds about her as part of the vendor security assessment. Two objects and eleven logged communications were exported and delivered on 24 July.",
    stages: [
      { name: "Received", status: "done", at: "2026-07-15", by: "Email" },
      { name: "Identity verified", status: "done", at: "2026-07-16", by: "Julia Wolters" },
      { name: "Records located", status: "done", at: "2026-07-20", by: "Milan Kovač" },
      { name: "Reviewed", status: "done", at: "2026-07-23", by: "Julia Wolters" },
      { name: "Fulfilled", status: "done", at: "2026-07-24", by: "Julia Wolters", note: "Export delivered through the secure link; downloaded 24 July." },
    ],
    evidence: [
      { name: "Export manifest", detail: "PER-207, ORG-105 contact fields, 11 communications." },
      { name: "Delivery record", detail: "Secure link opened once on 24 July, expired 7 August." },
    ],
    auditNote: "Completed 10 days inside the statutory deadline. Referenced in the Meridian Bank security assessment response, DOC-1407.",
  },
];

export const RETENTION_RULES: RetentionRule[] = [
  {
    id: "rt-1", code: "RET-2301", object: "Candidate records", period: "24 months",
    basis: "Consent — renewed at each interaction", actionAtExpiry: "Delete",
    nextRun: "2026-09-01", recordsAffected: 38, enabled: true, blocksDeletion: false,
    note: "Counts from the last candidate interaction, not from the record creation date.",
  },
  {
    id: "rt-2", code: "RET-2302", object: "Client records", period: "7 years after last contract",
    basis: "Legitimate interest — commercial history", actionAtExpiry: "Review",
    nextRun: "2027-01-04", recordsAffected: 0, enabled: true, blocksDeletion: false,
    note: "Reviewed rather than deleted; commercial history often has to survive an audit.",
  },
  {
    id: "rt-3", code: "RET-2303", object: "Candidate records", period: "18 months",
    basis: "Legitimate interest — interview notes and outcomes", actionAtExpiry: "Anonymise",
    nextRun: "2027-01-12", recordsAffected: 1, enabled: true, blocksDeletion: true,
    note: "Currently holding the interview notes attached to DSR-2201. The rest of that record can be deleted; these notes are anonymised in January.",
  },
  {
    id: "rt-4", code: "RET-2304", object: "Contracts", period: "10 years after expiry",
    basis: "Statutory — Dutch civil code", actionAtExpiry: "Review",
    nextRun: "2027-09-02", recordsAffected: 0, enabled: true, blocksDeletion: true,
    note: "Contracts cannot be deleted on request. A deletion request against a signed contract is answered with the retention basis instead.",
  },
  {
    id: "rt-5", code: "RET-2305", object: "Financial records", period: "7 years",
    basis: "Statutory — Dutch tax law", actionAtExpiry: "Review",
    nextRun: "2027-01-31", recordsAffected: 0, enabled: true, blocksDeletion: true,
    note: "Invoices, payments and cost records are outside the scope of a deletion request.",
  },
  {
    id: "rt-6", code: "RET-2306", object: "Meeting recordings", period: "90 days",
    basis: "Consent — recorded at the start of each meeting", actionAtExpiry: "Delete",
    nextRun: "2026-08-10", recordsAffected: 6, enabled: true, blocksDeletion: false,
    note: "The recording goes; the approved summary and its action items stay on the record.",
  },
  {
    id: "rt-7", code: "RET-2307", object: "Transcripts", period: "12 months",
    basis: "Consent — recorded with the meeting", actionAtExpiry: "Delete",
    nextRun: "2026-09-15", recordsAffected: 14, enabled: true, blocksDeletion: false,
    note: "Transcripts are working material. Anything that mattered is in the reviewed summary.",
  },
  {
    id: "rt-8", code: "RET-2308", object: "Audit logs", period: "7 years",
    basis: "Statutory — accountability and traceability", actionAtExpiry: "Review",
    nextRun: "2028-01-02", recordsAffected: 0, enabled: true, blocksDeletion: true,
    note: "Audit entries are never deleted by a retention run, and never by a user.",
  },
  {
    id: "rt-9", code: "RET-2309", object: "Consent records", period: "3 years after expiry",
    basis: "Statutory — proof that consent existed", actionAtExpiry: "Review",
    nextRun: "2026-11-01", recordsAffected: 4, enabled: true, blocksDeletion: true,
    note: "A withdrawn consent is kept as evidence that it was withdrawn, and when.",
  },
  {
    id: "rt-10", code: "RET-2310", object: "Client records", period: "24 months after last activity",
    basis: "Legitimate interest — dormant prospects", actionAtExpiry: "Anonymise",
    nextRun: "2026-10-01", recordsAffected: 11, enabled: true, blocksDeletion: false,
    note: "Applies to prospect organizations with no opportunity and no activity.",
  },
  {
    id: "rt-11", code: "RET-2311", object: "Transcripts", period: "30 days",
    basis: "Consent — interview recordings", actionAtExpiry: "Delete",
    nextRun: "2026-08-20", recordsAffected: 3, enabled: false, blocksDeletion: false,
    note: "Paused while the interview workflow is being reviewed. Nothing is deleted while a rule is off.",
  },
];

export const AI_USE_CASES: AiUseCase[] = [
  {
    id: "ai-1", code: "AIU-2401", name: "Record and meeting summarisation",
    purpose: "Turn a long history or a transcript into something a person can read in a minute",
    area: "Summarisation", rolesAllowed: ["Leadership", "Delivery", "Sales", "Manager"],
    inputData: "Records the user may already see; meeting transcripts", outputType: "Draft summary",
    risk: "limited", humanReview: "Yes", logging: true, enabled: true,
    owner: "Sanne de Vries", reviewDate: "2026-12-01",
  },
  {
    id: "ai-2", code: "AIU-2402", name: "Document data extraction",
    purpose: "Read a CV or a signed document and propose field values instead of retyping them",
    area: "Extraction", rolesAllowed: ["Recruiter", "Delivery", "Finance"],
    inputData: "Uploaded documents linked to a record", outputType: "Suggested field values",
    risk: "limited", humanReview: "Always", logging: true, enabled: true,
    owner: "Priya Nair", reviewDate: "2026-11-15",
  },
  {
    id: "ai-3", code: "AIU-2403", name: "Requirement checklist preparation",
    purpose: "Compare a CV against the stated job requirements and mark each one found, not found, unknown or needs review",
    area: "Comparison", rolesAllowed: ["Recruiter"],
    inputData: "Job requirements and the candidate's own documents", outputType: "Factual checklist",
    risk: "high", humanReview: "Always", logging: true, enabled: true,
    owner: "Priya Nair", reviewDate: "2026-09-30",
  },
  {
    id: "ai-4", code: "AIU-2404", name: "Proposal and document drafting",
    purpose: "Produce a first draft from an approved template and the record's own content",
    area: "Drafting", rolesAllowed: ["Sales", "Delivery", "Leadership"],
    inputData: "Templates, opportunity and engagement records", outputType: "Draft document",
    risk: "limited", humanReview: "Yes", logging: true, enabled: true,
    owner: "Milan Kovač", reviewDate: "2026-12-01",
  },
  {
    id: "ai-5", code: "AIU-2405", name: "External communication drafting",
    purpose: "Draft client updates and outreach so the sender edits rather than starts from nothing",
    area: "Drafting", rolesAllowed: ["Delivery", "Sales", "Marketing"],
    inputData: "Engagement records, approved meeting summaries", outputType: "Draft message",
    risk: "high", humanReview: "Always", logging: true, enabled: true,
    owner: "Sanne de Vries", reviewDate: "2026-09-30",
  },
  {
    id: "ai-6", code: "AIU-2406", name: "Missing-information detection",
    purpose: "Name what is absent before it blocks a submission, a posting or an approval",
    area: "Validation", rolesAllowed: ["Recruiter", "Delivery", "Sales", "Manager"],
    inputData: "Record fields and required-field configuration", outputType: "List of gaps",
    risk: "low", humanReview: "Yes", logging: true, enabled: true,
    owner: "Julia Wolters", reviewDate: "2027-01-15",
  },
  {
    id: "ai-7", code: "AIU-2407", name: "Operational signal explanation",
    purpose: "Explain in words why a budget, delay or waiting signal fired, using the numbers behind it",
    area: "Explanation", rolesAllowed: ["Leadership", "Finance", "Delivery", "Manager"],
    inputData: "Budgets, timelines, activity dates", outputType: "Written explanation",
    risk: "limited", humanReview: "Yes", logging: true, enabled: true,
    owner: "Femke Jansen", reviewDate: "2026-11-15",
  },
  {
    id: "ai-8", code: "AIU-2408", name: "Conversational search",
    purpose: "Answer a plain question from records the asker is already permitted to open",
    area: "Search", rolesAllowed: ["All internal roles"],
    inputData: "Permitted records only", outputType: "Answer with source links",
    risk: "limited", humanReview: "Yes", logging: true, enabled: true,
    owner: "Julia Wolters", reviewDate: "2026-12-01",
  },
  {
    id: "ai-9", code: "AIU-2409", name: "Marketing content drafting",
    purpose: "Draft posts and case studies from feedback that already carries a testimonial permission",
    area: "Drafting", rolesAllowed: ["Marketing"],
    inputData: "Feedback records with granted permission", outputType: "Draft content",
    risk: "limited", humanReview: "Always", logging: true, enabled: true,
    owner: "Nikhil Menon", reviewDate: "2026-10-31",
  },
  {
    id: "ai-10", code: "AIU-2410", name: "Job description drafting",
    purpose: "Draft a posting from the intake conversation and the client's own requirement list",
    area: "Drafting", rolesAllowed: ["Recruiter"],
    inputData: "Job records and intake notes", outputType: "Draft job description",
    risk: "limited", humanReview: "Yes", logging: true, enabled: true,
    owner: "Priya Nair", reviewDate: "2026-11-15",
  },
  {
    id: "ai-11", code: "AIU-2411", name: "Proactive suggestions",
    purpose: "Surface a signal before anyone asks about it",
    area: "Explanation", rolesAllowed: ["Leadership", "Delivery"],
    inputData: "Operational signals across permitted records", outputType: "Suggestion card",
    risk: "limited", humanReview: "Yes", logging: true, enabled: false,
    owner: "Julia Wolters", reviewDate: "2026-10-01",
  },
];

export const AI_ACTION_LOG: AiActionLogEntry[] = [
  { id: "al-1", at: "2026-08-06 09:42", user: "Sanne de Vries", record: "MTG-1204", action: "Meeting summary", provider: "Azure OpenAI (West Europe)", reviewStatus: "Approved", reviewer: "Sanne de Vries" },
  { id: "al-2", at: "2026-08-06 09:05", user: "Sanne de Vries", record: "ENG-803", action: "Client update draft", provider: "Azure OpenAI (West Europe)", reviewStatus: "Generated", reviewer: "—" },
  { id: "al-3", at: "2026-08-06 08:20", user: "Femke Jansen", record: "ENG-802", action: "Budget signal explanation", provider: "Azure OpenAI (West Europe)", reviewStatus: "Reviewed", reviewer: "Femke Jansen" },
  { id: "al-4", at: "2026-08-05 16:10", user: "Nikhil Menon", record: "CNT-1206", action: "Testimonial post draft", provider: "Azure OpenAI (West Europe)", reviewStatus: "Edited", reviewer: "Nikhil Menon" },
  { id: "al-5", at: "2026-08-05 14:48", user: "Rahul Shetty", record: "APP-604", action: "CV extraction", provider: "Azure OpenAI (West Europe)", reviewStatus: "Failed", reviewer: "—" },
  { id: "al-6", at: "2026-08-05 11:02", user: "Priya Nair", record: "JOB-403", action: "Job description draft", provider: "Azure OpenAI (West Europe)", reviewStatus: "Edited", reviewer: "Priya Nair" },
  { id: "al-7", at: "2026-08-04 15:55", user: "Priya Nair", record: "APP-601", action: "Requirement checklist", provider: "Azure OpenAI (West Europe)", reviewStatus: "Applied", reviewer: "Priya Nair" },
  { id: "al-8", at: "2026-08-04 10:31", user: "Milan Kovač", record: "PRO-501", action: "Proposal draft", provider: "Azure OpenAI (West Europe)", reviewStatus: "Applied", reviewer: "Milan Kovač" },
  { id: "al-9", at: "2026-08-03 17:12", user: "Julia Wolters", record: "DOC-1407", action: "Assessment answer draft", provider: "Azure OpenAI (West Europe)", reviewStatus: "Rejected", reviewer: "Julia Wolters" },
  { id: "al-10", at: "2026-08-03 10:08", user: "System", record: "ENG-802", action: "Budget signal explanation", provider: "Azure OpenAI (West Europe)", reviewStatus: "Reviewed", reviewer: "Tomas Berg" },
  { id: "al-11", at: "2026-08-02 13:44", user: "Rahul Shetty", record: "DOC-1412", action: "CV extraction", provider: "Azure OpenAI (West Europe)", reviewStatus: "Reviewed", reviewer: "Rahul Shetty" },
  { id: "al-12", at: "2026-08-01 09:26", user: "Arup Biswas", record: "ORG-101", action: "Conversational search", provider: "Azure OpenAI (West Europe)", reviewStatus: "Generated", reviewer: "—" },
];

export const EXTERNAL_ACCESS: ExternalAccessGrant[] = [
  {
    id: "ex-1", code: "EXT-2501", person: "Dana Weiss", org: "Helix Soft", portal: "Client",
    level: "View & comment", recordsShared: 12, grantedBy: "Arup Biswas",
    grantedAt: "2026-08-05", expiresAt: "2027-08-05", lastSeen: "2026-08-06", status: "active",
  },
  {
    id: "ex-2", code: "EXT-2502", person: "Erik Lund", org: "Nord Logistics", portal: "Client",
    level: "View & comment", recordsShared: 9, grantedBy: "Milan Kovač",
    grantedAt: "2025-09-02", expiresAt: "2026-09-02", lastSeen: "2026-08-06", status: "expiring",
  },
  {
    id: "ex-3", code: "EXT-2503", person: "Ingrid Solberg", org: "Nord Logistics", portal: "Client",
    level: "View only", recordsShared: 6, grantedBy: "Tomas Berg",
    grantedAt: "2026-01-14", expiresAt: "2027-01-14", lastSeen: "2026-08-04", status: "active",
  },
  {
    id: "ex-4", code: "EXT-2504", person: "Marta Rosen", org: "Vista Health", portal: "Reviewer",
    level: "Upload & comment", recordsShared: 4, grantedBy: "Sanne de Vries",
    grantedAt: "2026-06-01", expiresAt: "2026-10-20", lastSeen: "2026-08-05", status: "active",
  },
  {
    id: "ex-5", code: "EXT-2505", person: "Pieter Havel", org: "Northwind Consulting", portal: "Partner",
    level: "Submit & track", recordsShared: 7, grantedBy: "Sanne de Vries",
    grantedAt: "2026-05-12", expiresAt: "2027-05-12", lastSeen: "2026-08-05", status: "active",
  },
  {
    id: "ex-6", code: "EXT-2506", person: "Stefan Novak", org: "TalentBridge", portal: "Vendor",
    level: "Submit & track", recordsShared: 3, grantedBy: "Priya Nair",
    grantedAt: "2025-09-01", expiresAt: "2026-09-01", lastSeen: "2026-08-02", status: "expiring",
  },
  {
    id: "ex-7", code: "EXT-2507", person: "Jonas Berg", org: "—", portal: "Candidate",
    level: "View & comment", recordsShared: 2, grantedBy: "Priya Nair",
    grantedAt: "2026-07-30", expiresAt: "2026-11-30", lastSeen: "2026-08-05", status: "active",
  },
  {
    id: "ex-8", code: "EXT-2508", person: "Sofia Lind", org: "—", portal: "Candidate",
    level: "View only", recordsShared: 1, grantedBy: "Rahul Shetty",
    grantedAt: "2026-07-24", expiresAt: "2026-10-24", lastSeen: "2026-08-06", status: "active",
  },
  {
    id: "ex-9", code: "EXT-2509", person: "Nadia Haddad", org: "—", portal: "Candidate",
    level: "View only", recordsShared: 0, grantedBy: "Rahul Shetty",
    grantedAt: "2024-07-31", expiresAt: "2026-07-31", lastSeen: "2026-07-27", status: "expired",
  },
  {
    id: "ex-10", code: "EXT-2510", person: "Ana Costa", org: "Orbit Retail", portal: "Client",
    level: "View only", recordsShared: 5, grantedBy: "Sanne de Vries",
    grantedAt: "2025-08-18", expiresAt: "2026-08-26", lastSeen: "2026-08-03", status: "expiring",
  },
  {
    id: "ex-11", code: "EXT-2511", person: "Katrin Möller", org: "Meridian Bank", portal: "Client",
    level: "View only", recordsShared: 2, grantedBy: "Milan Kovač",
    grantedAt: "2026-07-16", expiresAt: "2026-09-16", lastSeen: "2026-08-04", status: "active",
  },
  {
    id: "ex-12", code: "EXT-2512", person: "Luca Ferrari", org: "—", portal: "Partner",
    level: "Upload & comment", recordsShared: 3, grantedBy: "Eva Larsen",
    grantedAt: "2026-02-03", expiresAt: "2026-07-15", lastSeen: "2026-07-14", status: "revoked",
  },
];

/* ============================================================================
   Data governance fixtures.

   The same ATCON week, one step further down the lifecycle. The July meetup
   import left two people twice; Nadia Haddad's expired consent produced both an
   incident and a held deletion; the Northwind partner submission produced a
   share that reached further than it should have; and the Exact Online token
   failure is still open.
   ========================================================================== */

export const DUPLICATE_PAIRS: DuplicatePair[] = [
  {
    id: "dp-1", code: "DUP-2601", object: "Person", confidence: 96,
    matchedOn: "Same mobile number and the same employer history. The email addresses differ by one character.",
    detectedAt: "2026-07-29", detectedBy: "Import matcher",
    importBatch: "Nordic tech meetup — July",
    left: {
      code: "PER-204", name: "Jonas Berg", href: "/people/PER-204", created: "2026-06-14",
      owner: "Priya Nair", source: "Candidate form", activity: 18,
    },
    right: {
      code: "PER-231", name: "Jonas Berg", href: "/people/PER-204", created: "2026-07-29",
      owner: "Priya Nair", source: "Import — Nordic tech meetup, July", activity: 0,
    },
    fields: [
      { label: "Full name", left: "Jonas Berg", right: "Jonas Berg", differs: false },
      { label: "Email", left: "jonas.berg@proton.me", right: "j.berg@proton.me", differs: true },
      { label: "Mobile", left: "+46 73 990 1122", right: "+46 73 990 1122", differs: false },
      { label: "Title", left: "Senior Platform Engineer", right: "Platform Engineer", differs: true },
      { label: "Location", left: "Gothenburg, SE", right: "Göteborg, SE", differs: true },
      { label: "Rate", left: "€ 78 / hour", right: "Not recorded", differs: true },
      { label: "Consent", left: "CV sharing granted to 30 Nov 2026", right: "None recorded", differs: true },
    ],
    mergeEffect:
      "PER-204 survives with its 18 activities, one application and two consents. The second email address is kept as a secondary address on the surviving record. PER-231 stops existing as a record and its code redirects.",
  },
  {
    id: "dp-2", code: "DUP-2602", object: "Person", confidence: 97,
    matchedOn: "Identical email address. Both records were created from the same person's own submissions three days apart.",
    detectedAt: "2026-08-04", detectedBy: "Nightly match run",
    left: {
      code: "PER-211", name: "Nadia Haddad", href: "/people/PER-211", created: "2026-08-03",
      owner: "Rahul Shetty", source: "Candidate form", activity: 6,
    },
    right: {
      code: "PER-244", name: "Nadia Haddad", href: "/people/PER-211", created: "2026-07-31",
      owner: "Rahul Shetty", source: "Job board apply", activity: 2,
    },
    fields: [
      { label: "Full name", left: "Nadia Haddad", right: "Nadia Haddad", differs: false },
      { label: "Email", left: "nadia.haddad@gmail.com", right: "nadia.haddad@gmail.com", differs: false },
      { label: "Mobile", left: "+31 6 1177 3388", right: "+31 6 1177 3388", differs: false },
      { label: "Title", left: "Data Engineer", right: "Data Engineer (Databricks)", differs: true },
      { label: "Consent", left: "External sharing expired 31 Jul 2026", right: "None recorded", differs: true },
      { label: "Open requests", left: "DSR-2201 deletion in progress", right: "None", differs: true },
    ],
    mergeEffect:
      "Merging carries the expired consent forward, not the absence of one. The surviving record stays blocked for sourcing and submission, and the open deletion request DSR-2201 is re-scoped to cover both codes before anything is removed.",
  },
  {
    id: "dp-3", code: "DUP-2603", object: "Organization", confidence: 93,
    matchedOn: "Same primary domain and the same registration number. One record carries the legal suffix, the other does not.",
    detectedAt: "2026-07-21", detectedBy: "Nightly match run",
    left: {
      code: "ORG-102", name: "Nord Logistics", href: "/organizations/ORG-102", created: "2023-09-02",
      owner: "Milan Kovač", source: "Manual entry", activity: 214,
    },
    right: {
      code: "ORG-119", name: "Nord Logistics AB", href: "/organizations/ORG-102", created: "2026-06-30",
      owner: "Milan Kovač", source: "Import — Vendor list Q2", activity: 3,
    },
    fields: [
      { label: "Legal name", left: "Nord Logistics", right: "Nord Logistics AB", differs: true },
      { label: "Domain", left: "nordlogistics.se", right: "nordlogistics.se", differs: false },
      { label: "Registration number", left: "SE556123-4567", right: "SE556123-4567", differs: false },
      { label: "Country", left: "Sweden", right: "Sweden", differs: false },
      { label: "Owner", left: "Milan Kovač", right: "Milan Kovač", differs: false },
      { label: "Active engagements", left: "2", right: "0", differs: true },
    ],
    mergeEffect:
      "ORG-102 survives with both engagements, eight people and the 2026 rate card discussion. The legal suffix from ORG-119 is written into the legal-name field so contracts read correctly.",
  },
  {
    id: "dp-4", code: "DUP-2604", object: "Person", confidence: 91,
    matchedOn: "Transliterated name and the same employer. The umlaut was dropped by the source system.",
    detectedAt: "2026-07-17", detectedBy: "Nightly match run",
    left: {
      code: "PER-207", name: "Katrin Möller", href: "/people/PER-207", created: "2026-05-14",
      owner: "Milan Kovač", source: "Manual entry", activity: 11,
    },
    right: {
      code: "PER-233", name: "Katrin Moeller", href: "/people/PER-207", created: "2026-07-16",
      owner: "Milan Kovač", source: "Email signature capture", activity: 1,
    },
    fields: [
      { label: "Full name", left: "Katrin Möller", right: "Katrin Moeller", differs: true },
      { label: "Email", left: "k.moeller@meridianbank.de", right: "k.moeller@meridianbank.de", differs: false },
      { label: "Organization", left: "Meridian Bank", right: "Meridian Bank", differs: false },
      { label: "Title", left: "Procurement Lead", right: "Lead, Procurement", differs: true },
      { label: "Phone", left: "+49 151 2244 8890", right: "Not recorded", differs: true },
      { label: "Open requests", left: "DSR-2208 fulfilled 24 Jul", right: "None", differs: true },
    ],
    mergeEffect:
      "PER-207 survives with the spelling she uses herself. The fulfilled access request DSR-2208 keeps pointing at the surviving code, so the answer given in July stays traceable.",
  },
  {
    id: "dp-5", code: "DUP-2605", object: "Organization", confidence: 88,
    matchedOn: "Same domain and the same managing partner. Created by a partner portal submission that did not find the existing record.",
    detectedAt: "2026-08-05", detectedBy: "Sanne de Vries",
    left: {
      code: "ORG-107", name: "Northwind Consulting", href: "/organizations/ORG-107", created: "2024-11-19",
      owner: "Sanne de Vries", source: "Manual entry", activity: 62,
    },
    right: {
      code: "ORG-121", name: "Northwind Consulting ApS", href: "/organizations/ORG-107", created: "2026-08-05",
      owner: "Sanne de Vries", source: "Partner portal submission", activity: 1,
    },
    fields: [
      { label: "Legal name", left: "Northwind Consulting", right: "Northwind Consulting ApS", differs: true },
      { label: "Domain", left: "northwind.dk", right: "northwind.dk", differs: false },
      { label: "Country", left: "Denmark", right: "Denmark", differs: false },
      { label: "Relationship", left: "Partner, Delivery Partner", right: "Partner", differs: true },
      { label: "Primary contact", left: "Pieter Havel", right: "Pieter Havel", differs: false },
      { label: "Portal access", left: "EXT-2505 active to 12 May 2027", right: "None", differs: true },
    ],
    mergeEffect:
      "The partner submission attaches to ORG-107 rather than standing alone. Pieter Havel keeps one portal grant instead of two, which is what stops the same partner seeing the same record through two doors.",
  },
  {
    id: "dp-6", code: "DUP-2606", object: "Person", confidence: 82,
    matchedOn: "Same mobile number. The names differ enough that this could be two people who share a phone.",
    detectedAt: "2026-08-02", detectedBy: "Nightly match run",
    left: {
      code: "PER-210", name: "Luca Ferrari", href: "/people/PER-210", created: "2025-06-30",
      owner: "Eva Larsen", source: "Manual entry", activity: 40,
    },
    right: {
      code: "PER-241", name: "L. Ferrari", href: "/people/PER-210", created: "2026-08-02",
      owner: "Priya Nair", source: "Vendor feed — TalentBridge", activity: 0,
    },
    fields: [
      { label: "Full name", left: "Luca Ferrari", right: "L. Ferrari", differs: true },
      { label: "Email", left: "luca.ferrari@mail.com", right: "l.ferrari@talentbridge.pl", differs: true },
      { label: "Mobile", left: "+39 340 118 9922", right: "+39 340 118 9922", differs: false },
      { label: "Title", left: "Cloud Engineer", right: "Cloud Engineer", differs: false },
      { label: "Source", left: "Direct", right: "TalentBridge", differs: true },
      { label: "Rate", left: "€ 72 / hour", right: "€ 79 / hour", differs: true },
    ],
    mergeEffect:
      "A merge here decides which rate is the real one and which source owns the relationship. If the vendor introduced him separately, this is not a duplicate and merging would erase the introduction.",
  },
  {
    id: "dp-7", code: "DUP-2607", object: "Person", confidence: 74,
    matchedOn: "Similar name and the same city. Different email and different phone.",
    detectedAt: "2026-07-29", detectedBy: "Import matcher",
    importBatch: "Nordic tech meetup — July",
    left: {
      code: "PER-205", name: "Sofia Lind", href: "/people/PER-205", created: "2026-07-22",
      owner: "Rahul Shetty", source: "Candidate form", activity: 9,
    },
    right: {
      code: "PER-236", name: "Sofia Lindh", href: "/people/PER-205", created: "2026-07-29",
      owner: "Priya Nair", source: "Import — Nordic tech meetup, July", activity: 0,
    },
    fields: [
      { label: "Full name", left: "Sofia Lind", right: "Sofia Lindh", differs: true },
      { label: "Email", left: "sofia.lind@gmail.com", right: "s.lindh@outlook.com", differs: true },
      { label: "Mobile", left: "+46 76 335 8890", right: "+46 70 442 1156", differs: true },
      { label: "Location", left: "Malmö, SE", right: "Malmö, SE", differs: false },
      { label: "Title", left: "Senior Consultant", right: "Data Consultant", differs: true },
      { label: "Consent", left: "CV sharing pending", right: "None recorded", differs: true },
    ],
    mergeEffect:
      "Two of the six fields agree. Merging would attach a pending CV-sharing consent to a person who may not have given it, which is why this pair sits at 74 and not higher.",
  },
  {
    id: "dp-8", code: "DUP-2608", object: "Person", confidence: 68,
    matchedOn: "Abbreviated first name against the same surname and the same phone country code. No field matches exactly.",
    detectedAt: "2026-07-26", detectedBy: "Nightly match run",
    left: {
      code: "PER-206", name: "Ahmed Cherif", href: "/people/PER-206", created: "2026-07-25",
      owner: "Priya Nair", source: "Candidate form", activity: 7,
    },
    right: {
      code: "PER-238", name: "A. Cherif", href: "/people/PER-206", created: "2026-07-26",
      owner: "Rahul Shetty", source: "Referral form", activity: 2,
    },
    fields: [
      { label: "Full name", left: "Ahmed Cherif", right: "A. Cherif", differs: true },
      { label: "Email", left: "a.cherif@outlook.com", right: "ahmed@cherif-consulting.nl", differs: true },
      { label: "Mobile", left: "+31 6 8890 4412", right: "+31 6 2277 9014", differs: true },
      { label: "Location", left: "Rotterdam, NL", right: "Rotterdam, NL", differs: false },
      { label: "Title", left: "Integration Architect", right: "Independent consultant", differs: true },
      { label: "Open requests", left: "DSR-2205 portability in progress", right: "None", differs: true },
    ],
    mergeEffect:
      "An open portability request is attached to PER-206. Merging changes what has to be exported, so this pair is held until DSR-2205 is answered.",
  },
  {
    id: "dp-9", code: "DUP-2609", object: "Organization", confidence: 61,
    matchedOn: "Similar trading name and an overlapping address. The registration numbers are different.",
    detectedAt: "2026-06-30", detectedBy: "Import matcher",
    left: {
      code: "ORG-106", name: "Orbit Retail", href: "/organizations/ORG-106", created: "2025-04-08",
      owner: "Sanne de Vries", source: "Manual entry", activity: 88,
    },
    right: {
      code: "ORG-124", name: "Orbit Retail Belgium", href: "/organizations/ORG-106", created: "2026-06-30",
      owner: "Julia Wolters", source: "Import — Vendor list Q2", activity: 0,
    },
    fields: [
      { label: "Legal name", left: "Orbit Retail", right: "Orbit Retail Belgium", differs: true },
      { label: "Registration number", left: "BE0788.221.114", right: "BE0902.554.031", differs: true },
      { label: "Domain", left: "orbitretail.be", right: "orbitretail.be", differs: false },
      { label: "Address", left: "Rue Belliard 40, Brussels", right: "Rue Belliard 40, Brussels", differs: false },
      { label: "Country", left: "Belgium", right: "Belgium", differs: false },
      { label: "Active engagements", left: "1", right: "0", differs: true },
    ],
    mergeEffect:
      "Two registration numbers usually mean two legal entities sharing a building. Marking this pair as not a duplicate links the two records as related instead, and the pair does not come back.",
  },
];

export const DELETED_RECORDS: DeletedRecord[] = [
  {
    id: "dl-1", code: "DEL-2701", object: "Person", name: "Jonas Berg (import copy)",
    detail: "PER-231 — the second copy created by the July meetup import",
    deletedBy: "Priya Nair", deletedAt: "2026-08-05", purgeAt: "2026-09-04",
    reason: "Merged into PER-204 in the duplicate review. The redirect stays; the record does not.",
    links: [],
  },
  {
    id: "dl-2", code: "DEL-2702", object: "Opportunity", name: "Store analytics refresh — v1 scope",
    detail: "OPP-249 — superseded by OPP-245 before the proposal went out",
    deletedBy: "Sanne de Vries", deletedAt: "2026-08-04", purgeAt: "2026-09-03",
    reason: "Created twice during the intake call. Nothing was ever sent from this copy.",
    links: [
      { label: "Work item", count: 3 },
      { label: "Document", count: 1 },
    ],
  },
  {
    id: "dl-3", code: "DEL-2703", object: "Document", name: "Nord Logistics MSA 2024 — signed",
    detail: "DOC-1391 — signed master services agreement, expires 2028",
    deletedBy: "Milan Kovač", deletedAt: "2026-08-03", purgeAt: "2026-09-02",
    reason: "Deleted during a folder tidy-up. The engagement it governs is still running.",
    links: [
      { label: "Engagement", count: 2 },
      { label: "Work item", count: 5 },
      { label: "Financial event", count: 9 },
    ],
    heldBy: "RET-2304",
    heldNote:
      "Contracts are held for 10 years after expiry under the Dutch civil code. This record can be restored but cannot be permanently deleted here — not by an admin, and not by a deletion request.",
  },
  {
    id: "dl-4", code: "DEL-2704", object: "Application", name: "Nadia Haddad — Data Engineer",
    detail: "APP-604 — the submission blocked on 5 August",
    deletedBy: "Rahul Shetty", deletedAt: "2026-08-02", purgeAt: "2026-09-01",
    reason: "Part of deletion request DSR-2201. Three of the four objects were removed; this one is waiting for the request to close.",
    links: [
      { label: "Document", count: 1 },
      { label: "Communication", count: 3 },
    ],
  },
  {
    id: "dl-5", code: "DEL-2705", object: "Work item", name: "Chase Meridian security questionnaire",
    detail: "WRK-3218 — duplicate of WRK-3204",
    deletedBy: "Milan Kovač", deletedAt: "2026-07-30", purgeAt: "2026-08-29",
    reason: "Two people created the same follow-up after the same call.",
    links: [],
  },
  {
    id: "dl-6", code: "DEL-2706", object: "Organization", name: "Corveo Groep",
    detail: "ORG-126 — misspelling of ORG-110",
    deletedBy: "Julia Wolters", deletedAt: "2026-07-24", purgeAt: "2026-08-23",
    reason: "Created by a typo during manual entry. Merged into ORG-110 before deletion.",
    links: [{ label: "Person", count: 1 }],
  },
  {
    id: "dl-7", code: "DEL-2707", object: "Meeting", name: "Weekly sync — cancelled series",
    detail: "MTG-1188 — recurring series cancelled in June",
    deletedBy: "Tomas Berg", deletedAt: "2026-07-19", purgeAt: "2026-08-18",
    reason: "Series cancelled and removed. The three summaries that were approved stay on ENG-802.",
    links: [{ label: "Document", count: 3 }],
  },
  {
    id: "dl-8", code: "DEL-2708", object: "Person", name: "Tobias Kraft",
    detail: "PER-229 — prospect contact who left the company",
    deletedBy: "Milan Kovač", deletedAt: "2026-07-14", purgeAt: "2026-08-13",
    reason: "Bounced email confirmed he no longer works at Meridian Bank. Removed at his own request by phone.",
    links: [
      { label: "Communication", count: 4 },
      { label: "Work item", count: 1 },
    ],
  },
  {
    id: "dl-9", code: "DEL-2709", object: "Document", name: "Draft rate card 2026 — v1",
    detail: "DOC-1386 — superseded working draft",
    deletedBy: "Femke Jansen", deletedAt: "2026-07-11", purgeAt: "2026-08-10",
    reason: "Working draft with the wrong margin assumptions. v3 is the approved version.",
    links: [],
  },
  {
    id: "dl-10", code: "DEL-2710", object: "Engagement", name: "Baltic Grid — pilot placeholder",
    detail: "ENG-811 — placeholder created before the contract was signed",
    deletedBy: "Sanne de Vries", deletedAt: "2026-07-09", purgeAt: "2026-08-08",
    reason: "Placeholder replaced by ENG-804 when the real scope arrived.",
    links: [{ label: "Work item", count: 2 }],
  },
];

export const EXPORT_JOBS: ExportJob[] = [
  {
    id: "ex-j1", code: "EXP-2801", name: "Candidate pipeline — Nordics",
    object: "People", scope: "142 candidate records, sourcing fields only",
    requestedBy: "Priya Nair", requestedAt: "2026-08-06 09:14", rows: 142, format: "Excel",
    sensitiveFields: ["Rate"], status: "ready", approval: "Approved",
    approver: "Julia Wolters", approvedAt: "2026-08-06 09:31",
    fileSize: "412 KB", linkExpires: "2026-08-13", downloads: 1,
    note: "Rate is included because the requester can already see it on the record. Home address and consent detail are not in the file.",
  },
  {
    id: "ex-j2", code: "EXP-2802", name: "Engagement margin review — Q3",
    object: "Engagements", scope: "8 engagements with budget, cost and margin",
    requestedBy: "Femke Jansen", requestedAt: "2026-08-06 08:02", rows: 8, format: "Excel",
    sensitiveFields: ["Budget", "Margin", "Contract value"], status: "queued", approval: "Awaiting",
    approver: "Arup Biswas",
    fileSize: "—", downloads: 0,
    note: "Held until approved. The file would carry margin on every live engagement, which is the one number that cannot be un-sent once it leaves.",
  },
  {
    id: "ex-j3", code: "EXP-2803", name: "DSR-2202 access package — Sofia Lind",
    object: "Data subject request", scope: "1 person, 1 application, 1 CV, 4 communications",
    requestedBy: "Rahul Shetty", requestedAt: "2026-08-06 07:40", rows: 7, format: "JSON",
    sensitiveFields: ["Home address", "Consent status"], status: "running", approval: "Approved",
    approver: "Julia Wolters", approvedAt: "2026-08-06 07:52",
    fileSize: "—", downloads: 0,
    note: "Generated once. Internal assessment of other candidates is excluded and the exclusion is listed in the manifest.",
  },
  {
    id: "ex-j4", code: "EXP-2804", name: "Client contact list — Helix Soft",
    object: "People", scope: "6 client contacts, name, title and work email",
    requestedBy: "Milan Kovač", requestedAt: "2026-08-05 16:22", rows: 6, format: "CSV",
    sensitiveFields: [], status: "ready", approval: "Not required",
    fileSize: "3 KB", linkExpires: "2026-08-12", downloads: 2,
    note: "Work contact details only. No approval needed because nothing in the file is a restricted field.",
  },
  {
    id: "ex-j5", code: "EXP-2805", name: "Audit log extract — July",
    object: "Audit log", scope: "3,118 entries, 1–31 July",
    requestedBy: "Julia Wolters", requestedAt: "2026-08-04 11:05", rows: 3118, format: "CSV",
    sensitiveFields: ["Actor", "Source IP"], status: "ready", approval: "Approved",
    approver: "Arup Biswas", approvedAt: "2026-08-04 11:44",
    fileSize: "2.4 MB", linkExpires: "2026-08-11", downloads: 1,
    note: "Requested for the Meridian Bank vendor assessment. The extract itself is an audit event and appears in the August log.",
  },
  {
    id: "ex-j6", code: "EXP-2806", name: "Placement invoices — H1",
    object: "Finance", scope: "64 financial events with invoice references",
    requestedBy: "Femke Jansen", requestedAt: "2026-08-03 14:31", rows: 64, format: "Excel",
    sensitiveFields: ["Contract value", "Bank reference"], status: "ready", approval: "Approved",
    approver: "Arup Biswas", approvedAt: "2026-08-03 15:10",
    fileSize: "188 KB", linkExpires: "2026-08-10", downloads: 3,
    note: "Bank references are truncated to the last four digits in the file. The full value never leaves the tenant.",
  },
  {
    id: "ex-j7", code: "EXP-2807", name: "DSR-2205 portability package — Ahmed Cherif",
    object: "Data subject request", scope: "1 person, 1 application, 1 CV, 4 communications",
    requestedBy: "Priya Nair", requestedAt: "2026-08-01 10:18", rows: 7, format: "JSON",
    sensitiveFields: ["Home address", "Rate"], status: "ready", approval: "Approved",
    approver: "Julia Wolters", approvedAt: "2026-08-01 10:40",
    fileSize: "64 KB", linkExpires: "2026-08-08", downloads: 0,
    note: "Not yet downloaded. The link expires in two days and the package is regenerated rather than extended if he asks again.",
  },
  {
    id: "ex-j8", code: "EXP-2808", name: "Nordic meetup list — post-import check",
    object: "People", scope: "412 imported rows with match status",
    requestedBy: "Priya Nair", requestedAt: "2026-07-30 09:55", rows: 412, format: "CSV",
    sensitiveFields: ["Personal email", "Mobile"], status: "expired", approval: "Approved",
    approver: "Julia Wolters", approvedAt: "2026-07-30 10:12",
    fileSize: "96 KB", linkExpires: "2026-08-06", downloads: 2,
    note: "The file behind INC-2908. One of the two downloads went to a personal address by mistake; the link has since expired on its own schedule.",
  },
  {
    id: "ex-j9", code: "EXP-2809", name: "KPI evidence pack — Delivery",
    object: "KPI", scope: "14 KPI definitions with progress and evidence links",
    requestedBy: "Sanne de Vries", requestedAt: "2026-07-28 13:02", rows: 14, format: "PDF",
    sensitiveFields: [], status: "expired", approval: "Not required",
    fileSize: "1.1 MB", linkExpires: "2026-08-04", downloads: 4,
    note: "No personal or financial fields. Expired on the normal seven-day link schedule.",
  },
  {
    id: "ex-j10", code: "EXP-2810", name: "Consent register — full",
    object: "Consent records", scope: "14 consents with subject, status and expiry",
    requestedBy: "Julia Wolters", requestedAt: "2026-07-24 08:47", rows: 14, format: "CSV",
    sensitiveFields: ["Consent status"], status: "expired", approval: "Approved",
    approver: "Arup Biswas", approvedAt: "2026-07-24 09:03",
    fileSize: "6 KB", linkExpires: "2026-07-31", downloads: 1,
    note: "Produced for the quarterly privacy review. Kept in this log so the review can be reconstructed later.",
  },
  {
    id: "ex-j11", code: "EXP-2811", name: "Dormant prospects — anonymisation preview",
    object: "Organizations", scope: "11 prospect organizations in scope for RET-2310",
    requestedBy: "Julia Wolters", requestedAt: "2026-07-18 16:20", rows: 11, format: "CSV",
    sensitiveFields: [], status: "expired", approval: "Not required",
    fileSize: "4 KB", linkExpires: "2026-07-25", downloads: 1,
    note: "A preview of what the October retention run will touch, so the list can be checked before it happens rather than after.",
  },
  {
    id: "ex-j12", code: "EXP-2812", name: "Salary bands — People Operations",
    object: "People", scope: "24 employee records with salary band",
    requestedBy: "Lotte Smit", requestedAt: "2026-07-15 09:12", rows: 24, format: "Excel",
    sensitiveFields: ["Salary", "Home address", "Bank details"], status: "expired", approval: "Approved",
    approver: "Arup Biswas", approvedAt: "2026-07-15 11:38",
    fileSize: "22 KB", linkExpires: "2026-07-22", downloads: 1,
    note: "Bank details were masked in the delivered file. Approval took two hours because the approver asked for that change first.",
  },
];

export const SECURITY_INCIDENTS: SecurityIncident[] = [
  {
    id: "in-1", code: "INC-2901", type: "Integration failure", severity: "medium",
    title: "Exact Online token expired — invoice status stale for four days",
    owner: "Femke Jansen", raised: "2026-08-04", reportedBy: "Automated monitor",
    status: "open",
    summary:
      "The Exact Online refresh token expired on 2 August. Invoice status has not refreshed since, so five engagements show a payment state that is up to four days old. No data left the platform and no data was changed by the failure.",
    recordsAffected: "5 engagements, 18 financial events showing a stale status",
    steps: [
      { name: "Raised", status: "done", at: "2026-08-04", by: "Automated monitor", note: "Third consecutive failed sync triggered the alert." },
      { name: "Contained", status: "done", at: "2026-08-04", by: "Femke Jansen", note: "Invoice status fields flagged as stale in the UI so nobody acts on an old number." },
      { name: "Impact assessed", status: "done", at: "2026-08-05", by: "Femke Jansen", note: "Read-only sync. Nothing was written to Exact Online and nothing was written here." },
      { name: "Affected records identified", status: "done", at: "2026-08-05", by: "Femke Jansen" },
      { name: "Notification review", status: "current", at: "2026-08-06", by: "Julia Wolters" },
      { name: "Remediated", status: "pending" },
      { name: "Verified", status: "pending" },
      { name: "Closed", status: "pending" },
      { name: "Learnings recorded", status: "pending" },
    ],
    notification: {
      regulator: false, dataSubjects: false, decidedBy: "Julia Wolters", decidedAt: "2026-08-06",
      reason:
        "No personal data was disclosed, altered or lost. An availability gap in a read-only accounting sync is an operational fault, not a personal data breach, so neither a regulator notice nor a data-subject notice applies. The decision is recorded so that the absence of a notice is itself evidence.",
    },
    learnings: [],
  },
  {
    id: "in-2", code: "INC-2902", type: "Consent violation", severity: "high",
    title: "Submission attempted against a lapsed consent",
    owner: "Julia Wolters", raised: "2026-08-05", reportedBy: "Automation block",
    status: "closed",
    summary:
      "A recruiter tried to forward Nadia Haddad's profile to a client on 5 August. Her external-sharing consent, CON-2105, had lapsed on 31 July. The platform refused the action and logged the attempt. Nothing was sent.",
    recordsAffected: "1 person (PER-211), 1 application (APP-604). Nothing was disclosed.",
    steps: [
      { name: "Raised", status: "done", at: "2026-08-05", by: "Automation block", note: "The submission button refused and named CON-2105 in the message." },
      { name: "Contained", status: "done", at: "2026-08-05", by: "Rahul Shetty", note: "Nothing to contain — the action never ran." },
      { name: "Impact assessed", status: "done", at: "2026-08-05", by: "Julia Wolters", note: "An attempt, not a disclosure. The block is the control working." },
      { name: "Affected records identified", status: "done", at: "2026-08-05", by: "Julia Wolters" },
      { name: "Notification review", status: "done", at: "2026-08-05", by: "Julia Wolters" },
      { name: "Remediated", status: "done", at: "2026-08-05", by: "Rahul Shetty", note: "Renewal request sent; consent is still not returned." },
      { name: "Verified", status: "done", at: "2026-08-06", by: "Julia Wolters", note: "Retested — the block still fires against PER-211." },
      { name: "Closed", status: "done", at: "2026-08-06", by: "Julia Wolters" },
      { name: "Learnings recorded", status: "done", at: "2026-08-06", by: "Julia Wolters" },
    ],
    notification: {
      regulator: false, dataSubjects: false, decidedBy: "Julia Wolters", decidedAt: "2026-08-05",
      reason:
        "No personal data reached a third party, because the platform stopped the action before it ran. A prevented disclosure is not a breach and is not notifiable. Nadia Haddad was already in contact about DSR-2201, and the blocked attempt was mentioned in that correspondence anyway.",
    },
    learnings: [
      "The expiry warning was sent 30 days ahead and nobody acted on it. Consent expiry now also appears on the recruiter's daily pulse.",
      "The refusal message names the consent code, which is why this took minutes rather than a morning to understand.",
    ],
  },
  {
    id: "in-3", code: "INC-2903", type: "Incorrect external sharing", severity: "high",
    title: "Partner portal grant reached two unrelated Nord Logistics records",
    owner: "Sanne de Vries", raised: "2026-07-28", reportedBy: "Ingrid Solberg",
    status: "closed",
    summary:
      "Pieter Havel's partner grant, EXT-2505, was created against the organization rather than the engagement. For six days he could open two Nord Logistics delivery records that had nothing to do with the data engineering mandate. Portal logs show he opened one of them once.",
    recordsAffected: "2 engagement records (ENG-802, ENG-807). One was viewed once, on 24 July.",
    steps: [
      { name: "Raised", status: "done", at: "2026-07-28", by: "Ingrid Solberg", note: "Client noticed an unfamiliar name in the record's viewer list." },
      { name: "Contained", status: "done", at: "2026-07-28", by: "Sanne de Vries", note: "Grant narrowed to ENG-806 within the hour." },
      { name: "Impact assessed", status: "done", at: "2026-07-29", by: "Julia Wolters", note: "Portal view log: one view of ENG-802 on 24 July, 40 seconds. No download, no export." },
      { name: "Affected records identified", status: "done", at: "2026-07-29", by: "Julia Wolters", note: "Commercial delivery data. No special-category data and no candidate data." },
      { name: "Notification review", status: "done", at: "2026-07-30", by: "Julia Wolters" },
      { name: "Remediated", status: "done", at: "2026-07-31", by: "Julia Wolters", note: "Partner grants can no longer be scoped to an organization; they attach to named records only." },
      { name: "Verified", status: "done", at: "2026-08-03", by: "Sanne de Vries", note: "All twelve external grants re-checked against their record lists." },
      { name: "Closed", status: "done", at: "2026-08-03", by: "Julia Wolters" },
      { name: "Learnings recorded", status: "done", at: "2026-08-04", by: "Julia Wolters" },
    ],
    notification: {
      regulator: false, dataSubjects: true, decidedBy: "Julia Wolters", decidedAt: "2026-07-30",
      reason:
        "The records held commercial delivery information and two named client contacts, not special-category data, and the recipient is a contracted processor under a signed agreement — so the risk to individuals is low and no regulator notice was required. Nord Logistics was told anyway, in writing on 30 July, because they are the controller for those contacts and would rather hear it from us than find it in a viewer list.",
    },
    learnings: [
      "A grant scoped to an organization is a grant to everything that organization touches. The option has been removed rather than documented.",
      "The client found this before we did. The external-access screen now shows the record count on every grant, so a grant that reaches too far looks wrong at a glance.",
    ],
  },
  {
    id: "in-4", code: "INC-2904", type: "Data leak", severity: "critical",
    title: "Imported meetup list emailed to a personal address",
    owner: "Julia Wolters", raised: "2026-07-17", reportedBy: "Priya Nair",
    status: "closed",
    summary:
      "A recruiter exported the 412-row Nordic meetup list and forwarded it to her own personal address to work on at the weekend. The file held names, personal email addresses and mobile numbers of people who had not yet been contacted by ATCON.",
    recordsAffected: "412 people. Name, personal email and mobile number in a single CSV.",
    steps: [
      { name: "Raised", status: "done", at: "2026-07-17", by: "Priya Nair", note: "Self-reported the same afternoon." },
      { name: "Contained", status: "done", at: "2026-07-17", by: "Julia Wolters", note: "Message recalled; the personal mailbox was emptied of the file with the recruiter present." },
      { name: "Impact assessed", status: "done", at: "2026-07-18", by: "Julia Wolters", note: "Personal contact details of 412 people outside ATCON's control for 19 hours." },
      { name: "Affected records identified", status: "done", at: "2026-07-18", by: "Julia Wolters", note: "Full row list preserved from EXP-2808 and attached to this incident." },
      { name: "Notification review", status: "done", at: "2026-07-19", by: "Arup Biswas" },
      { name: "Remediated", status: "done", at: "2026-07-21", by: "Julia Wolters", note: "Exports containing personal contact fields now require approval before the job runs." },
      { name: "Verified", status: "done", at: "2026-07-27", by: "Julia Wolters", note: "Four export requests since; all four went through approval." },
      { name: "Closed", status: "done", at: "2026-07-28", by: "Arup Biswas" },
      { name: "Learnings recorded", status: "done", at: "2026-07-28", by: "Julia Wolters" },
    ],
    notification: {
      regulator: true, dataSubjects: false, decidedBy: "Arup Biswas", decidedAt: "2026-07-19",
      deadline: "2026-07-20",
      reason:
        "Personal contact data of 412 identifiable people left ATCON's control, so the regulator was notified on 19 July, inside the 72-hour window that started when Priya Nair reported it. Individual notices were not sent: the file went to one named personal mailbox, was recovered within 19 hours, was never opened on another device and was never forwarded on, so the residual risk to any individual did not reach the threshold that requires telling them. The reasoning was written down at the time rather than reconstructed afterwards.",
    },
    learnings: [
      "The export was allowed because nothing in the product asked what the file was for. Approval now asks that question before the job runs.",
      "Self-reporting within hours is what kept this recoverable. Nobody was disciplined for reporting it, and that is stated in the policy.",
      "Download links now expire after seven days by default instead of thirty.",
    ],
  },
  {
    id: "in-5", code: "INC-2905", type: "Unauthorized access", severity: "high",
    title: "Recruiter role could export finance objects",
    owner: "Julia Wolters", raised: "2026-08-04", reportedBy: "Quarterly permission review",
    status: "closed",
    summary:
      "A permission review found that the Recruiter role carried Export on Finance objects, granted during a migration in March and never removed. Two recruiters held the role. Neither had ever used it — the audit log shows no finance export by either account.",
    recordsAffected: "0 records read. The capability existed for 147 days and was never exercised.",
    steps: [
      { name: "Raised", status: "done", at: "2026-08-04", by: "Quarterly permission review" },
      { name: "Contained", status: "done", at: "2026-08-05", by: "Julia Wolters", note: "Export removed from the Recruiter role on Finance objects." },
      { name: "Impact assessed", status: "done", at: "2026-08-05", by: "Julia Wolters", note: "Audit log searched for the full 147 days. No finance export, no finance record opened." },
      { name: "Affected records identified", status: "done", at: "2026-08-05", by: "Julia Wolters", note: "None. The finding is a control gap, not a disclosure." },
      { name: "Notification review", status: "done", at: "2026-08-05", by: "Julia Wolters" },
      { name: "Remediated", status: "done", at: "2026-08-05", by: "Julia Wolters" },
      { name: "Verified", status: "done", at: "2026-08-06", by: "Arup Biswas", note: "Every role's export rights re-read against the permission matrix." },
      { name: "Closed", status: "done", at: "2026-08-06", by: "Arup Biswas" },
      { name: "Learnings recorded", status: "done", at: "2026-08-06", by: "Julia Wolters" },
    ],
    notification: {
      regulator: false, dataSubjects: false, decidedBy: "Julia Wolters", decidedAt: "2026-08-05",
      reason:
        "Nothing was accessed. The audit log covers the whole period the permission existed and shows no finance record opened and no export run by either account, so there is no disclosure to notify anyone about. Had the log been shorter than the exposure window, the answer would have had to be different.",
    },
    learnings: [
      "A permission granted during a migration outlived the migration by five months. Migration grants now carry an expiry date.",
      "The review found this, not an alert. Permission drift is quiet by nature, which is why the review is quarterly rather than annual.",
    ],
  },
  {
    id: "in-6", code: "INC-2906", type: "AI output issue", severity: "medium",
    title: "Draft client update carried a figure from another engagement",
    owner: "Sanne de Vries", raised: "2026-07-22", reportedBy: "Sanne de Vries",
    status: "closed",
    summary:
      "A drafted client update for Vista Health included a day rate that belonged to the Nord Logistics engagement. The draft was caught in review and never sent. The rate was visible to the drafter, so this was a relevance fault rather than a permissions fault.",
    recordsAffected: "1 draft (ENG-803). Never sent, never shared, never stored on the record.",
    steps: [
      { name: "Raised", status: "done", at: "2026-07-22", by: "Sanne de Vries", note: "Spotted while reviewing the draft before sending." },
      { name: "Contained", status: "done", at: "2026-07-22", by: "Sanne de Vries", note: "Draft rejected. Rejected drafts are kept, so the output is still readable in the AI action log." },
      { name: "Impact assessed", status: "done", at: "2026-07-23", by: "Julia Wolters", note: "Nothing left the building. The review step did exactly what it exists for." },
      { name: "Affected records identified", status: "done", at: "2026-07-23", by: "Julia Wolters" },
      { name: "Notification review", status: "done", at: "2026-07-23", by: "Julia Wolters" },
      { name: "Remediated", status: "done", at: "2026-07-24", by: "Julia Wolters", note: "AIU-2405 now restricts context to the engagement named in the request." },
      { name: "Verified", status: "done", at: "2026-07-27", by: "Sanne de Vries", note: "Eleven drafts since; none referenced another engagement." },
      { name: "Closed", status: "done", at: "2026-07-27", by: "Julia Wolters" },
      { name: "Learnings recorded", status: "done", at: "2026-07-27", by: "Julia Wolters" },
    ],
    notification: {
      regulator: false, dataSubjects: false, decidedBy: "Julia Wolters", decidedAt: "2026-07-23",
      reason:
        "Nothing was disclosed to anyone. The figure was commercial rather than personal, and the human review step stopped the draft before it was sent. Notification does not arise. The incident is registered anyway because a near miss on external communication is the thing the register is most useful for.",
    },
    learnings: [
      "Wide context makes better prose and worse accuracy. AIU-2405 trades one for the other on purpose.",
      "Keeping rejected output made this reconstructable a week later without anybody's memory.",
    ],
  },
  {
    id: "in-7", code: "INC-2907", type: "Account compromise", severity: "critical",
    title: "Phishing attempt against a delivery account",
    owner: "Julia Wolters", raised: "2026-06-24", reportedBy: "Tomas Berg",
    status: "closed",
    summary:
      "A convincing invoice-themed phishing page captured one set of credentials. The second factor was never approved, so no session was created. The account was locked within 12 minutes of the report and the password rotated the same day.",
    recordsAffected: "0. No session was established and no record was opened.",
    steps: [
      { name: "Raised", status: "done", at: "2026-06-24", by: "Tomas Berg", note: "Reported immediately after entering the password." },
      { name: "Contained", status: "done", at: "2026-06-24", by: "Julia Wolters", note: "Account locked, all sessions revoked, password rotated." },
      { name: "Impact assessed", status: "done", at: "2026-06-24", by: "Julia Wolters", note: "Sign-in log shows two failed second-factor prompts from an Irish IP and nothing else." },
      { name: "Affected records identified", status: "done", at: "2026-06-25", by: "Julia Wolters", note: "None. No successful sign-in from the attacker." },
      { name: "Notification review", status: "done", at: "2026-06-25", by: "Arup Biswas" },
      { name: "Remediated", status: "done", at: "2026-06-26", by: "Julia Wolters", note: "Phishing-resistant second factor made mandatory for every internal account." },
      { name: "Verified", status: "done", at: "2026-07-01", by: "Julia Wolters", note: "All twelve internal accounts enrolled." },
      { name: "Closed", status: "done", at: "2026-07-01", by: "Arup Biswas" },
      { name: "Learnings recorded", status: "done", at: "2026-07-02", by: "Julia Wolters" },
    ],
    notification: {
      regulator: false, dataSubjects: false, decidedBy: "Arup Biswas", decidedAt: "2026-06-25",
      reason:
        "No personal data was accessed, because no session was ever created. A captured password with no successful sign-in is a credential exposure for one employee, not a personal data breach affecting others, so no regulator or data-subject notice was required. Tomas Berg was told what had been exposed and what was done about it.",
    },
    learnings: [
      "Twelve minutes between clicking and reporting is why this is a paragraph and not a chapter.",
      "SMS as a second factor was retired the same week. It would not have held against this page.",
    ],
  },
  {
    id: "in-8", code: "INC-2908", type: "Failed backup", severity: "medium",
    title: "Document backup failed silently for three nights",
    owner: "Julia Wolters", raised: "2026-06-11", reportedBy: "Restore test",
    status: "closed",
    summary:
      "The nightly document backup reported success while writing zero bytes on 8, 9 and 10 June. The gap was found by a scheduled restore test rather than by monitoring. No documents were lost, because nothing needed restoring from those three days.",
    recordsAffected: "0 documents lost. 1,204 documents were unprotected for 72 hours.",
    steps: [
      { name: "Raised", status: "done", at: "2026-06-11", by: "Restore test", note: "Monthly restore test could not find the 9 June snapshot." },
      { name: "Contained", status: "done", at: "2026-06-11", by: "Julia Wolters", note: "Manual full backup taken the same morning and verified by restore." },
      { name: "Impact assessed", status: "done", at: "2026-06-12", by: "Julia Wolters", note: "Exposure was to loss, not to disclosure. No document was deleted during the window." },
      { name: "Affected records identified", status: "done", at: "2026-06-12", by: "Julia Wolters" },
      { name: "Notification review", status: "done", at: "2026-06-12", by: "Julia Wolters" },
      { name: "Remediated", status: "done", at: "2026-06-15", by: "Julia Wolters", note: "Backup success is now measured by bytes written and a weekly automated restore, not by an exit code." },
      { name: "Verified", status: "done", at: "2026-07-15", by: "Julia Wolters", note: "Four weekly restores passed." },
      { name: "Closed", status: "done", at: "2026-07-15", by: "Julia Wolters" },
      { name: "Learnings recorded", status: "done", at: "2026-07-16", by: "Julia Wolters" },
    ],
    notification: {
      regulator: false, dataSubjects: false, decidedBy: "Julia Wolters", decidedAt: "2026-06-12",
      reason:
        "Availability was at risk but nothing was actually lost, altered or disclosed. A backup that would have failed is not a breach until something needs it, so neither notice applies. Had a document been lost in those three days, this section would read differently and the assessment would have started with which people were in it.",
    },
    learnings: [
      "A job that reports success without checking its output is worse than a job that fails loudly.",
      "The restore test found this a month later. It now runs weekly.",
    ],
  },
];

export const FIELD_ACCESS: FieldAccessRule[] = [
  {
    id: "fa-1", field: "Salary", object: "Person · Employee",
    example: "€ 82,400 / year", masked: "€ ••• / year",
    note: "Employment data. Visible to People Operations and Finance because they administer it, and to the founder. A manager sees that a salary exists without seeing the number.",
    access: {
      leadership: "visible", admin: "masked", manager: "masked", sales: "hidden",
      recruiter: "hidden", delivery: "hidden", employee: "hidden", hr: "visible",
      finance: "visible", marketing: "hidden",
    },
  },
  {
    id: "fa-2", field: "Hourly rate", object: "Person · Candidate",
    example: "€ 78 / hour", masked: "€ ••• / hour",
    note: "Recruiters need the number to place someone. An employee looking at a colleague's freelancer record does not.",
    access: {
      leadership: "visible", admin: "masked", manager: "visible", sales: "visible",
      recruiter: "visible", delivery: "visible", employee: "masked", hr: "masked",
      finance: "visible", marketing: "hidden",
    },
  },
  {
    id: "fa-3", field: "Contract value", object: "Opportunity · Engagement",
    example: "€ 186,000", masked: "€ •••",
    note: "The commercial size of a deal. Delivery sees it because it drives the plan; recruitment does not need it to fill a role.",
    access: {
      leadership: "visible", admin: "masked", manager: "visible", sales: "visible",
      recruiter: "hidden", delivery: "visible", employee: "hidden", hr: "hidden",
      finance: "visible", marketing: "hidden",
    },
  },
  {
    id: "fa-4", field: "Budget", object: "Engagement",
    example: "€ 240,000 · 82% consumed", masked: "€ ••• · 82% consumed",
    note: "The percentage stays visible when the amount is masked. A burn signal is useful to somebody who is not allowed to see the euro figure behind it.",
    access: {
      leadership: "visible", admin: "masked", manager: "visible", sales: "masked",
      recruiter: "hidden", delivery: "visible", employee: "hidden", hr: "hidden",
      finance: "visible", marketing: "hidden",
    },
  },
  {
    id: "fa-5", field: "Margin", object: "Engagement",
    example: "31.4%", masked: "••%",
    note: "The narrowest field in the product. Masked for a delivery manager on purpose — knowing there is a margin is enough to raise it, and the number changes the conversation with the client.",
    access: {
      leadership: "visible", admin: "hidden", manager: "masked", sales: "masked",
      recruiter: "hidden", delivery: "masked", employee: "hidden", hr: "hidden",
      finance: "visible", marketing: "hidden",
    },
  },
  {
    id: "fa-6", field: "Internal notes", object: "Organization · Person",
    example: "Sponsor is nervous about the September date", masked: "3 internal notes",
    note: "Never visible to anyone outside ATCON, whatever their portal grant says. Masked shows the count, so an employee knows a conversation happened without reading it.",
    access: {
      leadership: "visible", admin: "hidden", manager: "visible", sales: "visible",
      recruiter: "visible", delivery: "visible", employee: "masked", hr: "visible",
      finance: "hidden", marketing: "hidden",
    },
  },
  {
    id: "fa-7", field: "Candidate consent", object: "Person · Candidate",
    example: "External sharing · expired 31 Jul 2026", masked: "Consent on file · status hidden",
    note: "Anyone who can act on a candidate can see whether consent blocks them. The masked form still says a record exists, because pretending there is no consent record is its own kind of wrong answer.",
    access: {
      leadership: "visible", admin: "visible", manager: "visible", sales: "masked",
      recruiter: "visible", delivery: "masked", employee: "hidden", hr: "visible",
      finance: "hidden", marketing: "masked",
    },
  },
  {
    id: "fa-8", field: "Health data", object: "Person · Employee",
    example: "Occupational health referral, 12 May 2026", masked: "On file with People Operations",
    note: "Special-category data. One role sees it. There is no configuration on this screen that grants it to a second role, and the founder is not an exception.",
    access: {
      leadership: "hidden", admin: "hidden", manager: "hidden", sales: "hidden",
      recruiter: "hidden", delivery: "hidden", employee: "hidden", hr: "visible",
      finance: "hidden", marketing: "hidden",
    },
  },
  {
    id: "fa-9", field: "Home address", object: "Person",
    example: "Prinsengracht 263, 1016 GV Amsterdam", masked: "Amsterdam, NL",
    note: "Masking here keeps the useful part — a recruiter needs to know the city for a commute, and does not need the street.",
    access: {
      leadership: "masked", admin: "masked", manager: "masked", sales: "masked",
      recruiter: "masked", delivery: "masked", employee: "hidden", hr: "visible",
      finance: "masked", marketing: "hidden",
    },
  },
  {
    id: "fa-10", field: "Bank details", object: "Person · Supplier",
    example: "NL91 ABNA 0417 1643 00", masked: "NL•• •••• •••• •••• 00",
    note: "Finance sees the full number because they pay from it. People Operations sees the last two digits, which is enough to confirm a change over the phone.",
    access: {
      leadership: "hidden", admin: "hidden", manager: "hidden", sales: "hidden",
      recruiter: "hidden", delivery: "hidden", employee: "hidden", hr: "masked",
      finance: "visible", marketing: "hidden",
    },
  },
];
