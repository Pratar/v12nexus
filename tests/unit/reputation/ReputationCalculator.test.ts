// tests/unit/reputation/ReputationCalculator.test.ts
import { ReputationCalculator } from '../../../src/core/reputation/calculators/ReputationCalculator';
import { Contribution, ContributionType, ReputationLevel } from '../../../src/core/reputation/types';

describe('ReputationCalculator', () => {
  let calculator: ReputationCalculator;

  beforeEach(() => {
    calculator = new ReputationCalculator();
  });

  describe('calculateReputation', () => {
    it('should calculate base score correctly for single contribution', () => {
      // Arrange
      const contributions: Contribution[] = [
        {
          id: '1',
          userId: 'user1',
          type: ContributionType.CODE,
          value: 10,
          description: 'Added new feature',
          verified: true,
          createdAt: new Date(),
          validationScore: 1.0
        }
      ];

      // Act
      const result = calculator.calculateReputation(contributions);

      // Assert
      expect(result.score).toBe(10); // 10 * 1.0 * 1.0 = 10
      expect(result.userId).toBe('user1');
      expect(result.level).toBe(ReputationLevel.SEEDLING);
    });

    it('should apply contribution weights correctly', () => {
      // Arrange
      const contributions: Contribution[] = [
        {
          id: '1',
          userId: 'user1',
          type: ContributionType.CODE,
          value: 10,
          description: 'Code contribution',
          verified: true,
          createdAt: new Date(),
          validationScore: 1.0
        },
        {
          id: '2',
          userId: 'user1',
          type: ContributionType.EDUCATION,
          value: 10,
          description: 'Educational content',
          verified: true,
          createdAt: new Date(),
          validationScore: 1.0
        },
        {
          id: '3',
          userId: 'user1',
          type: ContributionType.MENTORING,
          value: 10,
          description: 'Mentoring session',
          verified: true,
          createdAt: new Date(),
          validationScore: 1.0
        }
      ];

      // Act
      const result = calculator.calculateReputation(contributions);

      // Assert
      // CODE: 10 * 1.0 = 10
      // EDUCATION: 10 * 1.2 = 12
      // MENTORING: 10 * 1.5 = 15
      // Total: 37 + bonuses
      expect(result.score).toBeGreaterThanOrEqual(37);
    });

    it('should ignore unverified contributions', () => {
      // Arrange
      const contributions: Contribution[] = [
        {
          id: '1',
          userId: 'user1',
          type: ContributionType.CODE,
          value: 10,
          description: 'Verified contribution',
          verified: true,
          createdAt: new Date(),
          validationScore: 1.0
        },
        {
          id: '2',
          userId: 'user1',
          type: ContributionType.CODE,
          value: 20,
          description: 'Unverified contribution',
          verified: false,
          createdAt: new Date(),
          validationScore: 0.5
        }
      ];

      // Act
      const result = calculator.calculateReputation(contributions);

      // Assert
      expect(result.score).toBe(10); // Only verified contribution counted
      expect(result.contributions).toHaveLength(1);
    });

    it('should apply validation scores correctly', () => {
      // Arrange
      const contributions: Contribution[] = [
        {
          id: '1',
          userId: 'user1',
          type: ContributionType.CODE,
          value: 10,
          description: 'Perfect validation',
          verified: true,
          createdAt: new Date(),
          validationScore: 1.0
        },
        {
          id: '2',
          userId: 'user1',
          type: ContributionType.CODE,
          value: 10,
          description: 'Partial validation',
          verified: true,
          createdAt: new Date(),
          validationScore: 0.8
        }
      ];

      // Act
      const result = calculator.calculateReputation(contributions);

      // Assert
      // Perfect: 10 * 1.0 * 1.0 = 10
      // Partial: 10 * 1.0 * 0.8 = 8
      // Total: 18 + bonuses
      expect(result.score).toBeGreaterThanOrEqual(18);
    });

    it('should determine correct reputation levels', () => {
      // Test cases: score -> expected level
      const testCases = [
        { score: 25, expectedLevel: ReputationLevel.SEEDLING },
        { score: 100, expectedLevel: ReputationLevel.SPROUT },
        { score: 300, expectedLevel: ReputationLevel.TREE },
        { score: 600, expectedLevel: ReputationLevel.FOREST }
      ];

      testCases.forEach(({ score, expectedLevel }) => {
        // Arrange
        const contributions: Contribution[] = [
          {
            id: '1',
            userId: 'user1',
            type: ContributionType.CODE,
            value: score,
            description: 'Test contribution',
            verified: true,
            createdAt: new Date(),
            validationScore: 1.0
          }
        ];

        // Act
        const result = calculator.calculateReputation(contributions);

        // Assert
        expect(result.level).toBe(expectedLevel);
      });
    });
  });

  describe('getCalculationDetails', () => {
    it('should return detailed calculation breakdown', () => {
      // Arrange
      const contributions: Contribution[] = [
        {
          id: '1',
          userId: 'user1',
          type: ContributionType.CODE,
          value: 10,
          description: 'Code contribution',
          verified: true,
          createdAt: new Date(),
          validationScore: 1.0
        }
      ];

      // Act
      const details = calculator.getCalculationDetails(contributions);

      // Assert
      expect(details.baseScore).toBe(10);
      expect(details.multipliers).toHaveProperty(ContributionType.CODE);
      expect(details.bonuses).toHaveProperty('consistency');
      expect(details.bonuses).toHaveProperty('quality');
      expect(details.bonuses).toHaveProperty('community');
    });
  });

  describe('edge cases', () => {
    it('should handle empty contributions array', () => {
      // Arrange
      const contributions: Contribution[] = [];

      // Act
      const result = calculator.calculateReputation(contributions);

      // Assert
      expect(result.score).toBe(0);
      expect(result.level).toBe(ReputationLevel.SEEDLING);
      expect(result.contributions).toHaveLength(0);
    });

    it('should handle contributions with zero value', () => {
      // Arrange
      const contributions: Contribution[] = [
        {
          id: '1',
          userId: 'user1',
          type: ContributionType.CODE,
          value: 0,
          description: 'Zero value contribution',
          verified: true,
          createdAt: new Date(),
          validationScore: 1.0
        }
      ];

      // Act
      const result = calculator.calculateReputation(contributions);

      // Assert
      expect(result.score).toBe(0);
    });

    it('should handle contributions with zero validation score', () => {
      // Arrange
      const contributions: Contribution[] = [
        {
          id: '1',
          userId: 'user1',
          type: ContributionType.CODE,
          value: 10,
          description: 'Zero validation contribution',
          verified: true,
          createdAt: new Date(),
          validationScore: 0
        }
      ];

      // Act
      const result = calculator.calculateReputation(contributions);

      // Assert
      expect(result.score).toBe(0); // 10 * 1.0 * 0 = 0
    });
  });

  describe('performance', () => {
    it('should calculate 1000 contributions in less than 50ms', () => {
      // Arrange
      const contributions: Contribution[] = Array.from({ length: 1000 }, (_, i) => ({
        id: `contribution-${i}`,
        userId: 'user1',
        type: ContributionType.CODE,
        value: 10,
        description: `Contribution ${i}`,
        verified: true,
        createdAt: new Date(),
        validationScore: 1.0
      }));

      // Act
      const start = Date.now();
      const result = calculator.calculateReputation(contributions);
      const duration = Date.now() - start;

      // Assert
      expect(duration).toBeLessThan(50);
      expect(result.score).toBeGreaterThan(0);
    });
  });
});
