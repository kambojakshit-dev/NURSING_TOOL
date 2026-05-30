import { Router } from "express";
import { FaqController } from "./FaqController";
import {
    createFaqValidator, updateFaqValidator, getFaqByIdValidator,
    deleteFaqValidator
} from "./validators/faq.validator";
import { validateRequest } from "../../middleware/validateRequest";
import { authMiddleware } from "../../middleware/auth.middleware";

const faqRouter = Router();
const controller = new FaqController();

faqRouter.post(
    "/create",
    authMiddleware,
    createFaqValidator,
    validateRequest,
    controller.createFaq
);

faqRouter.get(
    "/list",
    authMiddleware,
    controller.listFaq
);

faqRouter.put(
    "/update",
    authMiddleware,
    updateFaqValidator,
    validateRequest,
    controller.updateFaq
);

faqRouter.get(
    "/:faqId",
    authMiddleware,
    getFaqByIdValidator,
    validateRequest,
    controller.getFaqById
);

faqRouter.delete(
    "/:faqId",
    authMiddleware,
    deleteFaqValidator,
    validateRequest,
    controller.deleteFaq
);
export default faqRouter;