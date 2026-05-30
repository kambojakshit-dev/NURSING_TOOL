/**
 * @swagger
 * /api/super-admin/invite:
 *   post:
 *     summary: Invite a new Super Admin
 *     description: Only existing super admin can invite another super admin.
 *     tags:
 *       - SuperAdmin
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - email
 *               - roleIds
 *               - isActive
 *             properties:
 *               name:
 *                 type: string
 *               email:
 *                 type: string
 *               roleIds:
 *                 type: array
 *                 items:
 *                   type: string
 *               isActive:
 *                 type: boolean
 *     responses:
 *       201:
 *         description: Super admin invited successfully
 */

/**
 * @swagger
 * /api/super-admin/login:
 *   post:
 *     summary: Super Admin login
 *     description: Login API for super admin
 *     tags:
 *       - SuperAdmin
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 example: superadmin@yopmail.com
 *               password:
 *                 type: string
 *                 example: superAdmin@123
 *     responses:
 *       200:
 *         description: Login successful
 *       400:
 *         description: Validation or authentication error
 */

/**
 * @swagger
 * /api/super-admin/deactivate-admin-user:
 *   post:
 *     summary: Deactivate admin and all invited nurses
 *     tags:
 *       - SuperAdmin
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - adminId
 *             properties:
 *               adminId:
 *                 type: string
 *                 example: 64f1c2e9b1a2c3d4e5f67890
 *     responses:
 *       200:
 *         description: Admin and nurses deactivated successfully
 *       403:
 *         description: Only super admin can perform this action
 *       404:
 *         description: Admin not found
 */

/**
 * @swagger
 * /api/super-admin/activate-admin-user:
 *   post:
 *     summary: Activate admin user
 *     tags:
 *       - SuperAdmin
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - adminId
 *             properties:
 *               adminId:
 *                 type: string
 *                 example: 64f1c2e9b1a2c3d4e5f67890
 *     responses:
 *       200:
 *         description: Admin activated successfully
 *       403:
 *         description: Only super admin can perform this action
 *       404:
 *         description: Admin not found
 */

/**
 * @swagger
 * /api/super-admin/superadmin-roles:
 *   get:
 *     summary: List all superadmin roles
 *     description: Returns all active roles superadmin
 *     tags:
 *       - SuperAdmin
 *     responses:
 *       200:
 *         description: Superadmin roles fetched successfully
 *       403:
 *         description: Only super admin can perform this action
 */

/**
 * @swagger
 * /api/super-admin/permissions:
 *   get:
 *     summary: List all permissions
 *     description: Returns all permissions from the database. Only accessible by super admin.
 *     tags:
 *       - Role
 *     responses:
 *       200:
 *         description: Permissions fetched successfully
 *       403:
 *         description: Only super admin can perform this action
 */

/**
 * @swagger
 * /api/super-admin/create-role:
 *   post:
 *     summary: Create new role Super Admin
 *     description: Only super admin can create a role.
 *     tags:
 *       - Role
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - roleType
 *               - permissions
 *             properties:
 *               name:
 *                 type: string
 *               roleType:
 *                 type: string
 *                 enum: [admin, systemuser, superadmin]
 *               permissions:
 *                 type: array
 *                 items:
 *                   type: string
 *     responses:
 *       201:
 *         description: Role created successfully
 *       403:
 *         description: Unauthorized
 */

/**
 * @swagger
 * /api/super-admin/role/{roleId}:
 *   get:
 *     summary: Get role by id
 *     description: Only super admin can fetch role details.
 *     tags:
 *       - Role
 *     parameters:
 *       - in: path
 *         name: roleId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Role fetched successfully
 *       404:
 *         description: Role not found
 *       403:
 *         description: Unauthorized
 */

/**
 * @swagger
 * /api/super-admin/role/{roleId}:
 *   put:
 *     summary: Update existing role
 *     description: Only super admin can update role name and permissions. Role type cannot be modified.
 *     tags:
 *       - Role
 *     parameters:
 *       - in: path
 *         name: roleId
 *         required: true
 *         schema:
 *           type: string
 *         description: Role ID to update
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 example: Manager
 *               permissions:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example:
 *                   - 698ed0fb3543e8fc8833db1e
 *                   - 698ed0fb3543e8fc8833db25
 *     responses:
 *       200:
 *         description: Role updated successfully
 *       400:
 *         description: Invalid request
 *       403:
 *         description: Only super admin can perform this action
 *       404:
 *         description: Role not found
 */

/**
 * @swagger
 * /api/super-admin/role/{roleId}:
 *   delete:
 *     summary: Delete role by id
 *     description: Only super admin can delete role. System roles cannot be deleted.
 *     tags:
 *       - Role
 *     parameters:
 *       - in: path
 *         name: roleId
 *         required: true
 *         schema:
 *           type: string
 *         description: Role ID to delete
 *     responses:
 *       200:
 *         description: Role deleted successfully
 *       400:
 *         description: Cannot delete system role
 *       403:
 *         description: Unauthorized
 *       404:
 *         description: Role not found
 */

/**
 * @swagger
 * /api/super-admin/role/{roleId}/deactivate:
 *   put:
 *     summary: Deactivate role and all users assigned to it
 *     description: Only super admin can deactivate role and all users assigned to this role.
 *     tags:
 *       - Role
 *     parameters:
 *       - in: path
 *         name: roleId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Role and users deactivated successfully
 *       403:
 *         description: Unauthorized
 *       404:
 *         description: Role not found
 */

/**
 * @swagger
 * /api/super-admin/my-routes:
 *   get:
 *     summary: Get all routes accessible to logged-in super admin
 *     description: Returns all routes mapped via roles and permissions of logged-in super admin.
 *     tags:
 *       - SuperAdmin
 *     responses:
 *       200:
 *         description: Routes fetched successfully
 *       403:
 *         description: Unauthorized
 */

/**
 * @swagger
 * /api/super-admin/list:
 *   get:
 *     summary: List all superadmin users
 *     description: Returns all superadmin users. Only accessible by superadmin.
 *     tags:
 *       - SuperAdmin
 *     responses:
 *       200:
 *         description: Superadmin users fetched successfully
 *       403:
 *         description: Unauthorized
 */

/**
 * @swagger
 * /api/super-admin/{superAdminId}/activate:
 *   put:
 *     summary: Activate superadmin user
 *     tags:
 *       - SuperAdmin
 *     parameters:
 *       - in: path
 *         name: superAdminId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Superadmin activated successfully
 *       403:
 *         description: Unauthorized
 *       404:
 *         description: Superadmin not found
 */

/**
 * @swagger
 * /api/super-admin/{superAdminId}/deactivate:
 *   put:
 *     summary: Deactivate superadmin user
 *     tags:
 *       - SuperAdmin
 *     parameters:
 *       - in: path
 *         name: superAdminId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Superadmin deactivated successfully
 *       403:
 *         description: Unauthorized
 *       404:
 *         description: Superadmin not found
 */

/**
 * @swagger
 * /api/super-admin/{superAdminId}:
 *   get:
 *     summary: Get superadmin by ID
 *     tags:
 *       - SuperAdmin
 *     parameters:
 *       - in: path
 *         name: superAdminId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Superadmin fetched successfully
 *       403:
 *         description: Unauthorized
 *       404:
 *         description: Superadmin not found
 */

/**
 * @swagger
 * /api/super-admin/{superAdminId}:
 *   put:
 *     summary: Update superadmin by ID
 *     tags:
 *       - SuperAdmin
 *     parameters:
 *       - in: path
 *         name: superAdminId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               email:
 *                 type: string
 *               roles:
 *                 type: array
 *                 items:
 *                   type: string
 *               isActive:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Superadmin updated successfully
 *       403:
 *         description: Unauthorized
 *       404:
 *         description: Superadmin not found
 */

/**
 * @swagger
 * /api/super-admin/count:
 *   get:
 *     summary: Get total count of superadmins
 *     description: Returns total number of superadmin users. Only accessible by superadmin.
 *     tags:
 *       - SuperAdmin
 *     responses:
 *       200:
 *         description: Superadmin count fetched successfully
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
 *                   example: Fetched successfully
 *                 responseObject:
 *                   type: object
 *                   properties:
 *                     totalSuperAdmins:
 *                       type: number
 *                       example: 5
 *                 statusCode:
 *                   type: number
 *                   example: 200
 *       403:
 *         description: Unauthorized
 */