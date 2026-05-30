import { Types } from "mongoose";
import { StatusCodes } from "http-status-codes";
import { ServiceResponse } from "../../commanService/responseHandler/ServiceResponse";
import { ContactRequestRepository } from "./ContactRequestRepository";
import { UserRepository } from "../authentication/UserRepository";
import { UserType } from "../../enums/UserType";
import { EmailService } from "../../commanService/Email/EmailService";
import { CONTACT_MESSAGES, USER_MESSAGES } from "../../constants/messages";

export class ContactRequestService {
    private repo = new ContactRequestRepository();
    private userRepo = new UserRepository();
    private emailService = new EmailService();

    // Nurse sends message
    async createContactRequest(input: {
        nurseId: string;
        subject: string;
        message: string;
    }) {
        const { nurseId, subject, message } = input;

        // Validate nurse
        const nurse = await this.userRepo.findUserById(nurseId);
        if (!nurse || nurse.userType !== UserType.NURSE) {
            return ServiceResponse.failure(
                USER_MESSAGES.UNAUTHORIZED,
                null,
                StatusCodes.UNAUTHORIZED
            );
        }

        if (!nurse.invitedByAdminId) {
            return ServiceResponse.failure(
                USER_MESSAGES.UNAUTHORIZED,
                null,
                StatusCodes.UNAUTHORIZED
            );
        }

        // Fetch admin 
        const admin = await this.userRepo.findUserById(
            nurse.invitedByAdminId.toString()
        );

        if (!admin || admin.userType !== UserType.ADMIN) {
            return ServiceResponse.failure(
                USER_MESSAGES.UNAUTHORIZED,
                null,
                StatusCodes.UNAUTHORIZED
            );
        }

        //  Send email to THAT admin
        try {
            await this.emailService.sendContactRequestEmail({
                toEmail: admin.email,
                subject,
                message,
                nurseName: `${nurse.firstName} ${nurse.lastName ?? ""}`.trim(),
                nurseEmail: nurse.email
            });
        } catch (err) {
            console.error("Contact request email failed:", err);
        }

        await this.repo.create({
            adminId: admin._id,
            nurseId: new Types.ObjectId(nurseId),
            subject,
            message
        });

        return ServiceResponse.success(
            CONTACT_MESSAGES.SENT_SUCCESSFULLY,
            null,
            StatusCodes.CREATED
        );
    }

    // Admin views requests
    async listContactRequests(input: {
        adminId?: Types.ObjectId;
        page: number;
        limit: number;
    }) {
        const { adminId, page, limit } = input;

        if (!adminId) {
            return ServiceResponse.failure(
                USER_MESSAGES.UNAUTHORIZED,
                null,
                StatusCodes.UNAUTHORIZED
            );
        }

        const admin = await this.userRepo.findUserById(adminId.toString());
        if (!admin || admin.userType !== UserType.ADMIN) {
            return ServiceResponse.failure(
                USER_MESSAGES.UNAUTHORIZED,
                null,
                StatusCodes.UNAUTHORIZED
            );
        }

        const skip = (page - 1) * limit;

        const { requests, total } =
            await this.repo.listByAdminIdPaginated({
                adminId,
                skip,
                limit
            });

        return ServiceResponse.success(
            CONTACT_MESSAGES.LIST_FETCHED_SUCCESSFULLY,
            {
                data: requests,
                pagination: {
                    page,
                    limit,
                    total,
                    totalPages: Math.ceil(total / limit)
                }
            },
            StatusCodes.OK
        );
    };
}