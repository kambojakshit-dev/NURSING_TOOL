import { Types } from "mongoose";
import { StatusCodes } from "http-status-codes";
import { ServiceResponse } from "../../commanService/responseHandler/ServiceResponse";
import { FaqRepository } from "./FaqRepository";
import { USER_MESSAGES, FAQ_MESSAGES } from "../../constants/messages";
import { UserType } from "../../enums/UserType";
import { UserRepository } from "../authentication/UserRepository";
import { CreateFaqDTO } from "../../Interface/Faq/createFaq.dto";
import { UpdateFaqDTO } from "../../Interface/Faq/updateFaq.dto";

export class FaqService {
    private faqRepo: FaqRepository;
    private userRepo: UserRepository;

    constructor() {
        this.faqRepo = new FaqRepository();
        this.userRepo = new UserRepository();
    }

    async createFaq(data: CreateFaqDTO) {
        const { faq, answer, createdByAdminId } = data;

        if (!Types.ObjectId.isValid(createdByAdminId)) {
            return ServiceResponse.failure(
                USER_MESSAGES.UNAUTHORIZED,
                null,
                StatusCodes.FORBIDDEN
            );
        }

        const adminUser = await this.userRepo.findUserById(createdByAdminId);
        if (!adminUser || adminUser.userType !== UserType.ADMIN) {
            return ServiceResponse.failure(
                USER_MESSAGES.UNAUTHORIZED,
                null,
                StatusCodes.FORBIDDEN
            );
        }

        const faqDoc = await this.faqRepo.create({
            faq,
            answer, // HTML stored as-is
            createdBy: new Types.ObjectId(createdByAdminId)
        });

        return ServiceResponse.success(
            FAQ_MESSAGES.CREATED_SUCCESSFULLY,
            faqDoc,
            StatusCodes.CREATED
        );
    };

    async listFaqForUser(params: { userId: string }) {
        const { userId } = params;

        if (!Types.ObjectId.isValid(userId)) {
            return ServiceResponse.failure(
                USER_MESSAGES.UNAUTHORIZED,
                null,
                StatusCodes.UNAUTHORIZED
            );
        }

        const user = await this.userRepo.findUserById(userId);

        if (!user) {
            return ServiceResponse.failure(
                USER_MESSAGES.UNAUTHORIZED,
                null,
                StatusCodes.UNAUTHORIZED
            );
        }

        let adminId: Types.ObjectId | null = null;

        // ADMIN → own FAQs
        if (user.userType === UserType.ADMIN) {
            adminId = user._id;
        }

        // NURSE → FAQs of inviting admin
        if (user.userType === UserType.NURSE) {
            if (!user.invitedByAdminId) {
                return ServiceResponse.failure(
                    USER_MESSAGES.UNAUTHORIZED,
                    null,
                    StatusCodes.UNAUTHORIZED
                );
            }
            adminId = user.invitedByAdminId;
        }

        if (!adminId) {
            return ServiceResponse.failure(
                USER_MESSAGES.UNAUTHORIZED,
                null,
                StatusCodes.UNAUTHORIZED
            );
        }

        //  Fetch full FAQ documents
        const faqs = await this.faqRepo.listFaqByAdmin(adminId);

        return ServiceResponse.success(
            FAQ_MESSAGES.FAQ_FETCHED_SUCCESSFULLY,
            faqs, 
            StatusCodes.OK
        );
    };

    async updateFaq(data: UpdateFaqDTO) {
        const { faqId, faq, answer, adminId } = data;

        if (!Types.ObjectId.isValid(faqId)) {
            return ServiceResponse.failure(
                FAQ_MESSAGES.INVALID_FAQ_ID,
                null,
                StatusCodes.BAD_REQUEST
            );
        }

        // verify admin
        const user = await this.userRepo.findUserById(adminId);
        if (!user || user.userType !== UserType.ADMIN) {
            return ServiceResponse.failure(
                USER_MESSAGES.UNAUTHORIZED,
                null,
                StatusCodes.UNAUTHORIZED
            );
        }

        const faqDoc = await this.faqRepo.findById(
            new Types.ObjectId(faqId)
        );

        if (!faqDoc) {
            return ServiceResponse.failure(
                FAQ_MESSAGES.NOT_FOUND,
                null,
                StatusCodes.NOT_FOUND
            );
        }

        // ownership check
        if (faqDoc.createdBy.toString() !== adminId) {
            return ServiceResponse.failure(
                USER_MESSAGES.UNAUTHORIZED,
                null,
                StatusCodes.UNAUTHORIZED
            );
        }

        const updatePayload: {
            faq?: string;
            answer?: string;
        } = {};

        if (faq !== undefined) updatePayload.faq = faq;
        if (answer !== undefined) updatePayload.answer = answer;

        if (Object.keys(updatePayload).length === 0) {
            return ServiceResponse.failure(
                FAQ_MESSAGES.NOTHING_TO_UPDATE,
                null,
                StatusCodes.BAD_REQUEST
            );
        }

        await this.faqRepo.updateById(
            new Types.ObjectId(faqId),
            updatePayload
        );

        return ServiceResponse.success(
            FAQ_MESSAGES.UPDATED_SUCCESSFULLY,
            null,
            StatusCodes.OK
        );
    };

    async getFaqById(params: {
        faqId: string;
        adminId: string;
    }) {
        const { faqId, adminId } = params;

        if (!Types.ObjectId.isValid(faqId)) {
            return ServiceResponse.failure(
                FAQ_MESSAGES.INVALID_FAQ_ID,
                null,
                StatusCodes.BAD_REQUEST
            );
        }

        // verify admin
        const user = await this.userRepo.findUserById(adminId);
        if (!user || user.userType !== UserType.ADMIN) {
            return ServiceResponse.failure(
                USER_MESSAGES.UNAUTHORIZED,
                null,
                StatusCodes.UNAUTHORIZED
            );
        }

        const faq = await this.faqRepo.findById(
            new Types.ObjectId(faqId)
        );

        if (!faq) {
            return ServiceResponse.failure(
                FAQ_MESSAGES.NOT_FOUND,
                null,
                StatusCodes.NOT_FOUND
            );
        }

        // ownership check
        if (faq.createdBy.toString() !== adminId) {
            return ServiceResponse.failure(
                USER_MESSAGES.UNAUTHORIZED,
                null,
                StatusCodes.UNAUTHORIZED
            );
        }

        return ServiceResponse.success(
            FAQ_MESSAGES.FAQ_FETCHED_SUCCESSFULLY,
            {
                faq: faq.faq,
                answer: faq.answer
            },
            StatusCodes.OK
        );
    };

    async deleteFaq(params: {
        faqId: string;
        adminId: string;
    }) {
        const { faqId, adminId } = params;

        if (!Types.ObjectId.isValid(faqId)) {
            return ServiceResponse.failure(
                FAQ_MESSAGES.INVALID_FAQ_ID,
                null,
                StatusCodes.BAD_REQUEST
            );
        }

        // verify admin
        const user = await this.userRepo.findUserById(adminId);
        if (!user || user.userType !== UserType.ADMIN) {
            return ServiceResponse.failure(
                USER_MESSAGES.UNAUTHORIZED,
                null,
                StatusCodes.UNAUTHORIZED
            );
        }

        const faqDoc = await this.faqRepo.findById(
            new Types.ObjectId(faqId)
        );

        if (!faqDoc) {
            return ServiceResponse.failure(
                FAQ_MESSAGES.NOT_FOUND,
                null,
                StatusCodes.NOT_FOUND
            );
        }

        // ownership check
        if (faqDoc.createdBy.toString() !== adminId) {
            return ServiceResponse.failure(
                USER_MESSAGES.UNAUTHORIZED,
                null,
                StatusCodes.UNAUTHORIZED
            );
        }

        await this.faqRepo.softDeleteById(
            new Types.ObjectId(faqId)
        );

        return ServiceResponse.success(
            FAQ_MESSAGES.DELETED_SUCCESSFULLY,
            null,
            StatusCodes.OK
        );
    };
}