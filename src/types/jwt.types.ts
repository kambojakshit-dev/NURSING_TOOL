export interface JwtPayload {
  userId: string;
  email: string;
  roles: string[];        
  permissions: string[];  
  [key: string]: any;
}

export interface JwtOptions {
  expiresIn: string | number;
  issuer?: string;
  audience?: string;
  subject?: string;
  algorithm?: string;
}

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface VerifyTokenResult {
  valid: boolean;
  payload?: JwtPayload;
  error?: string;
  expired?: boolean;
}

export interface RefreshTokenPayload extends JwtPayload {
  tokenType: 'refresh';
  version: number;
}

export interface AccessTokenPayload extends JwtPayload {
  tokenType: 'access';
}