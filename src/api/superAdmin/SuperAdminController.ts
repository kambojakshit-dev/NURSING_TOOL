import { Request, Response, NextFunction } from "express";
import { SuperAdminService } from "../superAdmin/SuperAdminService";
import { handleServiceResponse } from "../../commanService/responseHandler/HandlerServiceResponse";
import { env } from "../../config/env";
import { AuthRequest } from "../../middleware/auth.middleware";

export class SuperAdminController {
  constructor(
    private readonly superAdminService: SuperAdminService
  ) { }

  inviteSuperAdmin = async (
    req: AuthRequest,
    res: Response
  ): Promise<void> => {

    const { name, email, roleIds, isActive } = req.body;

    const invitedBySuperAdminId = req.user?.userId;

    const serviceResponse =
      await this.superAdminService.inviteSuperAdmin({
        name,
        email,
        roleIds,
        isActive,
        invitedBySuperAdminId
      });

    handleServiceResponse(serviceResponse, res);
  };

  login = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    const { email, password } = req.body;

    const serviceResponse =
      await this.superAdminService.login(email, password);

    if (!serviceResponse.success || !serviceResponse.responseObject) {
      handleServiceResponse(serviceResponse, res);
      return;
    }

    const { tokens, user } = serviceResponse.responseObject;
    const isProd = env.NODE_ENV === "production";

    res.cookie("accessToken", tokens.accessToken, {
      httpOnly: true,
      secure: isProd,
      sameSite: isProd ? "none" : "lax",
      maxAge: tokens.expiresIn * 1000
    });

    res.cookie("refreshToken", tokens.refreshToken, {
      httpOnly: true,
      secure: isProd,
      sameSite: isProd ? "none" : "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000
    });

    handleServiceResponse(
      {
        ...serviceResponse,
        responseObject: { user }
      },
      res,
      next
    );
  };

  deactivateAdminAndNurses = async (
    req: AuthRequest,
    res: Response
  ): Promise<void> => {
    const { adminId } = req.body;

    const superAdminId = req.user!.userId;

    const serviceResponse =
      await this.superAdminService.deactivateAdminAndNurses({
        adminId,
        superAdminId,
      });

    handleServiceResponse(serviceResponse, res);
  };


  activateAdmin = async (
    req: AuthRequest,
    res: Response
  ): Promise<void> => {
    const { adminId } = req.body;
    const superAdminId = req.user!.userId;

    const serviceResponse =
      await this.superAdminService.activateAdmin({
        adminId,
        superAdminId,
      });

    handleServiceResponse(serviceResponse, res);
  };

  listSuperAdminRoles = async (
    req: AuthRequest,
    res: Response
  ): Promise<void> => {
    const superAdminId = req.user?.userId;

    const serviceResponse =
      await this.superAdminService.listSuperAdminRoles(
        superAdminId
      );

    handleServiceResponse(serviceResponse, res);
  };

  listAllPermissions = async (
    req: AuthRequest,
    res: Response
  ): Promise<void> => {

    const superAdminId = req.user?.userId;

    const serviceResponse =
      await this.superAdminService.listAllPermissions(
        superAdminId
      );

    handleServiceResponse(serviceResponse, res);
  };

  createRole = async (
    req: AuthRequest,
    res: Response
  ): Promise<void> => {

    const { name, roleType, permissions } = req.body;
    const superAdminId = req.user?.userId;

    const serviceResponse =
      await this.superAdminService.createRole({
        name,
        roleType,
        permissions,
        superAdminId
      });

    handleServiceResponse(serviceResponse, res);
  };

  getRoleById = async (
    req: AuthRequest,
    res: Response
  ): Promise<void> => {

    const rawRoleId = req.params.roleId;

    const roleId =
      typeof rawRoleId === "string"
        ? rawRoleId
        : rawRoleId?.[0];
    const superAdminId = req.user?.userId;

    const serviceResponse =
      await this.superAdminService.getRoleById(
        roleId,
        superAdminId
      );

    handleServiceResponse(serviceResponse, res);
  };

  updateRole = async (
    req: AuthRequest,
    res: Response
  ): Promise<void> => {

    const rawRoleId = req.params.roleId;

    const roleId =
      typeof rawRoleId === "string"
        ? rawRoleId
        : rawRoleId?.[0];

    const { name, permissions } = req.body;
    const superAdminId = req.user?.userId;

    const serviceResponse =
      await this.superAdminService.updateRole({
        roleId: roleId ?? "",
        name,
        permissions,
        superAdminId
      });

    handleServiceResponse(serviceResponse, res);
  };

  deleteRole = async (
    req: AuthRequest,
    res: Response
  ): Promise<void> => {

    const rawRoleId = req.params.roleId;

    const roleId =
      typeof rawRoleId === "string"
        ? rawRoleId
        : rawRoleId?.[0];

    const superAdminId = req.user?.userId;

    const serviceResponse =
      await this.superAdminService.deleteRole({
        roleId: roleId ?? "",
        superAdminId
      });

    handleServiceResponse(serviceResponse, res);
  };

  deactivateRole = async (
    req: AuthRequest,
    res: Response
  ): Promise<void> => {

    const rawRoleId = req.params.roleId;

    const roleId =
      typeof rawRoleId === "string"
        ? rawRoleId
        : rawRoleId?.[0];

    const superAdminId = req.user?.userId;

    const serviceResponse =
      await this.superAdminService.deactivateRole({
        roleId: roleId ?? "",
        superAdminId
      });

    handleServiceResponse(serviceResponse, res);
  };

  getMyRoutes = async (
    req: AuthRequest,
    res: Response
  ): Promise<void> => {

    const superAdminId = req.user?.userId;

    const serviceResponse =
      await this.superAdminService.getMyRoutes(superAdminId);

    handleServiceResponse(serviceResponse, res);
  };

  listSuperAdmins = async (
    req: AuthRequest,
    res: Response
  ): Promise<void> => {

    const superAdminId = req.user?.userId;

    const serviceResponse =
      await this.superAdminService.listSuperAdmins(
        superAdminId
      );

    handleServiceResponse(serviceResponse, res);
  };


  activateSuperAdmin = async (
    req: AuthRequest,
    res: Response
  ): Promise<void> => {

    const rawId = req.params.superAdminId;

    const targetSuperAdminId =
      typeof rawId === "string"
        ? rawId
        : rawId?.[0];

    const loggedInSuperAdminId = req.user?.userId;

    const serviceResponse =
      await this.superAdminService.activateSuperAdmin({
        targetSuperAdminId: targetSuperAdminId ?? "",
        loggedInSuperAdminId
      });

    handleServiceResponse(serviceResponse, res);
  };

  deactivateSuperAdmin = async (
    req: AuthRequest,
    res: Response
  ): Promise<void> => {

    const rawId = req.params.superAdminId;

    const targetSuperAdminId =
      typeof rawId === "string"
        ? rawId
        : rawId?.[0];

    const loggedInSuperAdminId = req.user?.userId;

    const serviceResponse =
      await this.superAdminService.deactivateSuperAdmin({
        targetSuperAdminId: targetSuperAdminId ?? "",
        loggedInSuperAdminId
      });

    handleServiceResponse(serviceResponse, res);
  };

  getSuperAdminById = async (
    req: AuthRequest,
    res: Response
  ): Promise<void> => {

    const rawId = req.params.superAdminId;

    const targetSuperAdminId =
      typeof rawId === "string"
        ? rawId
        : rawId?.[0];

    const loggedInSuperAdminId = req.user?.userId;

    const serviceResponse =
      await this.superAdminService.getSuperAdminById(
        targetSuperAdminId ?? "",
        loggedInSuperAdminId
      );

    handleServiceResponse(serviceResponse, res);
  };

  updateSuperAdmin = async (
    req: AuthRequest,
    res: Response
  ): Promise<void> => {

    const rawId = req.params.superAdminId;

    const targetSuperAdminId =
      typeof rawId === "string"
        ? rawId
        : rawId?.[0];

    const { name, email, roles, isActive } = req.body;

    const loggedInSuperAdminId = req.user?.userId;

    const serviceResponse =
      await this.superAdminService.updateSuperAdmin({
        targetSuperAdminId: targetSuperAdminId ?? "",
        name,
        email,
        roles,
        isActive,
        loggedInSuperAdminId
      });

    handleServiceResponse(serviceResponse, res);
  };

  getSuperAdminCount = async (
    req: AuthRequest,
    res: Response
  ): Promise<void> => {

    const superAdminId = req.user?.userId;

    const serviceResponse =
      await this.superAdminService.getSuperAdminCount(
        superAdminId
      );

    handleServiceResponse(serviceResponse, res);
  };
}
