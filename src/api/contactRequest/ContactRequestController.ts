import { Response, NextFunction } from "express";
import { AuthRequest } from "../../middleware/auth.middleware";
import { ContactRequestService } from "./ContactRequestService";
import { handleServiceResponse } from "../../commanService/responseHandler/HandlerServiceResponse";
import { Types } from "mongoose";


export class ContactRequestController {
    private service = new ContactRequestService();

    sendMessage = async (req: AuthRequest, res: Response): Promise<void> => {
        const nurseId = req.user?.userId;
        const { subject, message } = req.body;

        const response =
            await this.service.createContactRequest({
                nurseId: nurseId!,
                subject,
                message
            });

        handleServiceResponse(response, res);
    };

    listRequests = async (
        req: AuthRequest,
        res: Response,
        next: NextFunction
    ): Promise<void> => {
        const { page, limit } = req.query;

        let adminId: Types.ObjectId | undefined;

        if (req.user?.userId && Types.ObjectId.isValid(req.user.userId)) {
            adminId = new Types.ObjectId(req.user.userId);
        }

        const serviceResponse = await this.service.listContactRequests({
            adminId,
            page: page ? Number(page) : 1,
            limit: limit ? Number(limit) : 10
        });

        handleServiceResponse(serviceResponse, res, next);
    };
}