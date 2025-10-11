// src/shared/types/auth.ts
import { BaseEntity } from './common';

export enum AuthProvider {
  WALLET = 'wallet',
  EMAIL = 'email',
  GOOGLE = 'google',
  GITHUB = 'github',
  DISCORD = 'discord'
}

export enum UserRole {
  USER = 'user',
  MODERATOR = 'moderator',
  ADMIN = 'admin',
  SUPER_ADMIN = 'super_admin'
}

export interface User extends BaseEntity {
  email: string;
  name: string;
  walletAddress?: string;
  role: UserRole;
  isActive: boolean;
  isVerified: boolean;
  lastLoginAt?: Date;
  profileImage?: string;
  bio?: string;
  socialLinks?: Record<string, string>;
}

export interface AuthSession extends BaseEntity {
  userId: string;
  token: string;
  refreshToken: string;
  expiresAt: Date;
  ipAddress?: string;
  userAgent?: string;
  isActive: boolean;
}

export interface AuthProviderAccount extends BaseEntity {
  userId: string;
  provider: AuthProvider;
  providerId: string;
  providerData?: Record<string, any>;
  isVerified: boolean;
}

export interface Permission extends BaseEntity {
  name: string;
  description: string;
  resource: string;
  action: string;
  conditions?: Record<string, any>;
}

export interface RolePermission extends BaseEntity {
  roleId: string;
  permissionId: string;
  grantedAt: Date;
  grantedBy: string;
}

export interface AuthMetrics {
  totalUsers: number;
  activeUsers: number;
  verifiedUsers: number;
  newUsersToday: number;
  loginRate: number;
  providerDistribution: Record<AuthProvider, number>;
}
