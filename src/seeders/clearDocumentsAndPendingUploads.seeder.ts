import { DocumentModel } from "../models/Documents";
import { PendingUploadModel } from "../models/PendingUpload";

export const clearDocumentsAndPendingUploads = async (): Promise<void> => {
    console.log("Starting cleanup: documents + pendinguploads");

    const documentResult = await DocumentModel.deleteMany({});
    console.log(
        `Documents collection cleared. Deleted: ${documentResult.deletedCount}`
    );

    const pendingUploadResult = await PendingUploadModel.deleteMany({});
    console.log(
        `PendingUploads collection cleared. Deleted: ${pendingUploadResult.deletedCount}`
    );

    console.log("Cleanup completed successfully.");
};