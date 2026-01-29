export const DEPARTMENTS = [
    "IT",
    "Receiving",
    "Barangay Affairs",
    "Financial Assistance",
    "Use of Facilities",
    "Appointment Meeting",
    "Use of Vehicle",
    "Other Request",
] as const;

export const ROLES = [
    { value: "super admin", label: "Super Admin (IT)" },
    { value: "admin", label: "Admin" },
    { value: "user", label: "User" },
] as const;

export type Department = typeof DEPARTMENTS[number];
export type Role = typeof ROLES[number]["value"];
