import bcrypt from "bcrypt";
import { UserRepository } from "./UserRepository";
import { UserType } from "../../enums/UserType";
import { RoleType, ROLE_TYPE_DB_MAP } from "../../enums/RoleTypes";
import { ROLE_NAME_MAP } from "../../constants/role.constants";
import { USER_MESSAGES, ROLE_MESSAGES } from "../../constants/messages";
import { RoleModel } from "../../models/Role";
import { EmailService } from "../../commanService/Email/EmailService";
import JwtService from "../../commanService/JWT/JwtService";
import { ServiceResponse } from "../../commanService/responseHandler/ServiceResponse";
import { StatusCodes } from "http-status-codes";
import { Types } from "mongoose";
import {
  CreateAdminDTO, CreateNurseDTO, CreateRoleDTO, ListUsersDTO,
  UpdateUserStatusDTO, UpdateUserDTO, UpdateUserPasswordDTO, VerifyOtpDTO,
  UpdatePasswordByEmailDTO, DeleteNurseDTO
} from "../../Interface/Users/user.dto";
import { AwsUploadService } from "../../commanService/AWS/awsUpload.service";
// import { profile } from "console";
import { otpCache } from "../../commanService/cache/otp.cache";
import { BulkUploadNurseDTO } from "../../Interface/Users/bulkUploadNurse.dto";
import xlsx from "xlsx";
import { IUser } from "../../models/User";
import { generateStrongPassword } from "../../utils/password/generateRandomPassword";

export class UserService {
  private userRepo: UserRepository;
  private emailService: EmailService;

  constructor() {
    this.userRepo = new UserRepository();
    this.emailService = new EmailService();
  }

  async createSystemAdmin(data: CreateAdminDTO) {
    const { firstName, email } = data;

    const existing =
      await this.userRepo.findByEmailAndUserType(
        email,
        UserType.ADMIN
      );
    if (existing) {
      return ServiceResponse.failure(
        USER_MESSAGES.EMAIL_ALREADY_EXISTS,
        existing,
        StatusCodes.BAD_REQUEST
      );
    }

    const role = await RoleModel.findOne({
      name: ROLE_NAME_MAP[RoleType.SYSTEM_ADMIN],
      roleType: ROLE_TYPE_DB_MAP[RoleType.SYSTEM_ADMIN],
      isActive: true,
    });


    if (!role) {
      return ServiceResponse.failure(
        ROLE_MESSAGES.SYSTEM_ADMIN_NOT_FOUND,
        null,
        StatusCodes.BAD_REQUEST
      );
    }

    const password = generateStrongPassword(8);
    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await this.userRepo.create({
      userType: UserType.ADMIN,
      firstName,
      lastName: null,
      email,
      password: hashedPassword,
      roles: [role._id],
      isActive: true,
    });

    try {
      await this.emailService.sendWelcomeEmail(
        `${firstName}`,
        email,
        password
      );
    } catch (emailError) {
      console.error("Failed to send welcome email:", emailError);
    }

    return ServiceResponse.success(
      USER_MESSAGES.CREATED_SUCCESSFULLY,
      user,
      StatusCodes.OK
    );
  };

  async loginAdmin(
    email: string,
    password: string,
    userType: UserType
  ) {

    const user =
      await this.userRepo.findByEmailAndUserType(
        email,
        userType
      );

    if (!user) {
      return ServiceResponse.failure(
        USER_MESSAGES.INVALID_CREDENTIALS,
        null,
        StatusCodes.UNAUTHORIZED
      );
    }

    if (!user.isActive || user.deletedAt) {
      return ServiceResponse.failure(
        USER_MESSAGES.ACCOUNT_DISABLED,
        null,
        StatusCodes.FORBIDDEN
      );
    }

    const isMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!isMatch) {
      return ServiceResponse.failure(
        USER_MESSAGES.INVALID_CREDENTIALS,
        null,
        StatusCodes.UNAUTHORIZED
      );
    }

    // role check
    if (!user.roles || user.roles.length === 0) {
      return ServiceResponse.failure(
        USER_MESSAGES.ROLE_NOT_ASSIGNED,
        null,
        StatusCodes.BAD_REQUEST
      );
    }

    // active roles
    const roles = await RoleModel.find({
      _id: { $in: user.roles },
      isActive: true
    });

    if (!roles.length) {
      return ServiceResponse.failure(
        ROLE_MESSAGES.ROLE_INACTIVE_OR_MISSING,
        null,
        StatusCodes.FORBIDDEN
      );
    }

    // permissions
    const permissions: string[] = [
      ...new Set(
        roles.flatMap(role =>
          role.permissions.map(p => p.toString())
        )
      )
    ];

    // JWT payload
    const tokenPayload = {
      userId: user._id.toString(),
      email: user.email,
      userType: user.userType,
      roles: roles.map(r => r.name),
      permissions
    };

    const tokens =
      JwtService.generateTokenPair(tokenPayload);

    await this.userRepo.updateLastLogin(user._id);

    return ServiceResponse.success(
      USER_MESSAGES.LOGIN_SUCCESS,
      {
        user: {
          id: user._id,
          email: user.email,
          userType: user.userType,
          roles: roles.map(r => r.name),
          permissions
        },
        tokens
      },
      StatusCodes.OK
    );
  }


  async createNurse(data: CreateNurseDTO) {
    const {
      firstName,
      lastName,
      email,
      roleId,
      state,
      city,
      invitedByAdminId
    } = data;

    const existing =
      await this.userRepo.findByEmailAndUserType(
        email,
        UserType.NURSE
      );
    if (existing) {
      return ServiceResponse.failure(
        USER_MESSAGES.EMAIL_ALREADY_EXISTS,
        existing,
        StatusCodes.BAD_REQUEST
      );
    }


    const roleExists = await RoleModel.exists({
      _id: roleId,
      isActive: true
    });

    if (!roleExists) {
      return ServiceResponse.failure(
        ROLE_MESSAGES.ROLE_INACTIVE_OR_MISSING,
        null,
        StatusCodes.BAD_REQUEST
      );
    }
    const password = generateStrongPassword(8);
    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await this.userRepo.create({
      userType: UserType.NURSE,
      firstName,
      lastName,
      email,
      password: hashedPassword,
      roles: [new Types.ObjectId(roleId)],
      invitedByAdminId: new Types.ObjectId(invitedByAdminId),
      state,
      city,
      isActive: true
    });

    try {
      await this.emailService.sendWelcomeEmail(
        `${firstName} ${lastName}`,
        email,
        password
      );
    } catch (err) {
      console.error("Failed to send nurse welcome email:", err);
    }

    return ServiceResponse.success(
      USER_MESSAGES.CREATED_SUCCESSFULLY,
      user,
      StatusCodes.OK
    );
  };


  async listRoles(roleType?: RoleType) {

    const roles =
      await this.userRepo.findAllRoles(roleType);

    return ServiceResponse.success(
      ROLE_MESSAGES.ROLES_FETCHED_SUCCESSFULLY,
      roles,
      StatusCodes.OK
    );
  }


  async getUserById(userId: string) {
    if (!userId) {
      return ServiceResponse.failure(
        USER_MESSAGES.UNAUTHORIZED,
        null,
        StatusCodes.UNAUTHORIZED
      );
    }

    const user = await this.userRepo.findUserByIdWithRole(userId);

    if (!user) {
      return ServiceResponse.failure(
        USER_MESSAGES.USER_NOT_FOUND,
        null,
        StatusCodes.NOT_FOUND
      );
    }
    const firstRole = user.roles?.[0] ?? null;

    return ServiceResponse.success(
      USER_MESSAGES.USER_FETCHED_SUCCESSFULLY,
      {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        userType: user.userType,
        roleId: firstRole?._id ?? null,
        roleName: firstRole?.name ?? null,
        profilePicUrl:
          user.profilePicUrl
            ? await AwsUploadService.getSignedUrl(
              user.profilePicUrl
            )
            : null,
        state: user.state,
        city: user.city,
        isActive: user.isActive,
        lastLoginAt: user.lastLoginAt,
        createdAt: user.createdAt,
        updatedAT: user.updatedAt || null,
      },
      StatusCodes.OK
    );
  };

  async listUsers(filters: ListUsersDTO) {
    const { page, limit } = filters;
    const skip = (page - 1) * limit;

    const { users, total } = await this.userRepo.findAllUsers({
      userType: filters.userType,
      invitedByAdminId:
        filters.userType === UserType.NURSE
          ? filters.invitedByAdminId
          : undefined,
      skip,
      limit
    });

    const mappedUsers = users.map((user) => {
      const firstRole = user.roles?.[0] ?? null;
      console.log(user.roles)
      return {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        userType: user.userType,
        roleID: firstRole?._id ?? null,
        role: firstRole?.name ?? null,
        profilePicUrl: user.profilePicUrl ?? null,
        status: user.isActive ? "active" : "inactive",
        createdAt: user.createdAt,
        totalCompletedReportCount: user.documentCounts?.totalCompletedReportCount ?? 0,
        totalDraftReportCount: user.documentCounts?.totalDraftReportCount ?? 0,
        totalReportCount: user.documentCounts?.totalReportCount ?? 0
      };
    });

    return ServiceResponse.success(
      USER_MESSAGES.USERS_FETCHED_SUCCESSFULLY,
      {
        data: mappedUsers,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit)
        }
      },
      StatusCodes.OK
    );
  };


  async updateUserStatus(data: UpdateUserStatusDTO) {
    const { userId, isActive } = data;

    const user = await this.userRepo.findUserById(userId);
    if (!user) {
      return ServiceResponse.failure(
        USER_MESSAGES.USER_NOT_FOUND,
        null,
        StatusCodes.NOT_FOUND
      );
    }


    await this.userRepo.updateUserActiveStatus(
      new Types.ObjectId(userId),
      isActive
    );

    return ServiceResponse.success(
      USER_MESSAGES.USER_STATUS_UPDATED_SUCCESSFULLY,
      null,
      StatusCodes.OK
    );
  };


  async updateUser(data: UpdateUserDTO) {
    const { userId, firstName, lastName, profilePicFile } = data;

    const user = await this.userRepo.findUserById(userId);
    if (!user) {
      return ServiceResponse.failure(
        USER_MESSAGES.USER_NOT_FOUND,
        null,
        StatusCodes.NOT_FOUND
      );
    }

    const updatePayload: Record<string, unknown> = {};

    if (firstName) updatePayload.firstName = firstName;
    if (lastName) updatePayload.lastName = lastName;

    if (profilePicFile) {
      const uploadResult = await AwsUploadService.updateFile(
        {
          data: profilePicFile.data,
          mimetype: profilePicFile.mimetype,
          originalName: profilePicFile.name
        },
        user.profilePicUrl ?? undefined
      );

      updatePayload.profilePicUrl = uploadResult.fileUrl;
      updatePayload.profilePicFileName = uploadResult.storedFileName;
    }

    await this.userRepo.updateUserById(
      new Types.ObjectId(userId),
      updatePayload
    );

    return ServiceResponse.success(
      USER_MESSAGES.USER_UPDATED_SUCCESSFULLY,
      null,
      StatusCodes.OK
    );
  };

  async updateUserPassword(data: UpdateUserPasswordDTO) {
    const { userId, newPassword, oldPassword } = data;

    const user = await this.userRepo.findByIdWithPassword(userId);
    if (!user) {
      return ServiceResponse.failure(
        USER_MESSAGES.USER_NOT_FOUND,
        null,
        StatusCodes.NOT_FOUND
      );
    }
    const isOldPasswordValid = await bcrypt.compare(
      oldPassword,
      user.password
    );

    if (!isOldPasswordValid) {
      return ServiceResponse.failure(
        USER_MESSAGES.INVALID_OLD_PASSWORD,
        null,
        StatusCodes.BAD_REQUEST
      );
    }
    const isSamePassword = await bcrypt.compare(
      newPassword,
      user.password
    );

    if (isSamePassword) {
      return ServiceResponse.failure(
        USER_MESSAGES.NEW_PASSWORD_SAME_AS_OLD,
        null,
        StatusCodes.BAD_REQUEST
      );
    }
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await this.userRepo.updateUserPassword(
      new Types.ObjectId(userId),
      hashedPassword
    );

    return ServiceResponse.success(
      USER_MESSAGES.PASSWORD_UPDATED_SUCCESSFULLY,
      null,
      StatusCodes.OK
    );
  };

  async getDashboardCounts(
    key: string,
    loggedInUserId?: string
  ) {
    switch (key) {

      // SUPER
      case "super": {
        const totalAdminCount =
          await this.userRepo.countUsersByType(UserType.ADMIN);

        const totalNursesCount =
          await this.userRepo.countUsersByType(UserType.NURSE);

        return ServiceResponse.success(
          USER_MESSAGES.DASHBOARD_COUNT_FETCHED,
          {
            totalAdminCount,
            totalNursesCount,
          },
          StatusCodes.OK
        );
      }

      // ADMIN
      case "admin": {
        console.log("loggedInUserId", loggedInUserId);
        if (!loggedInUserId) {
          return ServiceResponse.failure(
            USER_MESSAGES.UNAUTHORIZED,
            null,
            StatusCodes.UNAUTHORIZED
          );
        }

        const adminObjectId = new Types.ObjectId(loggedInUserId);

        // ONLY nurses invited by this admin
        const nurseIds =
          await this.userRepo.findNurseIdsByAdmin(adminObjectId);

        const totalNursesCount = nurseIds.length;

        const {
          totalReportCount,
          totalDraftReportCount,
          totalCompletedReportCount
        } = nurseIds.length === 0
            ? {
              totalReportCount: 0,
              totalDraftReportCount: 0,
              totalCompletedReportCount: 0
            }
            : await this.userRepo.getDashboardDocumentCounts(nurseIds);

        return ServiceResponse.success(
          USER_MESSAGES.DASHBOARD_COUNT_FETCHED,
          {
            totalNursesCount,
            totalReportCount,
            totalDraftReportCount,
            totalCompletedReportCount,
          },
          StatusCodes.OK
        );
      }

      //  NURSE
      case "nurse": {
        if (!loggedInUserId) {
          return ServiceResponse.failure(
            USER_MESSAGES.UNAUTHORIZED,
            null,
            StatusCodes.UNAUTHORIZED
          );
        }

        const nurseObjectId = new Types.ObjectId(loggedInUserId);

        const {
          totalReportCount,
          totalDraftReportCount,
          totalCompletedReportCount
        } = await this.userRepo.getDashboardDocumentCounts(
          nurseObjectId
        );

        return ServiceResponse.success(
          USER_MESSAGES.DASHBOARD_COUNT_FETCHED,
          {
            totalReportCount,
            totalDraftReportCount,
            totalCompletedReportCount,
          },
          StatusCodes.OK
        );
      }

      default:
        return ServiceResponse.failure(
          USER_MESSAGES.INVALID_DASHBOARD_KEY,
          null,
          StatusCodes.BAD_REQUEST
        );
    }
  };

  async sendOtpToEmail(
    email: string,
    userType: UserType
  ) {

    const user =
      await this.userRepo.findByEmailAndUserType(
        email,
        userType
      );

    if (!user) {
      return ServiceResponse.failure(
        USER_MESSAGES.USER_NOT_FOUND,
        null,
        StatusCodes.NOT_FOUND
      );
    }

    if (!user.isActive || user.deletedAt) {
      return ServiceResponse.failure(
        USER_MESSAGES.ACCOUNT_DISABLED,
        null,
        StatusCodes.FORBIDDEN
      );
    }

    // generate 6-digit OTP
    const otp = Math.floor(
      100000 + Math.random() * 900000
    ).toString();

    // unique cache key
    const otpKey = `${email.toLowerCase()}:${userType}`;

    // overwrite if exists
    otpCache.set(otpKey, otp);

    try {
      await this.emailService.sendOtpEmail(
        email,
        otp
      );
    } catch (error) {

      return ServiceResponse.failure(
        USER_MESSAGES.OTP_SEND_FAILED,
        null,
        StatusCodes.INTERNAL_SERVER_ERROR
      );
    }

    return ServiceResponse.success(
      USER_MESSAGES.OTP_SENT_SUCCESSFULLY,
      null,
      StatusCodes.OK
    );
  };

  async verifyOtp(data: VerifyOtpDTO) {

    const { email, otp, userType } = data;

    const user =
      await this.userRepo.findByEmailAndUserType(
        email,
        userType
      );

    if (!user) {
      return ServiceResponse.failure(
        USER_MESSAGES.USER_NOT_FOUND,
        null,
        StatusCodes.NOT_FOUND
      );
    }

    if (!user.isActive || user.deletedAt) {
      return ServiceResponse.failure(
        USER_MESSAGES.ACCOUNT_DISABLED,
        null,
        StatusCodes.FORBIDDEN
      );
    }

    // unique cache key
    const otpKey =
      `${email.toLowerCase()}:${userType}`;

    const cachedOtp =
      otpCache.get<string>(otpKey);

    if (!cachedOtp) {
      return ServiceResponse.failure(
        USER_MESSAGES.OTP_EXPIRED_OR_INVALID,
        null,
        StatusCodes.BAD_REQUEST
      );
    }

    if (cachedOtp !== otp) {
      return ServiceResponse.failure(
        USER_MESSAGES.INVALID_OTP,
        null,
        StatusCodes.BAD_REQUEST
      );
    }

    // delete OTP immediately after verification
    otpCache.del(otpKey);

    return ServiceResponse.success(
      USER_MESSAGES.OTP_VERIFIED_SUCCESSFULLY,
      null,
      StatusCodes.OK
    );
  }

  async updatePasswordByEmail(
    data: UpdatePasswordByEmailDTO
  ) {

    const {
      email,
      newPassword,
      userType
    } = data;

    const user =
      await this.userRepo.findByEmailAndUserType(
        email,
        userType
      );

    if (!user) {
      return ServiceResponse.failure(
        USER_MESSAGES.USER_NOT_FOUND,
        null,
        StatusCodes.NOT_FOUND
      );
    }

    if (!user.isActive || user.deletedAt) {
      return ServiceResponse.failure(
        USER_MESSAGES.ACCOUNT_DISABLED,
        null,
        StatusCodes.FORBIDDEN
      );
    }

    const hashedPassword =
      await bcrypt.hash(newPassword, 10);

    await this.userRepo.updateUserPassword(
      new Types.ObjectId(user._id),
      hashedPassword
    );

    return ServiceResponse.success(
      USER_MESSAGES.PASSWORD_UPDATED_SUCCESSFULLY,
      null,
      StatusCodes.OK
    );
  }

  async deleteNurse(data: DeleteNurseDTO) {
    const { userId } = data;

    const nurse = await this.userRepo.findUserById(userId);

    if (!nurse) {
      return ServiceResponse.failure(
        USER_MESSAGES.USER_NOT_FOUND,
        null,
        StatusCodes.NOT_FOUND
      );
    }

    if (nurse.userType !== UserType.NURSE) {
      return ServiceResponse.failure(
        USER_MESSAGES.INVALID_USER_TYPE,
        null,
        StatusCodes.BAD_REQUEST
      );
    }

    if (nurse.deletedAt) {
      return ServiceResponse.failure(
        USER_MESSAGES.USER_ALREADY_DELETED,
        null,
        StatusCodes.BAD_REQUEST
      );
    }

    await this.userRepo.softDeleteUser(
      new Types.ObjectId(userId)
    );

    return ServiceResponse.success(
      USER_MESSAGES.NURSE_DELETED_SUCCESSFULLY,
      null,
      StatusCodes.OK
    );
  };

  async bulkUploadNurses(data: BulkUploadNurseDTO) {
    const { file, invitedByAdminId } = data;

    const workbook = xlsx.read(file.data, { type: "buffer" });
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    const rows = xlsx.utils.sheet_to_json<Record<string, string>>(sheet);

    const failedUsers: { email: string; reason: string }[] = [];
    const validRows: {
      firstName: string;
      lastName: string;
      email: string;
      password: string;
    }[] = [];

    const emailSet = new Set<string>();

    //  VALIDATION
    for (const row of rows) {
      const firstName = row.firstName?.trim();
      const lastName = row.lastName?.trim();
      const email = row.email?.toLowerCase().trim();
      const password = row.password?.trim();

      if (!firstName || !lastName || !email || !password) {
        failedUsers.push({
          email: email ?? "unknown",
          reason: "Missing required fields"
        });
        continue;
      }

      if (!/^\S+@\S+\.\S+$/.test(email)) {
        failedUsers.push({
          email,
          reason: "Invalid email format"
        });
        continue;
      }

      if (emailSet.has(email)) {
        failedUsers.push({
          email,
          reason: "Duplicate email in File"
        });
        continue;
      }

      emailSet.add(email);
      validRows.push({ firstName, lastName, email, password });
    }

    // DB CHECK

    const existingUsers = await this.userRepo.findUsersByEmails(
      Array.from(emailSet),
      new Types.ObjectId(invitedByAdminId)
    );

    const existingEmailSet = new Set(existingUsers.map(u => u.email));

    //  fetch nurse role ONCE
    const nurseRoleId = await this.userRepo.getSystemUserRoleId();

    const finalInsertRows: Partial<IUser>[] = [];

    for (const row of validRows) {
      if (existingEmailSet.has(row.email)) {
        failedUsers.push({
          email: row.email,
          reason: "Email already exists"
        });
        continue;
      }

      const hashedPassword = await bcrypt.hash(row.password, 10);

      finalInsertRows.push({
        userType: UserType.NURSE,
        firstName: row.firstName,
        lastName: row.lastName,
        email: row.email,
        password: hashedPassword,
        roles: [nurseRoleId],
        invitedByAdminId: new Types.ObjectId(invitedByAdminId),
        isActive: true
      });
    }

    // INSERT

    if (finalInsertRows.length > 0) {
      await this.userRepo.bulkInsertUsers(finalInsertRows);
    }

    return ServiceResponse.success(
      USER_MESSAGES.BULK_UPLOAD_COMPLETED,
      {
        totalRows: rows.length,
        createdCount: finalInsertRows.length,
        failedCount: failedUsers.length,
        failedUsers
      },
      StatusCodes.OK
    );
  };


}
