import React from "react";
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
    href: "/dashboard/incoming",
    category: "Department",
    icon: <Inbox size={20} />,
    submenu: [
      { name: "Receiving", href: "/dashboard/incoming/receiving" },
      { name: "Barangay Affairs", href: "/dashboard/incoming/barangay-affairs" },
      { name: "Financial Assistance", href: "/dashboard/incoming/financial-assistance" },
      { name: "Use of Facilities", href: "/dashboard/incoming/use-of-facilities" },
      { name: "Appointment Meeting", href: "/dashboard/incoming/appointment-meeting" },
      { name: "Other Request", href: "/dashboard/incoming/other-request" },
      { name: "Use of Vehicle", href: "/dashboard/incoming/use-of-vehicle" },
    ],
  },
  {
    name: "Social Services",
    href: "/dashboard/incoming/social-service",
    category: "Department",
    icon: <HeartHandshake size={20} />,
  },
  {
    name: "Outgoing",
    href: "/dashboard/outgoing",
    category: "Department",
    icon: <Send size={20} />,
  },
  {
    name: "Queue",
    href: "/dashboard/queue",
    category: "Department",
    icon: <List size={20} />,
  },
  {
    name: "ORM",
    category: "Department",
    icon: <MessageSquare size={20} />,
    submenu: [
      { name: "FB Pages", href: "/dashboard/orm/fb-pages" },
      { name: "Contact", href: "/dashboard/orm/contact" },
      { name: "E-Concern", href: "/dashboard/orm/econcern" },
    ],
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