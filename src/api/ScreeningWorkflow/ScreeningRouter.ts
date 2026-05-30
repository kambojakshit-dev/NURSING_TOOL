import { Router } from "express";
import { authMiddleware } from "../../middleware/auth.middleware";
import { ScreeningService } from "./ScreeningService";
import { ScreeningController } from "./ScreeningController";
 

const screeningRouter = Router();

const pftService = new ScreeningService();
const controller = new ScreeningController(pftService);
screeningRouter.get(
  "/dashboard-stats",
  authMiddleware,
  controller.getDashboardStats
);
screeningRouter.get(
  "/user-activity-logs",
  authMiddleware,
  controller.getUserActivityLogs
);
screeningRouter.post(
  "/user/create",
  authMiddleware,
  controller.createScreeningUser
);
screeningRouter.put(
    "/user/update/:userId",
    authMiddleware,
    controller.updateScreeningUser
);
screeningRouter.get(
    "/user/list",
    authMiddleware,
    controller.getScreeningUser
)
screeningRouter.delete(
    "/user/delete/:userId",
    authMiddleware,
    controller.deleteScreeningUser
)
screeningRouter.get(
    "/workflow/list",
    authMiddleware,
    controller.getScreeningWorkflowList
)
screeningRouter.post(
    "/workflow/create",
    authMiddleware,
    controller.createScreeningWorkflow
)
screeningRouter.put(
    "/workflow/update/:id",
    authMiddleware,
    controller.updateWorkflowAssignement
)
screeningRouter.put(
    "/workflow/assign",
    authMiddleware,
    controller.updateWorkFlowAssignement
)
screeningRouter.delete(
    "/workflow/delete/:id",
    authMiddleware,
    controller.deleteScreeningWorkflow
)
 
export default screeningRouter;