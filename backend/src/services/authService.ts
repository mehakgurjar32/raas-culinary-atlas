import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { env, integrations } from '../config/env';
import { sendMail } from '../config/mailer';
import { FoodPassport, IUser, User } from '../models';
import { signAuthToken } from '../middleware/auth';
import { AppError } from '../utils/errors';

function sanitizeUser(user: IUser) {
  return {
    id: user._id,
    name: user.name,
    username: user.username,
    email: user.email,
    avatarUrl: user.avatarUrl,
    role: user.role,
    isEmailVerified: user.isEmailVerified,
    preferredLanguage: user.preferredLanguage,
    favouriteCuisines: user.favouriteCuisines,
    dietaryPreferences: user.dietaryPreferences,
    bio: user.bio,
    createdAt: user.createdAt,
  };
}

async function ensurePassport(userId: string) {
  const existing = await FoodPassport.findOne({ user: userId });
  if (existing) return existing;
  const code = `RAAS-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
  return FoodPassport.create({
    user: userId,
    passportNumber: code,
    stamps: [
      {
        stampCode: 'WELCOME-RAAS',
        title: 'Voyager Enrolled',
        subtitle: 'Entered the Culinary Atlas of India',
        regionName: 'India',
        stampType: 'milestone',
        motif: 'jharokha',
        earnedAt: new Date(),
      },
    ],
    achievements: [
      {
        code: 'FIRST_VOYAGE',
        title: 'Keeper of the Atlas',
        description: 'Created your personal RAAS Food Passport.',
        unlockedAt: new Date(),
      },
    ],
    culinaryRank: 'Apprentice Voyager',
  });
}

export async function registerUser(input: {
  name: string;
  username: string;
  email: string;
  password: string;
  role?: 'explorer' | 'restaurant_owner' | 'local_contributor';
  preferredLanguage?: string;
}) {
  const existing = await User.findOne({
    $or: [{ email: input.email.toLowerCase() }, { username: input.username.toLowerCase() }],
  });
  if (existing) {
    throw new AppError('An account with that email or username already exists.', 409, 'ACCOUNT_EXISTS');
  }

  const passwordHash = await bcrypt.hash(input.password, 12);
  const rawToken = crypto.randomBytes(24).toString('hex');
  const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');

  const user = await User.create({
    name: input.name,
    username: input.username.toLowerCase(),
    email: input.email.toLowerCase(),
    passwordHash,
    role: input.role || 'explorer',
    preferredLanguage: input.preferredLanguage || 'en',
    isEmailVerified: false,
    emailVerificationToken: tokenHash,
    emailVerificationExpires: new Date(Date.now() + 24 * 60 * 60 * 1000),
    lastLoginAt: new Date(),
  });

  const passport = await ensurePassport(String(user._id));
  const verifyUrl = `${env.frontendUrl}/verify-email?token=${rawToken}`;
  const mailResult = await sendMail({
    to: user.email,
    subject: 'Verify your RAAS Culinary Atlas account',
    text: `Namaste ${user.name}! Verify your RAAS account: ${verifyUrl}`,
    html: `<p>Namaste <strong>${user.name}</strong>,</p><p>Verify your RAAS account by clicking <a href="${verifyUrl}">Verify Email</a>.</p>`,
    devPreviewUrl: verifyUrl,
  });

  const token = signAuthToken({ userId: String(user._id), role: user.role });
  return {
    token,
    user: sanitizeUser(user),
    passport,
    emailDelivery: mailResult,
  };
}

export async function loginUser(emailOrUsername: string, password: string) {
  const identifier = emailOrUsername.trim().toLowerCase();
  const user = await User.findOne({
    $or: [{ email: identifier }, { username: identifier }],
  }).select('+passwordHash');

  if (!user || !user.passwordHash) {
    throw new AppError('Invalid credentials.', 401, 'INVALID_CREDENTIALS');
  }

  const matches = await bcrypt.compare(password, user.passwordHash);
  if (!matches) {
    throw new AppError('Invalid credentials.', 401, 'INVALID_CREDENTIALS');
  }
  if (!user.isActive) {
    throw new AppError('Your account has been deactivated.', 403, 'ACCOUNT_DISABLED');
  }

  user.lastLoginAt = new Date();
  await user.save();
  const passport = await ensurePassport(String(user._id));
  const token = signAuthToken({ userId: String(user._id), role: user.role });
  return { token, user: sanitizeUser(user), passport };
}

export async function verifyEmailToken(rawToken: string) {
  const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
  const user = await User.findOne({
    emailVerificationToken: tokenHash,
    emailVerificationExpires: { $gt: new Date() },
  }).select('+emailVerificationToken +emailVerificationExpires');

  if (!user) {
    throw new AppError('Verification link is invalid or has expired.', 400, 'INVALID_TOKEN');
  }

  user.isEmailVerified = true;
  user.emailVerificationToken = undefined;
  user.emailVerificationExpires = undefined;
  await user.save();
  return { user: sanitizeUser(user), message: 'Email verified successfully.' };
}

export async function requestPasswordReset(email: string) {
  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user) {
    return {
      message: 'If an account matches that email, password reset instructions have been issued.',
    };
  }

  const rawToken = crypto.randomBytes(24).toString('hex');
  const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
  user.passwordResetToken = tokenHash;
  user.passwordResetExpires = new Date(Date.now() + 60 * 60 * 1000);
  await user.save();

  const resetUrl = `${env.frontendUrl}/reset-password?token=${rawToken}`;
  const mailResult = await sendMail({
    to: user.email,
    subject: 'Reset your RAAS password',
    text: `Reset your RAAS password using this link (valid for 1 hour): ${resetUrl}`,
    html: `<p>Click <a href="${resetUrl}">Reset Password</a> within 1 hour to set a new password.</p>`,
    devPreviewUrl: resetUrl,
  });

  return {
    message: 'If an account matches that email, password reset instructions have been issued.',
    emailDelivery: mailResult,
  };
}

export async function resetUserPassword(rawToken: string, newPassword: string) {
  const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
  const user = await User.findOne({
    passwordResetToken: tokenHash,
    passwordResetExpires: { $gt: new Date() },
  }).select('+passwordResetToken +passwordResetExpires');

  if (!user) {
    throw new AppError('Password reset token is invalid or expired.', 400, 'INVALID_TOKEN');
  }

  user.passwordHash = await bcrypt.hash(newPassword, 12);
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;
  await user.save();

  return { message: 'Password updated successfully. You may now sign in.' };
}

export function getAuthProviderStatus() {
  return {
    emailPassword: true,
    googleOAuth: integrations.hasGoogleOAuth,
    smtpConfigured: integrations.hasSmtp,
    cloudinaryConfigured: integrations.hasCloudinary,
    razorpayConfigured: integrations.hasRazorpay,
    llmConfigured: integrations.hasGemini || integrations.hasOpenAI,
    llmProvider: integrations.hasGemini ? 'gemini' : integrations.hasOpenAI ? 'openai' : 'local_knowledge_fallback',
    redisConfigured: integrations.hasRedis,
  };
}

export function buildGoogleAuthUrl(): string {
  if (!integrations.hasGoogleOAuth) {
    throw new AppError(
      'Google OAuth is not configured. Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in backend/.env.',
      501,
      'GOOGLE_OAUTH_UNCONFIGURED'
    );
  }
  const params = new URLSearchParams({
    client_id: env.googleClientId,
    redirect_uri: env.googleCallbackUrl,
    response_type: 'code',
    scope: 'openid email profile',
    access_type: 'offline',
    prompt: 'consent',
  });
  return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
}

export async function handleGoogleOAuthCallback(code: string) {
  if (!integrations.hasGoogleOAuth) {
    throw new AppError('Google OAuth is not configured.', 501, 'GOOGLE_OAUTH_UNCONFIGURED');
  }

  const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      code,
      client_id: env.googleClientId,
      client_secret: env.googleClientSecret,
      redirect_uri: env.googleCallbackUrl,
      grant_type: 'authorization_code',
    }),
  });
  if (!tokenRes.ok) {
    throw new AppError('Failed to exchange Google OAuth code.', 401, 'GOOGLE_OAUTH_FAILED');
  }
  const tokenJson = (await tokenRes.json()) as { access_token?: string };
  if (!tokenJson.access_token) {
    throw new AppError('Missing Google access token.', 401, 'GOOGLE_OAUTH_FAILED');
  }

  const profileRes = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
    headers: { Authorization: `Bearer ${tokenJson.access_token}` },
  });
  if (!profileRes.ok) {
    throw new AppError('Failed to load Google profile.', 401, 'GOOGLE_OAUTH_FAILED');
  }
  const profile = (await profileRes.json()) as {
    id: string;
    email: string;
    name: string;
    picture?: string;
    verified_email?: boolean;
  };

  let user = await User.findOne({ $or: [{ googleId: profile.id }, { email: profile.email.toLowerCase() }] });
  if (!user) {
    const baseUsername = profile.email.split('@')[0].toLowerCase().replace(/[^a-z0-9_.-]/g, '') || 'voyager';
    const suffix = crypto.randomBytes(2).toString('hex');
    user = await User.create({
      name: profile.name || baseUsername,
      username: `${baseUsername.slice(0, 24)}_${suffix}`,
      email: profile.email.toLowerCase(),
      googleId: profile.id,
      avatarUrl: profile.picture || '',
      isEmailVerified: Boolean(profile.verified_email),
      role: 'explorer',
      lastLoginAt: new Date(),
    });
  } else {
    user.googleId = user.googleId || profile.id;
    user.isEmailVerified = user.isEmailVerified || Boolean(profile.verified_email);
    user.lastLoginAt = new Date();
    await user.save();
  }

  await ensurePassport(String(user._id));
  const token = signAuthToken({ userId: String(user._id), role: user.role });
  return { token, user: sanitizeUser(user) };
}
