
/**
 * @swagger
 * /api/user/create:
 *   post:
 *     summary: Create system admin user
 *     description: Creates an admin user and assigns System Admin role automatically.
 *     tags:
 *       - User
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - firstName
 *               - email
 *               - password
 *             properties:
 *               firstName:
 *                 type: string
 *                 example: System
 *               email:
 *                 type: string
 *                 example: admin@yopmail.com
 *     responses:
 *       201:
 *         description: Admin user created successfully
 *       400:
 *         description: Bad request
 */


/**
 * @swagger
 * /api/user/login:
 *   post:
 *     summary: User login
 *     description: |
 *       Login API for ADMIN or NURSE accounts.
 *     tags:
 *       - Auth
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *               - userType
 *             properties:
 *               email:
 *                 type: string
 *                 example: adminaksh@yopmail.com
 *               password:
 *                 type: string
 *                 example: Admin@123
 *               userType:
 *                 type: string
 *                 enum:
 *                   - admin
 *                   - nurse
 *                 example: admin
 *     responses:
 *       200:
 *         description: Login successful
 *       400:
 *         description: Validation or authentication error
 *       401:
 *         description: Invalid credentials
 */



/**
 * @swagger
 * /api/user/roles:
 *   get:
 *     summary: List all roles
 *     description: Fetch all roles along with their permissions. Can filter by roleType.
 *     tags:
 *       - Role
 *     parameters:
 *       - in: query
 *         name: roleType
 *         required: false
 *         schema:
 *           type: string
 *           enum: [admin, systemuser, superadmin]
 *         description: Filter roles by role type
 *     responses:
 *       200:
 *         description: Roles fetched successfully
 *       400:
 *         description: Validation error
 */

/**
 * @swagger
 * /api/user/profile-details:
 *   get:
 *     summary: Get user profile details
 *     description: Fetch details of the user.
 *     tags:
 *       - User
 *     parameters:
 *       - in: query
 *         name: id
 *         required: false
 *         schema:
 *           type: string
 *         description: User ID whose profile details need to be fetched
 *     responses:
 *       200:
 *         description: User details fetched successfully
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: User not found
 */


/**
 * @swagger
 * /api/user/list:
 *   get:
 *     summary: List all users
 *     description: Fetch all users with role name. Supports filtering and pagination.
 *     tags:
 *       - User
 *     parameters:
 *       - in: query
 *         name: userType
 *         schema:
 *           type: string
 *           enum: [admin, nurse]
 *         required: false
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
 *         description: Users fetched successfully
 *       401:
 *         description: Unauthorized
 */

/**
 * @swagger
 * /api/user/create-nurse:
 *   post:
 *     summary: Create Nurse user
 *     description: Creates a nurse user with a provided roleId and sends login credentials via email.
 *     tags:
 *       - User
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - firstName
 *               - lastName
 *               - email
 *               - password
 *               - roleId
 *             properties:
 *               firstName:
 *                 type: string
 *                 example: Jane
 *               lastName:
 *                 type: string
 *                 example: Doe
 *               email:
 *                 type: string
 *                 example: nurse@yopmail.com
 *               roleId:
 *                 type: string
 *                 example: 6978ae2d49a6c4aee80a0c38
 *               state:
 *                 type: string
 *                 example: California
 *               city:
 *                 type: string
 *                 example: Texas
 *     responses:
 *       200:
 *         description: Nurse created successfully
 *       400:
 *         description: Validation or creation error
 *       401:
 *         description: Unauthorized
 */


/**
 * @swagger
 * /api/user/roles:
 *   get:
 *     summary: List all roles
 *     description: Fetch all roles along with their permissions. Can filter by roleType.
 *     tags:
 *       - Role
 *     parameters:
 *       - in: query
 *         name: roleType
 *         required: false
 *         schema:
 *           type: string
 *           enum: [admin, systemuser, superadmin]
 *         description: Filter roles by role type
 *     responses:
 *       200:
 *         description: Roles fetched successfully
 *       400:
 *         description: Validation error
 */

/**
 * @swagger
 * /api/user/profile-details:
 *   get:
 *     summary: Get user profile details
 *     description: Fetch details of the user.
 *     tags:
 *       - User
 *     parameters:
 *       - in: query
 *         name: id
 *         required: false
 *         schema:
 *           type: string
 *         description: User ID whose profile details need to be fetched
 *     responses:
 *       200:
 *         description: User details fetched successfully
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: User not found
 */


/**
 * @swagger
 * /api/user/list:
 *   get:
 *     summary: List all users
 *     description: Fetch all users with role name. Supports filtering and pagination.
 *     tags:
 *       - User
 *     parameters:
 *       - in: query
 *         name: userType
 *         schema:
 *           type: string
 *           enum: [admin, nurse]
 *         required: false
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
 *         description: Users fetched successfully
 *       401:
 *         description: Unauthorized
 */


/**
 * @swagger
 * /api/user/update-status:
 *   patch:
 *     summary: Activate or deactivate a user
 *     description: Updates the active status of a user.
 *     tags:
 *       - User
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - userId
 *               - isActive
 *             properties:
 *               userId:
 *                 type: string
 *                 example: 69736cc3d1f0f42d89e6a647
 *               isActive:
 *                 type: boolean
 *                 example: false
 *     responses:
 *       200:
 *         description: User status updated successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: User not found
 */


/**
 * @swagger
 * /api/user/update:
 *   patch:
 *     summary: Update user details
 *     description: Update first name, last name.
 *     tags:
 *       - User
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - userId
 *             properties:
 *               userId:
 *                 type: string
 *                 example: 69736cc3d1f0f42d89e6a647
 *               firstName:
 *                 type: string
 *                 example: Jane
 *               lastName:
 *                 type: string
 *                 example: Doe
 *               profilePic:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: User updated successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: User not found
 */


/**
 * @swagger
 * /api/user/update-password:
 *   patch:
 *     summary: Update user password
 *     description: Update password for a user. Password must meet security requirements.
 *     tags:
 *       - User
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - userId
 *               - newPassword
 *             properties:
 *               userId:
 *                 type: string
 *                 example: 69736cc3d1f0f42d89e6a647
 *               oldPassword:
 *                 type: string
 *                 example: OldNurse@1234
 *               newPassword:
 *                 type: string
 *                 example: Nurse@1234
 *     responses:
 *       200:
 *         description: Password updated successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: User not found
 */


/**
 * @swagger
 * /api/user/dashboard-count/{key}:
 *   get:
 *     summary: Get dashboard counts based on user type
 *     description: Returns dashboard count data for super admin, admin, or nurse.
 *     tags:
 *       - User
 *     parameters:
 *       - in: path
 *         name: key
 *         required: true
 *         schema:
 *           type: string
 *           enum: [super, admin, nurse]
 *     responses:
 *       200:
 *         description: Dashboard counts fetched successfully
 *       400:
 *         description: Invalid key
 */


/**
 * @swagger
 * /api/user/send-otp:
 *   post:
 *     summary: Send or resend OTP to user email
 *     description: |
 *       Sends OTP to a specific account type.
 *       Since same email can exist for both ADMIN and NURSE,
 *       userType is required.
 *     tags:
 *       - User
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - userType
 *             properties:
 *               email:
 *                 type: string
 *                 example: nurse@yopmail.com
 *               userType:
 *                 type: string
 *                 enum:
 *                   - ADMIN
 *                   - NURSE
 *                 example: NURSE
 *     responses:
 *       200:
 *         description: OTP sent successfully
 *       400:
 *         description: Invalid request
 *       404:
 *         description: User not found
 */

/**
 * @swagger
 * /api/user/verify-otp:
 *   post:
 *     summary: Verify OTP sent to user email
 *     description: |
 *       Verifies OTP for a specific account type.
 *       Since same email can exist for both ADMIN and NURSE,
 *       userType is required.
 *     tags:
 *       - User
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - otp
 *               - userType
 *             properties:
 *               email:
 *                 type: string
 *                 example: nurse@yopmail.com
 *               otp:
 *                 type: string
 *                 example: "483921"
 *               userType:
 *                 type: string
 *                 enum:
 *                   - ADMIN
 *                   - NURSE
 *                 example: NURSE
 *     responses:
 *       200:
 *         description: OTP verified successfully
 *       400:
 *         description: Invalid or expired OTP
 *       404:
 *         description: User not found
 */

/**
 * @swagger
 * /api/user/update-password-by-email:
 *   post:
 *     summary: Update user password using email
 *     description: |
 *       Used after successful OTP verification.
 *       Since same email can exist for both ADMIN and NURSE,
 *       userType is required.
 *     tags:
 *       - User
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - newPassword
 *               - userType
 *             properties:
 *               email:
 *                 type: string
 *                 example: nurse@yopmail.com
 *               newPassword:
 *                 type: string
 *                 example: NewPass@123
 *               userType:
 *                 type: string
 *                 enum:
 *                   - ADMIN
 *                   - NURSE
 *                 example: NURSE
 *     responses:
 *       200:
 *         description: Password updated successfully
 *       400:
 *         description: Invalid request
 *       404:
 *         description: User not found
 */

/**
 * @swagger
 * /api/user/delete-nurse:
 *   patch:
 *     summary: Soft delete nurse
 *     description: Deactivates a nurse and marks as deleted
 *     tags:
 *       - User
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - userId
 *             properties:
 *               userId:
 *                 type: string
 *                 example: 69736cc3d1f0f42d89e6a647
 *     responses:
 *       200:
 *         description: Nurse deleted successfully
 *       400:
 *         description: Invalid request
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Nurse not found
 */

/**
 * @swagger
 * /api/user/bulk-upload-nurse:
 *   post:
 *     summary: Bulk upload nurses via Excel
 *     tags:
 *       - User
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - file
 *             properties:
 *               file:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Bulk upload completed
 */

