import { Router } from "express";
import { ContactRequestController } from "./ContactRequestController";
import { authMiddleware } from "../../middleware/auth.middleware";
import { validateRequest } from "../../middleware/validateRequest";
import { sendContactRequestValidator } from "./validators/contactRequest.validator";
import { encryptResponseMiddleware } from "../../middleware/encryptResponse.middleware";

const router = Router();
const controller = new ContactRequestController();

// nurse → admin
router.post(
  "/send",
  authMiddleware,
  sendContactRequestValidator,
  validateRequest,
  controller.sendMessage
);

// admin → list
router.get(
  "/list",
  authMiddleware,
  controller.listRequests,
  encryptResponseMiddleware
);

export default router;