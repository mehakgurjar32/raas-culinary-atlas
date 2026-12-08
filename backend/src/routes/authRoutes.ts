import { Router } from 'express';
import { env } from '../config/env';
import { authenticate, AuthenticatedRequest } from '../middleware/auth';
import { authRateLimiter } from '../middleware/rateLimit';
import { validateBody } from '../middleware/validate';
import {
  buildGoogleAuthUrl,
  getAuthProviderStatus,
  handleGoogleOAuthCallback,
  loginUser,
  registerUser,
  requestPasswordReset,
  resetUserPassword,
  verifyEmailToken,
} from '../services/authService';
import { asyncHandler } from '../utils/errors';
import { forgotPasswordSchema, loginSchema, registerSchema, resetPasswordSchema } from '../validators/schemas';

const router = Router();

function setAuthCookie(res: import('express').Response, token: string) {
  res.cookie('raas_token', token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: !env.isDev,
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

router.get('/providers', (_req, res) => {
  res.json({ success: true, data: getAuthProviderStatus() });
});

router.post(
  '/register',
  authRateLimiter,
  validateBody(registerSchema),
  asyncHandler(async (req, res) => {
    const result = await registerUser(req.body);
    setAuthCookie(res, result.token);
    res.status(201).json({ success: true, data: result });
  })
);

router.post(
  '/login',
  authRateLimiter,
  validateBody(loginSchema),
  asyncHandler(async (req, res) => {
    const result = await loginUser(req.body.emailOrUsername, req.body.password);
    setAuthCookie(res, result.token);
    res.json({ success: true, data: result });
  })
);

router.post('/logout', (_req, res) => {
  res.clearCookie('raas_token');
  res.json({ success: true, data: { loggedOut: true } });
});

router.get(
  '/me',
  authenticate,
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    res.json({
      success: true,
      data: {
        user: {
          id: req.user!._id,
          name: req.user!.name,
          username: req.user!.username,
          email: req.user!.email,
          avatarUrl: req.user!.avatarUrl,
          role: req.user!.role,
          isEmailVerified: req.user!.isEmailVerified,
          preferredLanguage: req.user!.preferredLanguage,
          favouriteCuisines: req.user!.favouriteCuisines,
          dietaryPreferences: req.user!.dietaryPreferences,
          bio: req.user!.bio,
        },
      },
    });
  })
);

router.post(
  '/verify-email',
  asyncHandler(async (req, res) => {
    const token = String(req.body.token || '');
    const data = await verifyEmailToken(token);
    res.json({ success: true, data });
  })
);

router.post(
  '/forgot-password',
  authRateLimiter,
  validateBody(forgotPasswordSchema),
  asyncHandler(async (req, res) => {
    const data = await requestPasswordReset(req.body.email);
    res.json({ success: true, data });
  })
);

router.post(
  '/reset-password',
  authRateLimiter,
  validateBody(resetPasswordSchema),
  asyncHandler(async (req, res) => {
    const data = await resetUserPassword(req.body.token, req.body.newPassword);
    res.json({ success: true, data });
  })
);

router.get(
  '/google',
  asyncHandler(async (_req, res) => {
    const url = buildGoogleAuthUrl();
    res.redirect(url);
  })
);

router.get(
  '/google/callback',
  asyncHandler(async (req, res) => {
    const code = String(req.query.code || '');
    const result = await handleGoogleOAuthCallback(code);
    setAuthCookie(res, result.token);
    res.redirect(`${env.frontendUrl}/profile?auth=google`);
  })
);

export default router;
