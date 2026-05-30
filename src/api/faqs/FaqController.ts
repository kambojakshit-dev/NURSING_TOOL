import { Response } from "express";
import { AuthRequest } from "../../middleware/auth.middleware";
import { FaqService } from "./FaqService";
import { handleServiceResponse } from "../../commanService/responseHandler/HandlerServiceResponse";

export class FaqController {
    private service: FaqService;

    constructor() {
        this.service = new FaqService();
    }

    createFaq = async (req: AuthRequest, res: Response): Promise<void> => {
        const { faq, answer } = req.body;
        const adminId = req.user?.userId;

        const serviceResponse = await this.service.createFaq({
            faq,
            answer,
            createdByAdminId: adminId!
        });

        handleServiceResponse(serviceResponse, res);
    };

    listFaq = async (req: AuthRequest, res: Response): Promise<void> => {
        const userId = req.user?.userId;

        if (!userId) {
            handleServiceResponse(
                {
                    success: false,
                    message: "Unauthorized",
                    responseObject: null,
                    statusCode: 401
                },
                res
            );
            return;
        }

        const serviceResponse =
            await this.service.listFaqForUser({ userId });

        handleServiceResponse(serviceResponse, res);
    };

    updateFaq = async (req: AuthRequest, res: Response): Promise<void> => {
        const { faqId, faq, answer } = req.body;
        const adminId = req.user?.userId;

        if (!adminId) {
            handleServiceResponse(
                {
                    success: false,
                    message: "Unauthorized",
                    responseObject: null,
                    statusCode: 401
                },
                res
            );
            return;
        }

        const serviceResponse = await this.service.updateFaq({
            faqId,
            faq,
            answer,
            adminId
        });

        handleServiceResponse(serviceResponse, res);
    };

    getFaqById = async (
        req: AuthRequest,
        res: Response
    ): Promise<void> => {
        const rawFaqId = req.params.faqId;
        const adminId = req.user?.userId;

        if (!adminId) {
            handleServiceResponse(
                {
                    success: false,
                    message: "Unauthorized",
                    responseObject: null,
                    statusCode: 401
                },
                res
            );
            return;
        }
        const faqId = Array.isArray(rawFaqId)
            ? rawFaqId[0]
            : rawFaqId;

        const serviceResponse =
            await this.service.getFaqById({
                faqId,
                adminId
            });

        handleServiceResponse(serviceResponse, res);
    };

    deleteFaq = async (
        req: AuthRequest,
        res: Response
    ): Promise<void> => {
        const rawFaqId = req.params.faqId;
        const adminId = req.user?.userId;

        if (!adminId) {
            handleServiceResponse(
                {
                    success: false,
                    message: "Unauthorized",
                    responseObject: null,
                    statusCode: 401
                },
                res
            );
            return;
        }

        const faqId = Array.isArray(rawFaqId)
            ? rawFaqId[0]
            : rawFaqId;

        const serviceResponse =
            await this.service.deleteFaq({
                faqId,
                adminId
            });

        handleServiceResponse(serviceResponse, res);
    };
}