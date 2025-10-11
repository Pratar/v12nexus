// tests/setup.ts
/**
 * Test Setup Configuration
 * Based on architectural documentation and mathematical model from v12.tex
 */

import { config } from 'dotenv';

// Load environment variables
config();

// Set test environment
process.env.NODE_ENV = 'test';
process.env.DATABASE_URL = 'postgresql://test:test@localhost:5432/v12nexus_test';
process.env.REDIS_URL = 'redis://localhost:6379/1';
process.env.JWT_SECRET = 'test-jwt-secret';
process.env.BLOCKCHAIN_RPC_URL = 'http://localhost:8545';
process.env.BLOCKCHAIN_PRIVATE_KEY = '0x1234567890123456789012345678901234567890123456789012345678901234';

// Mock console methods for cleaner test output
const originalConsole = console;
global.console = {
  ...originalConsole,
  log: jest.fn(),
  debug: jest.fn(),
  info: jest.fn(),
  warn: jest.fn(),
  error: jest.fn()
};

// Global test timeout
jest.setTimeout(30000);

// Mock external services
jest.mock('winston', () => ({
  createLogger: jest.fn(() => ({
    info: jest.fn(),
    warn: jest.fn(),
    error: jest.fn(),
    debug: jest.fn()
  })),
  format: {
    combine: jest.fn(),
    timestamp: jest.fn(),
    json: jest.fn(),
    colorize: jest.fn(),
    simple: jest.fn()
  },
  transports: {
    Console: jest.fn(),
    File: jest.fn()
  }
}));

// Mock database connection
jest.mock('pg', () => ({
  Pool: jest.fn(() => ({
    connect: jest.fn(),
    query: jest.fn(),
    end: jest.fn()
  })),
  Client: jest.fn(() => ({
    connect: jest.fn(),
    query: jest.fn(),
    end: jest.fn()
  }))
}));

// Mock Redis connection
jest.mock('redis', () => ({
  createClient: jest.fn(() => ({
    connect: jest.fn(),
    get: jest.fn(),
    set: jest.fn(),
    del: jest.fn(),
    quit: jest.fn()
  }))
}));

// Mock blockchain connection
jest.mock('ethers', () => ({
  ethers: {
    providers: {
      JsonRpcProvider: jest.fn(() => ({
        getBlockNumber: jest.fn(() => Promise.resolve(12345)),
        getBalance: jest.fn(() => Promise.resolve('1000000000000000000')),
        sendTransaction: jest.fn(() => Promise.resolve({
          hash: '0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef',
          wait: jest.fn(() => Promise.resolve({
            blockNumber: 12345,
            gasUsed: '100000'
          }))
        }))
      })
    },
    Wallet: jest.fn(() => ({
      address: '0x1234567890123456789012345678901234567890',
      signMessage: jest.fn(() => Promise.resolve('0xsignature')),
      signTransaction: jest.fn(() => Promise.resolve('0xsignedtx'))
    })),
    Contract: jest.fn(() => ({
      address: '0x1234567890123456789012345678901234567890',
      interface: {
        encodeFunctionData: jest.fn(),
        decodeFunctionResult: jest.fn()
      },
      updateReputation: jest.fn(() => Promise.resolve({
        hash: '0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef',
        wait: jest.fn(() => Promise.resolve({
          blockNumber: 12345,
          gasUsed: '50000'
        }))
      })),
      validateContribution: jest.fn(() => Promise.resolve({
        hash: '0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef',
        wait: jest.fn(() => Promise.resolve({
          blockNumber: 12345,
          gasUsed: '30000'
        }))
      }))
    }))
  }
}));

// Global test utilities
global.testUtils = {
  generateUser: () => ({
    id: `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    name: 'Test User',
    email: `test${Date.now()}@example.com`,
    walletAddress: `0x${Math.random().toString(16).substr(2, 40)}`,
    reputation: {
      score: 0,
      level: 'SEEDLING',
      contributions: 0
    }
  }),

  generateContribution: (userId: string) => ({
    id: `contrib_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    userId,
    type: 'CODE',
    title: 'Test Contribution',
    description: 'Test description',
    content: 'Test content',
    quality: 0.8,
    impact: 0.7,
    scope: 0.6,
    value: 0.8 * 0.7 * 0.6,
    status: 'PENDING',
    createdAt: new Date()
  }),

  generateProposal: (creatorId: string) => ({
    id: `proposal_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    creatorId,
    title: 'Test Proposal',
    description: 'Test proposal description',
    type: 'PLATFORM_UPGRADE',
    category: 'TECHNICAL',
    status: 'DRAFT',
    createdAt: new Date()
  }),

  calculateReputation: (contributions: any[]) => {
    let totalScore = 0;
    for (const contrib of contributions) {
      const weight = global.testUtils.getContributionWeight(contrib.type);
      const value = contrib.value;
      const validationScore = contrib.validationScore || 0.8;
      const bonusMultiplier = 1.0;
      totalScore += weight * value * validationScore * bonusMultiplier;
    }
    return totalScore;
  },

  getContributionWeight: (type: string) => {
    const weights = {
      'CODE': 1.0,
      'EDUCATION': 1.2,
      'MENTORING': 1.5,
      'REVIEW': 0.8,
      'DOCUMENTATION': 0.7,
      'TESTING': 0.6,
      'BUG_FIX': 0.8,
      'FEATURE': 1.1
    };
    return weights[type] || 1.0;
  },

  getReputationLevel: (score: number) => {
    if (score >= 500) return 'FOREST';
    if (score >= 150) return 'TREE';
    if (score >= 50) return 'SPROUT';
    return 'SEEDLING';
  },

  calculateValidationScore: (scores: any) => {
    const weights = {
      technicalAccuracy: 0.3,
      codeQuality: 0.25,
      documentation: 0.2,
      innovation: 0.15,
      communityValue: 0.1
    };

    return Object.entries(scores).reduce(
      (total, [key, score]) => total + (score * weights[key]),
      0
    );
  },

  waitFor: (ms: number) => new Promise(resolve => setTimeout(resolve, ms)),

  generateRandomString: (length: number) => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  },

  generateWalletAddress: () => `0x${Math.random().toString(16).substr(2, 40)}`,

  generateTransactionHash: () => `0x${Math.random().toString(16).substr(2, 64)}`
};

// Cleanup after each test
afterEach(() => {
  jest.clearAllMocks();
});

// Global error handler for unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

// Global error handler for uncaught exceptions
process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
});

export {};
