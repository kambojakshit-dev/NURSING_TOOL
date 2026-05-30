import { StatusCodes } from "http-status-codes";
import { ServiceResponse } from "../../commanService/responseHandler/ServiceResponse";
import { PFTAxios } from "../../commanService/PFT/PFTAxios";
import { PFTRole } from "../../enums/PFTRole";
import { Request } from "express";
import { AxiosError } from "axios";
import { ScreeningAxios } from "../../commanService/Screening/ScreeningAxios";
import { env } from "../../config/env";

type GenericPayload = Record<string, unknown>;

export class ScreeningService {
    async getDashboardStats(): Promise<ServiceResponse> {
        try {
            const response = await ScreeningAxios.get("/admin/dashboard-stats");
            return ServiceResponse.success(
                "Dashboard Stats",
                response.data,
                StatusCodes.OK
            );
        } catch (error: unknown) {
            console.log(error)
            const err = error as {
                response?: { data?: { message?: string } };
            };

            return ServiceResponse.failure(
                JSON.stringify(error) || "External API failed",
                null,
                StatusCodes.BAD_REQUEST
            );
        }
    }
    async getUserActivityLogs(page: number, limit: number,type:string): Promise<ServiceResponse> {
        try {
            const response = await ScreeningAxios.get(
                `/admin/activity?page=${page}&limit=${limit}&type=${type}`
            );
            return ServiceResponse.success(
                "User Activity Logs",
                response.data,
                StatusCodes.OK
            );
        } catch (error: unknown) {
            console.log(error)
            const err = error as {
                response?: { data?: { message?: string } };
            };

            return ServiceResponse.failure(
                JSON.stringify(error) || "External API failed",
                null,
                StatusCodes.BAD_REQUEST
            );
        }
    }
    async createScreeningUser(req: Request): Promise<ServiceResponse> {
        try {

            const response = await ScreeningAxios.post(
                "/admin/users",
                req.body,
                {headers:{Origin: env.BACKEND_ORIGIN}}
            );

            return ServiceResponse.success(
                "",
                response.data,
                StatusCodes.OK
            );

        } catch (error: unknown) {

            const err = error as {
                response?: { data?: { message?: string } };
            };

            return ServiceResponse.failure(
                JSON.stringify(error) || "External API failed",
                null,
                StatusCodes.BAD_REQUEST
            );
        }
    }
    async updateScreeningUser(req: Request): Promise<ServiceResponse> {
        try {

            const response = await ScreeningAxios.put(
                "/admin/users/"+req.params.userId,
                req.body,
                {headers:{Origin: env.BACKEND_ORIGIN}}
            );

            return ServiceResponse.success(
                "User updated successfully",
                response.data,
                StatusCodes.OK
            );

        } catch (error: unknown) {

            const err = error as {
                response?: { data?: { message?: string } };
            };

            return ServiceResponse.failure(
                JSON.stringify(error) || "External API failed",
                null,
                StatusCodes.BAD_REQUEST
            );
        }
    }
    async deleteScreeningUser(userId: string): Promise<ServiceResponse> {
        try {

            const response = await ScreeningAxios.delete(
                "/admin/users/"+userId,
                {headers:{Origin: env.BACKEND_ORIGIN}}
            );

            return ServiceResponse.success(
                "User deleted successfully",
                response.data,
                StatusCodes.OK
            );

        } catch (error: unknown) {

            const err = error as {
                response?: { data?: { message?: string } };
            };

            return ServiceResponse.failure(
                JSON.stringify(error) || "External API failed",
                null,
                StatusCodes.BAD_REQUEST
            );
        }
    }
    async getScreeningUser(page: number, limit: number): Promise<ServiceResponse> {
        try {
            const response = await ScreeningAxios.get(
                `/admin/users?page=${page}&limit=${limit}&role=admin`
            );
            return ServiceResponse.success(
                "Workflow List",
                response.data,
                StatusCodes.OK
            );
        } catch (error: unknown) {
            console.log(error)
            const err = error as {
                response?: { data?: { message?: string } };
            };

            return ServiceResponse.failure(
                JSON.stringify(error) || "External API failed",
                null,
                StatusCodes.BAD_REQUEST
            );
        }
    }
    async updateWorkflowAssignement(payload: any): Promise<ServiceResponse> {

        try {
            let obj = {
                workflowIds: payload.idArr
            }
            console.log(env.SCREENING_BASE_URL)
            console.log(obj)
            const response = await ScreeningAxios.put(`/assignments/${payload.id}`,obj,{headers:{Origin: env.BACKEND_ORIGIN}});
            return ServiceResponse.success(
                "",
                response.data,
                StatusCodes.OK
            );
        } catch (error: unknown) {
            console.log(error)
            const err = error as {
                response?: { data?: { message?: string } };
            };

            return ServiceResponse.failure(
                JSON.stringify(error) || "External API failed",
                null,
                StatusCodes.BAD_REQUEST
            );
        }
    }
    async getScreeningWorkflowList(req: Request): Promise<ServiceResponse> {
        // Implement the logic to get screening workflow list
        try {

            const response = await ScreeningAxios.get(
                "/workflows",
                req.body
            );

            return ServiceResponse.success(
                "Workflow List",
                response.data,
                StatusCodes.OK
            );

        } catch (error: unknown) {

            const err = error as {
                response?: { data?: { message?: string } };
            };

            return ServiceResponse.failure(
                JSON.stringify(error) || "External API failed",
                null,
                StatusCodes.BAD_REQUEST
            );
        }
    }
async createWorkflow(payload: any): Promise<ServiceResponse> {
    try {
        // Create abort controller with timeout
        const controller = new AbortController();
        const timeoutId = setTimeout(() => {
            controller.abort();
        }, 30000); // 30 second timeout
        
        const response = await ScreeningAxios.post(
            `/workflows`,
            payload.body,
            {
                headers: { 
                    Origin: env.BACKEND_ORIGIN,
                    'Content-Type': 'application/json'
                },
                signal: controller.signal, // Add signal for cancellation control
                timeout: 30000 // Add explicit timeout
            }
        );
        
        // Clear timeout if request succeeds
        clearTimeout(timeoutId);
        
        return ServiceResponse.success(
            "workflow created successfully",
            response.data,
            StatusCodes.OK
        );
    } catch (error: unknown) {
        console.error("Create workflow error:", error);
        
        // Handle cancellation specifically
        if (error instanceof Error && error.name === 'CanceledError') {
            return ServiceResponse.failure(
                "Request was cancelled or timed out",
                null,
                StatusCodes.REQUEST_TIMEOUT
            );
        }
        
        // Handle axios errors
        const err = error as {
            response?: { data?: { message?: string } };
            code?: string;
            message?: string;
        };
        
        // Check for network errors
        if (err.code === 'ERR_NETWORK') {
            return ServiceResponse.failure(
                "Network error - Unable to connect to external API",
                null,
                StatusCodes.SERVICE_UNAVAILABLE
            );
        }
        
        return ServiceResponse.failure(
            JSON.stringify(error) || err?.message || "External API failed",
            null,StatusCodes.BAD_REQUEST
        );
    }
}
    async updateWorkflow(payload: any,id:string): Promise<ServiceResponse> {

        try {
             
            const response = await ScreeningAxios.put(`/workflows/${id}`,payload,{headers:{Origin: env.BACKEND_ORIGIN}});
            return ServiceResponse.success(
                "workflow updated successfully",
                response.data,
                StatusCodes.OK
            );
        } catch (error: unknown) {
            console.log(error)
            const err = error as {
                response?: { data?: { message?: string } };
            };

            return ServiceResponse.failure(
                JSON.stringify(error) || "External API failed",
                null,
                StatusCodes.BAD_REQUEST
            );
        }

    }
       async deleteWorkFlow( id:string): Promise<ServiceResponse> {

        try {
             
            const response = await ScreeningAxios.delete(`/workflows/${id}`,{headers:{Origin: env.BACKEND_ORIGIN}});
            return ServiceResponse.success(
                "workflow deleted successfully",
                response.data,
                StatusCodes.OK
            );
        } catch (error: unknown) {
            console.log(error)
            const err = error as {
                response?: { data?: { message?: string } };
            };

            return ServiceResponse.failure(
                JSON.stringify(error) || "External API failed",
                null,
                StatusCodes.BAD_REQUEST
            );
        }

    }
}