import crypto from "crypto";

export const generatePermissionIdentifier = (): string => {
  return crypto.randomBytes(16).toString("hex");
};