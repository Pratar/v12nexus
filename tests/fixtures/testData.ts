// tests/fixtures/testData.ts
import { Contribution, ContributionType, ReputationLevel } from '../../src/core/reputation/types';

export interface TestUser {
  id: string;
  name: string;
  email: string;
  walletAddress: string;
  createdAt: Date;
}

export interface TestContribution {
  id: string;
  userId: string;
  type: ContributionType;
  value: number;
  description: string;
  verified: boolean;
  createdAt: Date;
  validationScore: number;
}

export interface TestDatabase {
  users: Map<string, TestUser>;
  contributions: Map<string, TestContribution>;
  reputations: Map<string, any>;
  close(): Promise<void>;
}

export async function createTestDatabase(): Promise<TestDatabase> {
  const db: TestDatabase = {
    users: new Map(),
    contributions: new Map(),
    reputations: new Map(),
    async close() {
      // Cleanup test database
    }
  };
  
  return db;
}

export async function createTestUser(db: TestDatabase, userData?: Partial<TestUser>): Promise<TestUser> {
  const user: TestUser = {
    id: `user-${Date.now()}-${Math.random()}`,
    name: userData?.name || 'Test User',
    email: userData?.email || `test-${Date.now()}@example.com`,
    walletAddress: userData?.walletAddress || `0x${Math.random().toString(16).substr(2, 40)}`,
    createdAt: new Date(),
    ...userData
  };
  
  db.users.set(user.id, user);
  db.reputations.set(user.id, {
    userId: user.id,
    score: 0,
    level: ReputationLevel.SEEDLING,
    lastUpdated: new Date()
  });
  
  return user;
}

export async function createTestContribution(
  db: TestDatabase, 
  contributionData: Partial<TestContribution>
): Promise<TestContribution> {
  const contribution: TestContribution = {
    id: `contribution-${Date.now()}-${Math.random()}`,
    userId: contributionData.userId || 'default-user',
    type: contributionData.type || ContributionType.CODE,
    value: contributionData.value || 10,
    description: contributionData.description || 'Test contribution',
    verified: contributionData.verified ?? true,
    createdAt: new Date(),
    validationScore: contributionData.validationScore || 1.0,
    ...contributionData
  };
  
  db.contributions.set(contribution.id, contribution);
  return contribution;
}

export function createMockContribution(overrides: Partial<Contribution> = {}): Contribution {
  return {
    id: `mock-contribution-${Date.now()}`,
    userId: 'mock-user',
    type: ContributionType.CODE,
    value: 10,
    description: 'Mock contribution',
    verified: true,
    createdAt: new Date(),
    validationScore: 1.0,
    ...overrides
  };
}

export function createMockUser(overrides: Partial<TestUser> = {}): TestUser {
  return {
    id: `mock-user-${Date.now()}`,
    name: 'Mock User',
    email: `mock-${Date.now()}@example.com`,
    walletAddress: `0x${Math.random().toString(16).substr(2, 40)}`,
    createdAt: new Date(),
    ...overrides
  };
}

export function createMockReputationScore(overrides: any = {}) {
  return {
    userId: 'mock-user',
    score: 100,
    level: ReputationLevel.SPROUT,
    contributions: [],
    lastUpdated: new Date(),
    ...overrides
  };
}

export function createMockValidationResult(overrides: any = {}) {
  return {
    contributionId: 'mock-contribution',
    isValid: true,
    validationScore: 0.9,
    validators: [],
    timestamp: new Date(),
    ...overrides
  };
}

export function createMockBlockchainTransaction(overrides: any = {}) {
  return {
    transactionHash: `0x${Math.random().toString(16).substr(2, 64)}`,
    status: 'confirmed',
    gasUsed: 21000,
    blockNumber: 12345,
    timestamp: new Date(),
    ...overrides
  };
}

// Test data generators for different scenarios
export const TestDataGenerators = {
  createHighReputationUser: (db: TestDatabase) => createTestUser(db, {
    name: 'High Rep User',
    email: 'highrep@example.com'
  }),
  
  createLowReputationUser: (db: TestDatabase) => createTestUser(db, {
    name: 'Low Rep User', 
    email: 'lowrep@example.com'
  }),
  
  createCodeContribution: (userId: string) => createMockContribution({
    userId,
    type: ContributionType.CODE,
    value: 15,
    description: 'Code contribution'
  }),
  
  createEducationContribution: (userId: string) => createMockContribution({
    userId,
    type: ContributionType.EDUCATION,
    value: 20,
    description: 'Educational content'
  }),
  
  createMentoringContribution: (userId: string) => createMockContribution({
    userId,
    type: ContributionType.MENTORING,
    value: 25,
    description: 'Mentoring session'
  }),
  
  createInvalidContribution: (userId: string) => createMockContribution({
    userId,
    type: ContributionType.CODE,
    value: 0,
    description: 'Invalid contribution',
    verified: false
  })
};
