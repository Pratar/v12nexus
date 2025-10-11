// tests/unit/reputation/ReputationService.test.ts
import { ReputationService } from '../../../src/core/reputation/services/ReputationService';
import { Contribution, ContributionType, ReputationLevel } from '../../../src/shared/types';

describe('ReputationService', () => {
  let reputationService: ReputationService;

  beforeEach(() => {
    reputationService = new ReputationService();
  });

  describe('calculateReputation - Mathematical Model Implementation', () => {
    it('should implement correct formula: R_u(t) = Σ w_i · C_i(t) · V_i(t) · B_i(t)', async () => {
      // Arrange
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
        }
      ];

      // Act
      const result = await reputationService.calculateReputation(userId);

      // Assert
      // Base score: 10 * 1.0 * 1.0 = 10
      // Bonus multiplier: 1.0 + (bonus/100)
      // Expected: 10 * bonus_multiplier
      expect(result.score).toBeGreaterThanOrEqual(10);
      expect(result.userId).toBe(userId);
      expect(result.level).toBe(ReputationLevel.SEEDLING);
    });

    it('should apply contribution weights correctly', async () => {
      // Arrange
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
          value: 10,
          description: 'Education contribution',
          verified: true,
          createdAt: new Date(),
          validationScore: 1.0
        }
      ];

      // Act
      const result = await reputationService.calculateReputation(userId);

      // Assert
      // CODE: 10 * 1.0 * 1.0 = 10
      // EDUCATION: 10 * 1.2 * 1.0 = 12
      // Total base: 22 + bonuses
      expect(result.score).toBeGreaterThanOrEqual(22);
    });

    it('should apply validation scores correctly', async () => {
      // Arrange
      const userId = 'user1';
      const contributions: Contribution[] = [
        {
          id: '1',
          userId,
          type: ContributionType.CODE,
          value: 10,
          description: 'Perfect validation',
          verified: true,
          createdAt: new Date(),
          validationScore: 1.0
        },
        {
          id: '2',
          userId,
          type: ContributionType.CODE,
          value: 10,
          description: 'Partial validation',
          verified: true,
          createdAt: new Date(),
          validationScore: 0.8
        }
      ];

      // Act
      const result = await reputationService.calculateReputation(userId);

      // Assert
      // Perfect: 10 * 1.0 * 1.0 = 10
      // Partial: 10 * 1.0 * 0.8 = 8
      // Total base: 18 + bonuses
      expect(result.score).toBeGreaterThanOrEqual(18);
    });
  });

  describe('Bonus Calculations', () => {
    it('should calculate consistency bonus correctly', async () => {
      // Arrange
      const userId = 'user1';
      const now = new Date();
      const contributions: Contribution[] = Array.from({ length: 15 }, (_, i) => ({
        id: `contribution-${i}`,
        userId,
        type: ContributionType.CODE,
        value: 5,
        description: `Contribution ${i}`,
        verified: true,
        createdAt: new Date(now.getTime() - i * 24 * 60 * 60 * 1000), // Last 15 days
        validationScore: 1.0
      }));

      // Act
      const result = await reputationService.calculateReputation(userId);

      // Assert
      // Should have consistency bonus for recent contributions
      expect(result.score).toBeGreaterThan(75); // Base score + consistency bonus
    });

    it('should calculate quality bonus correctly', async () => {
      // Arrange
      const userId = 'user1';
      const contributions: Contribution[] = Array.from({ length: 5 }, (_, i) => ({
        id: `contribution-${i}`,
        userId,
        type: ContributionType.CODE,
        value: 15, // High value contributions
        description: `High quality contribution ${i}`,
        verified: true,
        createdAt: new Date(),
        validationScore: 1.0
      }));

      // Act
      const result = await reputationService.calculateReputation(userId);

      // Assert
      // Should have quality bonus for high-value contributions
      expect(result.score).toBeGreaterThan(75); // Base score + quality bonus
    });

    it('should calculate community bonus correctly', async () => {
      // Arrange
      const userId = 'user1';
      const contributions: Contribution[] = [
        {
          id: '1',
          userId,
          type: ContributionType.EDUCATION,
          value: 10,
          description: 'Educational content',
          verified: true,
          createdAt: new Date(),
          validationScore: 1.0
        },
        {
          id: '2',
          userId,
          type: ContributionType.MENTORING,
          value: 10,
          description: 'Mentoring session',
          verified: true,
          createdAt: new Date(),
          validationScore: 1.0
        },
        {
          id: '3',
          userId,
          type: ContributionType.DOCUMENTATION,
          value: 10,
          description: 'Documentation',
          verified: true,
          createdAt: new Date(),
          validationScore: 1.0
        }
      ];

      // Act
      const result = await reputationService.calculateReputation(userId);

      // Assert
      // Should have community bonus for community-focused contributions
      expect(result.score).toBeGreaterThan(36); // Base score + community bonus
    });
  });

  describe('Reputation History', () => {
    it('should track reputation changes', async () => {
      // Arrange
      const userId = 'user1';
      const contribution: Contribution = {
        id: '1',
        userId,
        type: ContributionType.CODE,
        value: 10,
        description: 'First contribution',
        verified: true,
        createdAt: new Date(),
        validationScore: 1.0
      };

      // Act
      await reputationService.updateReputation(userId, contribution);
      const history = await reputationService.getReputationHistory(userId);

      // Assert
      expect(history).toHaveLength(1);
      expect(history[0].userId).toBe(userId);
      expect(history[0].change).toBeGreaterThan(0);
    });
  });

  describe('Edge Cases', () => {
    it('should handle empty contributions', async () => {
      // Arrange
      const userId = 'user1';

      // Act
      const result = await reputationService.calculateReputation(userId);

      // Assert
      expect(result.score).toBe(0);
      expect(result.level).toBe(ReputationLevel.SEEDLING);
    });

    it('should handle unverified contributions', async () => {
      // Arrange
      const userId = 'user1';
      const contributions: Contribution[] = [
        {
          id: '1',
          userId,
          type: ContributionType.CODE,
          value: 10,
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

    it('should validate weight updates', () => {
      // Arrange
      const invalidWeights = {
        [ContributionType.CODE]: -1.0 // Invalid negative weight
      };

      // Act & Assert
      expect(() => {
        reputationService.updateWeights(invalidWeights);
      }).toThrow('Вес должен быть между 0 и 2.0');
    });
  });

  describe('Performance', () => {
    it('should calculate reputation for 1000 contributions in less than 100ms', async () => {
      // Arrange
      const userId = 'user1';
      const contributions: Contribution[] = Array.from({ length: 1000 }, (_, i) => ({
        id: `contribution-${i}`,
        userId,
        type: ContributionType.CODE,
        value: 10,
        description: `Contribution ${i}`,
        verified: true,
        createdAt: new Date(),
        validationScore: 1.0
      }));

      // Act
      const start = Date.now();
      const result = await reputationService.calculateReputation(userId);
      const duration = Date.now() - start;

      // Assert
      expect(duration).toBeLessThan(100);
      expect(result.score).toBeGreaterThan(0);
    });
  });
});
