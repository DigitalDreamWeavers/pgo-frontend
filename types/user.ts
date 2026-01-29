import { ROLES } from "@/lib/constants";

export type RoleType = typeof ROLES[number]["value"];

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
    sms_credits?: number;
}
