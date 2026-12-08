import { NextFunction, Request, Response } from 'express';
import jwt, { SignOptions } from 'jsonwebtoken';
import { env } from '../config/env';
import { IUser, User } from '../models';
import { AppError } from '../utils/errors';

export interface AuthTokenPayload {
  userId: string;
  role: IUser['role'];
}

export interface AuthenticatedRequest extends Request {
  user?: IUser;
}

export function signAuthToken(payload: AuthTokenPayload): string {
  return jwt.sign(payload, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn as SignOptions['expiresIn'],
  });
}

export function verifyAuthToken(token: string): AuthTokenPayload {
  return jwt.verify(token, env.jwtSecret) as AuthTokenPayload;
}

function extractToken(req: Request): string | null {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  if (req.cookies?.raas_token) {
    return String(req.cookies.raas_token);
  }
  return null;
}

export async function authenticate(req: AuthenticatedRequest, _res: Response, next: NextFunction) {
  try {
    const token = extractToken(req);
    if (!token) {
      return next(new AppError('Authentication required. Please sign in.', 401, 'UNAUTHORIZED'));
    }
    const decoded = verifyAuthToken(token);
    const user = await User.findById(decoded.userId);
    if (!user || !user.isActive) {
      return next(new AppError('User account is inactive or no longer exists.', 401, 'UNAUTHORIZED'));
    }
    req.user = user;
    next();
  } catch {
    next(new AppError('Invalid or expired session token.', 401, 'INVALID_TOKEN'));
  }
}

export async function optionalAuth(req: AuthenticatedRequest, _res: Response, next: NextFunction) {
  try {
    const token = extractToken(req);
    if (!token) return next();
    const decoded = verifyAuthToken(token);
    const user = await User.findById(decoded.userId);
    if (user && user.isActive) {
      req.user = user;
    }
  } catch {
    // Ignore invalid optional token and continue as guest
  }
  next();
}
