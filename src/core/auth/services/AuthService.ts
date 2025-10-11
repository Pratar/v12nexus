// src/core/auth/services/AuthService.ts
import { 
  User, 
  AuthSession, 
  AuthProviderAccount, 
  AuthProvider,
  UserRole,
  Permission,
  RolePermission,
  AuthMetrics
} from '../../types';

/**
 * Authentication Service implementing user management from v12.tex
 * 
 * Features:
 * - JWT-based authentication
 * - Role-based access control
 * - Session management
 * - Web3 wallet integration
 */
export class AuthService {
  private users: Map<string, User> = new Map();
  private sessions: Map<string, AuthSession> = new Map();
  private providerAccounts: Map<string, AuthProviderAccount[]> = new Map();
  private rolePermissions: Map<string, RolePermission[]> = new Map();

  constructor() {
    this.initializeDefaultRoles();
  }

  /**
   * Authenticate user with credentials
   */
  public async authenticate(credentials: {
    email?: string;
    password?: string;
    walletAddress?: string;
    provider?: AuthProvider;
    providerId?: string;
  }): Promise<AuthSession> {
    let user: User | undefined;

    if (credentials.email && credentials.password) {
      user = await this.authenticateWithEmail(credentials.email, credentials.password);
    } else if (credentials.walletAddress) {
      user = await this.authenticateWithWallet(credentials.walletAddress);
    } else if (credentials.provider && credentials.providerId) {
      user = await this.authenticateWithProvider(credentials.provider, credentials.providerId);
    }

    if (!user) {
      throw new Error('Invalid credentials');
    }

    if (!user.isActive) {
      throw new Error('User account is deactivated');
    }

    return this.createSession(user);
  }

  /**
   * Authorize user access to resource
   */
  public async authorize(userId: string, resource: string, action: string): Promise<boolean> {
    const user = this.users.get(userId);
    if (!user) {
      return false;
    }

    const permissions = this.getUserPermissions(userId);
    return permissions.some(permission => 
      permission.resource === resource && permission.action === action
    );
  }

  /**
   * Refresh authentication token
   */
  public async refreshToken(refreshToken: string): Promise<AuthSession> {
    const session = Array.from(this.sessions.values())
      .find(s => s.refreshToken === refreshToken && s.isActive);

    if (!session) {
      throw new Error('Invalid refresh token');
    }

    const user = this.users.get(session.userId);
    if (!user || !user.isActive) {
      throw new Error('User not found or inactive');
    }

    // Create new session
    const newSession = this.createSession(user);
    
    // Deactivate old session
    session.isActive = false;
    this.sessions.set(session.id, session);

    return newSession;
  }

  /**
   * Create new user account
   */
  public async createUser(userData: {
    email: string;
    name: string;
    walletAddress?: string;
    role?: UserRole;
  }): Promise<User> {
    // Check if user already exists
    const existingUser = Array.from(this.users.values())
      .find(u => u.email === userData.email || 
        (userData.walletAddress && u.walletAddress === userData.walletAddress));

    if (existingUser) {
      throw new Error('User already exists');
    }

    const user: User = {
      id: this.generateId(),
      email: userData.email,
      name: userData.name,
      walletAddress: userData.walletAddress,
      role: userData.role || UserRole.USER,
      isActive: true,
      isVerified: false,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    this.users.set(user.id, user);
    return user;
  }

  /**
   * Update user profile
   */
  public async updateUser(userId: string, updates: Partial<User>): Promise<User> {
    const user = this.users.get(userId);
    if (!user) {
      throw new Error('User not found');
    }

    const updatedUser = {
      ...user,
      ...updates,
      updatedAt: new Date()
    };

    this.users.set(userId, updatedUser);
    return updatedUser;
  }

  /**
   * Link provider account to user
   */
  public async linkProviderAccount(
    userId: string,
    provider: AuthProvider,
    providerId: string,
    providerData?: Record<string, any>
  ): Promise<AuthProviderAccount> {
    const account: AuthProviderAccount = {
      id: this.generateId(),
      userId,
      provider,
      providerId,
      providerData,
      isVerified: true,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const accounts = this.providerAccounts.get(userId) || [];
    accounts.push(account);
    this.providerAccounts.set(userId, accounts);

    return account;
  }

  /**
   * Get user by ID
   */
  public async getUserById(userId: string): Promise<User | null> {
    return this.users.get(userId) || null;
  }

  /**
   * Get user by email
   */
  public async getUserByEmail(email: string): Promise<User | null> {
    return Array.from(this.users.values()).find(u => u.email === email) || null;
  }

  /**
   * Get user by wallet address
   */
  public async getUserByWalletAddress(walletAddress: string): Promise<User | null> {
    return Array.from(this.users.values()).find(u => u.walletAddress === walletAddress) || null;
  }

  /**
   * Get active session
   */
  public async getActiveSession(token: string): Promise<AuthSession | null> {
    return Array.from(this.sessions.values())
      .find(s => s.token === token && s.isActive && s.expiresAt > new Date()) || null;
  }

  /**
   * Logout user
   */
  public async logout(token: string): Promise<void> {
    const session = Array.from(this.sessions.values())
      .find(s => s.token === token);

    if (session) {
      session.isActive = false;
      this.sessions.set(session.id, session);
    }
  }

  /**
   * Get authentication metrics
   */
  public getMetrics(): AuthMetrics {
    const users = Array.from(this.users.values());
    const activeUsers = users.filter(u => u.isActive).length;
    const verifiedUsers = users.filter(u => u.isVerified).length;
    
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const newUsersToday = users.filter(u => u.createdAt >= today).length;

    const sessions = Array.from(this.sessions.values());
    const activeSessions = sessions.filter(s => s.isActive).length;
    const loginRate = users.length > 0 ? activeSessions / users.length : 0;

    const providerDistribution = users.reduce((dist, user) => {
      const accounts = this.providerAccounts.get(user.id) || [];
      accounts.forEach(account => {
        dist[account.provider] = (dist[account.provider] || 0) + 1;
      });
      return dist;
    }, {} as Record<AuthProvider, number>);

    return {
      totalUsers: users.length,
      activeUsers,
      verifiedUsers,
      newUsersToday,
      loginRate,
      providerDistribution
    };
  }

  /**
   * Authenticate with email and password
   */
  private async authenticateWithEmail(email: string, password: string): Promise<User | undefined> {
    const user = await this.getUserByEmail(email);
    if (!user) {
      return undefined;
    }

    // In real implementation, verify password hash
    // For now, just return user if found
    return user;
  }

  /**
   * Authenticate with wallet address
   */
  private async authenticateWithWallet(walletAddress: string): Promise<User | undefined> {
    return await this.getUserByWalletAddress(walletAddress);
  }

  /**
   * Authenticate with provider
   */
  private async authenticateWithProvider(provider: AuthProvider, providerId: string): Promise<User | undefined> {
    const account = Array.from(this.providerAccounts.values())
      .flat()
      .find(a => a.provider === provider && a.providerId === providerId);

    if (!account) {
      return undefined;
    }

    return this.users.get(account.userId);
  }

  /**
   * Create authentication session
   */
  private createSession(user: User): AuthSession {
    const token = this.generateToken();
    const refreshToken = this.generateToken();
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

    const session: AuthSession = {
      id: this.generateId(),
      userId: user.id,
      token,
      refreshToken,
      expiresAt,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    this.sessions.set(session.id, session);

    // Update user last login
    user.lastLoginAt = new Date();
    this.users.set(user.id, user);

    return session;
  }

  /**
   * Get user permissions
   */
  private getUserPermissions(userId: string): Permission[] {
    const user = this.users.get(userId);
    if (!user) {
      return [];
    }

    const rolePermissions = this.rolePermissions.get(userId) || [];
    return rolePermissions.map(rp => ({
      id: rp.id,
      name: `permission_${rp.permissionId}`,
      description: `Permission for ${rp.permissionId}`,
      resource: 'system',
      action: 'access',
      createdAt: new Date(),
      updatedAt: new Date()
    }));
  }

  /**
   * Initialize default roles and permissions
   */
  private initializeDefaultRoles(): void {
    // This would typically load from database
    console.log('Initializing default roles and permissions');
  }

  /**
   * Generate authentication token
   */
  private generateToken(): string {
    return Math.random().toString(36).substr(2) + Math.random().toString(36).substr(2);
  }

  /**
   * Generate unique ID
   */
  private generateId(): string {
    return Math.random().toString(36).substr(2, 9);
  }
}
