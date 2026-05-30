import { body, param, query } from "express-validator";
import { Types } from "mongoose";
import { DocumentStatus } from "../../../enums/DocumentStatus";

export const uploadDocumentValidator = [];

export const getDocumentByIdValidator = [
  param("documentId")
    .isMongoId()
    .withMessage("Valid documentId is required")
];

export const generateReportValidator = [
  body("documentId")
    .custom((value: unknown) =>
      typeof value === "string" && Types.ObjectId.isValid(value)
    )
    .withMessage("Invalid documentId"),

  body("subDocumentIds")
    .isArray({ min: 1 })
    .withMessage("subDocumentIds must be a non-empty array"),

  body("subDocumentIds.*")
    .custom((value: unknown) =>
      typeof value === "string" && Types.ObjectId.isValid(value)
    )
    .withMessage("Invalid subDocumentId")
];

export const getNurseDocumentCountValidator = [
  body("nurseId")
    .notEmpty()
    .withMessage("nurseId is required")
    .isMongoId()
    .withMessage("Invalid nurseId format"),
];

export const updatePatientDetailsValidator = [
  body("documentId")
    .notEmpty()
    .withMessage("documentId is required")
    .isMongoId()
    .withMessage("Invalid documentId"),

  body("patientName")
    .optional({ nullable: true })
    .isString()
    .trim(),

  body("patientGender")
    .optional({ nullable: true })
    .isIn(["male", "female", "other"])
    .withMessage("Invalid patientGender"),

  body("patientDOB")
    .optional({ nullable: true })
    .isString(),

  body("patientAge")
    .optional({ nullable: true })
    .isInt({ min: 0 })
    .withMessage("patientAge must be a positive number"),
];

export const deleteSubDocumentValidator = [
  param("subDocumentId")
    .custom((value: unknown) =>
      typeof value === "string" && Types.ObjectId.isValid(value)
    )
    .withMessage("Invalid subDocumentId"),
];

export const listDocumentsValidator = [
  query("status")
    .optional()
    .isIn([DocumentStatus.DRAFT, DocumentStatus.COMPLETE])
    .withMessage("Invalid status filter"),

  query("page")
    .optional()
    .isInt({ min: 1 })
    .withMessage("page must be >= 1"),

  query("limit")
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage("limit must be between 1 and 100")
];

export const listAdminDocumentLogsValidator = [
  query("status")
    .optional()
    .isIn(Object.values(DocumentStatus))
    .withMessage("Invalid document status")
];

export const getSignedUrlValidator = [
  body("s3Key")
    .isString()
    .notEmpty()
    .withMessage("s3Key is required")
];

export const downloadDocumentValidator = [
  body("s3Key")
    .isString()
    .notEmpty()
    .withMessage("s3Key is required")
];