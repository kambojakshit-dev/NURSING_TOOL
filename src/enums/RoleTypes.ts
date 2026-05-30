export enum RoleType {
    SYSTEM_ADMIN = "SYSTEM_ADMIN",
    SYSTEM_USER = "SYSTEM_USER",
}
export const ROLE_TYPE_DB_MAP: Record<RoleType, "admin" | "systemuser"> = {
  [RoleType.SYSTEM_ADMIN]: "admin",
  [RoleType.SYSTEM_USER]: "systemuser",
};
