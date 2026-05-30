import { Types } from "mongoose";
import { FaqModel } from "../../models/Faq";
import { IFaq } from "../../models/Faq";

export class FaqRepository {

    async create(data: {
        faq: string;
        answer: string;
        createdBy: Types.ObjectId;
    }): Promise<IFaq> {
        return FaqModel.create({
            faq: data.faq,
            answer: data.answer,
            createdBy: data.createdBy,
            isActive: true
        });
    };

    async listFaqByAdmin(adminId: Types.ObjectId) {
        return FaqModel.find({
            createdBy: adminId,
            deletedAt: null
        })
            .select("faq answer createdBy isActive createdAt updatedAt deletedAt")
            .sort({ createdAt: -1 })
            .lean();
    };

    async findById(
        faqId: Types.ObjectId
    ): Promise<IFaq | null> {
        return FaqModel.findOne({
            _id: faqId,
            deletedAt: null
        });
    };

    async updateById(
        faqId: Types.ObjectId,
        update: {
            faq?: string;
            answer?: string;
        }
    ): Promise<void> {
        await FaqModel.updateOne(
            { _id: faqId },
            { $set: update }
        );
    };


    async softDeleteById(
        faqId: Types.ObjectId
    ): Promise<void> {
        await FaqModel.updateOne(
            { _id: faqId },
            {
                $set: {
                    deletedAt: new Date()
                }
            }
        );
    };
}