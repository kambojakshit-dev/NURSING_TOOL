/**
 * @swagger
 * /api/faq/create:
 *   post:
 *     summary: Create FAQ (Admin only)
 *     description: Creates an FAQ. Answer supports HTML content and is stored as-is.
 *     tags:
 *       - FAQ
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - faq
 *               - answer
 *             properties:
 *               faq:
 *                 type: string
 *                 example: What is PDPM?
 *               answer:
 *                 type: string
 *                 example: "<p><b>PDPM</b> is a payment model...</p>"
 *     responses:
 *       201:
 *         description: FAQ created successfully
 *       403:
 *         description: Forbidden
 */

/**
 * @swagger
 * /api/faq/list:
 *   get:
 *     summary: List FAQs
 *     description: Admin and linked nurses sees FAQs
 *     tags:
 *       - FAQ
 *     responses:
 *       200:
 *         description: FAQ list fetched successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 */

/**
 * @swagger
 * /api/faq/update:
 *   put:
 *     summary: Update FAQ (Admin only)
 *     description: |
 *       - Only admin can update FAQ
 *       - Admin can update only FAQs created by himself
 *       - Only faq and answer are editable
 *       - Answer supports HTML and is stored as-is
 *     tags:
 *       - FAQ
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - faqId
 *             properties:
 *               faqId:
 *                 type: string
 *               faq:
 *                 type: string
 *               answer:
 *                 type: string
 *                 example: "<p><b>Updated</b> answer</p>"
 *     responses:
 *       200:
 *         description: FAQ updated successfully
 *       403:
 *         description: Forbidden
 *       404:
 *         description: FAQ not found
 */

/**
 * @swagger
 * /api/faq/{faqId}:
 *   get:
 *     summary: Get FAQ by id (Admin only)
 *     description: |
 *       - Only admin can access
 *       - Admin can access only FAQs created by himself
 *       - Returns only faq and answer
 *       - Answer is returned as raw HTML
 *     tags:
 *       - FAQ
 *     parameters:
 *       - in: path
 *         name: faqId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: FAQ fetched successfully
 *       403:
 *         description: Forbidden
 *       404:
 *         description: FAQ not found
 */

/**
 * @swagger
 * /api/faq/{faqId}:
 *   delete:
 *     summary: Delete FAQ (Admin only)
 *     description: |
 *       - Only admin can delete FAQ
 *       - Admin can delete only FAQs created by himself
 *       - Performs soft delete
 *     tags:
 *       - FAQ
 *     parameters:
 *       - in: path
 *         name: faqId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: FAQ deleted successfully
 *       403:
 *         description: Forbidden
 *       404:
 *         description: FAQ not found
 */