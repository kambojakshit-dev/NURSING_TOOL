import { Request, Response } from "express";
import { handleServiceResponse } from "../../commanService/responseHandler/HandlerServiceResponse";
import { PFTService } from "./PFTService";
import { PFTRole } from "../../enums/PFTRole";
import { ServiceResponse } from "../../commanService/responseHandler/ServiceResponse";
import { StatusCodes } from "http-status-codes";

export class PFTController {
  constructor(private readonly pftService: PFTService) { }

  createPFTAdmin = async (
    req: Request,
    res: Response
  ): Promise<void> => {
    const serviceResponse =
      await this.pftService.createPFTAdmin(req);

    handleServiceResponse(serviceResponse, res);
  };

  createPFTUser = async (
    req: Request,
    res: Response
  ): Promise<void> => {

    const payload = req.body as Record<string, unknown>;
    const role = payload.role as string | undefined;

    if (!role || !Object.values(PFTRole).includes(role as PFTRole)) {
      handleServiceResponse(
        ServiceResponse.failure(
          "Valid role is required in payload",
          null,
          StatusCodes.BAD_REQUEST
        ),
        res
      );
      return;
    }

    const serviceResponse =
      await this.pftService.createPFTUser(payload);

    handleServiceResponse(serviceResponse, res);
  };

  getPFTUserList = async (
    req: Request,
    res: Response
  ): Promise<void> => {

    const role = req.query.role as string | undefined;

    if (!role || !Object.values(PFTRole).includes(role as PFTRole)) {
      handleServiceResponse(
        ServiceResponse.failure(
          "Valid role is required",
          null,
          StatusCodes.BAD_REQUEST
        ),
        res
      );
      return;
    }

    const serviceResponse =
      await this.pftService.getPFTUserList(role as PFTRole);

    handleServiceResponse(serviceResponse, res);
  };

  getPFTUserDetails = async (req: Request, res: Response): Promise<void> => {

    const { userId } = req.params;

    if (typeof userId !== "string") {
      return handleServiceResponse(
        ServiceResponse.failure(
          "Invalid userId in params",
          null,
          StatusCodes.BAD_REQUEST
        ),
        res
      );
    }

    const serviceResponse =
      await this.pftService.getPFTUserDetails(userId);

    handleServiceResponse(serviceResponse, res);
  };

  updatePFTUserStatus = async (req: Request, res: Response): Promise<void> => {

    const { userId } = req.params;

    if (typeof userId !== "string") {
      return handleServiceResponse(
        ServiceResponse.failure(
          "Invalid userId in params",
          null,
          StatusCodes.BAD_REQUEST
        ),
        res
      );
    }

    const { isActive } = req.body;

    if (typeof isActive !== "boolean") {
      return handleServiceResponse(
        ServiceResponse.failure(
          "isActive must be boolean",
          null,
          StatusCodes.BAD_REQUEST
        ),
        res
      );
    }

    const serviceResponse =
      await this.pftService.updatePFTUserStatus(userId, isActive);

    handleServiceResponse(serviceResponse, res);
  };

  editPFTUser = async (req: Request, res: Response): Promise<void> => {

    const { userId } = req.params;

    if (typeof userId !== "string") {
      return handleServiceResponse(
        ServiceResponse.failure(
          "Invalid userId in params",
          null,
          StatusCodes.BAD_REQUEST
        ),
        res
      );
    }

    const payload = req.body;

    const serviceResponse =
      await this.pftService.editPFTUser(userId, payload);

    handleServiceResponse(serviceResponse, res);
  };

  deletePFTUser = async (req: Request, res: Response): Promise<void> => {

    const { userId } = req.params;

    if (typeof userId !== "string") {
      return handleServiceResponse(
        ServiceResponse.failure(
          "Invalid userId in params",
          null,
          StatusCodes.BAD_REQUEST
        ),
        res
      );
    }

    const serviceResponse =
      await this.pftService.deletePFTUser(userId);

    handleServiceResponse(serviceResponse, res);
  };

  getDashboardAnalytics = async (
    _req: Request,
    res: Response
  ): Promise<void> => {

    const serviceResponse =
      await this.pftService.getDashboardAnalytics();

    handleServiceResponse(serviceResponse, res);
  };
}