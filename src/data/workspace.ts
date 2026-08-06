import type { Role } from "@/lib/nav";

export const TENANT = {
  name: "ATCON",
  plan: "global",
  domain: "atconglobal.com",
  industry: "IT services, consulting & talent",
  region: "EU (Netherlands)",
  dataResidency: "West Europe",
  terminology: {
    engagement: "Engagement",
    opportunity: "Opportunity",
    person: "Person",
  },
};

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: Role;
  title: string;
  team: string;
  status: "online" | "away" | "offline";
}

export const TEAM: TeamMember[] = [
  { id: "u-1", name: "Arup Biswas", email: "arup.biswas@atconglobal.com", role: "leadership", title: "Founder & CEO", team: "Leadership", status: "online" },
  { id: "u-2", name: "Sanne de Vries", email: "sanne.devries@atconglobal.com", role: "delivery", title: "Head of Delivery", team: "Delivery", status: "online" },
  { id: "u-3", name: "Milan Kovač", email: "milan.kovac@atconglobal.com", role: "sales", title: "Client Partner", team: "Revenue", status: "away" },
  { id: "u-4", name: "Priya Nair", email: "priya.nair@atconglobal.com", role: "recruiter", title: "Lead Recruiter", team: "Talent", status: "online" },
  { id: "u-5", name: "Tomas Berg", email: "tomas.berg@atconglobal.com", role: "delivery", title: "Delivery Manager", team: "Delivery", status: "offline" },
  { id: "u-6", name: "Femke Jansen", email: "femke.jansen@atconglobal.com", role: "finance", title: "Finance Lead", team: "Finance", status: "online" },
  { id: "u-7", name: "Deepak Rao", email: "deepak.rao@atconglobal.com", role: "employee", title: "Senior Consultant", team: "Delivery", status: "online" },
  { id: "u-8", name: "Lotte Smit", email: "lotte.smit@atconglobal.com", role: "hr", title: "People Operations", team: "People", status: "away" },
  { id: "u-9", name: "Nikhil Menon", email: "nikhil.menon@atconglobal.com", role: "marketing", title: "Marketing Manager", team: "Marketing", status: "offline" },
  { id: "u-10", name: "Eva Larsen", email: "eva.larsen@atconglobal.com", role: "manager", title: "Engineering Manager", team: "Delivery", status: "online" },
  { id: "u-11", name: "Rahul Shetty", email: "rahul.shetty@atconglobal.com", role: "recruiter", title: "Recruiter", team: "Talent", status: "online" },
  { id: "u-12", name: "Julia Wolters", email: "julia.wolters@atconglobal.com", role: "admin", title: "Platform Admin", team: "Operations", status: "away" },
];

export const CURRENT_USER = TEAM[0];

export function member(name: string): TeamMember | undefined {
  return TEAM.find((m) => m.name === name);
}

export const TEAM_NAMES = TEAM.map((t) => t.name);
