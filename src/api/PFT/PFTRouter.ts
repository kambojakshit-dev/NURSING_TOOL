import { Router } from "express";
import { authMiddleware } from "../../middleware/auth.middleware";
import { PFTController } from "./PFTController";
import { PFTService } from "./PFTService";

const PFTRouter = Router();

const pftService = new PFTService();
const controller = new PFTController(pftService);

PFTRouter.post(
  "/admin/create",
  authMiddleware,
  controller.createPFTAdmin
);

// onboard clinician/physician/orderphysician
PFTRouter.post(
  "/user/create",
  authMiddleware,
  controller.createPFTUser
);

//  get users by role
PFTRouter.get(
  "/user/get",
  authMiddleware,
  controller.getPFTUserList
);

PFTRouter.get(
  "/admin/details/:userId",
  authMiddleware,
  controller.getPFTUserDetails
);

PFTRouter.put(
  "/admin/update-status/:userId",
  authMiddleware,
  controller.updatePFTUserStatus
);

PFTRouter.put(
  "/admin/edit/:userId",
  authMiddleware,
  controller.editPFTUser
);

PFTRouter.delete(
  "/admin/delete/:userId",
  authMiddleware,
  controller.deletePFTUser
);

PFTRouter.get(
  "/admin/dashboard-analytics",
  authMiddleware,
  controller.getDashboardAnalytics
);
export default PFTRouter;