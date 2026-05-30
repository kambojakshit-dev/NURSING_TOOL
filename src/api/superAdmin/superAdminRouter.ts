import { Router } from "express";
import { SuperAdminRepository } from "../superAdmin/SuperAdminRepositry";
import { SuperAdminService } from "../superAdmin/SuperAdminService";
import { SuperAdminController } from "../superAdmin/SuperAdminController";
import { activateAdminValidator, createRoleValidator, createSuperAdminValidator, deactivateAdminValidator, deactivateRoleValidator, deleteRoleValidator, getRoleByIdValidator, inviteSuperAdminValidator, superAdminLoginValidator, updateRoleValidator } from "../superAdmin/validators/superAdmin.validator";
import { validateRequest } from "../../middleware/validateRequest";
import { EmailService } from "../../commanService/Email/EmailService";
import { encryptResponseMiddleware } from "../../middleware/encryptResponse.middleware";
import { authMiddleware } from "../../middleware/auth.middleware";

const SuperAdminRouter = Router();

const repo = new SuperAdminRepository();
const emailService = new EmailService();
const service = new SuperAdminService(repo, emailService);
const controller = new SuperAdminController(service);

SuperAdminRouter.post(
  "/invite",
  authMiddleware,
  inviteSuperAdminValidator,
  validateRequest,
  controller.inviteSuperAdmin
);

SuperAdminRouter.post(
  "/login",
  superAdminLoginValidator,
  validateRequest,
  controller.login,
  encryptResponseMiddleware
);

SuperAdminRouter.post(
  "/deactivate-admin-user",
  authMiddleware,
  deactivateAdminValidator,
  validateRequest,
  controller.deactivateAdminAndNurses
);

SuperAdminRouter.post(
  "/activate-admin-user",
  authMiddleware,
  activateAdminValidator,
  validateRequest,
  controller.activateAdmin
);

SuperAdminRouter.get(
  "/superadmin-roles",
  authMiddleware,
  controller.listSuperAdminRoles
);

SuperAdminRouter.get(
  "/permissions",
  authMiddleware,
  controller.listAllPermissions
);

SuperAdminRouter.post(
  "/create-role",
  authMiddleware,
  createRoleValidator,
  validateRequest,
  controller.createRole
);

SuperAdminRouter.get(
  "/role/:roleId",
  authMiddleware,
  getRoleByIdValidator,
  validateRequest,
  controller.getRoleById
);

SuperAdminRouter.put(
  "/role/:roleId",
  authMiddleware,
  updateRoleValidator,
  validateRequest,
  controller.updateRole
);

SuperAdminRouter.delete(
  "/role/:roleId",
  authMiddleware,
  deleteRoleValidator,
  validateRequest,
  controller.deleteRole
);

SuperAdminRouter.put(
  "/role/:roleId/deactivate",
  authMiddleware,
  deactivateRoleValidator,
  validateRequest,
  controller.deactivateRole
);

SuperAdminRouter.get(
  "/my-routes",
  authMiddleware,
  controller.getMyRoutes
);

SuperAdminRouter.get(
  "/list",
  authMiddleware,
  controller.listSuperAdmins
);

SuperAdminRouter.get(
  "/count",
  authMiddleware,
  controller.getSuperAdminCount
);

SuperAdminRouter.put(
  "/:superAdminId/activate",
  authMiddleware,
  controller.activateSuperAdmin
);

SuperAdminRouter.put(
  "/:superAdminId/deactivate",
  authMiddleware,
  controller.deactivateSuperAdmin
);

SuperAdminRouter.get(
  "/:superAdminId",
  authMiddleware,
  controller.getSuperAdminById
);

SuperAdminRouter.put(
  "/:superAdminId",
  authMiddleware,
  controller.updateSuperAdmin
);



export default SuperAdminRouter;
