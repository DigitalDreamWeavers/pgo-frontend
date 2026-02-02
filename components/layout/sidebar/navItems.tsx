
import { NavItem } from "./types";
import {
  LayoutDashboard,
  Gauge,
  Inbox,
  Send,
  List,
  MessageSquare,
  Building,
  FileEdit,
  HeartHandshake,
  Settings as SettingsIcon,
} from "lucide-react";

export const defaultNavItems: NavItem[] = [
  {
    name: "Dashboard",
    href: "/dashboard",
    category: "My Workspace",
    icon: <LayoutDashboard size={20} />,
  },
  {
    name: "Personal KPI",
    href: "/dashboard/personal-kpi",
    category: "My Workspace",
    icon: <Gauge size={20} />,
  },
  {
    name: "Incoming",
    href: "/dashboard",
    category: "Department",
    icon: <Inbox size={20} />,
    submenu: [
      { name: "Receiving", href: "/dashboard/receiving" },
      { name: "Barangay Affairs", href: "/dashboard/barangay-affairs" },
      { name: "Financial Assistance", href: "/dashboard/financial-assistance" },
      { name: "Use of Facilities", href: "/dashboard/use-of-facilities" },
      { name: "Use of Vehicle", href: "/dashboard/use-of-vehicle" },
      { name: "Appointment Meeting", href: "/dashboard/appointment-meeting" },
      { name: "Other Request", href: "/dashboard/other-request" },
    ],
  },
  {
    name: "Social Services",
    href: "/dashboard/social-services",
    category: "Department",
    icon: <HeartHandshake size={20} />,
  },
  {
    name: "Outgoing",
    href: "/dashboard/outgoing",
    category: "Department",
    icon: <Send size={20} />,
    submenu: [
      { name: "Legal Docs", href: "/dashboard/outgoing/legal-docs" },
      { name: "Memo", href: "/dashboard/outgoing/memo" },
      { name: "Fuel Requests", href: "/dashboard/outgoing/fuel-requests" },
    ],
  },
  {
    name: "ORM",
    category: "Department",
    icon: <MessageSquare size={20} />,
    submenu: [
      { name: "FB Pages", href: "/dashboard/fb-pages" },
      { name: "Contact", href: "/dashboard/contact" },
      { name: "E-Concern", href: "/dashboard/econcern" },
    ],
  },
  {
    name: "Queue", disabled: true,
    href: "/dashboard/queue",
    category: "Department",
    icon: <List size={20} />,
  },
  { name: "Offices", category: "Cross Department", disabled: true, icon: <Building size={20} /> },
  {
    name: "CMS",
    href: "/dashboard/cms",
    category: "Control Panel",
    icon: <FileEdit size={20} />,
  },
  {
    name: "Settings",
    category: "Control Panel",
    icon: <SettingsIcon size={20} />,
    submenu: [
      { name: "User Management", href: "/dashboard/settings/user-management" },
    ],
  },
];