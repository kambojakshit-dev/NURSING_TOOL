import { Router } from "express";
import {
  createAdminValidator, loginValidator, createRoleValidator, createNurseValidator,
  updateUserStatusValidator, updateUserValidator, updatePasswordValidator,
  dashboardCountValidator, sendOtpValidator, verifyOtpValidator,
   updatePasswordByEmailValidator, deleteNurseValidator, bulkUploadNurseValidator,
   listRolesValidator
} from "./validators/user.validator";
import { validateRequest } from "../../middleware/validateRequest";
import { UserController } from "./UserController";
import { encryptResponseMiddleware } from "../../middleware/encryptResponse.middleware";
import { authMiddleware } from "../../middleware/auth.middleware";

const UserRouter = Router();
const userController = new UserController();

UserRouter.post("/create", createAdminValidator,
  validateRequest, userController.createUser);

UserRouter.post(
  "/login",
  loginValidator,
  validateRequest,
  userController.login,
  encryptResponseMiddleware
);

UserRouter.post(
  "/create-nurse",
  authMiddleware,
  createNurseValidator,
  validateRequest,
  userController.createNurse
);


UserRouter.get(
  "/roles",
  listRolesValidator,
  validateRequest,
  userController.listRoles,
);

UserRouter.get(
  "/profile-details",
  authMiddleware,
  userController.getMyProfile,
  // encryptResponseMiddleware
);

UserRouter.get(
  "/list",
  authMiddleware,
  userController.listUsers,
  encryptResponseMiddleware
);

UserRouter.patch(
  "/update-status",
  authMiddleware,
  updateUserStatusValidator,
  validateRequest,
  userController.updateUserStatus
);

UserRouter.patch(
  "/update",
  authMiddleware,
  updateUserValidator,
  validateRequest,
  userController.updateUser
);

UserRouter.patch(
  "/update-password",
  authMiddleware,
  updatePasswordValidator,
  validateRequest,
  userController.updateUserPassword
);

UserRouter.get(
  "/dashboard-count/:key",
    authMiddleware,
  dashboardCountValidator,
  validateRequest,
  userController.getDashboardCounts
);

UserRouter.post(
  "/send-otp",
  sendOtpValidator,
  validateRequest,
  userController.sendOtp
);

UserRouter.post(
  "/verify-otp",
  verifyOtpValidator,
  validateRequest,
  userController.verifyOtp
);

UserRouter.post(
  "/update-password-by-email",
  updatePasswordByEmailValidator,
  validateRequest,
  userController.updatePasswordByEmail
);


UserRouter.patch(
  "/delete-nurse",
  authMiddleware,
  deleteNurseValidator,
  validateRequest,
  userController.deleteNurse
);



UserRouter.post(
  "/bulk-upload-nurse",
  authMiddleware,
  bulkUploadNurseValidator,
  validateRequest,
  userController.bulkUploadNurses
);



export default UserRouter;
