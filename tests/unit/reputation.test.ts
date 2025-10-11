// tests/unit/reputation.test.ts
import { ReputationCalculator } from '../../src/core/reputation/calculator';
import { Contribution, ContributionType } from '../../src/core/reputation/types';

describe('ReputationCalculator', () => {
  let calculator: ReputationCalculator;

  beforeEach(() => {
    calculator = new ReputationCalculator();
  });

  describe('calculateReputation', () => {
    it('should calculate reputation correctly for code contributions', () => {
      const contributions: Contribution[] = [
        {
          id: '1',
          userId: 'user1',
          type: ContributionType.CODE,
          value: 10,
          description: 'Added new feature',
          verified: true,
          createdAt: new Date()
        },
        {
          id: '2',
          userId: 'user1',
          type: ContributionType.CODE,
          value: 15,
          description: 'Fixed bug',
          verified: true,
          createdAt: new Date()
        }
      ];

      const result = calculator.calculateReputation(contributions);

      expect(result.score).toBe(25); // 10 + 15 = 25
      expect(result.userId).toBe('user1');
      expect(result.contributions).toHaveLength(2);
    });

    it('should apply correct multipliers for different contribution types', () => {
      const contributions: Contribution[] = [
        {
          id: '1',
          userId: 'user1',
          type: ContributionType.CODE,
          value: 10,
          description: 'Code contribution',
          verified: true,
          createdAt: new Date()
        },
        {
          id: '2',
          userId: 'user1',
          type: ContributionType.EDUCATION,
          value: 10,
          description: 'Educational content',
          verified: true,
          createdAt: new Date()
        },
        {
          id: '3',
          userId: 'user1',
          type: ContributionType.MENTORING,
          value: 10,
          description: 'Mentoring session',
          verified: true,
          createdAt: new Date()
        }
      ];

      const result = calculator.calculateReputation(contributions);

      // CODE: 10 * 1.0 = 10
      // EDUCATION: 10 * 1.2 = 12
      // MENTORING: 10 * 1.5 = 15
      // Total: 37 + bonuses
      expect(result.score).toBeGreaterThanOrEqual(37);
    });

    it('should ignore unverified contributions', () => {
      const contributions: Contribution[] = [
        {
          id: '1',
          userId: 'user1',
          type: ContributionType.CODE,
          value: 10,
          description: 'Verified contribution',
          verified: true,
          createdAt: new Date()
        },
        {
          id: '2',
          userId: 'user1',
          type: ContributionType.CODE,
          value: 20,
          description: 'Unverified contribution',
          verified: false,
          createdAt: new Date()
        }
      ];

      const result = calculator.calculateReputation(contributions);

      expect(result.score).toBe(10); // Only verified contribution counted
      expect(result.contributions).toHaveLength(1);
    });

    it('should determine correct reputation levels', () => {
      const testCases = [
        { score: 25, expectedLevel: 'seedling' },
        { score: 100, expectedLevel: 'sprout' },
        { score: 300, expectedLevel: 'tree' },
        { score: 600, expectedLevel: 'forest' }
      ];

      testCases.forEach(({ score, expectedLevel }) => {
        const contributions: Contribution[] = [
          {
            id: '1',
            userId: 'user1',
            type: ContributionType.CODE,
            value: score,
            description: 'Test contribution',
            verified: true,
            createdAt: new Date()
          }
        ];

        const result = calculator.calculateReputation(contributions);
        expect(result.level).toBe(expectedLevel);
      });
    });
  });

  describe('getCalculationDetails', () => {
    it('should return detailed calculation breakdown', () => {
      const contributions: Contribution[] = [
        {
          id: '1',
          userId: 'user1',
          type: ContributionType.CODE,
          value: 10,
          description: 'Code contribution',
          verified: true,
          createdAt: new Date()
        }
      ];

      const details = calculator.getCalculationDetails(contributions);

      expect(details.baseScore).toBe(10);
      expect(details.multipliers).toHaveProperty(ContributionType.CODE);
      expect(details.bonuses).toHaveProperty('consistency');
      expect(details.bonuses).toHaveProperty('quality');
      expect(details.bonuses).toHaveProperty('community');
    });
  });
});
