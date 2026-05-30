import { body, param, query } from "express-validator";

export const createAdminValidator = [
  body("firstName")
    .trim()
    .notEmpty()
    .withMessage("First name is required"),

  body("email")
    .isEmail()
    .withMessage("Valid email is required"),

];

export const loginValidator = [
  body("email")
    .isEmail()
    .withMessage("Valid email is required"),

  body("password")
    .notEmpty()
    .withMessage("Password is required")
];

export const createRoleValidator = [
  body("roleName")
    .trim()
    .notEmpty()
    .withMessage("Role name is required"),

  body("roleType")
    .isIn(["admin", "systemuser"])
    .withMessage("Role type must be either admin or systemuser"),

  body("permissions")
    .isArray({ min: 1 })
    .withMessage("Permissions must be a non-empty array"),

  body("permissions.*")
    .isString()
    .withMessage("Each permission must be a string")
];

export const createNurseValidator = [
  body("firstName").trim().notEmpty(),
  body("lastName").trim().notEmpty(),

  body("email")
    .isEmail()
    .withMessage("Valid email is required"),

  body("roleId")
    .isMongoId()
    .withMessage("Valid roleId is required"),

  body("state").optional().isString(),
  body("city").optional().isString()
];


export const updateUserStatusValidator = [
  body("userId")
    .isMongoId()
    .withMessage("Valid userId is required"),

  body("isActive")
    .isBoolean()
    .withMessage("isActive must be boolean")
];

export const updateUserValidator = [
  body("userId")
    .isMongoId()
    .withMessage("Valid userId is required"),

  body("firstName")
    .optional()
    .isString()
    .trim()
    .notEmpty(),

  body("lastName")
    .optional()
    .isString()
    .trim()
    .notEmpty(),

];

export const updatePasswordValidator = [
  body("userId")
    .isMongoId()
    .withMessage("Valid userId is required"),

  body("oldPassword")
    .isString()
    .notEmpty()
    .withMessage("Old password is required"),

  body("newPassword")
    .isLength({ min: 8 })
    .withMessage("Password must be at least 8 characters")
    .matches(/[A-Z]/)
    .withMessage("Password must contain at least one uppercase letter")
    .matches(/[a-z]/)
    .withMessage("Password must contain at least one lowercase letter")
    .matches(/[0-9]/)
    .withMessage("Password must contain at least one number")
    .matches(/[@$!%*?&#]/)
    .withMessage("Password must contain at least one special character")
];

export const dashboardCountValidator = [
  param("key")
    .isIn(["super", "admin", "nurse"])
    .withMessage("Invalid dashboard key"),
];

export const sendOtpValidator = [
  body("email")
    .isEmail()
    .withMessage("Valid email is required")
];

export const verifyOtpValidator = [
  body("email")
    .isEmail()
    .withMessage("Valid email is required"),

  body("otp")
    .isLength({ min: 6, max: 6 })
    .withMessage("Valid OTP is required")
];

export const updatePasswordByEmailValidator = [
  body("email")
    .isEmail()
    .withMessage("Valid email is required"),

  body("newPassword")
    .isLength({ min: 8 })
    .withMessage("Password must be at least 8 characters")
    .matches(/[A-Z]/)
    .withMessage("Password must contain at least one uppercase letter")
    .matches(/[a-z]/)
    .withMessage("Password must contain at least one lowercase letter")
    .matches(/[0-9]/)
    .withMessage("Password must contain at least one number")
    .matches(/[@$!%*?&#]/)
    .withMessage("Password must contain at least one special character"),
];

export const deleteNurseValidator = [
  body("userId")
    .isMongoId()
    .withMessage("Valid nurse userId is required")
];

export const bulkUploadNurseValidator = [
  body("file")
    .custom((_value, { req }) => {
      if (!req.files || !req.files.file) {
        throw new Error("Excel file is required");
      }
      return true;
    })
];

export const listRolesValidator = [
  query("roleType")
    .optional()
    .isIn(["admin", "systemuser", "superadmin"])
    .withMessage("Invalid roleType")
];