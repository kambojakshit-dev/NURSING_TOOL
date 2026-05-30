import { body,param } from "express-validator";

export const createFaqValidator = [
  body("faq")
    .trim()
    .notEmpty()
    .withMessage("FAQ question is required"),

  body("answer")
    .notEmpty()
    .withMessage("FAQ answer is required")
];

export const updateFaqValidator = [
  body("faqId")
    .isMongoId()
    .withMessage("Invalid faqId"),

  body("faq")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("FAQ cannot be empty"),

  body("answer")
    .optional()
    .notEmpty()
    .withMessage("Answer cannot be empty")
];

export const getFaqByIdValidator = [
  param("faqId")
    .isMongoId()
    .withMessage("Invalid faqId")
];

export const deleteFaqValidator = [
  param("faqId")
    .isMongoId()
    .withMessage("Invalid faqId")
];