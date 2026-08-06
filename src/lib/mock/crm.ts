/**
 * Mock CRM data — UI only. Shapes follow workbook objects (orgs, people, pipelines).
 */

export type OrgStatus = 'Active' | 'Prospect' | 'Paused';

export type Organization = {
  id: string;
  name: string;
  sector: string;
  city: string;
  country: string;
  status: OrgStatus;
  owner: string;
  contacts: number;
  revenue: string;
  website: string;
  notes: string;
};

export type Person = {
  id: string;
  name: string;
  role: string;
  orgId: string;
  orgName: string;
  email: string;
  phone: string;
  kind: 'Contact' | 'Candidate' | 'Staff';
  status: string;
};

export type Opportunity = {
  id: string;
  name: string;
  orgName: string;
  stage: 'Discover' | 'Qualify' | 'Proposal' | 'Negotiate' | 'Won';
  value: string;
  owner: string;
  close: string;
  priority: 'High' | 'Normal' | 'Low';
  tags: string[];
};

export type Job = {
  id: string;
  title: string;
  orgName: string;
  stage: 'Draft' | 'Intake' | 'Live' | 'Interviewing' | 'Offer' | 'Filled';
  apps: number;
  location: string;
  owner: string;
};

export type Request = {
  id: string;
  title: string;
  orgName: string;
  source: string;
  status: 'New' | 'Qualify' | 'Open' | 'Converted';
  owner: string;
};

export type Application = {
  id: string;
  candidate: string;
  job: string;
  orgName: string;
  stage: 'New' | 'Screen' | 'Interview' | 'Offer' | 'Hired';
  owner: string;
};

export type WorkItem = {
  id: string;
  key: string;
  title: string;
  meta: string;
  due: string;
  priority: 'High' | 'Normal' | 'Low';
  assignee: string;
  status: 'Todo' | 'Doing' | 'Blocked' | 'Done';
  done?: boolean;
};

export type Approval = {
  id: string;
  title: string;
  meta: string;
  type: string;
  due: string;
  href?: string;
};

export type Doc = {
  id: string;
  name: string;
  kind: string;
  orgName: string;
  updated: string;
  status: 'Review' | 'Signed' | 'Draft' | 'Shared';
  linkedTo?: string;
  versions?: { version: string; date: string; by: string }[];
};

export const ORGS: Organization[] = [
  {
    id: 'nord',
    name: 'Nord Logistics',
    sector: 'Transport',
    city: 'Copenhagen',
    country: 'Denmark',
    status: 'Active',
    owner: 'M. Jensen',
    contacts: 8,
    revenue: '€240k',
    website: 'nordlogistics.dk',
    notes: 'Key account. Surge staffing Q4. Delivery risk on Baltic lane.',
  },
  {
    id: 'helix',
    name: 'Helix Soft',
    sector: 'Software',
    city: 'Amsterdam',
    country: 'Netherlands',
    status: 'Active',
    owner: 'A. de Vries',
    contacts: 14,
    revenue: '€420k',
    website: 'helixsoft.nl',
    notes: 'Platform partnership in proposal. Strong buying committee.',
  },
  {
    id: 'meridian',
    name: 'Atelier Meridian',
    sector: 'Design',
    city: 'Milan',
    country: 'Italy',
    status: 'Prospect',
    owner: 'L. Rossi',
    contacts: 3,
    revenue: '—',
    website: 'ateliermeridian.it',
    notes: 'Discovery for redesign. NDA pending.',
  },
  {
    id: 'baltic',
    name: 'Baltic Grid',
    sector: 'Energy',
    city: 'Tallinn',
    country: 'Estonia',
    status: 'Active',
    owner: 'K. Tamm',
    contacts: 6,
    revenue: '€180k',
    website: 'balticgrid.ee',
    notes: 'Cloud migration advisory. Kickoff agenda due.',
  },
  {
    id: 'quorum',
    name: 'Quorum Advisory',
    sector: 'Consulting',
    city: 'London',
    country: 'United Kingdom',
    status: 'Paused',
    owner: 'J. Hale',
    contacts: 2,
    revenue: '€60k',
    website: 'quorumadv.com',
    notes: 'Paused pending budget cycle.',
  },
  {
    id: 'vista',
    name: 'Vista Health',
    sector: 'Healthcare',
    city: 'Zurich',
    country: 'Switzerland',
    status: 'Prospect',
    owner: 'S. Keller',
    contacts: 5,
    revenue: '—',
    website: 'vistahealth.ch',
    notes: 'Interim leadership search.',
  },
];

export const PEOPLE: Person[] = [
  {
    id: 'elena',
    name: 'Elena Rossi',
    role: 'VP Product',
    orgId: 'helix',
    orgName: 'Helix Soft',
    email: 'elena@helixsoft.nl',
    phone: '+31 20 555 0142',
    kind: 'Contact',
    status: 'Active',
  },
  {
    id: 'jonas',
    name: 'Jonas Berg',
    role: 'Senior Consultant',
    orgId: 'helix',
    orgName: 'Helix Soft',
    email: 'jonas.berg@mail.com',
    phone: '+46 70 555 0199',
    kind: 'Candidate',
    status: 'Interview',
  },
  {
    id: 'priya',
    name: 'Priya Shah',
    role: 'Delivery Lead',
    orgId: 'nord',
    orgName: 'Nord Logistics',
    email: 'priya.shah@nordlogistics.dk',
    phone: '+45 30 555 0110',
    kind: 'Contact',
    status: 'Active',
  },
  {
    id: 'amira',
    name: 'Amira Haddad',
    role: 'Delivery Lead',
    orgId: 'nord',
    orgName: 'Nord Logistics',
    email: 'amira.h@mail.com',
    phone: '+33 6 55 01 88',
    kind: 'Candidate',
    status: 'Screen',
  },
  {
    id: 'tomas',
    name: 'Tomáš Novák',
    role: 'UX Designer',
    orgId: 'meridian',
    orgName: 'Atelier Meridian',
    email: 'tomas@mail.cz',
    phone: '+420 601 555 22',
    kind: 'Candidate',
    status: 'New',
  },
  {
    id: 'marie',
    name: 'Marie Jensen',
    role: 'Account Owner',
    orgId: 'nord',
    orgName: 'Nord Logistics',
    email: 'm.jensen@atcon.eu',
    phone: '+45 20 555 0001',
    kind: 'Staff',
    status: 'Active',
  },
];

export const OPPORTUNITIES: Opportunity[] = [
  {
    id: 'o1',
    name: 'Platform partnership',
    orgName: 'Helix Soft',
    stage: 'Proposal',
    value: '€86k',
    owner: 'A. de Vries',
    close: '28/08/2026',
    priority: 'High',
    tags: ['Enterprise', 'Partner'],
  },
  {
    id: 'o2',
    name: 'Surge team',
    orgName: 'Nord Logistics',
    stage: 'Negotiate',
    value: '€54k',
    owner: 'M. Jensen',
    close: '15/08/2026',
    priority: 'High',
    tags: ['Staffing'],
  },
  {
    id: 'o3',
    name: 'Interim leads',
    orgName: 'Vista Health',
    stage: 'Discover',
    value: '€32k',
    owner: 'S. Keller',
    close: '30/09/2026',
    priority: 'Normal',
    tags: ['Health'],
  },
  {
    id: 'o4',
    name: 'Cloud advisory',
    orgName: 'Baltic Grid',
    stage: 'Qualify',
    value: '€48k',
    owner: 'K. Tamm',
    close: '12/09/2026',
    priority: 'Normal',
    tags: ['Cloud', 'Advisory'],
  },
  {
    id: 'o5',
    name: 'Brand system',
    orgName: 'Atelier Meridian',
    stage: 'Discover',
    value: '€22k',
    owner: 'L. Rossi',
    close: '01/10/2026',
    priority: 'Low',
    tags: ['Design'],
  },
];

export const JOBS: Job[] = [
  {
    id: 'j1',
    title: 'Senior Consultant',
    orgName: 'Helix Soft',
    stage: 'Interviewing',
    apps: 4,
    location: 'Amsterdam',
    owner: 'R. Bakker',
  },
  {
    id: 'j2',
    title: 'Delivery Lead',
    orgName: 'Nord Logistics',
    stage: 'Live',
    apps: 2,
    location: 'Copenhagen',
    owner: 'R. Bakker',
  },
  {
    id: 'j3',
    title: 'UX Designer',
    orgName: 'Atelier Meridian',
    stage: 'Intake',
    apps: 1,
    location: 'Milan',
    owner: 'L. Rossi',
  },
  {
    id: 'j4',
    title: 'Cloud Engineer',
    orgName: 'Baltic Grid',
    stage: 'Draft',
    apps: 0,
    location: 'Tallinn',
    owner: 'K. Tamm',
  },
];

export const REQUESTS: Request[] = [
  {
    id: 'r1',
    title: 'Staffing support — Q4 surge',
    orgName: 'Nord Logistics',
    source: 'Inbound',
    status: 'New',
    owner: 'M. Jensen',
  },
  {
    id: 'r2',
    title: 'Platform redesign discovery',
    orgName: 'Atelier Meridian',
    source: 'Referral',
    status: 'Qualify',
    owner: 'L. Rossi',
  },
  {
    id: 'r3',
    title: 'Cloud migration advisory',
    orgName: 'Baltic Grid',
    source: 'Partner',
    status: 'Open',
    owner: 'K. Tamm',
  },
];

export const APPLICATIONS: Application[] = [
  {
    id: 'a1',
    candidate: 'Jonas Berg',
    job: 'Senior Consultant',
    orgName: 'Helix Soft',
    stage: 'Interview',
    owner: 'R. Bakker',
  },
  {
    id: 'a2',
    candidate: 'Amira Haddad',
    job: 'Delivery Lead',
    orgName: 'Nord Logistics',
    stage: 'Screen',
    owner: 'R. Bakker',
  },
  {
    id: 'a3',
    candidate: 'Tomáš Novák',
    job: 'UX Designer',
    orgName: 'Atelier Meridian',
    stage: 'New',
    owner: 'L. Rossi',
  },
];

export const WORK: WorkItem[] = [
  {
    id: 'w1',
    key: 'BOS-104',
    title: 'Prepare kickoff agenda — Baltic Grid',
    meta: 'Engagement',
    due: 'Today',
    priority: 'High',
    assignee: 'K. Tamm',
    status: 'Doing',
  },
  {
    id: 'w2',
    key: 'BOS-109',
    title: 'Collect signed NDA — Atelier Meridian',
    meta: 'Documents',
    due: 'Fri',
    priority: 'Normal',
    assignee: 'L. Rossi',
    status: 'Todo',
  },
  {
    id: 'w3',
    key: 'BOS-112',
    title: 'Update opportunity stage — Helix Soft',
    meta: 'CRM',
    due: 'Mon',
    priority: 'Normal',
    assignee: 'A. de Vries',
    status: 'Todo',
  },
  {
    id: 'w4',
    key: 'BOS-118',
    title: 'Send interview pack — Jonas Berg',
    meta: 'Talent',
    due: 'Tomorrow',
    priority: 'High',
    assignee: 'R. Bakker',
    status: 'Blocked',
  },
];

export const APPROVALS: Approval[] = [
  {
    id: 'ap1',
    title: 'Rate card — Nord Logistics',
    meta: 'Finance · M. Jensen',
    type: 'Rate card',
    due: 'Today',
    href: '/documents/d3',
  },
  {
    id: 'ap2',
    title: 'Proposal v3 — Helix Soft',
    meta: 'Sales · €86k',
    type: 'Proposal',
    due: 'Review',
    href: '/proposals/pr1',
  },
  {
    id: 'ap3',
    title: 'Offer letter — Jonas Berg',
    meta: 'Talent · Recruiter',
    type: 'Offer',
    due: 'Review',
    href: '/applications',
  },
  {
    id: 'ap4',
    title: 'Engagement letter — Helix Soft',
    meta: 'Documents · Review',
    type: 'Document',
    due: 'Today',
    href: '/documents/d1',
  },
];

export const DOCS: Doc[] = [
  {
    id: 'd1',
    name: 'Engagement letter — Helix Soft.pdf',
    kind: 'PDF',
    orgName: 'Helix Soft',
    updated: '03/08/2026',
    status: 'Review',
    linkedTo: 'Opportunity · Platform partnership',
    versions: [
      { version: 'v3', date: '03/08/2026', by: 'A. de Vries' },
      { version: 'v2', date: '28/07/2026', by: 'A. de Vries' },
      { version: 'v1', date: '12/07/2026', by: 'M. Jensen' },
    ],
  },
  {
    id: 'd2',
    name: 'NDA — Atelier Meridian.docx',
    kind: 'DOCX',
    orgName: 'Atelier Meridian',
    updated: '04/08/2026',
    status: 'Draft',
    linkedTo: 'Organization · Atelier Meridian',
    versions: [{ version: 'v1', date: '04/08/2026', by: 'L. Rossi' }],
  },
  {
    id: 'd3',
    name: 'Rate card — Nord Logistics.xlsx',
    kind: 'XLSX',
    orgName: 'Nord Logistics',
    updated: '02/08/2026',
    status: 'Shared',
    linkedTo: 'Organization · Nord Logistics',
    versions: [
      { version: 'v2', date: '02/08/2026', by: 'M. Jensen' },
      { version: 'v1', date: '15/06/2026', by: 'M. Jensen' },
    ],
  },
  {
    id: 'd4',
    name: 'MSA — Baltic Grid.pdf',
    kind: 'PDF',
    orgName: 'Baltic Grid',
    updated: '28/07/2026',
    status: 'Signed',
  },
];

export type Engagement = {
  id: string;
  name: string;
  orgName: string;
  stage: 'Kickoff' | 'Delivery' | 'At risk' | 'Closing' | 'Done';
  owner: string;
  health: 'Healthy' | 'Watch' | 'Risk';
  milestone: string;
};

export type Meeting = {
  id: string;
  title: string;
  when: string;
  where: string;
  orgName: string;
  attendees: number;
};

export type Thread = {
  id: string;
  subject: string;
  channel: 'Email' | 'Chat' | 'Portal';
  orgName: string;
  updated: string;
  status: 'Open' | 'Waiting' | 'Closed';
};

export type FormTemplate = {
  id: string;
  name: string;
  area: string;
  uses: number;
  status: 'Live' | 'Draft';
};

export type FinanceItem = {
  id: string;
  title: string;
  kind: 'Risk' | 'Rate card' | 'Invoice';
  amount: string;
  orgName: string;
  status: string;
};

export type Asset = {
  id: string;
  name: string;
  type: string;
  assignee: string;
  status: 'Assigned' | 'Pool' | 'Repair';
};

export type Campaign = {
  id: string;
  name: string;
  channel: string;
  status: 'Live' | 'Plan' | 'Done';
  reach: string;
};

export type Article = {
  id: string;
  title: string;
  topic: string;
  updated: string;
  status: 'Guide' | 'Policy';
};

export const ENGAGEMENTS: Engagement[] = [
  {
    id: 'e1',
    name: 'Platform rollout',
    orgName: 'Helix Soft',
    stage: 'Delivery',
    owner: 'P. Shah',
    health: 'Healthy',
    milestone: 'UAT 20/08',
  },
  {
    id: 'e2',
    name: 'Surge support',
    orgName: 'Nord Logistics',
    stage: 'At risk',
    owner: 'M. Jensen',
    health: 'Watch',
    milestone: 'Client update overdue',
  },
  {
    id: 'e3',
    name: 'Cloud advisory',
    orgName: 'Baltic Grid',
    stage: 'Kickoff',
    owner: 'K. Tamm',
    health: 'Healthy',
    milestone: 'Kickoff 12/08',
  },
  {
    id: 'e4',
    name: 'Brand system',
    orgName: 'Atelier Meridian',
    stage: 'Closing',
    owner: 'L. Rossi',
    health: 'Healthy',
    milestone: 'Handover pack',
  },
];

export const MEETINGS: Meeting[] = [
  {
    id: 'm1',
    title: 'Helix Soft weekly',
    when: 'Today · 14:30',
    where: 'Teams',
    orgName: 'Helix Soft',
    attendees: 6,
  },
  {
    id: 'm2',
    title: 'Talent intake — Meridian',
    when: 'Thu · 10:00',
    where: 'Milan office',
    orgName: 'Atelier Meridian',
    attendees: 4,
  },
  {
    id: 'm3',
    title: 'Nord Logistics risk review',
    when: 'Fri · 09:00',
    where: 'Zoom',
    orgName: 'Nord Logistics',
    attendees: 5,
  },
  {
    id: 'm4',
    title: 'Leadership cockpit',
    when: 'Mon · 09:30',
    where: 'HQ',
    orgName: 'Internal',
    attendees: 8,
  },
];

export const THREADS: Thread[] = [
  {
    id: 't1',
    subject: 'Proposal follow-up — Helix Soft',
    channel: 'Email',
    orgName: 'Helix Soft',
    updated: '1h ago',
    status: 'Open',
  },
  {
    id: 't2',
    subject: 'Interview invite — Jonas Berg',
    channel: 'Email',
    orgName: 'Helix Soft',
    updated: 'Yesterday',
    status: 'Waiting',
  },
  {
    id: 't3',
    subject: 'Portal comment — Baltic Grid MSA',
    channel: 'Portal',
    orgName: 'Baltic Grid',
    updated: '2d ago',
    status: 'Open',
  },
  {
    id: 't4',
    subject: 'Delivery standup notes',
    channel: 'Chat',
    orgName: 'Nord Logistics',
    updated: '3d ago',
    status: 'Closed',
  },
];

export const FORMS: FormTemplate[] = [
  { id: 'f1', name: 'Job intake', area: 'Talent', uses: 12, status: 'Live' },
  { id: 'f2', name: 'Client feedback', area: 'Delivery', uses: 4, status: 'Live' },
  { id: 'f3', name: 'Opportunity qualify', area: 'CRM', uses: 9, status: 'Live' },
  { id: 'f4', name: 'Exit interview', area: 'HR', uses: 0, status: 'Draft' },
];

export const FINANCE: FinanceItem[] = [
  {
    id: 'fi1',
    title: 'Budget overrun signal',
    kind: 'Risk',
    amount: '+12%',
    orgName: 'Nord Logistics',
    status: 'Risk',
  },
  {
    id: 'fi2',
    title: 'Rate card pending',
    kind: 'Rate card',
    amount: '€120/h',
    orgName: 'Helix Soft',
    status: 'Pending',
  },
  {
    id: 'fi3',
    title: 'Invoice INV-2041',
    kind: 'Invoice',
    amount: '€18.4k',
    orgName: 'Baltic Grid',
    status: 'Due',
  },
  {
    id: 'fi4',
    title: 'Invoice INV-2038',
    kind: 'Invoice',
    amount: '€29.1k',
    orgName: 'Helix Soft',
    status: 'Paid',
  },
];

export const ASSETS: Asset[] = [
  {
    id: 'as1',
    name: 'MacBook Pro 14',
    type: 'Laptop',
    assignee: 'Priya Shah',
    status: 'Assigned',
  },
  {
    id: 'as2',
    name: 'Adobe CC seat',
    type: 'Licence',
    assignee: 'Design pool',
    status: 'Pool',
  },
  {
    id: 'as3',
    name: 'iPhone 15',
    type: 'Phone',
    assignee: 'M. Jensen',
    status: 'Assigned',
  },
  {
    id: 'as4',
    name: 'Dell dock',
    type: 'Accessory',
    assignee: 'IT',
    status: 'Repair',
  },
];

export const CAMPAIGNS: Campaign[] = [
  {
    id: 'c1',
    name: 'Q3 talent brand series',
    channel: 'Content',
    status: 'Live',
    reach: '12.4k',
  },
  {
    id: 'c2',
    name: 'Partner webinar — Baltic',
    channel: 'Event',
    status: 'Plan',
    reach: '—',
  },
  {
    id: 'c3',
    name: 'Client newsletter Aug',
    channel: 'Email',
    status: 'Done',
    reach: '1.8k',
  },
];

export const ARTICLES: Article[] = [
  {
    id: 'k1',
    title: 'Proposal writing checklist',
    topic: 'Sales',
    updated: '12/06/2026',
    status: 'Guide',
  },
  {
    id: 'k2',
    title: 'Interview scorecard (human only)',
    topic: 'Talent',
    updated: '01/07/2026',
    status: 'Guide',
  },
  {
    id: 'k3',
    title: 'Data retention — EU defaults',
    topic: 'Compliance',
    updated: '20/07/2026',
    status: 'Policy',
  },
  {
    id: 'k4',
    title: 'Client update cadence',
    topic: 'Delivery',
    updated: '28/07/2026',
    status: 'Guide',
  },
];

export function orgById(id: string) {
  return ORGS.find((o) => o.id === id);
}

export function personById(id: string) {
  return PEOPLE.find((p) => p.id === id);
}

export function peopleForOrg(orgId: string) {
  return PEOPLE.filter((p) => p.orgId === orgId);
}

export function opportunityById(id: string) {
  return OPPORTUNITIES.find((o) => o.id === id);
}

export function jobById(id: string) {
  return JOBS.find((j) => j.id === id);
}

export function engagementById(id: string) {
  return ENGAGEMENTS.find((e) => e.id === id);
}

export function requestById(id: string) {
  return REQUESTS.find((r) => r.id === id);
}

export function applicationById(id: string) {
  return APPLICATIONS.find((a) => a.id === id);
}

export function orgIdByName(name: string) {
  return ORGS.find((o) => o.name === name)?.id;
}

/** Talent — interviews as first-class objects (workbook §6 / §9.3). */
export type Interview = {
  id: string;
  candidate: string;
  job: string;
  orgName: string;
  when: string;
  mode: 'On-site' | 'Video' | 'Phone';
  stage: 'Scheduled' | 'Confirmed' | 'Done' | 'No-show';
  interviewer: string;
};

export const INTERVIEWS: Interview[] = [
  {
    id: 'iv1',
    candidate: 'Sofia Lind',
    job: 'Senior Consultant',
    orgName: 'Helix Soft',
    when: 'Thu 14:00',
    mode: 'Video',
    stage: 'Confirmed',
    interviewer: 'R. Bakker',
  },
  {
    id: 'iv2',
    candidate: 'Tomáš Novák',
    job: 'Delivery Lead',
    orgName: 'Nord Logistics',
    when: 'Fri 10:30',
    mode: 'On-site',
    stage: 'Scheduled',
    interviewer: 'E. Holm',
  },
  {
    id: 'iv3',
    candidate: 'Sofia Lind',
    job: 'Senior Consultant',
    orgName: 'Helix Soft',
    when: 'Mon 09:00',
    mode: 'Video',
    stage: 'Done',
    interviewer: 'A. de Vries',
  },
  {
    id: 'iv4',
    candidate: 'Jonas Berg',
    job: 'Senior Consultant',
    orgName: 'Helix Soft',
    when: 'Tue 15:30',
    mode: 'Video',
    stage: 'Confirmed',
    interviewer: 'R. Bakker',
  },
  {
    id: 'iv5',
    candidate: 'Amira Haddad',
    job: 'Delivery Lead',
    orgName: 'Nord Logistics',
    when: 'Wed 11:00',
    mode: 'Phone',
    stage: 'Scheduled',
    interviewer: 'E. Holm',
  },
  {
    id: 'iv6',
    candidate: 'Tomáš Novák',
    job: 'UX Designer',
    orgName: 'Atelier Meridian',
    when: 'Thu 09:30',
    mode: 'On-site',
    stage: 'Scheduled',
    interviewer: 'L. Rossi',
  },
];

/** Sales — proposals as records (workbook §6.3). */
export type Proposal = {
  id: string;
  name: string;
  orgName: string;
  oppName: string;
  value: string;
  status: 'Draft' | 'In review' | 'Sent' | 'Accepted' | 'Declined';
  owner: string;
  due: string;
};

export const PROPOSALS: Proposal[] = [
  {
    id: 'pr1',
    name: 'Platform partnership v2',
    orgName: 'Helix Soft',
    oppName: 'Platform partnership',
    value: '€86k',
    status: 'In review',
    owner: 'A. de Vries',
    due: '12/08/2026',
  },
  {
    id: 'pr2',
    name: 'Surge team SOW',
    orgName: 'Nord Logistics',
    oppName: 'Surge team',
    value: '€54k',
    status: 'Sent',
    owner: 'M. Jensen',
    due: '08/08/2026',
  },
  {
    id: 'pr3',
    name: 'Cloud advisory outline',
    orgName: 'Baltic Grid',
    oppName: 'Cloud advisory',
    value: '€48k',
    status: 'Draft',
    owner: 'K. Tamm',
    due: '20/08/2026',
  },
];

/** Sales / ops — follow-ups as first-class (workbook §5.1 / §6). */
export type FollowUp = {
  id: string;
  title: string;
  related: string;
  relatedHref: string;
  due: string;
  owner: string;
  status: 'Open' | 'Waiting' | 'Done';
  channel: 'Call' | 'Email' | 'Meeting' | 'Task';
};

export const FOLLOW_UPS: FollowUp[] = [
  {
    id: 'fu1',
    title: 'Reply to proposal questions',
    related: 'Helix Soft · Platform partnership',
    relatedHref: '/opportunities/o1',
    due: 'Today',
    owner: 'A. de Vries',
    status: 'Open',
    channel: 'Email',
  },
  {
    id: 'fu2',
    title: 'Confirm buying committee',
    related: 'Nord Logistics · Surge team',
    relatedHref: '/opportunities/o2',
    due: 'Tomorrow',
    owner: 'M. Jensen',
    status: 'Waiting',
    channel: 'Call',
  },
  {
    id: 'fu3',
    title: 'Send interview confirmation',
    related: 'Sofia Lind · Senior Consultant',
    relatedHref: '/interviews',
    due: 'Today',
    owner: 'R. Bakker',
    status: 'Open',
    channel: 'Email',
  },
  {
    id: 'fu4',
    title: 'Check milestone update',
    related: 'Vista Health engagement',
    relatedHref: '/engagements',
    due: 'Fri',
    owner: 'E. Holm',
    status: 'Open',
    channel: 'Meeting',
  },
];

export function interviewById(id: string) {
  return INTERVIEWS.find((i) => i.id === id);
}

export function proposalById(id: string) {
  return PROPOSALS.find((p) => p.id === id);
}

export function docById(id: string) {
  return DOCS.find((d) => d.id === id);
}

export function followUpById(id: string) {
  return FOLLOW_UPS.find((f) => f.id === id);
}
