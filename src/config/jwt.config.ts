import { Algorithm } from "jsonwebtoken";
import { env } from "./env";

export interface JwtConfig {
  accessTokenSecret: string;
  refreshTokenSecret: string;
  accessTokenExpiry: string;
  refreshTokenExpiry: string;
  issuer: string;
  algorithm: Algorithm;
  cookieOptions: {
    httpOnly: boolean;
    secure: boolean;
    sameSite: 'strict' | 'lax' | 'none';
    maxAge: number;
  };
}

const getJwtConfig = (): JwtConfig => {
  const isProduction = env.NODE_ENV === 'production';
  
  return {
    accessTokenSecret: env.JWT_ACCESS_SECRET || 'your-access-token-secret-change-this',
    refreshTokenSecret: env.JWT_REFRESH_SECRET || 'your-refresh-token-secret-change-this',
    accessTokenExpiry: env.JWT_ACCESS_EXPIRY || '15m',
    refreshTokenExpiry: env.JWT_REFRESH_EXPIRY || '7d',
    issuer: env.JWT_ISSUER || 'your-app-name',
    algorithm: 'HS256',
    cookieOptions: {
      httpOnly: true,
      secure: isProduction,
      sameSite: isProduction ? 'strict' : 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days in milliseconds
    },
  };
};

export default getJwtConfig();