import { DocumentModel } from "../../models/Documents";
import { Types } from "mongoose";
import { DocumentStatus } from "../../enums/DocumentStatus";
import { parseDateToUtc } from "../../utils/dates/repoDate";
import { CreateDocumentRepoDTO } from "../../Interface/Documents/createDocument.repo.dto";
import { PendingUploadModel } from "../../models/PendingUpload";
import { IPendingUpload } from "../../models/PendingUpload";
import { ExtractedSignals }
  from "../../Interface/ExtractionPipeline/IExtractedSignals";
import { MatchingCandidate }
  from "../../Interface/Documents/MatchingCandidate";

export class DocumentRepository {

  async findByIdWithSourceDocuments(
    documentId: Types.ObjectId
  ) {
    return DocumentModel.findById(documentId)
      .select("sourceDocuments")
      .lean();
  };

  async findCasesByDocIds(docIds: string[]) {

    return DocumentModel.find({
      docId: { $in: docIds }
    })
      .select("docId demographics identifiers");
  };

  async create(data: CreateDocumentRepoDTO) {
    return DocumentModel.create(data);
  };

  async findDemographics(
    documentId: Types.ObjectId
  ) {
    return DocumentModel.findById(documentId)
      .select("demographics")
      .lean();
  }

  async updateDocumentById(
    documentId: Types.ObjectId,
    update: {
      docId?: string;
      sourceDocuments?: {
        fileName: string;
        s3Key: string;
        uploadedAt: Date;
      }[];
    }
  ): Promise<void> {
    await DocumentModel.updateOne(
      { _id: documentId },
      { $set: update }
    );
  };

  async findById(documentId: string) {
    return DocumentModel.findById(documentId).lean();
  };

  async updateStatus(
    documentId: Types.ObjectId,
    status: DocumentStatus
  ): Promise<void> {
    await DocumentModel.updateOne(
      { _id: documentId },
      { $set: { status } }
    );
  };

  async saveResultPdf(
    id: Types.ObjectId,
    data: {
      s3Key: string;
      generatedAt: Date;
    }
  ) {
    await DocumentModel.updateOne(
      { _id: id },
      {
        $set: {
          status: "REPORT_READY",
          resultPdf: data
        }
      }
    );
  };

  async markFailed(
    id: Types.ObjectId,
    reason: string
  ) {
    await DocumentModel.updateOne(
      { _id: id },
      {
        $set: {
          status: "FAILED",
          failureReason: reason
        }
      }
    );
  };

  async countByNurseId(nurseId: Types.ObjectId): Promise<number> {
    return DocumentModel.countDocuments({ nurseId });
  };

  async countDocumentsByStatus(): Promise<Record<string, number>> {
    const result = await DocumentModel.aggregate([
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 }
        }
      }
    ]);

    const counts: Record<string, number> = {};

    for (const item of result) {
      counts[item._id] = item.count;
    }

    return counts;
  }

  async updateById(
    documentId: Types.ObjectId,
    updateData: Record<string, unknown>
  ): Promise<void> {

    if (!Object.keys(updateData).length) return;

    await DocumentModel.updateOne(
      { _id: documentId },
      { $set: updateData }
    );
  };

  async deleteById(documentId: Types.ObjectId): Promise<void> {
    await DocumentModel.deleteOne({ _id: documentId });
  };

  async findByNurseId(
    nurseId: string,
    status?: DocumentStatus,
    skip?: number,
    limit?: number
  ) {
    const query: Record<string, unknown> = {
      nurseId: new Types.ObjectId(nurseId)
    };

    if (status) {
      query.status = status;
    }

    const findQuery = DocumentModel.find(query)
      .select(
        "docId status demographics identifiers.type identifiers.value sourceDocuments resultPdf createdAt updatedAt"
      )
      .sort({ updatedAt: -1 });

    if (typeof skip === "number") {
      findQuery.skip(skip);
    }

    if (typeof limit === "number") {
      findQuery.limit(limit);
    }

    const [documents, total] = await Promise.all([
      findQuery.lean(),
      DocumentModel.countDocuments(query)
    ]);

    return { documents, total };
  }


  async updatePatientDetails(
    documentId: Types.ObjectId,
    data: {
      patientName?: string | null;
      patientGender?: "male" | "female" | "other" | null;
      patientDOB?: string | null;
      patientAge?: number | null;
    }
  ): Promise<void> {
    await DocumentModel.updateOne(
      { _id: documentId },
      {
        $set: {
          patientName: data.patientName ?? null,
          patientGender: data.patientGender ?? null,
          patientDOB: data.patientDOB ?? null,
          patientAge: data.patientAge ?? null
        }
      }
    );
  };

async listAdminDocumentLogsPaginated(params: {
  adminId: Types.ObjectId;
  status?: DocumentStatus;
  search?: string;
  startDate?: string;
  endDate?: string;
  skip: number;
  limit: number;
}): Promise<{ logs: any[]; total: number }> {

  const match: Record<string, unknown> = {};

  if (params.status) {
    match.status = params.status;
  }

  if (params.startDate || params.endDate) {
    const createdAtFilter: Record<string, Date> = {};

    if (params.startDate) {
      createdAtFilter.$gte = parseDateToUtc(params.startDate, false);
    }

    if (params.endDate) {
      createdAtFilter.$lte = parseDateToUtc(params.endDate, true);
    }

    match.createdAt = createdAtFilter;
  }

  const searchMatch = params.search
    ? {
        $or: [
          {
            "demographics.patientName": {
              $regex: params.search,
              $options: "i"
            }
          },
          {
            "demographics.normalizedName": {
              $regex: params.search,
              $options: "i"
            }
          },
          {
            docId: {
              $regex: params.search,
              $options: "i"
            }
          }
        ]
      }
    : {};

  const basePipeline = [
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
      $match: {
        "nurse.invitedByAdminId": params.adminId,
        ...match,
        ...searchMatch
      }
    }
  ];

  const [logs, countResult] = await Promise.all([
    DocumentModel.aggregate([
      ...basePipeline,
      {
        $project: {
          nurseId: 1,

          nurseName: {
            $concat: ["$nurse.firstName", " ", "$nurse.lastName"]
          },

          sourceDocuments: 1,

          resultPdf: 1,

          status: 1,

          patientName: "$demographics.patientName",

          createdAt: 1
        }
      },
      { $sort: { createdAt: -1 } },
      { $skip: params.skip },
      { $limit: params.limit }
    ]),

    DocumentModel.aggregate([
      ...basePipeline,
      { $count: "total" }
    ])
  ]);

  return {
    logs,
    total: countResult[0]?.total ?? 0
  };
}

  async findBySubDocumentId(subDocumentId: Types.ObjectId) {
    return DocumentModel.findOne({
      "sourceDocuments._id": subDocumentId
    }).lean();
  };

  async removeSubDocument(
    documentId: Types.ObjectId,
    subDocumentId: Types.ObjectId
  ): Promise<void> {
    await DocumentModel.updateOne(
      { _id: documentId },
      {
        $pull: {
          sourceDocuments: { _id: subDocumentId }
        }
      }
    );
  };

  async findByMrnAndNurse(
    mrn: string,
    nurseId: Types.ObjectId
  ) {
    return DocumentModel.findOne({
      mrn,
      nurseId
    });
  };

  async appendSourceDocuments(
    documentId: Types.ObjectId,
    newDocs: {
      fileName: string;
      s3Key: string;
      sizeInKB: number;
      uploadedAt: Date;
    }[]
  ) {
    await DocumentModel.updateOne(
      { _id: documentId },
      {
        $push: {
          sourceDocuments: { $each: newDocs }
        }
      }
    );
  };

  async resetDocumentResult(documentId: Types.ObjectId) {
    await DocumentModel.updateOne(
      { _id: documentId },
      {
        $set: {
          status: DocumentStatus.DRAFT
        },
        $unset: {
          resultPdf: "",
          failureReason: ""
        }
      }
    );
  };
};
interface CreatePendingUploadRepoDTO {
  uploadId: string;
  nurseId: Types.ObjectId;
  fileName: string;
  s3Key: string;
  sizeInKB: number;
  extractedSignals: ExtractedSignals;
  decision: "PARTIAL_MATCH" | "NO_MATCH";
  candidates?: MatchingCandidate[];
  expiresAt: Date;
};
export class PendingUploadRepository {

  async create(
    data: CreatePendingUploadRepoDTO
  ): Promise<IPendingUpload> {

    return PendingUploadModel.create(data);
  }

  async findByUploadId(
    uploadId: string,
    nurseId: Types.ObjectId
  ): Promise<IPendingUpload | null> {

    return PendingUploadModel
      .findOne({
        uploadId,
        nurseId
      })
      .lean();
  }

  async delete(
    uploadId: string,
    nurseId: Types.ObjectId
  ): Promise<void> {

    await PendingUploadModel.deleteOne({
      uploadId,
      nurseId
    });
  }
}