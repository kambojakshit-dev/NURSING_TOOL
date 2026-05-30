import jwt, { SignOptions, VerifyOptions, JwtPayload as JwtLibPayload } from 'jsonwebtoken';
export const signJWTForPFT = (payload:any, expiresIn:any, secret:any) => {
  return jwt.sign(payload, secret, { expiresIn });
};