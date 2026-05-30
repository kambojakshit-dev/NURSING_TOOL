import { Request, Response, NextFunction } from "express";
import JwtService from "../commanService/JWT/JwtService";
import { USER_MESSAGES } from "../constants/messages";
import { UserRepository } from "../api/authentication/UserRepository";
import { FileArray } from "express-fileupload";

export interface AuthRequest extends Request {
  user?: {
    userId: string;
    email: string;
    roles: string[];
    permissions: string[];
  };
  files?: FileArray | null;
}

export const authMiddleware = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {

  const accessToken = req.cookies?.accessToken;
  const refreshToken = req.cookies?.refreshToken;

  if (!accessToken && !refreshToken) {
    res.status(401).json({
      success: false,
      message: USER_MESSAGES.INVALID_CREDENTIALS
    });
    return;
  }

  try {

    /**
     * STEP 1 — Try access token first
     */
    if (accessToken) {

      const decodedAccess =
        JwtService.verifyAccessToken(accessToken);

      if (decodedAccess.valid && decodedAccess.payload) {

        const { userId, email, roles, permissions } =
          decodedAccess.payload;

        let isActive = false;

        const isSuperAdmin =
          Array.isArray(roles) &&
          roles.includes("SUPER_ADMIN");

        if (isSuperAdmin) {
          isActive = true;
        } else {
          const userRepo = new UserRepository();
          isActive = await userRepo.isUserActive(userId);
        }

        if (!isActive) {
          res.status(403).json({
            success: false,
            message: USER_MESSAGES.ACCOUNT_DISABLED
          });
          return;
        }

        req.user = {
          userId,
          email,
          roles,
          permissions
        };

        next();
        return;
      }

      /**
       * If token invalid but NOT expired → reject immediately
       */
      if (!decodedAccess.expired) {
        res.status(401).json({
          success: false,
          message: USER_MESSAGES.INVALID_CREDENTIALS
        });
        return;
      }
    }

    /**
     * STEP 2 — Access expired → attempt silent refresh
     */
    if (!refreshToken) {
      res.status(401).json({
        success: false,
        message: USER_MESSAGES.INVALID_CREDENTIALS
      });
      return;
    }

    const decodedRefresh =
      JwtService.verifyRefreshToken(refreshToken);

    if (!decodedRefresh.valid || !decodedRefresh.payload) {
      res.status(401).json({
        success: false,
        message: USER_MESSAGES.INVALID_CREDENTIALS
      });
      return;
    }

    const { userId, email, roles, permissions } =
      decodedRefresh.payload;

    let isActive = false;

    const isSuperAdmin =
      Array.isArray(roles) &&
      roles.includes("SUPER_ADMIN");

    if (isSuperAdmin) {
      isActive = true;
    } else {
      const userRepo = new UserRepository();
      isActive = await userRepo.isUserActive(userId);
    }

    if (!isActive) {
      res.status(403).json({
        success: false,
        message: USER_MESSAGES.ACCOUNT_DISABLED
      });
      return;
    }

    /**
     * STEP 3 — Generate new token pair
     */
    const tokenPair =
      JwtService.generateTokenPair({
        userId,
        email,
        roles,
        permissions
      });

    /**
     * STEP 4 — Attach refreshed cookies
     */
    res.cookie("accessToken", tokenPair.accessToken, {
      httpOnly: true,
      secure: true,
      sameSite: "strict",
      maxAge: tokenPair.expiresIn * 1000
    });

    res.cookie("refreshToken", tokenPair.refreshToken, {
      httpOnly: true,
      secure: true,
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000
    });

    /**
     * STEP 5 — Attach user context and continue request
     */
    req.user = {
      userId,
      email,
      roles,
      permissions
    };

    next();

  } catch (error) {

    res.status(401).json({
      success: false,
      message: USER_MESSAGES.INVALID_CREDENTIALS
    });

    return;
  }
};