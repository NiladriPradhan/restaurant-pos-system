/* eslint-disable @typescript-eslint/no-explicit-any */

import bcrypt from 'bcryptjs';
import { env } from '../config/env.js';
import { AppError } from '../errors/app-error.js';
import { Role, User } from '../models/index.js';
import type {
  CreateUserInput,
  UpdateUserInput,
  UpdateUserStatusInput,
} from '@restaurant-pos/validation';
import { buildPaginationMeta } from '../utils/api-response.js';

export async function createUser(input: CreateUserInput, creatorId?: string) {
  const email = input.email.toLowerCase();
  const existingEmail = await User.findOne({ email });
  if (existingEmail) {
    throw AppError.conflict('A user with this email already exists.');
  }

  const existingPhone = await User.findOne({ phone: input.phone });
  if (existingPhone) {
    throw AppError.conflict('A user with this phone number already exists.');
  }

  if (input.username) {
    const existingUsername = await User.findOne({ username: input.username.toLowerCase() });
    if (existingUsername) {
      throw AppError.conflict('A user with this username already exists.');
    }
  }

  const roleObj = await Role.findById(input.role);
  if (!roleObj) {
    throw AppError.notFound('Role not found.');
  }

  const hashedPassword = await bcrypt.hash(input.password, env.BCRYPT_SALT_ROUNDS);

  const user = await User.create({
    fullName: input.fullName,
    username: input.username ? input.username.toLowerCase() : undefined,
    email,
    phone: input.phone,
    password: hashedPassword,
    role: roleObj._id,
    isActive: input.isActive ?? true,
    createdBy: creatorId ? creatorId : undefined,
  });

  return getUserById(user._id.toString());
}

export async function getUsers(query: {
  page?: number;
  limit?: number;
  search?: string;
  role?: string;
  isActive?: boolean;
}) {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(query.limit) || 10));
  const skip = (page - 1) * limit;

  const filter: Record<string, any> = { isDeleted: false };

  if (query.search) {
    const searchRegex = new RegExp(query.search, 'i');
    filter.$or = [
      { fullName: searchRegex },
      { email: searchRegex },
      { phone: searchRegex },
      { username: searchRegex },
    ];
  }

  if (query.role) {
    // If role name or role ID is passed
    const roleDoc = await Role.findOne({
      $or: [
        { _id: query.role.match(/^[0-9a-fA-F]{24}$/) ? query.role : null },
        { name: query.role.toLowerCase() },
      ],
    });
    if (roleDoc) {
      filter.role = roleDoc._id;
    }
  }

  if (typeof query.isActive === 'boolean') {
    filter.isActive = query.isActive;
  }

  const [users, totalItems] = await Promise.all([
    User.find(filter)
      .populate('role', 'name description permissions')
      .populate('createdBy', 'fullName email')
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    User.countDocuments(filter),
  ]);

  const pagination = buildPaginationMeta(page, limit, totalItems);

  return {
    items: users.map((user) => sanitizeUser(user)),
    pagination,
  };
}

export async function getUserById(id: string) {
  const user = await User.findOne({ _id: id, isDeleted: false })
    .populate('role', 'name description permissions')
    .populate('createdBy', 'fullName email')
    .populate('updatedBy', 'fullName email')
    .select('-password');

  if (!user) {
    throw AppError.notFound('User not found.');
  }

  return sanitizeUser(user);
}

export async function updateUser(id: string, input: UpdateUserInput, updaterId?: string) {
  const user = await User.findOne({ _id: id, isDeleted: false });
  if (!user) {
    throw AppError.notFound('User not found.');
  }

  if (input.email && input.email.toLowerCase() !== user.email) {
    const existingEmail = await User.findOne({
      email: input.email.toLowerCase(),
      _id: { $ne: id },
    });
    if (existingEmail) {
      throw AppError.conflict('A user with this email already exists.');
    }
    user.email = input.email.toLowerCase();
  }

  if (input.phone && input.phone !== user.phone) {
    const existingPhone = await User.findOne({ phone: input.phone, _id: { $ne: id } });
    if (existingPhone) {
      throw AppError.conflict('A user with this phone number already exists.');
    }
    user.phone = input.phone;
  }

  if (input.username && input.username.toLowerCase() !== user.username) {
    const existingUsername = await User.findOne({
      username: input.username.toLowerCase(),
      _id: { $ne: id },
    });
    if (existingUsername) {
      throw AppError.conflict('A user with this username already exists.');
    }
    user.username = input.username.toLowerCase();
  }

  if (input.role) {
    const roleObj = await Role.findById(input.role);
    if (!roleObj) {
      throw AppError.notFound('Role not found.');
    }
    user.role = roleObj._id;
  }

  if (input.fullName) {
    user.fullName = input.fullName;
  }

  if (input.password) {
    user.password = await bcrypt.hash(input.password, env.BCRYPT_SALT_ROUNDS);
  }

  if (typeof input.isActive === 'boolean') {
    user.isActive = input.isActive;
  }

  if (updaterId) {
    user.updatedBy = updaterId as any;
  }

  await user.save();
  return getUserById(id);
}

export async function updateUserStatus(
  id: string,
  input: UpdateUserStatusInput,
  updaterId?: string,
) {
  const user = await User.findOne({ _id: id, isDeleted: false });
  if (!user) {
    throw AppError.notFound('User not found.');
  }

  user.isActive = input.isActive;
  if (updaterId) {
    user.updatedBy = updaterId as any;
  }

  await user.save();
  return getUserById(id);
}

export async function deleteUser(id: string, updaterId?: string) {
  const user = await User.findOne({ _id: id, isDeleted: false });
  if (!user) {
    throw AppError.notFound('User not found.');
  }

  user.isDeleted = true;
  user.deletedAt = new Date();
  if (updaterId) {
    user.updatedBy = updaterId as any;
  }

  await user.save();
  return null;
}

function sanitizeUser(user: any) {
  const roleObj = user.role && typeof user.role === 'object' ? user.role : null;
  return {
    id: user._id.toString(),
    fullName: user.fullName,
    username: user.username || null,
    email: user.email,
    phone: user.phone,
    role: roleObj
      ? {
          id: roleObj._id.toString(),
          name: roleObj.name,
          description: roleObj.description,
          permissions: roleObj.permissions,
        }
      : user.role,
    roleName: roleObj ? roleObj.name : undefined,
    isActive: user.isActive,
    lastLogin: user.lastLogin,
    createdBy: user.createdBy
      ? {
          id: user.createdBy._id?.toString(),
          fullName: user.createdBy.fullName,
          email: user.createdBy.email,
        }
      : null,
    updatedBy: user.updatedBy
      ? {
          id: user.updatedBy._id?.toString(),
          fullName: user.updatedBy.fullName,
          email: user.updatedBy.email,
        }
      : null,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}
