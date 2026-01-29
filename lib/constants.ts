export const DEPARTMENTS = [
    "Receiving",
    "Governor's Office",
    "Barangay Affairs",
    "Accounting",
    "HR",
    "General Services",
    "Financial Assistance",
    "Use Of Facilities",
    "Appointment Meeting",
    "Use of Vehicle Ambulance",
    "Other Request"
] as const;

export const ROLES = [
    { value: "super admin", label: "Super Admin (IT)" },
    { value: "admin", label: "Admin" },
    { value: "user", label: "User" },
] as const;

export type Department = typeof DEPARTMENTS[number];
export type Role = typeof ROLES[number]["value"];

export const DOCUMENT_STATUSES = [
    "pending",
    "on process",
    "served",
    "for releasing",
    "approved",
    "disapproved",
] as const;

export type DocumentStatus = typeof DOCUMENT_STATUSES[number];

export const PRIORITY_OPTIONS = [
    "low",
    "medium",
    "high",
] as const;

export type Priority = typeof PRIORITY_OPTIONS[number];
