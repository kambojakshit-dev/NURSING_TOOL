import { StatusCodes } from "http-status-codes";
import { ServiceResponse } from "../../commanService/responseHandler/ServiceResponse";
import { PFTAxios } from "../../commanService/PFT/PFTAxios";
import { PFTRole } from "../../enums/PFTRole";
import { Request } from "express";
import { AxiosError } from "axios";

type GenericPayload = Record<string, unknown>;

export class PFTService {

  // EXISTING ADMIN 
  async createPFTAdmin(req: Request): Promise<ServiceResponse> {
    try {

      const response = await PFTAxios.post(
        "/user/onboard/admin",
        req.body
      );

      return ServiceResponse.success(
        "PFT Admin created successfully",
        response.data,
        StatusCodes.OK
      );

    } catch (error: unknown) {

      const err = error as {
        response?: { data?: { message?: string } };
      };

      return ServiceResponse.failure(
        err?.response?.data?.message || "External API failed",
        null,
        StatusCodes.BAD_REQUEST
      );
    }
  };

  //  GET  /user/getUserByRole?role=
  async getPFTUserList(role: PFTRole): Promise<ServiceResponse> {
    try {

      const response = await PFTAxios.get(
        "/user/getUserByRole",
        { params: { role } }
      );

      return ServiceResponse.success(
        "PFT User List fetched successfully",
        response.data,
        StatusCodes.OK
      );

    } catch (error: unknown) {
      console.log(error);
      const err = error as {
        response?: { data?: { message?: string } };
      };

      return ServiceResponse.failure(
        err?.response?.data?.message || "External API failed",
        null,
        StatusCodes.BAD_REQUEST
      );
    }
  };

  // onboard based on payload.role
  async createPFTUser(
    payload: GenericPayload
  ): Promise<ServiceResponse> {

    try {

      const role = payload.role as PFTRole;

      let endpoint: string;

      switch (role) {
        case PFTRole.CLINICIAN:
          endpoint = "/user/onboard/clinician";
          break;

        case PFTRole.PHYSICIAN:
          endpoint = "/user/onboard/physician";
          break;

        case PFTRole.ORDER_PHYSICIAN:
          endpoint = "/user/onboard/Orderphysician";
          break;

        default:
          return ServiceResponse.failure(
            "Invalid role provided",
            null,
            StatusCodes.BAD_REQUEST
          );
      }

      const response = await PFTAxios.post(
        endpoint,
        payload
      );

      return ServiceResponse.success(
        "PFT User created successfully",
        response.data,
        StatusCodes.OK
      );

    } catch (error: unknown) {

      const err = error as {
        response?: { data?: { message?: string } };
      };
      console.log("response is: ", error);
      return ServiceResponse.failure(
        err?.response?.data?.message || "External API failed",
        null,
        StatusCodes.BAD_REQUEST
      );
    }
  };

  async getPFTUserDetails(userId: string): Promise<ServiceResponse> {

    try {

      const response = await PFTAxios.get(
        `/admin/getUsersDetails/${userId}`
      );

      return ServiceResponse.success(
        "User details fetched successfully",
        response.data,
        StatusCodes.OK
      );

    } catch (error: unknown) {

      let message = "External API failed";

      if (error instanceof AxiosError) {
        const apiMessage = error.response?.data?.message;
        if (typeof apiMessage === "string") {
          message = apiMessage;
        }
      }

      return ServiceResponse.failure(
        message,
        null,
        StatusCodes.BAD_REQUEST
      );
    }
  };


  async updatePFTUserStatus(
    userId: string,
    isActive: boolean
  ): Promise<ServiceResponse> {

    try {

      const statusValue = isActive ? "active" : "inactive";

      const response = await PFTAxios.put(
        `/admin/updateUser/${userId}`,
        {
          params: {
            status: statusValue
          }
        }
      );

      return ServiceResponse.success(
        "User status updated successfully",
        response.data,
        StatusCodes.OK
      );

    } catch (error: unknown) {

      let message = "External API failed";

      if (error instanceof AxiosError) {
        const apiMessage = error.response?.data?.message;
        if (typeof apiMessage === "string") {
          message = apiMessage;
        }
      }

      return ServiceResponse.failure(
        message,
        null,
        StatusCodes.BAD_REQUEST
      );
    }
  };

  async editPFTUser(
    userId: string,
    payload: Record<string, unknown>
  ): Promise<ServiceResponse> {

    try {

      const response = await PFTAxios.put(
        `/admin/updateUser/${userId}`,
        {
          params: payload
        }
      );

      return ServiceResponse.success(
        "User updated successfully",
        response.data,
        StatusCodes.OK
      );

    } catch (error: unknown) {

      let message = "External API failed";

      if (error instanceof AxiosError) {
        const apiMessage = error.response?.data?.message;
        if (typeof apiMessage === "string") {
          message = apiMessage;
        }
      }

      return ServiceResponse.failure(
        message,
        null,
        StatusCodes.BAD_REQUEST
      );
    }
  };

  async deletePFTUser(userId: string): Promise<ServiceResponse> {

    try {

      const response = await PFTAxios.delete(
        `/admin/deleteUsers/${userId}`
      );

      return ServiceResponse.success(
        "User deleted successfully",
        response.data,
        StatusCodes.OK
      );

    } catch (error: unknown) {

      let message = "External API failed";

      if (error instanceof AxiosError) {
        const apiMessage = error.response?.data?.message;
        if (typeof apiMessage === "string") {
          message = apiMessage;
        }
      }

      return ServiceResponse.failure(
        message,
        null,
        StatusCodes.BAD_REQUEST
      );
    }
  };

  async getDashboardAnalytics(): Promise<ServiceResponse> {
    try {

      const response = await PFTAxios.get(
        "/admin/dashboard-analytics"
      );

      return ServiceResponse.success(
        "Dashboard analytics fetched successfully",
        response.data?.data ?? response.data,
        StatusCodes.OK
      );

    } catch (error: unknown) {

      let message = "External API failed";

      if (error instanceof AxiosError) {
        const apiMessage = error.response?.data?.message;
        if (typeof apiMessage === "string") {
          message = apiMessage;
        }
      }

      return ServiceResponse.failure(
        message,
        null,
        StatusCodes.BAD_REQUEST
      );
    }
  };
}