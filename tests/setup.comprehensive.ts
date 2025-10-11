// tests/setup.comprehensive.ts
// Comprehensive test setup for V12Nexus TDD testing
// MKK/GIOS methodology implementation

import { jest } from '@jest/globals';

// Global test configuration
beforeAll(() => {
  // Set test environment variables
  process.env.NODE_ENV = 'test';
  process.env.LOG_LEVEL = 'error';
  process.env.DATABASE_URL = 'postgresql://test:test@localhost:5432/v12nexus_test';
  process.env.REDIS_URL = 'redis://localhost:6379/1';
  process.env.JWT_SECRET = 'test-jwt-secret';
  process.env.ENCRYPTION_KEY = 'test-encryption-key';

  // Set timezone for consistent testing
  process.env.TZ = 'UTC';

  // Disable console.log in tests unless explicitly enabled
  if (!process.env.ENABLE_TEST_LOGS) {
    console.log = jest.fn();
    console.warn = jest.fn();
    console.error = jest.fn();
  }
});

afterAll(() => {
  // Cleanup after all tests
  jest.clearAllMocks();
  jest.resetAllMocks();
  jest.restoreAllMocks();
});

// Global test utilities
global.testUtils = {
  // Generate test data
  generateTestUser: (overrides = {}) => ({
    id: 'test-user-' + Math.random().toString(36).substr(2, 9),
    email: 'test@example.com',
    password: 'test-password',
    profile: {
      name: 'Test User',
      bio: 'Test user for testing',
      skills: ['testing', 'development'],
      createdAt: new Date(),
      updatedAt: new Date()
    },
    ...overrides
  }),

  generateTestContribution: (overrides = {}) => ({
    id: 'test-contribution-' + Math.random().toString(36).substr(2, 9),
    userId: 'test-user',
    type: 'CODE',
    value: 10,
    description: 'Test contribution',
    verified: true,
    createdAt: new Date(),
    validationScore: 0.8,
    ...overrides
  }),

  generateTestReputation: (overrides = {}) => ({
    id: 'test-reputation-' + Math.random().toString(36).substr(2, 9),
    userId: 'test-user',
    score: 100,
    level: 'SPROUT',
    contributions: [],
    lastUpdated: new Date(),
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides
  }),

  generateTestValidation: (overrides = {}) => ({
    id: 'test-validation-' + Math.random().toString(36).substr(2, 9),
    contributionId: 'test-contribution',
    validatorId: 'test-validator',
    level: 'AUTOMATIC',
    status: 'APPROVED',
    score: 0.8,
    feedback: 'Test validation feedback',
    criteriaResults: [],
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides
  }),

  generateTestKnowledge: (overrides = {}) => ({
    id: 'test-knowledge-' + Math.random().toString(36).substr(2, 9),
    title: 'Test Knowledge',
    content: 'Test knowledge content',
    authorId: 'test-user',
    type: 'educational',
    tags: ['test', 'knowledge'],
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides
  }),

  generateTestProposal: (overrides = {}) => ({
    id: 'test-proposal-' + Math.random().toString(36).substr(2, 9),
    title: 'Test Proposal',
    description: 'Test proposal description',
    proposerId: 'test-user',
    type: 'system_change',
    status: 'active',
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides
  }),

  generateTestReward: (overrides = {}) => ({
    id: 'test-reward-' + Math.random().toString(36).substr(2, 9),
    userId: 'test-user',
    amount: 100,
    contributionId: 'test-contribution',
    timestamp: new Date(),
    ...overrides
  }),

  // Wait for async operations
  waitFor: (ms: number) => new Promise(resolve => setTimeout(resolve, ms)),

  // Mock date for consistent testing
  mockDate: (date: Date) => {
    jest.useFakeTimers();
    jest.setSystemTime(date);
  },

  // Restore real timers
  restoreDate: () => {
    jest.useRealTimers();
  },

  // Generate random string
  randomString: (length: number = 10) => {
    return Math.random().toString(36).substr(2, length);
  },

  // Generate random number
  randomNumber: (min: number = 0, max: number = 100) => {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  },

  // Generate random boolean
  randomBoolean: () => {
    return Math.random() < 0.5;
  },

  // Generate random array
  randomArray: <T>(items: T[], count: number): T[] => {
    const shuffled = [...items].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, count);
  },

  // Generate random contribution type
  randomContributionType: () => {
    const types = ['CODE', 'REVIEW', 'EDUCATION', 'MENTORING', 'DESIGN', 'DOCUMENTATION', 'TESTING', 'BUG_FIX', 'FEATURE'];
    return types[Math.floor(Math.random() * types.length)];
  },

  // Generate random reputation level
  randomReputationLevel: () => {
    const levels = ['SEEDLING', 'SPROUT', 'TREE', 'FOREST'];
    return levels[Math.floor(Math.random() * levels.length)];
  },

  // Generate random validation level
  randomValidationLevel: () => {
    const levels = ['AUTOMATIC', 'PEER_REVIEW', 'EXPERT'];
    return levels[Math.floor(Math.random() * levels.length)];
  },

  // Generate random validation status
  randomValidationStatus: () => {
    const statuses = ['APPROVED', 'REJECTED', 'NEEDS_REVISION', 'PENDING'];
    return statuses[Math.floor(Math.random() * statuses.length)];
  },

  // Generate random knowledge type
  randomKnowledgeType: () => {
    const types = ['educational', 'tutorial', 'documentation', 'example', 'reference'];
    return types[Math.floor(Math.random() * types.length)];
  },

  // Generate random proposal type
  randomProposalType: () => {
    const types = ['system_change', 'feature_request', 'bug_fix', 'improvement', 'governance'];
    return types[Math.floor(Math.random() * types.length)];
  },

  // Generate random proposal status
  randomProposalStatus: () => {
    const statuses = ['active', 'passed', 'rejected', 'expired', 'executed'];
    return statuses[Math.floor(Math.random() * statuses.length)];
  }
};

// Global test matchers
expect.extend({
  toBeValidReputationScore(received: number) {
    const pass = typeof received === 'number' &&
                 !isNaN(received) &&
                 isFinite(received) &&
                 received >= 0;

    if (pass) {
      return {
        message: () => `expected ${received} not to be a valid reputation score`,
        pass: true,
      };
    } else {
      return {
        message: () => `expected ${received} to be a valid reputation score (number >= 0)`,
        pass: false,
      };
    }
  },

  toBeValidValidationScore(received: number) {
    const pass = typeof received === 'number' &&
                 !isNaN(received) &&
                 isFinite(received) &&
                 received >= 0 &&
                 received <= 1;

    if (pass) {
      return {
        message: () => `expected ${received} not to be a valid validation score`,
        pass: true,
      };
    } else {
      return {
        message: () => `expected ${received} to be a valid validation score (number between 0 and 1)`,
        pass: false,
      };
    }
  },

  toBeValidContributionValue(received: number) {
    const pass = typeof received === 'number' &&
                 !isNaN(received) &&
                 isFinite(received) &&
                 received > 0;

    if (pass) {
      return {
        message: () => `expected ${received} not to be a valid contribution value`,
        pass: true,
      };
    } else {
      return {
        message: () => `expected ${received} to be a valid contribution value (positive number)`,
        pass: false,
      };
    }
  },

  toBeValidUserId(received: string) {
    const pass = typeof received === 'string' &&
                 received.length > 0 &&
                 received.length <= 100 &&
                 !received.includes(' ') &&
                 !received.includes('\n') &&
                 !received.includes('\t');

    if (pass) {
      return {
        message: () => `expected ${received} not to be a valid user ID`,
        pass: true,
      };
    } else {
      return {
        message: () => `expected ${received} to be a valid user ID (non-empty string <= 100 chars, no whitespace)`,
        pass: false,
      };
    }
  },

  toBeValidDate(received: Date) {
    const pass = received instanceof Date &&
                 !isNaN(received.getTime()) &&
                 received.getTime() <= Date.now();

    if (pass) {
      return {
        message: () => `expected ${received} not to be a valid date`,
        pass: true,
      };
    } else {
      return {
        message: () => `expected ${received} to be a valid date (Date object, not in future)`,
        pass: false,
      };
    }
  }
});

// Global test hooks
beforeEach(() => {
  // Clear all mocks before each test
  jest.clearAllMocks();
});

afterEach(() => {
  // Cleanup after each test
  jest.clearAllMocks();
});

// Global error handling
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
  // Don't exit the process in tests
});

process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
  // Don't exit the process in tests
});

// Global test timeout
jest.setTimeout(300000); // 5 minutes for comprehensive tests

// Export test utilities
export default global.testUtils;
