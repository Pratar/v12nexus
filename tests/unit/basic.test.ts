// tests/unit/basic.test.ts
// Basic functionality test for MVP
// MKK/GIOS methodology implementation

import { IReputationCalculator } from '../../src/core/reputation/interfaces/IReputationCalculator';
import { ReputationService } from '../../src/core/reputation/services/ReputationService';
import { ContributionType, ReputationLevel } from '../../src/shared/types';

// Mock calculator implementation
class MockReputationCalculator implements IReputationCalculator {
  calculateReputation(contributions: any[]): any {
    let score = 0;
    for (const contrib of contributions) {
      score += contrib.value * (contrib.type === ContributionType.CODE ? 2 : 1);
    }

    let level: ReputationLevel = ReputationLevel.SEEDLING;
    if (score >= 500) level = ReputationLevel.FOREST;
    else if (score >= 150) level = ReputationLevel.TREE;
    else if (score >= 50) level = ReputationLevel.SPROUT;

    return { score, level };
  }
}

describe('Basic MVP Functionality', () => {
  let reputationService: ReputationService;
  let mockCalculator: MockReputationCalculator;

  beforeEach(() => {
    mockCalculator = new MockReputationCalculator();
    reputationService = new ReputationService(mockCalculator);
  });

  describe('ReputationService', () => {
    it('should initialize correctly', () => {
      expect(reputationService).toBeDefined();
    });

    it('should add contribution successfully', async () => {
      const userId = 'test-user';
      const contribution = {
        id: 'contrib-1',
        userId,
        type: ContributionType.CODE,
        value: 10,
        description: 'Test contribution',
        verified: true,
        createdAt: new Date(),
        validationScore: 0.8
      };

      await reputationService.addContribution(contribution);

      const result = await reputationService.calculateReputation(userId);
      expect(result.score).toBeGreaterThan(0);
      expect(result.userId).toBe(userId);
    });

    it('should calculate reputation levels correctly', async () => {
      const userId = 'level-test-user';

      // Add high-value contribution for TREE level
      const contribution = {
        id: 'contrib-tree',
        userId,
        type: ContributionType.CODE,
        value: 100,
        description: 'High-value contribution',
        verified: true,
        createdAt: new Date(),
        validationScore: 0.9
      };

      await reputationService.addContribution(contribution);

      const result = await reputationService.calculateReputation(userId);
      expect(result.score).toBeGreaterThanOrEqual(150);
      expect(result.level).toBe(ReputationLevel.TREE);
    });

    it('should handle empty contributions', async () => {
      const userId = 'empty-user';

      const result = await reputationService.calculateReputation(userId);
      expect(result.score).toBe(0);
      expect(result.level).toBe(ReputationLevel.SEEDLING);
    });
  });

  describe('System Integration', () => {
    it('should maintain data consistency', async () => {
      const userId = 'consistency-user';

      // Add multiple contributions
      const contributions = [
        {
          id: 'contrib-1',
          userId,
          type: ContributionType.CODE,
          value: 20,
          description: 'Code contribution',
          verified: true,
          createdAt: new Date(),
          validationScore: 0.8
        },
        {
          id: 'contrib-2',
          userId,
          type: ContributionType.DOCUMENTATION,
          value: 15,
          description: 'Documentation contribution',
          verified: true,
          createdAt: new Date(),
          validationScore: 0.9
        }
      ];

      for (const contrib of contributions) {
        await reputationService.addContribution(contrib);
      }

      const result = await reputationService.calculateReputation(userId);
      expect(result.contributions).toHaveLength(2);
      expect(result.score).toBeGreaterThan(0);
    });
  });
});
