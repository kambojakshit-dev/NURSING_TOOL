import jwt, { SignOptions, VerifyOptions, JwtPayload as JwtLibPayload } from 'jsonwebtoken';
import crypto from 'crypto';

import {
    JwtPayload,
    TokenPair,
    VerifyTokenResult,
    RefreshTokenPayload,
    AccessTokenPayload,
    JwtOptions
} from '../../types/jwt.types';
import jwtConfig from '../../config/jwt.config';

export class JwtService {
    private static instance: JwtService;
    private config = jwtConfig;

    private constructor() {
        this.validateConfig();
    }

    public static getInstance(): JwtService {
        if (!JwtService.instance) {
            JwtService.instance = new JwtService();
        }
        return JwtService.instance;
    }

    private validateConfig(): void {
        if (!this.config.accessTokenSecret || this.config.accessTokenSecret === 'your-access-token-secret-change-this') {
            console.warn('  JWT_ACCESS_SECRET is not set or is using default value');
        }

        if (!this.config.refreshTokenSecret || this.config.refreshTokenSecret === 'your-refresh-token-secret-change-this') {
            console.warn('  JWT_REFRESH_SECRET is not set or is using default value');
        }
    }

    public generateAccessToken(payload: JwtPayload, customOptions?: JwtOptions): string {
        const tokenPayload: AccessTokenPayload = {
            ...payload,
            tokenType: 'access',
        };

        const expiresIn = customOptions?.expiresIn || this.config.accessTokenExpiry;

        const expiresInSeconds = this.parseExpiryToSeconds(expiresIn);

        const options: SignOptions = {
            expiresIn: expiresInSeconds,
            issuer: customOptions?.issuer || this.config.issuer,
            algorithm: (customOptions?.algorithm as any) || this.config.algorithm,
        };

        if (customOptions?.audience) {
            options.audience = customOptions.audience;
        }

        if (customOptions?.subject) {
            options.subject = customOptions.subject;
        }

        return jwt.sign(tokenPayload, this.config.accessTokenSecret, options);
    }

    public generateRefreshToken(payload: JwtPayload, customOptions?: JwtOptions): string {
        const tokenPayload: RefreshTokenPayload = {
            ...payload,
            tokenType: 'refresh',
            version: 1,
        };
        const expiresIn = customOptions?.expiresIn || this.config.refreshTokenExpiry;

        const expiresInSeconds = this.parseExpiryToSeconds(expiresIn);
        const options: SignOptions = {
            expiresIn: expiresInSeconds,
            issuer: customOptions?.issuer || this.config.issuer,
            algorithm: (customOptions?.algorithm as any) || this.config.algorithm,
        };

        if (customOptions?.audience) {
            options.audience = customOptions.audience;
        }

        if (customOptions?.subject) {
            options.subject = customOptions.subject;
        }

        return jwt.sign(tokenPayload, this.config.refreshTokenSecret, options);
    }

    public generateTokenPair(payload: JwtPayload): TokenPair {
        const accessToken = this.generateAccessToken(payload);
        const refreshToken = this.generateRefreshToken(payload);

        const expiresIn = this.parseExpiryToSeconds(this.config.accessTokenExpiry);

        return {
            accessToken,
            refreshToken,
            expiresIn,
        };
    }

    public verifyAccessToken(token: string): VerifyTokenResult {
        return this.verifyToken(token, this.config.accessTokenSecret, 'access');
    }

    public verifyRefreshToken(token: string): VerifyTokenResult {
        return this.verifyToken(token, this.config.refreshTokenSecret, 'refresh');
    }

    private verifyToken(token: string, secret: string, expectedType: 'access' | 'refresh'): VerifyTokenResult {
        try {
            const options: VerifyOptions = {
                issuer: this.config.issuer,
                algorithms: [this.config.algorithm],
            };

            const payload = jwt.verify(token, secret, options) as JwtLibPayload & { tokenType?: string };

            if (payload.tokenType !== expectedType) {
                return {
                    valid: false,
                    error: `Invalid token type. Expected ${expectedType}, got ${payload.tokenType}`,
                };
            }

            return {
                valid: true,
                payload: payload as JwtPayload,
            };
        } catch (error: any) {
            const result: VerifyTokenResult = {
                valid: false,
                error: error.message,
            };

            if (error.name === 'TokenExpiredError') {
                result.expired = true;
                result.error = 'Token has expired';
            } else if (error.name === 'JsonWebTokenError') {
                result.error = 'Invalid token';
            }

            return result;
        }
    }

    public decodeToken(token: string): JwtPayload | null {
        try {
            const decoded = jwt.decode(token);
            return decoded as JwtPayload;
        } catch {
            return null;
        }
    }

    public refreshAccessToken(refreshToken: string): TokenPair | null {
        const verification = this.verifyRefreshToken(refreshToken);

        if (!verification.valid || !verification.payload) {
            return null;
        }

        const { tokenType, version, ...userPayload } = verification.payload;

        return this.generateTokenPair(userPayload);
    }

    public generateTokenHash(token: string): string {
        return crypto.createHash('sha256').update(token).digest('hex');
    }

    public extractTokenFromHeader(authHeader: string | undefined): string | null {
        if (!authHeader) return null;

        const parts = authHeader.split(' ');
        if (parts.length !== 2 || parts[0] !== 'Bearer') {
            return null;
        }

        return parts[1];
    }

    private parseExpiryToSeconds(expiry: string | number): number {
        if (typeof expiry === 'number') {
            return expiry; // Already in seconds
        }

        const match = expiry.match(/^(\d+)([smhd])$/);
        if (!match) {
            return 15 * 60; // Default 15 minutes
        }

        const value = parseInt(match[1]);
        const unit = match[2];

        switch (unit) {
            case 's': return value;
            case 'm': return value * 60;
            case 'h': return value * 60 * 60;
            case 'd': return value * 60 * 60 * 24;
            default: return 15 * 60;
        }
    }

    public getTokenExpiration(token: string): Date | null {
        const decoded = this.decodeToken(token);

        if (!decoded || !decoded.exp) {
            return null;
        }

        return new Date(decoded.exp * 1000);
    }

    public isTokenExpiringSoon(token: string, thresholdMinutes: number = 5): boolean {
        const expirationDate = this.getTokenExpiration(token);

        if (!expirationDate) {
            return false;
        }

        const now = new Date();
        const diffInMinutes = (expirationDate.getTime() - now.getTime()) / (1000 * 60);

        return diffInMinutes <= thresholdMinutes;
    }

    public validatePayload(payload: any): boolean {
        if (!payload || typeof payload !== 'object') {
            return false;
        }

        const requiredFields = ['userId', 'email', 'role'];
        return requiredFields.every(field => field in payload);
    }

    public createAuthCookie(token: string, isRefreshToken: boolean = false): string {
        const options = {
            ...this.config.cookieOptions,
            maxAge: isRefreshToken
                ? this.parseExpiryToSeconds(this.config.refreshTokenExpiry) * 1000
                : this.parseExpiryToSeconds(this.config.accessTokenExpiry) * 1000,
        };

        const cookieName = isRefreshToken ? 'refreshToken' : 'token';

        return `${cookieName}=${token}; HttpOnly=${options.httpOnly}; Secure=${options.secure}; SameSite=${options.sameSite}; Max-Age=${options.maxAge}; Path=/`;
    }

    public getClearAuthCookies(): string[] {
        return [
            'token=; HttpOnly=true; Secure=true; SameSite=strict; Max-Age=0; Path=/',
            'refreshToken=; HttpOnly=true; Secure=true; SameSite=strict; Max-Age=0; Path=/',
        ];
    }
}

export default JwtService.getInstance();