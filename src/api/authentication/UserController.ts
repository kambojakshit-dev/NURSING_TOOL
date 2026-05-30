import { Request, Response, NextFunction } from "express";
import { UserService } from "./UserService";
import { handleServiceResponse } from "../../commanService/responseHandler/HandlerServiceResponse";
import { env } from "../../config/env";
import { AuthRequest } from "../../middleware/auth.middleware";
import { UploadedFile } from "express-fileupload";
import { UserType } from "../../enums/UserType";
import { Types } from "mongoose";
import { RoleType } from "../../enums/RoleTypes";

export class UserController {
  private userService: UserService;

  constructor() {
    this.userService = new UserService();
  }

  createUser = async (req: Request, res: Response): Promise<void> => {
    const { firstName, email } = req.body;
    const serviceResponse =
      await this.userService.createSystemAdmin({
        firstName,
        email
      });

    handleServiceResponse(serviceResponse, res);
  };

  login = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {

    const { email, password, userType } = req.body;

    const serviceResponse =
      await this.userService.loginAdmin(
        email,
        password,
        userType
      );

    if (!serviceResponse.success || !serviceResponse.responseObject) {
      handleServiceResponse(serviceResponse, res);
      return;
    }

    const { tokens, user } = serviceResponse.responseObject;

    const isProd = env.NODE_ENV === "production";

    // cookies
    res.cookie("accessToken", tokens.accessToken, {
      httpOnly: true,
      secure: isProd,
      sameSite: isProd ? "none" : "lax",
      maxAge: tokens.expiresIn * 1000,
    });

    res.cookie("refreshToken", tokens.refreshToken, {
      httpOnly: true,
      secure: isProd,
      sameSite: isProd ? "none" : "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    handleServiceResponse(
      {
        ...serviceResponse,
        responseObject: { user },
      },
      res,
      next
    );
  };

  createNurse = async (req: AuthRequest, res: Response): Promise<void> => {
    const {
      firstName,
      lastName,
      email,
      state,
      city,
      roleId
    } = req.body;

    const invitedByAdminId = req.user!.userId;

    const serviceResponse = await this.userService.createNurse({
      firstName,
      lastName,
      email,
      state,
      city,
      roleId,
      invitedByAdminId
    });

    handleServiceResponse(serviceResponse, res);
  };



  listRoles = async (
    req: Request,
    res: Response,
  ): Promise<void> => {

    const { roleType } = req.query;

    const serviceResponse =
      await this.userService.listRoles(
        roleType as RoleType | undefined
      );

    handleServiceResponse(serviceResponse, res);
  };

  getMyProfile = async (req: AuthRequest, res: Response): Promise<void> => {
    const queryUserId = req.query.id as string | undefined;
    // id from URL > fallback to logged-in user
    const userIdToFetch = queryUserId
      ? queryUserId
      : req.user!.userId;

    const serviceResponse =
      await this.userService.getUserById(userIdToFetch);

    handleServiceResponse(serviceResponse, res);
  };


  listUsers = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    const { userType, page, limit } = req.query;

    let invitedByAdminId: Types.ObjectId | undefined;
    let adminId: Types.ObjectId | undefined;
    if (req.query.adminId && Types.ObjectId.isValid(req.query.adminId as string)) {
      adminId = new Types.ObjectId(req.query.adminId as string);
    }
    if (!adminId) {

      if (req.user?.userId && Types.ObjectId.isValid(req.user.userId)) {
        invitedByAdminId = new Types.ObjectId(req.user.userId);
      }
    }
    const idToSent = adminId ? adminId : invitedByAdminId;

    const serviceResponse = await this.userService.listUsers({
      userType: userType as UserType | undefined,
      invitedByAdminId: idToSent,
      page: page ? Number(page) : 1,
      limit: limit ? Number(limit) : 10
    });

    handleServiceResponse(serviceResponse, res, next);
  };



  updateUserStatus = async (req: AuthRequest, res: Response): Promise<void> => {
    const { userId, isActive } = req.body;

    const serviceResponse =
      await this.userService.updateUserStatus({
        userId,
        isActive
      });

    handleServiceResponse(serviceResponse, res);
  };

  updateUser = async (req: AuthRequest, res: Response): Promise<void> => {
    const { userId, firstName, lastName } = req.body;

    let profilePicFile: UploadedFile | undefined;

    const uploaded = req.files?.profilePic;

    if (uploaded) {
      profilePicFile = Array.isArray(uploaded)
        ? uploaded[0]
        : uploaded;
    }

    const serviceResponse = await this.userService.updateUser({
      userId,
      firstName,
      lastName,
      profilePicFile
    });

    handleServiceResponse(serviceResponse, res);
  };

  updateUserPassword = async (req: AuthRequest, res: Response): Promise<void> => {
    const { userId, newPassword, oldPassword } = req.body;

    const serviceResponse =
      await this.userService.updateUserPassword({
        userId,
        newPassword,
        oldPassword
      });

    handleServiceResponse(serviceResponse, res);
  };

  getDashboardCounts = async (
    req: AuthRequest,
    res: Response
  ): Promise<void> => {
    const rawKey = req.params.key;
    const key = Array.isArray(rawKey) ? rawKey[0] : rawKey;

    const userId = req.user!.userId;
    console.log("userId", userId);
    const serviceResponse =
      await this.userService.getDashboardCounts(key, userId);

    handleServiceResponse(serviceResponse, res);
  };

  sendOtp = async (
    req: Request,
    res: Response
  ): Promise<void> => {

    const { email, userType } = req.body;

    const serviceResponse =
      await this.userService.sendOtpToEmail(
        email,
        userType
      );

    handleServiceResponse(serviceResponse, res);
  };

  verifyOtp = async (
    req: Request,
    res: Response
  ): Promise<void> => {

    const { email, otp, userType } = req.body;

    const serviceResponse =
      await this.userService.verifyOtp({
        email,
        otp,
        userType
      });

    handleServiceResponse(serviceResponse, res);
  };

  updatePasswordByEmail = async (
    req: Request,
    res: Response
  ): Promise<void> => {

    const {
      email,
      newPassword,
      userType
    } = req.body;

    const serviceResponse =
      await this.userService.updatePasswordByEmail({
        email,
        newPassword,
        userType
      });

    handleServiceResponse(serviceResponse, res);
  };


  deleteNurse = async (
    req: AuthRequest,
    res: Response
  ): Promise<void> => {
    const { userId } = req.body;

    const serviceResponse = await this.userService.deleteNurse({
      userId
    });

    handleServiceResponse(serviceResponse, res);
  };




  bulkUploadNurses = async (
    req: AuthRequest,
    res: Response
  ): Promise<void> => {
    const file = req.files!.file as UploadedFile;
    const invitedByAdminId = req.user!.userId;

    const serviceResponse =
      await this.userService.bulkUploadNurses({
        file,
        invitedByAdminId
      });

    handleServiceResponse(serviceResponse, res);
  };



}
