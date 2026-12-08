import { NextFunction, Response } from 'express';
import { UserRole } from '../models';
import { AppError } from '../utils/errors';
import { AuthenticatedRequest } from './auth';

export function requireRole(...roles: UserRole[]) {
  return (req: AuthenticatedRequest, _res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new AppError('Authentication required.', 401, 'UNAUTHORIZED'));
    }
    if (!roles.includes(req.user.role)) {
      return next(
        new AppError(
          `Access restricted. Requires one of: ${roles.join(', ')}`,
          403,
          'FORBIDDEN'
        )
      );
    }
    next();
  };
}
