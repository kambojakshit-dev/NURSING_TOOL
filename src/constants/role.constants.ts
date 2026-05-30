import { RoleType } from "../enums/RoleTypes";

export const ROLE_NAME_MAP: Record<RoleType, string> = {
    [RoleType.SYSTEM_ADMIN]: "System Admin",
    [RoleType.SYSTEM_USER]: "Nurse",
};
