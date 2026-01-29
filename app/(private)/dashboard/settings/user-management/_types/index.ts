import { ROLES, DEPARTMENTS } from "@/lib/constants";

export type RoleType = typeof ROLES[number]["value"];
export type DepartmentType = typeof DEPARTMENTS[number];

export interface User {
    id: string | number;
    email: string;
    first_name: string;
    last_name: string;
    middle_name?: string;
    role: RoleType;
    department: string;
    position?: string;
    status?: string;
}

export type RoleFilter = "all" | RoleType;
