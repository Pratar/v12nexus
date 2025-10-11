// tests/unit/reputation/ReputationService.edge-cases.test.ts
import { ReputationService } from '../../../src/core/reputation/services/ReputationService';
import { Contribution, ContributionType, ReputationLevel } from '../../../src/shared/types';

/**
 * Edge Cases and Error Handling Tests for ReputationService
 * TDD approach: Test edge cases that could break the system
 */

describe('ReputationService - Edge Cases and Error Handling', () => {
  let reputationService: ReputationService;

  beforeEach(() => {
    reputationService = new ReputationService();
  });

  describe('Input Validation Edge Cases', () => {
    it('should handle null userId gracefully', async () => {
      // Arrange
      const userId = null as any;

      // Act & Assert
      await expect(reputationService.calculateReputation(userId))
        .rejects.toThrow('User ID is required');
    });

    it('should handle undefined userId gracefully', async () => {
      // Arrange
      const userId = undefined as any;

      // Act & Assert
      await expect(reputationService.calculateReputation(userId))
        .rejects.toThrow('User ID is required');
    });

    it('should handle empty string userId', async () => {
      // Arrange
      const userId = '';

      // Act & Assert
      await expect(reputationService.calculateReputation(userId))
        .rejects.toThrow('User ID cannot be empty');
    });

    it('should handle very long userId', async () => {
      // Arrange
      const userId = 'a'.repeat(1000);

      // Act
      const result = await reputationService.calculateReputation(userId);

      // Assert - Should handle long IDs gracefully
      expect(result.userId).toBe(userId);
      expect(result.score).toBe(0);
    });

    it('should handle special characters in userId', async () => {
      // Arrange
      const userId = 'user@#$%^&*()_+{}|:"<>?[]\\;\'.,/';

      // Act
      const result = await reputationService.calculateReputation(userId);

      // Assert - Should handle special characters
      expect(result.userId).toBe(userId);
      expect(result.score).toBe(0);
    });
  });

  describe('Contribution Data Edge Cases', () => {
    it('should handle contribution with null values', async () => {
      // Arrange
      const userId = 'user1';
      const contribution: Contribution = {
        id: '1',
        userId,
        type: ContributionType.CODE,
        value: 10,
        description: null as any,
        verified: true,
        createdAt: new Date(),
        validationScore: 0.8
      };

      // Act & Assert
      await expect(reputationService.updateReputation(userId, contribution))
        .rejects.toThrow('Contribution description is required');
    });

    it('should handle contribution with undefined values', async () => {
      // Arrange
      const userId = 'user1';
      const contribution: Contribution = {
        id: '1',
        userId,
        type: ContributionType.CODE,
        value: undefined as any,
        description: 'Test contribution',
        verified: true,
        createdAt: new Date(),
        validationScore: 0.8
      };

      // Act & Assert
      await expect(reputationService.updateReputation(userId, contribution))
        .rejects.toThrow('Contribution value is required');
    });

    it('should handle contribution with NaN value', async () => {
      // Arrange
      const userId = 'user1';
      const contribution: Contribution = {
        id: '1',
        userId,
        type: ContributionType.CODE,
        value: NaN,
        description: 'Test contribution',
        verified: true,
        createdAt: new Date(),
        validationScore: 0.8
      };

      // Act & Assert
      await expect(reputationService.updateReputation(userId, contribution))
        .rejects.toThrow('Contribution value must be a valid number');
    });

    it('should handle contribution with Infinity value', async () => {
      // Arrange
      const userId = 'user1';
      const contribution: Contribution = {
        id: '1',
        userId,
        type: ContributionType.CODE,
        value: Infinity,
        description: 'Test contribution',
        verified: true,
        createdAt: new Date(),
        validationScore: 0.8
      };

      // Act & Assert
      await expect(reputationService.updateReputation(userId, contribution))
        .rejects.toThrow('Contribution value must be finite');
    });

    it('should handle contribution with very large value', async () => {
      // Arrange
      const userId = 'user1';
      const contribution: Contribution = {
        id: '1',
        userId,
        type: ContributionType.CODE,
        value: Number.MAX_SAFE_INTEGER,
        description: 'Test contribution',
        verified: true,
        createdAt: new Date(),
        validationScore: 0.8
      };

      // Act
      await reputationService.updateReputation(userId, contribution);
      const result = await reputationService.calculateReputation(userId);

      // Assert - Should handle large values gracefully
      expect(result.score).toBeGreaterThan(0);
      expect(Number.isFinite(result.score)).toBe(true);
    });

    it('should handle contribution with very small value', async () => {
      // Arrange
      const userId = 'user1';
      const contribution: Contribution = {
        id: '1',
        userId,
        type: ContributionType.CODE,
        value: Number.MIN_VALUE,
        description: 'Test contribution',
        verified: true,
        createdAt: new Date(),
        validationScore: 0.8
      };

      // Act
      await reputationService.updateReputation(userId, contribution);
      const result = await reputationService.calculateReputation(userId);

      // Assert - Should handle very small values
      expect(result.score).toBeGreaterThanOrEqual(0);
    });
  });

  describe('Date and Time Edge Cases', () => {
    it('should handle contribution with future date', async () => {
      // Arrange
      const userId = 'user1';
      const futureDate = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000); // 1 year in future
      const contribution: Contribution = {
        id: '1',
        userId,
        type: ContributionType.CODE,
        value: 10,
        description: 'Future contribution',
        verified: true,
        createdAt: futureDate,
        validationScore: 0.8
      };

      // Act & Assert
      await expect(reputationService.updateReputation(userId, contribution))
        .rejects.toThrow('Contribution date cannot be in the future');
    });

    it('should handle contribution with very old date', async () => {
      // Arrange
      const userId = 'user1';
      const oldDate = new Date('1900-01-01');
      const contribution: Contribution = {
        id: '1',
        userId,
        type: ContributionType.CODE,
        value: 10,
        description: 'Old contribution',
        verified: true,
        createdAt: oldDate,
        validationScore: 0.8
      };

      // Act
      await reputationService.updateReputation(userId, contribution);
      const result = await reputationService.calculateReputation(userId);

      // Assert - Should handle old dates
      expect(result.score).toBeGreaterThan(0);
    });

    it('should handle contribution with invalid date', async () => {
      // Arrange
      const userId = 'user1';
      const contribution: Contribution = {
        id: '1',
        userId,
        type: ContributionType.CODE,
        value: 10,
        description: 'Invalid date contribution',
        verified: true,
        createdAt: new Date('invalid-date'),
        validationScore: 0.8
      };

      // Act & Assert
      await expect(reputationService.updateReputation(userId, contribution))
        .rejects.toThrow('Invalid contribution date');
    });
  });

  describe('Validation Score Edge Cases', () => {
    it('should handle validation score of -1', async () => {
      // Arrange
      const userId = 'user1';
      const contribution: Contribution = {
        id: '1',
        userId,
        type: ContributionType.CODE,
        value: 10,
        description: 'Negative validation contribution',
        verified: true,
        createdAt: new Date(),
        validationScore: -1
      };

      // Act & Assert
      await expect(reputationService.updateReputation(userId, contribution))
        .rejects.toThrow('Validation score must be between 0 and 1');
    });

    it('should handle validation score of 2', async () => {
      // Arrange
      const userId = 'user1';
      const contribution: Contribution = {
        id: '1',
        userId,
        type: ContributionType.CODE,
        value: 10,
        description: 'High validation contribution',
        verified: true,
        createdAt: new Date(),
        validationScore: 2
      };

      // Act & Assert
      await expect(reputationService.updateReputation(userId, contribution))
        .rejects.toThrow('Validation score must be between 0 and 1');
    });

    it('should handle validation score of NaN', async () => {
      // Arrange
      const userId = 'user1';
      const contribution: Contribution = {
        id: '1',
        userId,
        type: ContributionType.CODE,
        value: 10,
        description: 'NaN validation contribution',
        verified: true,
        createdAt: new Date(),
        validationScore: NaN
      };

      // Act & Assert
      await expect(reputationService.updateReputation(userId, contribution))
        .rejects.toThrow('Validation score must be a valid number');
    });
  });

  describe('Memory and Performance Edge Cases', () => {
    it('should handle 10,000 contributions without memory issues', async () => {
      // Arrange
      const userId = 'user1';
      const contributions: Contribution[] = Array.from({ length: 10000 }, (_, i) => ({
        id: `perf-${i}`,
        userId,
        type: ContributionType.CODE,
        value: 10,
        description: `Performance test contribution ${i}`,
        verified: true,
        createdAt: new Date(),
        validationScore: 0.8
      }));

      // Act
      const start = Date.now();
      for (const contribution of contributions) {
        await reputationService.updateReputation(userId, contribution);
      }
      const result = await reputationService.calculateReputation(userId);
      const duration = Date.now() - start;

      // Assert - Should handle large number of contributions
      expect(result.score).toBeGreaterThan(0);
      expect(duration).toBeLessThan(10000); // Should complete in <10 seconds
      expect(Number.isFinite(result.score)).toBe(true);
    });

    it('should handle concurrent updates to same user', async () => {
      // Arrange
      const userId = 'user1';
      const contributions: Contribution[] = Array.from({ length: 100 }, (_, i) => ({
        id: `concurrent-${i}`,
        userId,
        type: ContributionType.CODE,
        value: 10,
        description: `Concurrent contribution ${i}`,
        verified: true,
        createdAt: new Date(),
        validationScore: 0.8
      }));

      // Act - Concurrent updates
      const promises = contributions.map(contribution =>
        reputationService.updateReputation(userId, contribution)
      );
      await Promise.all(promises);
      const result = await reputationService.calculateReputation(userId);

      // Assert - Should handle concurrent updates correctly
      expect(result.score).toBeGreaterThan(0);
      expect(Number.isFinite(result.score)).toBe(true);
    });
  });

  describe('Mathematical Edge Cases', () => {
    it('should handle floating-point precision in calculations', async () => {
      // Arrange
      const userId = 'user1';
      const contribution: Contribution = {
        id: '1',
        userId,
        type: ContributionType.CODE,
        value: 0.1 + 0.2, // Floating-point precision issue
        description: 'Precision test contribution',
        verified: true,
        createdAt: new Date(),
        validationScore: 0.8
      };

      // Act
      await reputationService.updateReputation(userId, contribution);
      const result = await reputationService.calculateReputation(userId);

      // Assert - Should handle floating-point precision
      expect(result.score).toBeGreaterThan(0);
      expect(Number.isFinite(result.score)).toBe(true);
    });

    it('should handle very small contribution values', async () => {
      // Arrange
      const userId = 'user1';
      const contribution: Contribution = {
        id: '1',
        userId,
        type: ContributionType.CODE,
        value: 0.000001,
        description: 'Very small contribution',
        verified: true,
        createdAt: new Date(),
        validationScore: 0.8
      };

      // Act
      await reputationService.updateReputation(userId, contribution);
      const result = await reputationService.calculateReputation(userId);

      // Assert - Should handle very small values
      expect(result.score).toBeGreaterThanOrEqual(0);
      expect(Number.isFinite(result.score)).toBe(true);
    });

    it('should handle zero contribution value', async () => {
      // Arrange
      const userId = 'user1';
      const contribution: Contribution = {
        id: '1',
        userId,
        type: ContributionType.CODE,
        value: 0,
        description: 'Zero value contribution',
        verified: true,
        createdAt: new Date(),
        validationScore: 0.8
      };

      // Act
      await reputationService.updateReputation(userId, contribution);
      const result = await reputationService.calculateReputation(userId);

      // Assert - Should handle zero values
      expect(result.score).toBeGreaterThanOrEqual(0);
    });
  });

  describe('System State Edge Cases', () => {
    it('should handle service restart gracefully', async () => {
      // Arrange
      const userId = 'user1';
      const contribution: Contribution = {
        id: '1',
        userId,
        type: ContributionType.CODE,
        value: 10,
        description: 'Restart test contribution',
        verified: true,
        createdAt: new Date(),
        validationScore: 0.8
      };

      // Act - Simulate service restart
      await reputationService.updateReputation(userId, contribution);
      const newService = new ReputationService();
      const result = await newService.calculateReputation(userId);

      // Assert - Should handle service restart
      expect(result.score).toBe(0); // New service instance has no history
    });

    it('should handle corrupted data gracefully', async () => {
      // Arrange
      const userId = 'user1';
      const corruptedContribution = {
        id: '1',
        userId,
        type: 'INVALID_TYPE',
        value: 'not-a-number',
        description: 'Corrupted contribution',
        verified: 'not-a-boolean',
        createdAt: 'not-a-date',
        validationScore: 'not-a-number'
      };

      // Act & Assert
      await expect(reputationService.updateReputation(userId, corruptedContribution as any))
        .rejects.toThrow();
    });
  });

  describe('Boundary Value Testing', () => {
    it('should handle reputation score at exact level boundaries', async () => {
      // Arrange - Test exact boundary values
      const boundaryTests = [
        { score: 49, expectedLevel: ReputationLevel.SEEDLING },
        { score: 50, expectedLevel: ReputationLevel.SPROUT },
        { score: 149, expectedLevel: ReputationLevel.SPROUT },
        { score: 150, expectedLevel: ReputationLevel.TREE },
        { score: 499, expectedLevel: ReputationLevel.TREE },
        { score: 500, expectedLevel: ReputationLevel.FOREST }
      ];

      for (const test of boundaryTests) {
        // Act
        const result = await reputationService.calculateReputation(`boundary-${test.score}`);

        // Assert - Should handle boundary values correctly
        expect(result.level).toBe(test.expectedLevel);
      }
    });

    it('should handle maximum safe integer values', async () => {
      // Arrange
      const userId = 'user1';
      const contribution: Contribution = {
        id: '1',
        userId,
        type: ContributionType.CODE,
        value: Number.MAX_SAFE_INTEGER,
        description: 'Max safe integer contribution',
        verified: true,
        createdAt: new Date(),
        validationScore: 1.0
      };

      // Act
      await reputationService.updateReputation(userId, contribution);
      const result = await reputationService.calculateReputation(userId);

      // Assert - Should handle maximum values
      expect(result.score).toBeGreaterThan(0);
      expect(Number.isFinite(result.score)).toBe(true);
    });
  });
});
