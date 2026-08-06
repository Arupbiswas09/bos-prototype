import type { Priority, Tone } from "@/components/ui/chip";

export type { Priority, Tone };

export type WorkStatus = "backlog" | "in-progress" | "validation" | "done";

export interface Signal {
  kind: "budget" | "timeline" | "waiting" | "missing" | "approval" | "renewal" | "consent";
  label: string;
  tone: Tone;
  detail: string;
}

export interface ActivityEntry {
  id: string;
  at: string;
  actor: string;
  /** `ai` entries render with the assistant mark and an "AI-assisted" note —
   *  the audit model requires that AI involvement is always visible. */
  kind:
    | "created" | "status" | "comment" | "document" | "meeting" | "approval"
    | "task" | "feedback" | "ai" | "field" | "share" | "consent";
  summary: string;
  detail?: string;
  aiReviewedBy?: string;
}

export interface Comment {
  id: string;
  author: string;
  at: string;
  body: string;
  mentions?: string[];
}

export interface LinkRef {
  type: string;
  label: string;
  href: string;
}

export interface Organization {
  id: string;
  code: string;
  name: string;
  types: string[];
  industry: string;
  country: string;
  owner: string;
  health: "healthy" | "watch" | "at-risk";
  since: string;
  arr: number;
  openOpportunities: number;
  activeEngagements: number;
  people: number;
  lastActivity: string;
  nextStep: string;
  signals: Signal[];
  tags: string[];
}

export interface Person {
  id: string;
  code: string;
  name: string;
  relationships: string[];
  title: string;
  org: string;
  email: string;
  phone: string;
  location: string;
  owner: string;
  lastActivity: string;
  consent: "granted" | "pending" | "expired" | "n/a";
  availability?: string;
  rate?: string;
  skills?: string[];
  tags: string[];
  /** IANA zone. Drives the local-time readout — the one field on a contact that
   *  answers "can I call them right now". */
  timezone?: string;
  firstInteraction?: string;
}

export interface RequestRecord {
  id: string;
  code: string;
  title: string;
  org: string;
  requester: string;
  channel: "Portal" | "Email" | "Form" | "Meeting" | "Partner";
  type: string;
  status: "new" | "reviewing" | "converted" | "declined" | "waiting";
  priority: Priority;
  received: string;
  owner: string;
  due: string;
  summary: string;
  convertedTo?: string;
}

export interface Opportunity {
  id: string;
  code: string;
  name: string;
  org: string;
  stage: "discover" | "qualify" | "proposal" | "negotiate" | "won" | "lost";
  value: number;
  currency: string;
  probability: number;
  owner: string;
  closeDate: string;
  lastActivity: string;
  nextStep: string;
  source: string;
  priority: Priority;
  signals: Signal[];
  contacts: string[];
}

export interface Proposal {
  id: string;
  code: string;
  name: string;
  opportunity: string;
  org: string;
  version: string;
  value: number;
  status: "draft" | "internal-review" | "awaiting-approval" | "sent" | "accepted" | "declined";
  owner: string;
  approver: string;
  updated: string;
  validUntil: string;
}

export interface Job {
  id: string;
  code: string;
  title: string;
  org: string;
  hiringManager: string;
  recruiter: string;
  location: string;
  workMode: "Onsite" | "Hybrid" | "Remote";
  contractType: string;
  rateRange: string;
  startDate: string;
  status: "draft" | "awaiting-approval" | "open" | "on-hold" | "filled" | "closed";
  posted?: string;
  boards: string[];
  applications: number;
  submitted: number;
  interviews: number;
  priority: Priority;
  skills: string[];
  missing: string[];
}

export interface Application {
  id: string;
  code: string;
  candidate: string;
  job: string;
  org: string;
  stage: "new" | "screening" | "checklist" | "interview" | "submitted" | "client-review" | "placed" | "closed";
  recruiter: string;
  applied: string;
  lastActivity: string;
  consent: "granted" | "pending" | "expired";
  documents: number;
  checklist: { requirement: string; status: "found" | "not-found" | "unknown" | "needs-review" }[];
  nextStep: string;
}

export interface Interview {
  id: string;
  code: string;
  candidate: string;
  job: string;
  org: string;
  date: string;
  time: string;
  duration: number;
  kind: "Screening" | "Technical" | "Client" | "Final";
  participants: string[];
  status: "scheduled" | "completed" | "cancelled" | "awaiting-outcome";
  outcome?: string;
}

export interface Engagement {
  id: string;
  code: string;
  name: string;
  org: string;
  type: "Project" | "Consulting" | "Managed Service" | "Recruitment Delivery" | "Automation";
  manager: string;
  members: string[];
  start: string;
  end: string;
  status: "planning" | "active" | "at-risk" | "on-hold" | "closing" | "closed";
  progress: number;
  budget: number;
  spent: number;
  currency: string;
  health: "green" | "amber" | "red";
  openRisks: number;
  openWork: number;
  nextMilestone: string;
  nextMilestoneDate: string;
  clientWaiting: boolean;
  signals: Signal[];
}

export interface Milestone {
  id: string;
  engagement: string;
  name: string;
  due: string;
  status: "planned" | "in-progress" | "done" | "late";
  owner: string;
  billing?: number;
}

export interface RiskItem {
  id: string;
  code: string;
  engagement: string;
  org: string;
  title: string;
  category: "Budget" | "Timeline" | "Scope" | "Resource" | "Dependency" | "Quality" | "Client";
  severity: "low" | "medium" | "high";
  status: "open" | "mitigating" | "closed";
  owner: string;
  raised: string;
  aiExplanation: string;
  suggestedAction: string;
}

export interface WorkItem {
  id: string;
  code: string;
  title: string;
  subLabel: string;
  subIcon: "engagement" | "job" | "opportunity" | "document" | "meeting" | "org" | "marketing" | "hr" | "finance";
  status: WorkStatus;
  priority: Priority;
  assignees: string[];
  due: string;
  created: string;
  updated: string;
  comments: number;
  checklist?: { done: number; total: number };
  linkedTo: string;
  linkedHref: string;
  labels: string[];
  estimate: number;
  /** Timeline dependencies, by work-item code. */
  dependsOn?: string[];
  description?: string;
}

export interface Approval {
  id: string;
  code: string;
  title: string;
  type:
    | "Proposal" | "Contract" | "Candidate Submission" | "Job Posting"
    | "External Email" | "Marketing Content" | "Document Version" | "AI Record Update"
    | "Rate Card" | "Client Update";
  record: string;
  recordHref: string;
  org?: string;
  requestedBy: string;
  approver: string;
  requested: string;
  due: string;
  priority: Priority;
  amount?: number;
  reason: string;
  summary: string;
  aiPrepared: boolean;
  attachments: { name: string; size: string }[];
  status: "waiting" | "approved" | "rejected" | "changes-requested";
}

export interface DocumentRecord {
  id: string;
  code: string;
  name: string;
  kind: "Proposal" | "Contract" | "CV" | "Report" | "SoW" | "Invoice" | "Presentation" | "Policy" | "Brief";
  version: string;
  versions: number;
  linkedTo: string;
  linkedHref: string;
  org?: string;
  owner: string;
  status: "draft" | "in-review" | "approved" | "final" | "expired";
  updated: string;
  size: string;
  storage: "SharePoint" | "OneDrive" | "Business OS";
  reviewers: string[];
  aiSummary?: string;
}

export interface Meeting {
  id: string;
  code: string;
  title: string;
  date: string;
  time: string;
  duration: number;
  kind: "Client" | "Internal" | "Interview" | "Partner" | "Review" | "Kickoff";
  org?: string;
  participants: string[];
  linkedTo: string;
  linkedHref: string;
  status: "scheduled" | "completed" | "cancelled";
  hasRecording: boolean;
  summaryStatus: "none" | "draft" | "reviewed" | "approved";
  actionItems: number;
  actionItemsApproved: number;
}

export interface Communication {
  id: string;
  channel: "Email" | "Call" | "WhatsApp" | "LinkedIn" | "Portal" | "Teams";
  direction: "in" | "out";
  subject: string;
  withPerson: string;
  org?: string;
  at: string;
  linkedTo: string;
  linkedHref: string;
  status: "logged" | "awaiting-reply" | "draft" | "needs-approval";
  preview: string;
}

export interface FormRecord {
  id: string;
  code: string;
  name: string;
  purpose: string;
  audience: "Client" | "Candidate" | "Employee" | "Partner" | "Vendor" | "Internal";
  fields: number;
  submissions: number;
  newSubmissions: number;
  status: "live" | "draft" | "closed";
  owner: string;
  updated: string;
  routesTo: string;
}

export interface FeedbackRecord {
  id: string;
  code: string;
  from: string;
  org?: string;
  type: "Client" | "Candidate" | "Employee" | "Partner" | "Vendor";
  linkedTo: string;
  score: number;
  received: string;
  themes: string[];
  quote: string;
  testimonialPermission: "not-requested" | "requested" | "granted" | "declined";
  permissions?: string[];
}

export interface Budget {
  id: string;
  engagement: string;
  org: string;
  planned: number;
  committed: number;
  spent: number;
  currency: string;
  burnRate: number;
  timeElapsed: number;
  status: "healthy" | "watch" | "risk";
  owner: string;
}

export interface FinancialEvent {
  id: string;
  code: string;
  kind: "Budget Allocated" | "Cost Recorded" | "Invoice Issued" | "Payment Received" | "Billing Milestone" | "Expense Added" | "Budget Risk Detected";
  engagement?: string;
  org?: string;
  amount: number;
  currency: string;
  at: string;
  reference?: string;
  status: "recorded" | "pending" | "overdue" | "paid";
}

export interface Asset {
  id: string;
  code: string;
  name: string;
  category: "Laptop" | "Software License" | "SaaS Subscription" | "Domain" | "Cloud Account" | "Tool Access";
  assignedTo?: string;
  vendor: string;
  cost: number;
  currency: string;
  cycle: "Monthly" | "Yearly" | "One-off";
  renewal: string;
  status: "active" | "renewal-due" | "expired" | "unassigned";
  owner: string;
  seats?: { used: number; total: number };
}

export interface Campaign {
  id: string;
  code: string;
  name: string;
  channel: "LinkedIn" | "Newsletter" | "Case Study" | "Event" | "Website";
  status: "idea" | "drafting" | "in-review" | "approved" | "published";
  owner: string;
  start: string;
  end: string;
  contentItems: number;
  approvals: number;
  published: number;
  reach?: number;
}

export interface ContentItem {
  id: string;
  code: string;
  title: string;
  campaign: string;
  type: "LinkedIn Post" | "Newsletter" | "Case Study" | "Blog" | "Testimonial Post";
  status: "draft" | "in-review" | "approved" | "published";
  author: string;
  aiDrafted: boolean;
  updated: string;
  publishedUrl?: string;
}

export interface KnowledgeArticle {
  id: string;
  code: string;
  title: string;
  category: "Policy" | "Process" | "Playbook" | "FAQ" | "Technical Note" | "Guideline";
  owner: string;
  updated: string;
  status: "approved" | "review-due" | "draft";
  views: number;
  usedByAssistant: boolean;
  excerpt: string;
}

export interface KpiDefinition {
  id: string;
  code: string;
  name: string;
  unit: string;
  cadence: "Weekly" | "Monthly" | "Quarterly";
  assignedTo: string;
  team: string;
  target: number;
  actual: number;
  trend: number[];
  evidence: string;
  period: "active" | "past";
}

export interface NotificationItem {
  id: string;
  kind:
    | "task-due" | "approval" | "mention" | "client-waiting" | "candidate"
    | "document" | "meeting" | "budget" | "missing-update" | "integration";
  title: string;
  detail: string;
  at: string;
  href: string;
  read: boolean;
  actor?: string;
}

export interface AutomationRule {
  id: string;
  code: string;
  name: string;
  trigger: string;
  action: string;
  needsApproval: boolean;
  enabled: boolean;
  runs30d: number;
  lastRun: string;
  owner: string;
  scope: string;
}

export interface Integration {
  id: string;
  name: string;
  /** Simple Icons slug — resolves to /public/brands/<slug>.svg. */
  brand: string;
  category: "Email" | "Calendar" | "Meetings" | "Storage" | "E-Signature" | "Job Boards" | "Accounting" | "Messaging" | "AI";
  status: "connected" | "not-connected" | "error" | "syncing";
  account?: string;
  lastSync?: string;
  note: string;
}

export interface AuditEntry {
  id: string;
  at: string;
  actor: string;
  action: string;
  record: string;
  detail: string;
  aiInvolved: boolean;
  ip: string;
}

export interface AssistantSuggestion {
  label: string;
  prompt: string;
}

/* ============================================================================
   Privacy & compliance. Consent, data subject requests, retention, the AI use
   case register and external access — the records that prove the operational
   rules the product claims are actually enforced.
   ========================================================================== */

export type ConsentType =
  | "CV sharing" | "Talent pool" | "Marketing" | "Newsletter" | "Testimonial"
  | "Case study" | "Logo use" | "Recording" | "WhatsApp" | "External sharing";

export interface ConsentRecord {
  id: string;
  code: string;
  /** The person or organization the consent belongs to. */
  subject: string;
  subjectRef: string;
  subjectKind: "Person" | "Organization";
  org?: string;
  type: ConsentType;
  status: "granted" | "pending" | "expired" | "withdrawn";
  granted?: string;
  expires?: string;
  source: "Form" | "Portal" | "Email" | "Verbal";
  linkedRecord: string;
  linkedHref: string;
  withdrawn?: string;
  /** What the platform refuses to do while this consent is not valid. */
  blocks?: string;
}

export interface DataRequestStage {
  name: "Received" | "Identity verified" | "Records located" | "Reviewed" | "Fulfilled";
  status: "done" | "current" | "pending";
  at?: string;
  by?: string;
  note?: string;
}

export interface DataSubjectRequest {
  id: string;
  code: string;
  person: string;
  org?: string;
  type:
    | "Access" | "Correction" | "Deletion" | "Restriction"
    | "Objection" | "Portability" | "Consent withdrawal";
  received: string;
  /** Statutory deadline — 30 days from the received date. */
  due: string;
  reviewer: string;
  status: "in-progress" | "fulfilled" | "on-hold";
  summary: string;
  stages: DataRequestStage[];
  evidence: { name: string; detail: string }[];
  auditNote: string;
}

export interface RetentionRule {
  id: string;
  code: string;
  object:
    | "Candidate records" | "Client records" | "Contracts" | "Financial records"
    | "Meeting recordings" | "Transcripts" | "Audit logs" | "Consent records";
  period: string;
  basis: string;
  actionAtExpiry: "Delete" | "Anonymise" | "Review";
  nextRun: string;
  recordsAffected: number;
  enabled: boolean;
  /** True where the rule currently overrides a delete request. */
  blocksDeletion: boolean;
  note: string;
}

export interface AiUseCase {
  id: string;
  code: string;
  name: string;
  purpose: string;
  area: string;
  rolesAllowed: string[];
  inputData: string;
  outputType: string;
  risk: "low" | "limited" | "high";
  humanReview: "Yes" | "Always";
  logging: boolean;
  enabled: boolean;
  owner: string;
  reviewDate: string;
}

export interface AiActionLogEntry {
  id: string;
  at: string;
  user: string;
  record: string;
  action: string;
  provider: string;
  reviewStatus: "Generated" | "Reviewed" | "Edited" | "Approved" | "Rejected" | "Applied" | "Failed";
  reviewer: string;
}

export interface ExternalAccessGrant {
  id: string;
  code: string;
  person: string;
  org: string;
  portal: "Client" | "Candidate" | "Partner" | "Vendor" | "Reviewer";
  level: "View only" | "View & comment" | "Upload & comment" | "Submit & track";
  recordsShared: number;
  grantedBy: string;
  grantedAt: string;
  expiresAt: string;
  lastSeen: string;
  status: "active" | "expiring" | "expired" | "revoked";
}

/* ============================================================================
   Data governance. Duplicates, soft deletion, exports, security incidents and
   field-level access — the records that prove what happened to data after it
   was collected: what got merged, what got deleted, what left the building,
   what went wrong, and who can see which field.
   ========================================================================== */

/** One conflicting field, shown side by side in the duplicate review. */
export interface DuplicateField {
  label: string;
  left: string;
  right: string;
  /** True where the two records disagree. Equal values are shown greyed. */
  differs: boolean;
}

export interface DuplicateSide {
  code: string;
  name: string;
  href: string;
  created: string;
  owner: string;
  /** Where this copy came from — a form, a partner, an import batch. */
  source: string;
  activity: number;
}

export interface DuplicatePair {
  id: string;
  code: string;
  object: "Person" | "Organization";
  /** 0–100. A number, not a verdict — nothing merges on confidence alone. */
  confidence: number;
  /** Why the two records were put in front of a person. */
  matchedOn: string;
  detectedAt: string;
  detectedBy: string;
  /** Set where the pair was created by an import batch. */
  importBatch?: string;
  left: DuplicateSide;
  right: DuplicateSide;
  fields: DuplicateField[];
  /** What a merge would move, and what it would end. */
  mergeEffect: string;
}

/** What a permanent delete would take with it. */
export interface DeletionLink {
  label: string;
  count: number;
}

export interface DeletedRecord {
  id: string;
  code: string;
  object:
    | "Person" | "Organization" | "Opportunity" | "Application"
    | "Document" | "Work item" | "Meeting" | "Engagement";
  name: string;
  detail: string;
  deletedBy: string;
  deletedAt: string;
  /** 30 days after deletion, unless a retention rule holds the record. */
  purgeAt: string;
  reason: string;
  links: DeletionLink[];
  /** Retention rule code where permanent deletion is refused. */
  heldBy?: string;
  heldNote?: string;
}

export interface ExportJob {
  id: string;
  code: string;
  name: string;
  object: string;
  scope: string;
  requestedBy: string;
  requestedAt: string;
  rows: number;
  format: "CSV" | "Excel" | "JSON" | "PDF";
  /** Sensitive field groups the file contains. Empty means none. */
  sensitiveFields: string[];
  status: "queued" | "running" | "ready" | "expired";
  approval: "Not required" | "Approved" | "Awaiting";
  approver?: string;
  approvedAt?: string;
  fileSize: string;
  /** Download links expire on their own; the log entry never does. */
  linkExpires?: string;
  downloads: number;
  note: string;
}

export interface IncidentStep {
  name:
    | "Raised" | "Contained" | "Impact assessed" | "Affected records identified"
    | "Notification review" | "Remediated" | "Verified" | "Closed"
    | "Learnings recorded";
  status: "done" | "current" | "pending";
  at?: string;
  by?: string;
  note?: string;
}

export interface SecurityIncident {
  id: string;
  code: string;
  title: string;
  type:
    | "Unauthorized access" | "Data leak" | "Incorrect external sharing"
    | "AI output issue" | "Integration failure" | "Consent violation"
    | "Failed backup" | "Account compromise";
  severity: "critical" | "high" | "medium" | "low";
  owner: string;
  raised: string;
  reportedBy: string;
  status: "open" | "contained" | "closed";
  summary: string;
  recordsAffected: string;
  steps: IncidentStep[];
  /** The notification decision, stated either way and always with a reason. */
  notification: {
    regulator: boolean;
    dataSubjects: boolean;
    decidedBy: string;
    decidedAt?: string;
    /** Statutory clock — 72 hours from becoming aware, where it applies. */
    deadline?: string;
    reason: string;
  };
  learnings: string[];
}

export type FieldVisibility = "visible" | "masked" | "hidden";

export interface FieldAccessRule {
  id: string;
  field: string;
  object: string;
  /** The value as stored, and the same value once masked. */
  example: string;
  masked: string;
  note: string;
  /** Role id from ROLES → what that role gets. */
  access: Record<string, FieldVisibility>;
}
