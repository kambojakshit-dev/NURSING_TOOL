import { Request, Response } from "express";
import { handleServiceResponse } from "../../commanService/responseHandler/HandlerServiceResponse";
import { PFTRole } from "../../enums/PFTRole";
import { ServiceResponse } from "../../commanService/responseHandler/ServiceResponse";
import { StatusCodes } from "http-status-codes";
import { ScreeningService } from "./ScreeningService";

export class ScreeningController {
    constructor(private readonly screeningService: ScreeningService) { }
    getDashboardStats = async (req: Request, res: Response): Promise<void> => {
        const serviceResponse = await this.screeningService.getDashboardStats();
        handleServiceResponse(serviceResponse, res);
    };
    getUserActivityLogs = async (req: Request, res: Response): Promise<void> => {
        const { page, limit ,type} = req.query;
        const serviceResponse = await this.screeningService.getUserActivityLogs(Number(page), Number(limit), type as string);
        handleServiceResponse(serviceResponse, res);
    }
    createScreeningUser = async (
        req: Request,
        res: Response
    ): Promise<void> => {
        const serviceResponse = await this.screeningService.createScreeningUser(req);
        handleServiceResponse(serviceResponse, res);
    };
    updateScreeningUser=async(req: Request,res: Response):Promise<void>=>{
        const serviceResponse = await this.screeningService.updateScreeningUser(req);
        handleServiceResponse(serviceResponse, res);
    }
    updateWorkFlowAssignement=async(req: Request,res: Response):Promise<void>=>{
        const serviceResponse = await this.screeningService.updateWorkflowAssignement(req.body);
        handleServiceResponse(serviceResponse, res);
    }
    getScreeningUser=async(req: Request,res: Response):Promise<void>=>{
        const {page,limit}=req.query;
        const serviceResponse = await this.screeningService.getScreeningUser(Number(page), Number(limit));
        handleServiceResponse(serviceResponse, res);
    };
    deleteScreeningUser=async(req: Request,res: Response):Promise<void>=>{
        const {userId}=req.params;
        const serviceResponse = await this.screeningService.deleteScreeningUser(userId as string);
        handleServiceResponse(serviceResponse, res);
    }
    getScreeningWorkflowList=async(req: Request,res: Response):Promise<void>=>{
        const serviceResponse = await this.screeningService.getScreeningWorkflowList(req);
        handleServiceResponse(serviceResponse, res);
    }
    createScreeningWorkflow=async(req: Request,res: Response):Promise<void>=>{
        const serviceResponse = await this.screeningService.createWorkflow(req);
        handleServiceResponse(serviceResponse, res);
    }
    updateWorkflowAssignement=async(req: Request,res: Response):Promise<void>=>{
        const {id}=req.params;
        const serviceResponse = await this.screeningService.updateWorkflow(req.body,id as string);
        handleServiceResponse(serviceResponse, res);
    }
    deleteScreeningWorkflow=async(req: Request,res: Response):Promise<void>=>{
        const {id}=req.params;
        const serviceResponse = await this.screeningService.deleteWorkFlow(id as string);
        handleServiceResponse(serviceResponse, res);
    }
}