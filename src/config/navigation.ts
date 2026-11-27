// src/config/navigation.ts
//
// The sidebar menu for every role lives here. Adding a page to a role's menu
// is one line in this file — no per-role sidebar component needed.
import type { LucideIcon } from "lucide-react";
import {
  Clipboard,
  DollarSign,
  FileText,
  Landmark,
  LayoutDashboard,
  ListFilter,
  PersonStanding,
  Users,
  UploadCloud,
  User2,
  ClipboardList,
} from "lucide-react";
import type { UserRole } from "@/types/auth";

export interface NavLink {
  title: string;
  url: string;
}

export interface NavItem extends NavLink {
  icon: LucideIcon;
  /** true = highlight only on this exact path (not on sub-paths). */
  exact?: boolean;
  /** Renders the item as a collapsible group of sub-links. */
  children?: NavLink[];
}

export interface RoleNav {
  /** Shown as the sidebar group label and on the dashboard. */
  label: string;
  /** Where "Profile" in the top-bar menu goes. */
  profilePath: string;
  items: NavItem[];
}

const dashboard: NavItem = {
  title: "Dashboard",
  url: "/dashboard",
  icon: LayoutDashboard,
  exact: true,
};

// BANK accounts are records only — they never log in, so they have no menu.
export const ROLE_NAV: Partial<Record<UserRole, RoleNav>> = {
  ADMIN: {
    label: "Admin",
    profilePath: "/profile",
    items: [
      dashboard,
      { title: "Donors", url: "/donors", icon: Users },
      { title: "Centers", url: "/centers", icon: Users },
      { title: "Banks", url: "/banks", icon: Landmark },
      { title: "Donor Requests", url: "/admin/donor-requests", icon: Users },
      { title: "Document Requests", url: "/admin/document-requests", icon: FileText },
      { title: "Asssigned requests", url: "/admin/donor-requests-assignment", icon: ListFilter },
      { title: "Invoices", url: "/admin/bills-invoices", icon: DollarSign },
      { title: "SubAgent Donors", url: "/admin/donors-by-subagent", icon: Users },
      { title: "Policy Payments", url: "/admin/policy-payments", icon: DollarSign },
      { title: "Document Uploads", url: "/admin/document-uploads", icon: UploadCloud },
      {
        title: "InHouse",
        url: "/inhouse-members",
        icon: Users,
        children: [
          { title: "Members", url: "/inhouse-members" },
          { title: "Assign Sub-Agents", url: "/inhouse-members/assign-sub-agents" },
        ],
      },
    ],
  },

  CENTER: {
    label: "Center",
    profilePath: "/center/profile",
    items: [
      dashboard,
      { title: "Donor Requests", url: "/center/donor-requests", icon: Clipboard },
      { title: "Document Requests", url: "/center/document-requests", icon: FileText },
      { title: "Donors", url: "/center/donors", icon: Users },
      { title: "Document Uploads", url: "/center/document-uploads", icon: UploadCloud },
      { title: "Invoices", url: "/center/bills-invoices", icon: DollarSign },
    ],
  },

  AGENT: {
    label: "Agent",
    profilePath: "/agent/profile",
    items: [
      dashboard,
      { title: "SubAgents", url: "/agent/sub-agents", icon: PersonStanding, exact: true },
      { title: "SubAgent Donors", url: "/agent/donors-by-subagent", icon: User2, exact: true },
    ],
  },

  SUB_AGENT: {
    label: "Sub-Agent",
    profilePath: "/sub-agent/profile",
    items: [
      dashboard,
      { title: "Requests", url: "/sub-agent/donor-requests", icon: ClipboardList },
      { title: "Donors", url: "/sub-agent/donors", icon: Users },
      { title: "Account List", url: "/sub-agent/account-details/list", icon: DollarSign },
    ],
  },
};
