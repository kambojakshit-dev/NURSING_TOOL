import { body } from "express-validator";

export const sendContactRequestValidator = [
  body("subject").trim().notEmpty(),
  body("message").notEmpty()
];