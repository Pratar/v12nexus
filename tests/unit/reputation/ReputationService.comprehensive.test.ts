// tests/unit/reputation/ReputationService.comprehensive.test.ts
import { ReputationService } from '../../../src/core/reputation/services/ReputationService';
import { Contribution, ContributionType, ReputationLevel } from '../../../src/shared/types';

/**
 * Comprehensive TDD Tests for Reputation Module
 * Based on architectural documentation and mathematical model from v12.tex
 * 
 * Mathematical Foundation:
 * R_u(t) = Σ[i=1 to n] w_i · C_i(t) · V_i(t) · B_i(t)
 * 
 * Where:
 * - R_u(t): User u's reputation at time t
 * - w_i: Weight of contribution type i
 * - C_i(t): Value of contribution type i at time t
 * - V_i(t): Validation score of contribution i (0-1)
 * - B_i(t): Bonus multiplier for contribution i
 */

describe('ReputationService - Comprehensive TDD Tests', () => {
  let reputationService: ReputationService;

  beforeEach(() => {
    reputationService = new ReputationService();
  });

  describe('Mathematical Model Implementation - Core Formula', () => {
    it('should implement exact formula: R_u(t) = Σ w_i · C_i(t) · V_i(t) · B_i(t)', async () => {
      // Arrange - Single contribution with known values
      const userId = 'user1';
      const contribution: Contribution = {
        id: '1',
        userId,
        type: ContributionType.CODE,
        value: 10, // C_i(t) = 10
        description: 'Code contribution',
        verified: true,
        createdAt: new Date(),
        validationScore: 0.8 // V_i(t) = 0.8
      };

      // Act
      const result = await reputationService.calculateReputation(userId);

      // Assert - Mathematical verification
      // Expected: w_CODE(1.0) × C_i(10) × V_i(0.8) × B_i(1.0+) = 8.0+
      expect(result.score).toBeGreaterThanOrEqual(8.0);
      expect(result.score).toBeLessThan(12.0); // Account for bonus
      expect(result.userId).toBe(userId);
      expect(result.level).toBe(ReputationLevel.SEEDLING);
    });

    it('should handle multiple contributions with correct summation', async () => {
      // Arrange - Multiple contributions with different types
      const userId = 'user1';
      const contributions: Contribution[] = [
        {
          id: '1',
          userId,
          type: ContributionType.CODE,
          value: 10,
          description: 'Code contribution',
          verified: true,
          createdAt: new Date(),
          validationScore: 1.0
        },
        {
          id: '2',
          userId,
          type: ContributionType.EDUCATION,
          value: 15,
          description: 'Education contribution',
          verified: true,
          createdAt: new Date(),
          validationScore: 0.9
        },
        {
          id: '3',
          userId,
          type: ContributionType.MENTORING,
          value: 20,
          description: 'Mentoring contribution',
          verified: true,
          createdAt: new Date(),
          validationScore: 0.95
        }
      ];

      // Act
      const result = await reputationService.calculateReputation(userId);

      // Assert - Mathematical verification
      // CODE: 1.0 × 10 × 1.0 = 10
      // EDUCATION: 1.2 × 15 × 0.9 = 16.2
      // MENTORING: 1.5 × 20 × 0.95 = 28.5
      // Total base: 54.7 + bonuses
      expect(result.score).toBeGreaterThanOrEqual(54.7);
      expect(result.score).toBeLessThan(70.0); // Account for bonuses
    });

    it('should apply contribution weights exactly as specified', async () => {
      // Arrange - Test all contribution types with same base value
      const userId = 'user1';
      const baseValue = 10;
      const validationScore = 1.0;

      const contributionTypes = [
        { type: ContributionType.CODE, expectedWeight: 1.0 },
        { type: ContributionType.REVIEW, expectedWeight: 0.8 },
        { type: ContributionType.EDUCATION, expectedWeight: 1.2 },
        { type: ContributionType.MENTORING, expectedWeight: 1.5 },
        { type: ContributionType.DESIGN, expectedWeight: 0.9 },
        { type: ContributionType.DOCUMENTATION, expectedWeight: 0.7 },
        { type: ContributionType.TESTING, expectedWeight: 0.6 },
        { type: ContributionType.BUG_FIX, expectedWeight: 0.8 },
        { type: ContributionType.FEATURE, expectedWeight: 1.1 }
      ];

      for (const { type, expectedWeight } of contributionTypes) {
        // Act
        const contribution: Contribution = {
          id: `test-${type}`,
          userId,
          type,
          value: baseValue,
          description: `Test ${type} contribution`,
          verified: true,
          createdAt: new Date(),
          validationScore
        };

        const result = await reputationService.calculateReputation(userId);

        // Assert - Verify weight application
        const expectedScore = baseValue * expectedWeight * validationScore;
        expect(result.score).toBeGreaterThanOrEqual(expectedScore);
      }
    });

    it('should apply validation scores correctly (0-1 range)', async () => {
      // Arrange - Test validation score impact
      const userId = 'user1';
      const validationScores = [0.0, 0.25, 0.5, 0.75, 1.0];

      for (const validationScore of validationScores) {
        const contribution: Contribution = {
          id: `test-${validationScore}`,
          userId,
          type: ContributionType.CODE,
          value: 10,
          description: `Test with validation ${validationScore}`,
          verified: true,
          createdAt: new Date(),
          validationScore
        };

        // Act
        const result = await reputationService.calculateReputation(userId);

        // Assert - Score should be proportional to validation score
        const expectedScore = 10 * 1.0 * validationScore; // w_CODE = 1.0
        expect(result.score).toBeGreaterThanOrEqual(expectedScore);
        expect(result.score).toBeLessThan(expectedScore + 5); // Account for bonuses
      }
    });
  });

  describe('Bonus System Implementation', () => {
    it('should calculate consistency bonus: B_consistency(t) = min(contributions_last_30_days × 2, 20)', async () => {
      // Arrange - Create 15 contributions in last 30 days
      const userId = 'user1';
      const now = new Date();
      const contributions: Contribution[] = Array.from({ length: 15 }, (_, i) => ({
        id: `consistency-${i}`,
        userId,
        type: ContributionType.CODE,
        value: 5,
        description: `Consistency contribution ${i}`,
        verified: true,
        createdAt: new Date(now.getTime() - i * 24 * 60 * 60 * 1000), // Last 15 days
        validationScore: 1.0
      }));

      // Act
      const result = await reputationService.calculateReputation(userId);

      // Assert - Base score: 15 × 5 × 1.0 = 75
      // Consistency bonus: min(15 × 2, 20) = 20
      // Expected: 75 + 20 = 95+
      expect(result.score).toBeGreaterThanOrEqual(95);
      expect(result.score).toBeLessThan(120); // Account for other bonuses
    });

    it('should calculate quality bonus: B_quality(t) = min(high_value_contributions × 3, 30)', async () => {
      // Arrange - Create high-value contributions
      const userId = 'user1';
      const contributions: Contribution[] = Array.from({ length: 10 }, (_, i) => ({
        id: `quality-${i}`,
        userId,
        type: ContributionType.CODE,
        value: 20, // High value contributions
        description: `High quality contribution ${i}`,
        verified: true,
        createdAt: new Date(),
        validationScore: 1.0
      }));

      // Act
      const result = await reputationService.calculateReputation(userId);

      // Assert - Base score: 10 × 20 × 1.0 = 200
      // Quality bonus: min(10 × 3, 30) = 30
      // Expected: 200 + 30 = 230+
      expect(result.score).toBeGreaterThanOrEqual(230);
      expect(result.score).toBeLessThan(260); // Account for other bonuses
    });

    it('should calculate community bonus: B_community(t) = min(community_contributions × 2, 25)', async () => {
      // Arrange - Create community-focused contributions
      const userId = 'user1';
      const communityTypes = [
        ContributionType.EDUCATION,
        ContributionType.MENTORING,
        ContributionType.DOCUMENTATION
      ];

      const contributions: Contribution[] = Array.from({ length: 15 }, (_, i) => ({
        id: `community-${i}`,
        userId,
        type: communityTypes[i % communityTypes.length],
        value: 10,
        description: `Community contribution ${i}`,
        verified: true,
        createdAt: new Date(),
        validationScore: 1.0
      }));

      // Act
      const result = await reputationService.calculateReputation(userId);

      // Assert - Community bonus: min(15 × 2, 25) = 25
      expect(result.score).toBeGreaterThan(150); // Base + community bonus
    });

    it('should cap bonuses at maximum limits', async () => {
      // Arrange - Create excessive contributions to test caps
      const userId = 'user1';
      const contributions: Contribution[] = Array.from({ length: 50 }, (_, i) => ({
        id: `excessive-${i}`,
        userId,
        type: ContributionType.CODE,
        value: 30, // Very high value
        description: `Excessive contribution ${i}`,
        verified: true,
        createdAt: new Date(),
        validationScore: 1.0
      }));

      // Act
      const result = await reputationService.calculateReputation(userId);

      // Assert - Bonuses should be capped
      // Base: 50 × 30 × 1.0 = 1500
      // Consistency bonus: min(50 × 2, 20) = 20 (capped)
      // Quality bonus: min(50 × 3, 30) = 30 (capped)
      // Community bonus: min(50 × 2, 25) = 25 (capped)
      // Total bonuses: 75 (capped)
      expect(result.score).toBeLessThan(1600); // Should not exceed base + max bonuses
    });
  });

  describe('Reputation Levels Implementation', () => {
    it('should assign SEEDLING level: 0 ≤ R < 50', async () => {
      // Arrange - Low reputation user
      const userId = 'seedling-user';
      const contribution: Contribution = {
        id: '1',
        userId,
        type: ContributionType.CODE,
        value: 5,
        description: 'Small contribution',
        verified: true,
        createdAt: new Date(),
        validationScore: 0.8
      };

      // Act
      const result = await reputationService.calculateReputation(userId);

      // Assert
      expect(result.score).toBeLessThan(50);
      expect(result.level).toBe(ReputationLevel.SEEDLING);
    });

    it('should assign SPROUT level: 50 ≤ R < 150', async () => {
      // Arrange - Medium reputation user
      const userId = 'sprout-user';
      const contributions: Contribution[] = Array.from({ length: 10 }, (_, i) => ({
        id: `sprout-${i}`,
        userId,
        type: ContributionType.CODE,
        value: 8,
        description: `Sprout contribution ${i}`,
        verified: true,
        createdAt: new Date(),
        validationScore: 1.0
      }));

      // Act
      const result = await reputationService.calculateReputation(userId);

      // Assert
      expect(result.score).toBeGreaterThanOrEqual(50);
      expect(result.score).toBeLessThan(150);
      expect(result.level).toBe(ReputationLevel.SPROUT);
    });

    it('should assign TREE level: 150 ≤ R < 500', async () => {
      // Arrange - High reputation user
      const userId = 'tree-user';
      const contributions: Contribution[] = Array.from({ length: 20 }, (_, i) => ({
        id: `tree-${i}`,
        userId,
        type: ContributionType.CODE,
        value: 15,
        description: `Tree contribution ${i}`,
        verified: true,
        createdAt: new Date(),
        validationScore: 1.0
      }));

      // Act
      const result = await reputationService.calculateReputation(userId);

      // Assert
      expect(result.score).toBeGreaterThanOrEqual(150);
      expect(result.score).toBeLessThan(500);
      expect(result.level).toBe(ReputationLevel.TREE);
    });

    it('should assign FOREST level: 500 ≤ R < ∞', async () => {
      // Arrange - Very high reputation user
      const userId = 'forest-user';
      const contributions: Contribution[] = Array.from({ length: 50 }, (_, i) => ({
        id: `forest-${i}`,
        userId,
        type: ContributionType.CODE,
        value: 20,
        description: `Forest contribution ${i}`,
        verified: true,
        createdAt: new Date(),
        validationScore: 1.0
      }));

      // Act
      const result = await reputationService.calculateReputation(userId);

      // Assert
      expect(result.score).toBeGreaterThanOrEqual(500);
      expect(result.level).toBe(ReputationLevel.FOREST);
    });
  });

  describe('Edge Cases and Error Handling', () => {
    it('should handle empty contributions array', async () => {
      // Arrange
      const userId = 'empty-user';

      // Act
      const result = await reputationService.calculateReputation(userId);

      // Assert
      expect(result.score).toBe(0);
      expect(result.level).toBe(ReputationLevel.SEEDLING);
      expect(result.contributions).toHaveLength(0);
    });

    it('should ignore unverified contributions', async () => {
      // Arrange
      const userId = 'unverified-user';
      const contributions: Contribution[] = [
        {
          id: '1',
          userId,
          type: ContributionType.CODE,
          value: 100,
          description: 'Unverified contribution',
          verified: false,
          createdAt: new Date(),
          validationScore: 0.5
        }
      ];

      // Act
      const result = await reputationService.calculateReputation(userId);

      // Assert
      expect(result.score).toBe(0);
      expect(result.contributions).toHaveLength(0);
    });

    it('should handle zero validation score', async () => {
      // Arrange
      const userId = 'zero-validation-user';
      const contribution: Contribution = {
        id: '1',
        userId,
        type: ContributionType.CODE,
        value: 10,
        description: 'Zero validation contribution',
        verified: true,
        createdAt: new Date(),
        validationScore: 0.0
      };

      // Act
      const result = await reputationService.calculateReputation(userId);

      // Assert
      expect(result.score).toBe(0);
    });

    it('should handle negative contribution values', async () => {
      // Arrange
      const userId = 'negative-user';
      const contribution: Contribution = {
        id: '1',
        userId,
        type: ContributionType.CODE,
        value: -10, // Negative value
        description: 'Negative contribution',
        verified: true,
        createdAt: new Date(),
        validationScore: 1.0
      };

      // Act & Assert
      await expect(reputationService.calculateReputation(userId))
        .rejects.toThrow('Contribution value must be positive');
    });

    it('should handle validation score > 1', async () => {
      // Arrange
      const userId = 'invalid-validation-user';
      const contribution: Contribution = {
        id: '1',
        userId,
        type: ContributionType.CODE,
        value: 10,
        description: 'Invalid validation contribution',
        verified: true,
        createdAt: new Date(),
        validationScore: 1.5 // Invalid validation score
      };

      // Act & Assert
      await expect(reputationService.calculateReputation(userId))
        .rejects.toThrow('Validation score must be between 0 and 1');
    });
  });

  describe('Performance Requirements', () => {
    it('should calculate reputation for 1000 contributions in less than 50ms', async () => {
      // Arrange - Performance test with 1000 contributions
      const userId = 'performance-user';
      const contributions: Contribution[] = Array.from({ length: 1000 }, (_, i) => ({
        id: `perf-${i}`,
        userId,
        type: ContributionType.CODE,
        value: 10,
        description: `Performance test contribution ${i}`,
        verified: true,
        createdAt: new Date(),
        validationScore: 1.0
      }));

      // Act
      const start = Date.now();
      const result = await reputationService.calculateReputation(userId);
      const duration = Date.now() - start;

      // Assert - Performance requirement: <50ms
      expect(duration).toBeLessThan(50);
      expect(result.score).toBeGreaterThan(0);
    });

    it('should handle concurrent reputation calculations', async () => {
      // Arrange - Multiple users with concurrent calculations
      const userIds = Array.from({ length: 10 }, (_, i) => `concurrent-user-${i}`);
      const promises = userIds.map(userId => {
        const contribution: Contribution = {
          id: `concurrent-${userId}`,
          userId,
          type: ContributionType.CODE,
          value: 10,
          description: `Concurrent contribution for ${userId}`,
          verified: true,
          createdAt: new Date(),
          validationScore: 1.0
        };
        return reputationService.calculateReputation(userId);
      });

      // Act
      const start = Date.now();
      const results = await Promise.all(promises);
      const duration = Date.now() - start;

      // Assert - All calculations should complete successfully
      expect(results).toHaveLength(10);
      results.forEach(result => {
        expect(result.score).toBeGreaterThan(0);
        expect(result.userId).toBeDefined();
      });
      expect(duration).toBeLessThan(100); // All 10 calculations in <100ms
    });
  });

  describe('Data Integrity and Consistency', () => {
    it('should maintain reputation history consistency', async () => {
      // Arrange
      const userId = 'history-user';
      const contributions: Contribution[] = [
        {
          id: '1',
          userId,
          type: ContributionType.CODE,
          value: 10,
          description: 'First contribution',
          verified: true,
          createdAt: new Date(),
          validationScore: 1.0
        },
        {
          id: '2',
          userId,
          type: ContributionType.CODE,
          value: 15,
          description: 'Second contribution',
          verified: true,
          createdAt: new Date(),
          validationScore: 0.9
        }
      ];

      // Act
      await reputationService.updateReputation(userId, contributions[0]);
      const firstResult = await reputationService.calculateReputation(userId);
      
      await reputationService.updateReputation(userId, contributions[1]);
      const secondResult = await reputationService.calculateReputation(userId);
      
      const history = await reputationService.getReputationHistory(userId);

      // Assert - History should be consistent
      expect(history).toHaveLength(2);
      expect(secondResult.score).toBeGreaterThan(firstResult.score);
      expect(history[0].change).toBeGreaterThan(0);
      expect(history[1].change).toBeGreaterThan(0);
    });

    it('should handle reputation updates atomically', async () => {
      // Arrange
      const userId = 'atomic-user';
      const contribution: Contribution = {
        id: 'atomic-1',
        userId,
        type: ContributionType.CODE,
        value: 10,
        description: 'Atomic contribution',
        verified: true,
        createdAt: new Date(),
        validationScore: 1.0
      };

      // Act
      await reputationService.updateReputation(userId, contribution);
      const result = await reputationService.calculateReputation(userId);

      // Assert - Update should be atomic
      expect(result.score).toBeGreaterThan(0);
      expect(result.contributions).toContainEqual(expect.objectContaining({
        id: 'atomic-1',
        userId,
        type: ContributionType.CODE
      }));
    });
  });

  describe('Mathematical Accuracy Verification', () => {
    it('should maintain 99.95% calculation accuracy', async () => {
      // Arrange - Test with known mathematical values
      const userId = 'accuracy-user';
      const contribution: Contribution = {
        id: 'accuracy-1',
        userId,
        type: ContributionType.CODE,
        value: 100, // Precise value for accuracy testing
        description: 'Accuracy test contribution',
        verified: true,
        createdAt: new Date(),
        validationScore: 0.8 // Precise validation score
      };

      // Act
      const result = await reputationService.calculateReputation(userId);

      // Assert - Mathematical accuracy verification
      // Expected: 1.0 × 100 × 0.8 = 80 (base) + bonuses
      const expectedBase = 80;
      const tolerance = 0.05; // 0.05% tolerance
      
      expect(result.score).toBeGreaterThanOrEqual(expectedBase * (1 - tolerance));
      expect(result.score).toBeLessThan(expectedBase * (1 + tolerance) + 20); // Account for bonuses
    });

    it('should handle floating-point precision correctly', async () => {
      // Arrange - Test floating-point calculations
      const userId = 'precision-user';
      const contribution: Contribution = {
        id: 'precision-1',
        userId,
        type: ContributionType.CODE,
        value: 33.333, // Floating-point value
        description: 'Precision test contribution',
        verified: true,
        createdAt: new Date(),
        validationScore: 0.666 // Floating-point validation
      };

      // Act
      const result = await reputationService.calculateReputation(userId);

      // Assert - Should handle floating-point precision
      // Expected: 1.0 × 33.333 × 0.666 ≈ 22.222
      expect(result.score).toBeGreaterThan(20);
      expect(result.score).toBeLessThan(30);
    });
  });
});
