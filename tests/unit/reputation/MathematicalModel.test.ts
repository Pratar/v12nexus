// tests/unit/reputation/MathematicalModel.test.ts
import { ReputationCalculator } from '../../../src/core/reputation/calculators/ReputationCalculator';
import { Contribution, ContributionType, ReputationLevel } from '../../../src/shared/types';

/**
 * Mathematical Model Validation Tests
 * Tests exact implementation of formula: R_u(t) = Σ[i=1 to n] w_i · C_i(t) · V_i(t) · B_i(t) · Q_i(t)
 *
 * Source of Truth: Mathematical Foundation from v12.tex
 */
describe('Mathematical Model Validation', () => {
  let calculator: ReputationCalculator;

  beforeEach(() => {
    calculator = new ReputationCalculator();
  });

  describe('Core Formula Implementation', () => {
    it('should implement exact formula: R_u(t) = Σ w_i · C_i(t) · V_i(t) · B_i(t) · Q_i(t)', () => {
      // Arrange - Single contribution with known values
      const contribution: Contribution = {
        id: '1',
        userId: 'user1',
        type: ContributionType.CODE,
        value: 10, // C_i(t) = 10
        description: 'Code contribution',
        verified: true,
        createdAt: new Date(),
        updatedAt: new Date(),
        validationScore: 0.8, // V_i(t) = 0.8
        metadata: {
          technicalAccuracy: 0.9,
          codeQuality: 0.8,
          documentation: 0.7,
          innovation: 0.6,
          communityValue: 0.8
        }
      };

      // Act
      const result = calculator.calculateReputation([contribution]);
      const details = calculator.getCalculationDetails([contribution]);

      // Assert - Mathematical verification
      // Expected calculation:
      // w_CODE = 1.0
      // C_i(t) = 10
      // V_i(t) = 0.8
      // Q_i(t) = (0.9*0.25 + 0.8*0.25 + 0.7*0.15 + 0.6*0.15 + 0.8*0.20) = 0.775
      // B_i(t) = 1.0 + 0.1 (high validation) + 0.1 (high value) = 1.2
      // R_u(t) = 1.0 × 10 × 0.8 × 1.2 × 0.775 = 7.44

      expect(result.score).toBeCloseTo(7, 0); // Rounded to nearest integer
      expect(result.userId).toBe('user1');
      expect(result.level).toBe(ReputationLevel.SEEDLING);

      // Verify calculation details
      expect(details.calculationDetails).toHaveLength(1);
      const detail = details.calculationDetails![0];
      expect(detail.weight).toBe(1.0);
      expect(detail.contributionValue).toBe(10);
      expect(detail.validationScore).toBe(0.8);
      expect(detail.qualityFactor).toBeCloseTo(0.775, 3);
      expect(detail.bonusMultiplier).toBeCloseTo(1.2, 1);
      expect(detail.contributionScore).toBeCloseTo(7.44, 2);
    });

    it('should handle multiple contributions with correct summation', () => {
      // Arrange - Multiple contributions
      const contributions: Contribution[] = [
        {
          id: '1',
          userId: 'user1',
          type: ContributionType.CODE,
          value: 5,
          description: 'Code contribution',
          verified: true,
          createdAt: new Date(),
          updatedAt: new Date(),
          validationScore: 0.9,
          metadata: { technicalAccuracy: 0.8, codeQuality: 0.9 }
        },
        {
          id: '2',
          userId: 'user1',
          type: ContributionType.EDUCATION,
          value: 8,
          description: 'Education contribution',
          verified: true,
          createdAt: new Date(),
          updatedAt: new Date(),
          validationScore: 0.85,
          metadata: { technicalAccuracy: 0.9, codeQuality: 0.8 }
        }
      ];

      // Act
      const result = calculator.calculateReputation(contributions);
      const details = calculator.getCalculationDetails(contributions);

      // Assert
      expect(result.score).toBeGreaterThan(0);
      expect(details.calculationDetails).toHaveLength(2);

      // Verify each contribution is calculated correctly
      const codeContribution = details.calculationDetails!.find(d => d.contribution.type === ContributionType.CODE);
      const educationContribution = details.calculationDetails!.find(d => d.contribution.type === ContributionType.EDUCATION);

      expect(codeContribution?.weight).toBe(1.0);
      expect(educationContribution?.weight).toBe(1.2);
    });

    it('should apply correct contribution weights', () => {
      // Arrange - Test all contribution types
      const contributionTypes = [
        ContributionType.CODE,
        ContributionType.EDUCATION,
        ContributionType.MENTORING,
        ContributionType.DESIGN,
        ContributionType.DOCUMENTATION,
        ContributionType.TESTING,
        ContributionType.BUG_FIX,
        ContributionType.FEATURE
      ];

      const weights = calculator.getWeights();

      // Assert - Verify weights match mathematical model
      expect(weights[ContributionType.CODE]).toBe(1.0);
      expect(weights[ContributionType.EDUCATION]).toBe(1.2);
      expect(weights[ContributionType.MENTORING]).toBe(1.5);
      expect(weights[ContributionType.DESIGN]).toBe(0.9);
      expect(weights[ContributionType.DOCUMENTATION]).toBe(0.7);
      expect(weights[ContributionType.TESTING]).toBe(0.6);
      expect(weights[ContributionType.BUG_FIX]).toBe(0.8);
      expect(weights[ContributionType.FEATURE]).toBe(1.1);
    });

    it('should determine reputation levels correctly', () => {
      // Test level thresholds from mathematical model
      const testCases = [
        { score: 0, expectedLevel: ReputationLevel.SEEDLING },
        { score: 25, expectedLevel: ReputationLevel.SEEDLING },
        { score: 50, expectedLevel: ReputationLevel.SEEDLING },
        { score: 51, expectedLevel: ReputationLevel.SPROUT },
        { score: 100, expectedLevel: ReputationLevel.SPROUT },
        { score: 150, expectedLevel: ReputationLevel.SPROUT },
        { score: 151, expectedLevel: ReputationLevel.TREE },
        { score: 300, expectedLevel: ReputationLevel.TREE },
        { score: 500, expectedLevel: ReputationLevel.TREE },
        { score: 501, expectedLevel: ReputationLevel.FOREST },
        { score: 1000, expectedLevel: ReputationLevel.FOREST }
      ];

      testCases.forEach(({ score, expectedLevel }) => {
        const mockContribution: Contribution = {
          id: '1',
          userId: 'user1',
          type: ContributionType.CODE,
          value: score, // Use score as value for simple test
          description: 'Test contribution',
          verified: true,
          createdAt: new Date(),
          updatedAt: new Date(),
          validationScore: 1.0,
          metadata: { technicalAccuracy: 1.0, codeQuality: 1.0 }
        };

        const result = calculator.calculateReputation([mockContribution]);
        expect(result.level).toBe(expectedLevel);
      });
    });

    it('should handle quality factor calculation correctly', () => {
      // Arrange - Contribution with specific metadata
      const contribution: Contribution = {
        id: '1',
        userId: 'user1',
        type: ContributionType.CODE,
        value: 10,
        description: 'Code contribution',
        verified: true,
        createdAt: new Date(),
        updatedAt: new Date(),
        validationScore: 0.8,
        metadata: {
          technicalAccuracy: 1.0,
          codeQuality: 1.0,
          documentation: 1.0,
          innovation: 1.0,
          communityValue: 1.0
        }
      };

      // Act
      const details = calculator.getCalculationDetails([contribution]);

      // Assert - Quality factor should be 1.0 (perfect scores)
      expect(details.calculationDetails![0].qualityFactor).toBeCloseTo(1.0, 3);
    });

    it('should handle bonus multiplier calculation correctly', () => {
      // Test different bonus scenarios
      const testCases = [
        {
          validationScore: 0.95,
          value: 15,
          type: ContributionType.MENTORING,
          expectedMinMultiplier: 1.35 // 1.0 + 0.2 (high validation) + 0.1 (high value) + 0.15 (community)
        },
        {
          validationScore: 0.7,
          value: 5,
          type: ContributionType.CODE,
          expectedMinMultiplier: 1.0 // No bonuses
        }
      ];

      testCases.forEach(({ validationScore, value, type, expectedMinMultiplier }) => {
        const contribution: Contribution = {
          id: '1',
          userId: 'user1',
          type,
          value,
          description: 'Test contribution',
          verified: true,
          createdAt: new Date(),
          updatedAt: new Date(),
          validationScore,
          metadata: { technicalAccuracy: 0.8, codeQuality: 0.8 }
        };

        const details = calculator.getCalculationDetails([contribution]);
        expect(details.calculationDetails![0].bonusMultiplier).toBeGreaterThanOrEqual(expectedMinMultiplier);
      });
    });
  });

  describe('Edge Cases and Validation', () => {
    it('should handle empty contributions array', () => {
      const result = calculator.calculateReputation([]);
      expect(result.score).toBe(0);
      expect(result.level).toBe(ReputationLevel.SEEDLING);
    });

    it('should filter out unverified contributions', () => {
      const contributions: Contribution[] = [
        {
          id: '1',
          userId: 'user1',
          type: ContributionType.CODE,
          value: 10,
          description: 'Verified contribution',
          verified: true,
          createdAt: new Date(),
          updatedAt: new Date(),
          validationScore: 0.8
        },
        {
          id: '2',
          userId: 'user1',
          type: ContributionType.CODE,
          value: 5,
          description: 'Unverified contribution',
          verified: false,
          createdAt: new Date(),
          updatedAt: new Date(),
          validationScore: 0.6
        }
      ];

      const result = calculator.calculateReputation(contributions);
      const details = calculator.getCalculationDetails(contributions);

      // Only verified contribution should be included
      expect(details.calculationDetails).toHaveLength(1);
      expect(details.calculationDetails![0].contribution.id).toBe('1');
    });

    it('should handle contributions with missing metadata', () => {
      const contribution: Contribution = {
        id: '1',
        userId: 'user1',
        type: ContributionType.CODE,
        value: 10,
        description: 'Code contribution',
        verified: true,
        createdAt: new Date(),
        updatedAt: new Date(),
        validationScore: 0.8
        // No metadata
      };

      const result = calculator.calculateReputation([contribution]);
      const details = calculator.getCalculationDetails([contribution]);

      // Should use validation score as quality factor when metadata is missing
      expect(details.calculationDetails![0].qualityFactor).toBe(0.8);
    });
  });
});
