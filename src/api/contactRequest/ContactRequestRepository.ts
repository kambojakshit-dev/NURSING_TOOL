import { Types } from "mongoose";
import { ContactRequestModel } from "../../models/ContactRequest";

export class ContactRequestRepository {

  async create(data: {
    adminId: Types.ObjectId;
    nurseId: Types.ObjectId;
    subject: string;
    message: string;
  }) {
    return ContactRequestModel.create(data);
  }

  async listByAdminIdPaginated(input: {
    adminId: Types.ObjectId;
    skip: number;
    limit: number;
  }): Promise<{ requests: unknown[]; total: number }> {

    const { adminId, skip, limit } = input;

    const [requests, total] = await Promise.all([
      ContactRequestModel.aggregate([
        {
          $match: {
            adminId,
            deletedAt: null
          }
        },
        {
          $lookup: {
            from: "users",
            localField: "nurseId",
            foreignField: "_id",
            as: "nurse"
          }
        },
        { $unwind: "$nurse" },
        {
          $project: {
            subject: 1,
            message: 1,
            createdAt: 1,
            nurseName: {
              $concat: [
                "$nurse.firstName",
                " ",
                { $ifNull: ["$nurse.lastName", ""] }
              ]
            },
            nurseEmail: "$nurse.email"
          }
        },
        { $sort: { createdAt: -1 } },
        { $skip: skip },
        { $limit: limit }
      ]),

      ContactRequestModel.countDocuments({
        adminId,
        deletedAt: null
      })
    ]);

    return { requests, total };
  };
}