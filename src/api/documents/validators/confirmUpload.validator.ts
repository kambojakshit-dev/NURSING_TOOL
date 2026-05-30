import { body } from "express-validator";

export const confirmUploadValidator = [

  body("uploadId")
    .isString()
    .notEmpty()
    .withMessage("uploadId is required"),

  body("action")
    .isIn(["MERGE", "CREATE_NEW", "REJECT"])
    .withMessage("Invalid action"),

  body("targetDocId")
    .optional()
    .isString()
    .withMessage("targetDocId must be string")
];