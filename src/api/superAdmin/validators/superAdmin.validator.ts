import { body, param } from "express-validator";

export const createSuperAdminValidator = [
  body("name")
    .isString()
    .notEmpty(),

  body("email")
    .isEmail()
];

export const superAdminLoginValidator = [
  body("email").isEmail(),
  body("password").isString().notEmpty()
];

export const deactivateAdminValidator = [
  body("adminId")
    .isMongoId()
    .withMessage("Valid adminId is required"),
];

export const activateAdminValidator = [
  body("adminId")
    .isMongoId()
    .withMessage("Valid adminId is required"),
];

export const createRoleValidator = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Role name is required"),

  body("roleType")
    .isIn(["admin", "systemuser", "superadmin"])
    .withMessage("Invalid role type"),

  body("permissions")
    .isArray()
    .withMessage("Permissions must be an array"),

  body("permissions.*")
    .isMongoId()
    .withMessage("Invalid permission id")
];

export const getRoleByIdValidator = [
  param("roleId")
    .isMongoId()
    .withMessage("Invalid role id")
];

export const updateRoleValidator = [
  param("roleId")
    .isMongoId()
    .withMessage("Invalid role id"),

  body("name")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Role name cannot be empty"),

  body("permissions")
    .optional()
    .isArray()
    .withMessage("Permissions must be an array"),

  body("permissions.*")
    .optional()
    .isMongoId()
    .withMessage("Invalid permission id")
];
export const deleteRoleValidator = [
  param("roleId")
    .isMongoId()
    .withMessage("Invalid role id")
];

export const deactivateRoleValidator = [
  param("roleId")
    .isMongoId()
    .withMessage("Invalid role id")
];

export const inviteSuperAdminValidator = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Name is required"),

  body("email")
    .isEmail()
    .withMessage("Valid email is required"),

  body("roleIds")
    .isMongoId()
    .withMessage("Valid role id is required")
];