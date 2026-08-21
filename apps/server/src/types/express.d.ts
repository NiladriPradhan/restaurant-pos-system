import type { Types } from 'mongoose';

export interface AuthTokenPayload {
  userId: string;
  email: string;
  role: string;
  permissions: string[];
}

export interface RequestUser {
  userId: Types.ObjectId;
  email: string;
  role: string;
  fullName: string;
  permissions: string[];
}

// Augment Express Request so req.user is typed globally across the server
declare module 'express' {
  interface Request {
    user?: RequestUser;
  }
}
