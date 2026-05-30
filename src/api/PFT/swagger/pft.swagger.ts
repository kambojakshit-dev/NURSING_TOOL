/**
 * @swagger
 * tags:
 *   name: PFT
 *   description: PFT Proxy APIs
 */

/**
 * @swagger
 * /api/pft/user/create:
 *   post:
 *     summary: Create PFT User (Clinician / Physician / OrderPhysician)
 *     tags: [PFT]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - role
 *             properties:
 *               role:
 *                 type: string
 *                 enum: [clinician, physician, orderphysician]
 *             additionalProperties: true
 *     responses:
 *       200:
 *         description: PFT user created
 */

/**
 * @swagger
 * /api/pft/user/get:
 *   get:
 *     summary: Get PFT Users by Role
 *     tags: [PFT]
 *     parameters:
 *       - in: query
 *         name: role
 *         required: true
 *         schema:
 *           type: string
 *           enum: [clinician, physician, orderphysician]
 *     responses:
 *       200:
 *         description: PFT user list
 */

/**
 * @swagger
 * /api/pft/admin/details/{userId}:
 *   get:
 *     summary: Get PFT user details by ID
 *     tags:
 *       - PFT
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *         description: PFT User ID
 *         example: 69944c3ac9fcd04966e9cfd7
 *     responses:
 *       200:
 *         description: User details fetched successfully
 *       400:
 *         description: External API failed
 */

/**
 * @swagger
 * /api/pft/admin/update-status/{userId}:
 *   put:
 *     summary: Activate or Deactivate PFT user
 *     tags:
 *       - PFT
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *         example: 69944c3ac9fcd04966e9cfd7
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - isActive
 *             properties:
 *               isActive:
 *                 type: boolean
 *                 example: true
 *     responses:
 *       200:
 *         description: User status updated successfully
 *       400:
 *         description: External API failed
 */

/**
 * @swagger
 * /api/pft/admin/edit/{userId}:
 *   put:
 *     summary: Edit PFT user
 *     tags:
 *       - PFT
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             example:
 *               firstName: "akshit"
 *               lastName: "kamboj"
 *               email: "john@yopmail.com"
 *     responses:
 *       200:
 *         description: User updated successfully
 *       400:
 *         description: External API failed
 */

/**
 * @swagger
 * /api/pft/admin/delete/{userId}:
 *   delete:
 *     summary: Delete PFT user
 *     tags:
 *       - PFT
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *         description: PFT User ID
 *     responses:
 *       200:
 *         description: User deleted successfully
 *       400:
 *         description: External API failed
 */

/**
 * @swagger
 * /api/pft/admin/dashboard-analytics:
 *   get:
 *     summary: Get PFT Admin Dashboard Analytics
 *     tags:
 *       - PFT
 *     responses:
 *       200:
 *         description: Dashboard analytics fetched successfully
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
 *                   example: Dashboard analytics fetched successfully
 *                 responseObject:
 *                   type: object
 *                   properties:
 *                     users:
 *                       type: object
 *                       properties:
 *                         totalUsers:
 *                           type: number
 *                           example: 38
 *                     tests:
 *                       type: object
 *                       properties:
 *                         totalTests:
 *                           type: number
 *                           example: 51
 *                         totalPendingTests:
 *                           type: number
 *                           example: 6
 *                         totalCompletedTests:
 *                           type: number
 *                           example: 30
 *                 statusCode:
 *                   type: number
 *                   example: 200
 *       400:
 *         description: External API failed
 */