// tests/utils/custom-matchers.ts
// Custom Jest matchers for V12Nexus testing
// MKK/GIOS methodology implementation

import { expect } from '@jest/globals';

// Custom matcher for reputation score validation
expect.extend({
  toBeValidReputationScore(received: number) {
    const pass = received >= 0 && received <= 10000 && Number.isFinite(received);

    if (pass) {
      return {
        message: () => `expected ${received} not to be a valid reputation score`,
        pass: true,
      };
    } else {
      return {
        message: () => `expected ${received} to be a valid reputation score (0-10000)`,
        pass: false,
      };
    }
  },

  toBeValidReputationLevel(received: string) {
    const validLevels = ['SEEDLING', 'SPROUT', 'SAPLING', 'TREE', 'FOREST', 'ECOSYSTEM'];
    const pass = validLevels.includes(received);

    if (pass) {
      return {
        message: () => `expected ${received} not to be a valid reputation level`,
        pass: true,
      };
    } else {
      return {
        message: () => `expected ${received} to be a valid reputation level (${validLevels.join(', ')})`,
        pass: false,
      };
    }
  },

  toBeValidContributionType(received: string) {
    const validTypes = ['CODE', 'DOCUMENTATION', 'VALIDATION', 'GOVERNANCE', 'EDUCATION', 'COMMUNITY'];
    const pass = validTypes.includes(received);

    if (pass) {
      return {
        message: () => `expected ${received} not to be a valid contribution type`,
        pass: true,
      };
    } else {
      return {
        message: () => `expected ${received} to be a valid contribution type (${validTypes.join(', ')})`,
        pass: false,
      };
    }
  }
});

// Extend Jest matchers
declare global {
  namespace jest {
    interface Matchers<R> {
      toBeValidReputationScore(): R;
      toBeValidReputationLevel(): R;
      toBeValidContributionType(): R;
    }
  }
}
