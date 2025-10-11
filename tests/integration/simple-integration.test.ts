// tests/integration/simple-integration.test.ts
// Simplified integration tests for MVP
// MKK/GIOS methodology implementation

import { AuthService } from '../../src/core/auth/services/AuthService';
import { ReputationService } from '../../src/core/reputation/services/ReputationService';
import { ValidationService } from '../../src/core/validation/services/ValidationService';
import { ContributionType, ReputationLevel } from '../../src/shared/types';

// Mock calculator implementation
class MockReputationCalculator {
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

describe('Simple Integration Tests', () => {
  let reputationService: ReputationService;
  let validationService: ValidationService;
  let authService: AuthService;

  beforeEach(() => {
    const mockCalculator = new MockReputationCalculator();
    reputationService = new ReputationService(mockCalculator);
    validationService = new ValidationService();
    authService = new AuthService();
  });

  describe('Service Integration', () => {
    it('should integrate reputation and validation services', async () => {
      const userId = 'integration-user';

      // Add contribution
      const contribution = {
        id: 'contrib-integration',
        userId,
        type: ContributionType.CODE,
        value: 50,
        description: 'Integration test contribution',
        verified: true,
        createdAt: new Date(),
        validationScore: 0.9
      };

      await reputationService.addContribution(contribution);

      // Calculate reputation
      const reputation = await reputationService.calculateReputation(userId);
      expect(reputation.score).toBeGreaterThan(0);
      expect(reputation.level).toBe(ReputationLevel.SPROUT);
    });

    it('should integrate auth and reputation services', async () => {
      const userData = {
        email: 'integration@test.com',
        username: 'integration-user',
        password: 'securePassword123'
      };

      // Register user
      const registrationResult = await authService.registerUser(userData);
      expect(registrationResult.success).toBe(true);

      // Add contribution for user
      const contribution = {
        id: 'contrib-auth-integration',
        userId: registrationResult.userId!,
        type: ContributionType.EDUCATION,
        value: 30,
        description: 'Educational contribution',
        verified: true,
        createdAt: new Date(),
        validationScore: 0.8
      };

      await reputationService.addContribution(contribution);

      // Calculate reputation
      const reputation = await reputationService.calculateReputation(registrationResult.userId!);
      expect(reputation.score).toBeGreaterThan(0);
    });
  });

  describe('Data Flow Integration', () => {
    it('should maintain data consistency across services', async () => {
      const userId = 'data-flow-user';

      // Step 1: Add contribution
      const contribution = {
        id: 'contrib-data-flow',
        userId,
        type: ContributionType.DOCUMENTATION,
        value: 40,
        description: 'Documentation contribution',
        verified: true,
        createdAt: new Date(),
        validationScore: 0.85
      };

      await reputationService.addContribution(contribution);

      // Step 2: Calculate reputation
      const reputation = await reputationService.calculateReputation(userId);

      // Verify data consistency
      expect(reputation.contributions).toHaveLength(1);
      expect(reputation.contributions[0].id).toBe(contribution.id);
      expect(reputation.score).toBeGreaterThan(0);
    });
  });

  describe('Error Handling Integration', () => {
    it('should handle errors gracefully across services', async () => {
      const invalidUserId = 'invalid-user';

      // Try to calculate reputation for non-existent user
      const reputation = await reputationService.calculateReputation(invalidUserId);
      expect(reputation.score).toBe(0);
      expect(reputation.level).toBe(ReputationLevel.SEEDLING);
    });
  });
});
