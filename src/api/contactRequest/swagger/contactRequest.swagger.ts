/**
 * @swagger
 * /api/contact-request/send:
 *   post:
 *     summary: Send contact request to admin
 *     description: |
 *       Allows a nurse to send a message to admin.
 *       - Email is sent to admin email configured in environment
 *       - Message is also stored in Contact Requests collection
 *     tags:
 *       - Contact Requests
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - subject
 *               - message
 *             properties:
 *               subject:
 *                 type: string
 *                 example: Need clarification on PDPM report
 *               message:
 *                 type: string
 *                 example: "Hello Admin, I have a question regarding..."
 *     responses:
 *       201:
 *         description: Message sent successfully
 *       403:
 *         description: Forbidden (only nurses allowed)
 *       401:
 *         description: Unauthorized
 */

/**
 * @swagger
 * /api/contact-request/list:
 *   get:
 *     summary: List contact requests (Admin)
 *     description: |
 *       Returns paginated contact requests sent by nurses linked to the logged-in admin.
 *       Each record includes nurse details and message content.
 *     tags:
 *       - Contact Requests
 *     parameters:
 *       - in: query
 *         name: page
 *         required: false
 *         schema:
 *           type: integer
 *           example: 1
 *       - in: query
 *         name: limit
 *         required: false
 *         schema:
 *           type: integer
 *           example: 10
 *     responses:
 *       200:
 *         description: Contact requests fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Contact requests fetched successfully
 *                 responseObject:
 *                   type: object
 *                   properties:
 *                     data:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           nurseName:
 *                             type: string
 *                             example: John Doe
 *                           nurseEmail:
 *                             type: string
 *                             example: nurse@yopmail.com
 *                           subject:
 *                             type: string
 *                             example: PDPM clarification
 *                           message:
 *                             type: string
 *                             example: "<p>Please help with...</p>"
 *                           createdAt:
 *                             type: string
 *                             format: date-time
 *                     pagination:
 *                       type: object
 *                       properties:
 *                         page:
 *                           type: number
 *                           example: 1
 *                         limit:
 *                           type: number
 *                           example: 10
 *                         total:
 *                           type: number
 *                           example: 42
 *                         totalPages:
 *                           type: number
 *                           example: 5
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden (only admin allowed)
 */