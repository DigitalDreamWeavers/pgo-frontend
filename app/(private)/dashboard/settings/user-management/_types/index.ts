import { DEPARTMENTS } from "@/lib/constants";
import { User as SharedUser, RoleType as SharedRoleType } from "@/types/user";

export type RoleType = SharedRoleType;
export type DepartmentType = typeof DEPARTMENTS[number];

export type User = SharedUser;

export type RoleFilter = "all" | RoleType;
