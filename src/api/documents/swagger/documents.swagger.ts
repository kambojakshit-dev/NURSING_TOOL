/**
 * @swagger
 * /api/document/upload:
 *   post:
 *     summary: Upload clinical documents for AI processing
 *     description: Upload one or more PDF documents.
 *     tags:
 *       - Document
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - documents
 *             properties:
 *               documents:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *     responses:
 *       201:
 *         description: Documents uploaded successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 */

/**
 * @swagger
 * /api/document/confirm-upload:
 *   post:
 *     summary: Confirm pending document upload decision
 *     description: |
 *       Finalizes a pending upload after identity matching.
 *       Nurse can choose one of three actions:
 *       - MERGE → Attach document to an existing resident case
 *       - CREATE_NEW → Create a new resident case
 *       - REJECT → Discard uploaded document and delete S3 file
 *       This endpoint resolves uploads previously returned with
 *       decision = PARTIAL_MATCH or NO_MATCH from upload API.
 *     tags:
 *       - Document
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - uploadId
 *               - action
 *             properties:
 *               uploadId:
 *                 type: string
 *                 example: 9a3f1b27-6e8f-4d4a-b2f5-2c7d3e7f0abc
 *               action:
 *                 type: string
 *                 enum:
 *                   - MERGE
 *                   - CREATE_NEW
 *                   - REJECT
 *                 example: MERGE
 *               targetDocId:
 *                 type: string
 *                 description: Required only when action = MERGE
 *                 example: DOC-760406-901
 *     responses:
 *       201:
 *         description: Document successfully merged or new case created
 *       200:
 *         description: Upload rejected successfully
 *       400:
 *         description: Validation error or missing targetDocId
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Pending upload not found
 */

/**
 * @swagger
 * /api/document/{documentId}/sub-document/{subDocumentId}/extract-text:
 *   post:
 *     summary: Extract text from specific sub-document
 *     description: |
 *       Extracts text from a specific PDF inside the document.
 *       - Stores extracted text in cache for 10 minutes using subDocumentId as key.
 *       - Extracts and stores patient details if not already present.
 *       - Allowed only in DRAFT status.
 *     tags:
 *       - Document
 *     parameters:
 *       - in: path
 *         name: documentId
 *         required: true
 *         schema:
 *           type: string
 *         description: Parent document MongoDB _id
 *       - in: path
 *         name: subDocumentId
 *         required: true
 *         schema:
 *           type: string
 *         description: Sub-document _id inside sourceDocuments array
 *     responses:
 *       200:
 *         description: Text extracted successfully
 *       400:
 *         description: Invalid document state or source missing
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 *       404:
 *         description: Document not found
 */

/**
 * @swagger
 * /api/document/{documentId}/extract-summary:
 *   post:
 *     summary: Extract summarized patient data from document
 *     description: Returns structured patient and test details extracted from PDF
 *     tags:
 *       - Document
 *     parameters:
 *       - in: path
 *         name: documentId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Summary extracted successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 *       404:
 *         description: Document not found
 */

/**
 * @swagger
 * /api/document/generate-report:
 *   post:
 *     summary: Generate AI PDPM report for selected sub-documents
 *     description: |
 *       Generates AI PDPM report using extracted text from selected sub-documents.
 *
 *       Process:
 *       - Validates document ownership
 *       - Validates sub-documents belong to parent
 *       - Fetches extracted text from cache (by subDocumentId)
 *       - Combines text
 *       - Generates AI report via Gemini
 *       - Renders PDF
 *       - Uploads PDF to S3
 *       - Marks parent document as COMPLETE
 *     tags:
 *       - Document
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - documentId
 *               - subDocumentIds
 *             properties:
 *               documentId:
 *                 type: string
 *                 example: 698c4b334f7ac640256921f0
 *               subDocumentIds:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example:
 *                   - 698c4b344f7ac640256921f2
 *                   - 698c4b344f7ac640256921f3
 *     responses:
 *       200:
 *         description: Report generated successfully
 *       400:
 *         description: Validation error or cache missing
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 *       404:
 *         description: Document not found
 *       429:
 *         description: AI quota exceeded
 *       500:
 *         description: AI processing failed
 */

/**
 * @swagger
 * /api/document/count:
 *   post:
 *     summary: Get document count for a nurse
 *     description: Returns total number of documents uploaded by a nurse
 *     tags:
 *       - Document
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - nurseId
 *             properties:
 *               nurseId:
 *                 type: string
 *                 example: 65a1234bcf86cd7994390111
 *     responses:
 *       200:
 *         description: Document count fetched successfully
 *       400:
 *         description: Validation error
 */

/**
 * @swagger
 * /api/document/status-count:
 *   get:
 *     summary: Get system-wide document count by status
 *     tags:
 *       - Document
 *     responses:
 *       200:
 *         description: Document counts grouped by status
 */

/**
 * @swagger
 * /api/document/update-patient-details:
 *   post:
 *     summary: Update patient details for a document
 *     description: Associates or updates patient details (name, gender, DOB, age) with a document. Only the owning nurse can update these details.
 *     tags:
 *       - Document
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - documentId
 *             properties:
 *               documentId:
 *                 type: string
 *                 example: 6981d6dc4c2cbe022a327fa9
 *               patientName:
 *                 type: string
 *                 nullable: true
 *                 example: Jordan Andrew Bennett
 *               patientGender:
 *                 type: string
 *                 nullable: true
 *                 enum: [male, female, other]
 *                 example: male
 *               patientDOB:
 *                 type: string
 *                 nullable: true
 *                 example: 1952-02-14
 *               patientAge:
 *                 type: number
 *                 nullable: true
 *                 example: 73
 *     responses:
 *       200:
 *         description: Patient details updated successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden (document does not belong to nurse)
 *       404:
 *         description: Document not found
 */


/**
 * @swagger
 * /api/document/sub-document/{subDocumentId}:
 *   delete:
 *     summary: Delete a specific sub-document
 *     description: |
 *       Deletes a specific sub-document (PDF).
 *       - If it is the only sub-document, the entire document is deleted.
 *       - Associated S3 files are removed.
 *     tags:
 *       - Document
 *     parameters:
 *       - in: path
 *         name: subDocumentId
 *         required: true
 *         schema:
 *           type: string
 *         example: 698c4b344f7ac640256921f2
 *     responses:
 *       200:
 *         description: Deleted successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 *       404:
 *         description: Not found
 */

/**
 * @swagger
 * /api/document/list-nurse-documents:
 *   get:
 *     summary: Get all documents of logged-in nurse
 *     tags:
 *       - Document
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [DRAFT, COMPLETE]
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           example: 1
 *         required: false
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           example: 10
 *         required: false
 *     responses:
 *       200:
 *         description: Documents fetched successfully
 */

/**
 * @swagger
 * /api/document/{documentId}:
 *   get:
 *     summary: Get document details by ID
 *     tags:
 *       - Document
 *     parameters:
 *       - in: path
 *         name: documentId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Document fetched successfully
 *       403:
 *         description: Forbidden
 *       404:
 *         description: Document not found
 */

/**
 * @swagger
 * /api/document/admin/logs:
 *   get:
 *     summary: Get document logs for admin
 *     description: Returns paginated document logs of nurses invited by logged-in admin
 *     tags:
 *       - Logs
 *     parameters:
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *           example: Jane
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum:
 *             - DRAFT
 *             - COMPLETE
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date
 *           example: 2026-02-01
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date
 *           example: 2026-02-10
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           example: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           example: 10
 *     responses:
 *       200:
 *         description: Logs fetched successfully
 *       401:
 *         description: Unauthorized
 */

/**
 * @swagger
 * /api/document/get-extracted-text:
 *   post:
 *     summary: Get extracted text from cache
 *     description: Returns extracted text from in-memory cache for one or multiple documents.
 *     tags:
 *       - Document
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               documentIds:
 *                 oneOf:
 *                   - type: string
 *                   - type: array
 *                     items:
 *                       type: string
 *     responses:
 *       200:
 *         description: Extracted text fetched successfully
 *       401:
 *         description: Unauthorized
 */

/**
 * @swagger
 * /api/document/{documentId}:
 *   delete:
 *     summary: Delete entire document
 *     description: |
 *       Deletes a full document including:
 *       - All source PDFs
 *       - Generated result PDF (if exists)
 *       - MongoDB document record
 *     tags:
 *       - Document
 *     parameters:
 *       - in: path
 *         name: documentId
 *         required: true
 *         schema:
 *           type: string
 *         example: 698d6e8b57261fa0182a3543
 *     responses:
 *       200:
 *         description: Document deleted successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 *       404:
 *         description: Not found
 */

/**
 * @swagger
 * /api/document/get-signed-url:
 *   post:
 *     summary: Generate signed URL for document
 *     description: Returns a temporary signed URL for accessing a private S3 file
 *     tags:
 *       - Document
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - s3Key
 *             properties:
 *               s3Key:
 *                 type: string
 *                 example: ai-nursing-staging/dev/public/application/pdf/file_123.pdf
 *     responses:
 *       200:
 *         description: Signed URL generated successfully
 *       400:
 *         description: Validation error
 */

/**
 * @swagger
 * /api/document/download:
 *   post:
 *     summary: Download PDF document
 *     description: Downloads PDF file from S3 using key
 *     tags:
 *       - Document
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - s3Key
 *             properties:
 *               s3Key:
 *                 type: string
 *                 example: ai-nursing-staging/dev/public/application/pdf/file_123.pdf
 *     responses:
 *       200:
 *         description: PDF downloaded successfully
 *       400:
 *         description: Validation error
 */