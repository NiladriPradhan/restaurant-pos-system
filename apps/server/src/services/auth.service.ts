import bcrypt from 'bcryptjs';
import { env } from '../config/env.js';
import { AppError } from '../errors/app-error.js';
import { Role, User } from '../models/index.js';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../helpers/jwt.helper.js';
import type { LoginInput, RegisterAdminInput } from '@restaurant-pos/validation';
import type { AuthTokenPayload } from '../types/express.js';

// ─── Register Admin ───────────────────────────────────────────────────────────

export async function registerAdmin(input: RegisterAdminInput) {
  const existingUser = await User.findOne({ email: input.email.toLowerCase() });

  if (existingUser) {
    throw AppError.conflict('A user with this email already exists.');
  }

  // Find or create the Admin role
  let adminRole = await Role.findOne({ name: 'admin' });
  if (!adminRole) {
    adminRole = await Role.create({
      name: 'admin',
      permissions: ['*'],
      description: 'Full system access.',
    });
  }

  const hashedPassword = await bcrypt.hash(input.password, env.BCRYPT_SALT_ROUNDS);

  const user = await User.create({
    fullName: input.fullName,
    email: input.email.toLowerCase(),
    phone: input.phone,
    password: hashedPassword,
    role: adminRole._id,
    isActive: true,
  });

  return sanitizeUser(user, adminRole.name, adminRole.permissions);
}

// ─── Login ────────────────────────────────────────────────────────────────────

export async function login(input: LoginInput) {
  // Explicitly select password (it is excluded by default)
  const user = await User.findOne({
    email: input.email.toLowerCase(),
    isDeleted: false,
  })
    .select('+password')
    .populate<{ role: { name: string; permissions: string[] } }>('role', 'name permissions');

  if (!user) {
    throw AppError.unauthorized('Invalid email or password.');
  }

  if (!user.isActive) {
    throw AppError.unauthorized('Your account is inactive. Please contact the administrator.');
  }

  const isPasswordValid = await bcrypt.compare(input.password, user.password);

  if (!isPasswordValid) {
    throw AppError.unauthorized('Invalid email or password.');
  }

  const roleName = (user.role as unknown as { name: string; permissions: string[] }).name;
  const rolePermissions = (user.role as unknown as { name: string; permissions: string[] }).permissions;

  const payload: AuthTokenPayload = {
    userId: user._id.toString(),
    email: user.email,
    role: roleName,
    permissions: rolePermissions,
  };

  const accessToken = signAccessToken(payload);
  const refreshToken = signRefreshToken(payload);

  // Update lastLogin timestamp
  await User.findByIdAndUpdate(user._id, { lastLogin: new Date() });

  return {
    accessToken,
    refreshToken,
    user: {
      id: user._id.toString(),
      fullName: user.fullName,
      email: user.email,
      role: roleName,
      permissions: rolePermissions,
    },
  };
}

// ─── Refresh Token ────────────────────────────────────────────────────────────

export async function refreshAccessToken(token: string) {
  let payload: AuthTokenPayload;

  try {
    payload = verifyRefreshToken(token);
  } catch {
    throw AppError.unauthorized('Invalid or expired refresh token.');
  }

  const user = await User.findOne({
    _id: payload.userId,
    isActive: true,
    isDeleted: false,
  }).populate<{ role: { name: string; permissions: string[] } }>('role', 'name permissions');

  if (!user) {
    throw AppError.unauthorized('User no longer exists or is inactive.');
  }

  const roleName = (user.role as unknown as { name: string; permissions: string[] }).name;
  const rolePermissions = (user.role as unknown as { name: string; permissions: string[] }).permissions;

  const newPayload: AuthTokenPayload = {
    userId: user._id.toString(),
    email: user.email,
    role: roleName,
    permissions: rolePermissions,
  };

  return { accessToken: signAccessToken(newPayload) };
}

// ─── Get Profile ──────────────────────────────────────────────────────────────

export async function getProfile(userId: string) {
  const user = await User.findOne({
    _id: userId,
    isDeleted: false,
  }).populate<{ role: { name: string; permissions: string[] } }>('role', 'name permissions');

  if (!user) {
    throw AppError.notFound('User not found.');
  }

  const role = user.role as unknown as { name: string; permissions: string[] };

  return {
    id: user._id.toString(),
    fullName: user.fullName,
    email: user.email,
    phone: user.phone,
    role: role.name,
    permissions: role.permissions,
    isActive: user.isActive,
    lastLogin: user.lastLogin,
    createdAt: user.createdAt,
  };
}

// ─── Private helpers ──────────────────────────────────────────────────────────

function sanitizeUser(user: InstanceType<typeof User>, roleName: string, permissions: string[]) {
  return {
    id: user._id.toString(),
    fullName: user.fullName,
    email: user.email,
    phone: user.phone,
    role: roleName,
    permissions,
    isActive: user.isActive,
    createdAt: user.createdAt,
  };
}
