// tests/integration/module-interactions/ReputationValidationIntegration.test.ts
import { ReputationModule } from '../../../src/core/reputation/services/ReputationService';
import { ValidationModule } from '../../../src/core/validation/services/ValidationService';
import { createTestDatabase, createTestUser, createTestContribution } from '../../fixtures/testData';

describe('Reputation-Validation Integration', () => {
  let reputationModule: ReputationModule;
  let validationModule: ValidationModule;
  let testDb: any;
  let testUser: any;

  beforeAll(async () => {
    testDb = await createTestDatabase();
    reputationModule = new ReputationModule(testDb);
    validationModule = new ValidationModule(testDb);
  });

  beforeEach(async () => {
    testUser = await createTestUser(testDb);
  });

  afterAll(async () => {
    await testDb.close();
  });

  describe('contribution validation flow', () => {
    it('should update reputation after successful validation', async () => {
      // Arrange
      const contribution = await createTestContribution(testDb, {
        userId: testUser.id,
        type: 'CODE',
        value: 10,
        description: 'Test code contribution'
      });

      // Act
      const validationResult = await validationModule.validateContribution(contribution.id);
      const reputation = await reputationModule.getReputation(testUser.id);

      // Assert
      expect(validationResult.isValid).toBe(true);
      expect(validationResult.validationScore).toBeGreaterThan(0);
      expect(reputation.score).toBeGreaterThan(0);
      expect(reputation.lastUpdated).toBeDefined();
    });

    it('should not update reputation for invalid contributions', async () => {
      // Arrange
      const invalidContribution = await createTestContribution(testDb, {
        userId: testUser.id,
        type: 'CODE',
        value: 0, // Invalid value
        description: 'Invalid contribution'
      });

      // Act
      const validationResult = await validationModule.validateContribution(invalidContribution.id);
      const reputation = await reputationModule.getReputation(testUser.id);

      // Assert
      expect(validationResult.isValid).toBe(false);
      expect(reputation.score).toBe(0);
    });

    it('should handle partial validation scores correctly', async () => {
      // Arrange
      const contribution = await createTestContribution(testDb, {
        userId: testUser.id,
        type: 'CODE',
        value: 10,
        description: 'Partially validated contribution'
      });

      // Mock partial validation
      jest.spyOn(validationModule, 'validateContribution')
        .mockResolvedValue({
          isValid: true,
          validationScore: 0.8,
          validators: [],
          timestamp: new Date()
        });

      // Act
      const validationResult = await validationModule.validateContribution(contribution.id);
      const reputation = await reputationModule.getReputation(testUser.id);

      // Assert
      expect(validationResult.validationScore).toBe(0.8);
      expect(reputation.score).toBe(8); // 10 * 1.0 * 0.8 = 8
    });
  });

  describe('reputation level changes', () => {
    it('should upgrade user level when reputation threshold is reached', async () => {
      // Arrange
      const initialReputation = await reputationModule.getReputation(testUser.id);
      expect(initialReputation.level).toBe('SEEDLING');

      // Create enough contributions to reach SPROUT level (51 points)
      const contributions = [];
      for (let i = 0; i < 6; i++) {
        const contribution = await createTestContribution(testDb, {
          userId: testUser.id,
          type: 'CODE',
          value: 10,
          description: `Contribution ${i}`
        });
        contributions.push(contribution);
      }

      // Act
      for (const contribution of contributions) {
        await validationModule.validateContribution(contribution.id);
      }

      const finalReputation = await reputationModule.getReputation(testUser.id);

      // Assert
      expect(finalReputation.level).toBe('SPROUT');
      expect(finalReputation.score).toBeGreaterThanOrEqual(51);
    });

    it('should grant appropriate privileges based on reputation level', async () => {
      // Arrange
      const reputation = await reputationModule.getReputation(testUser.id);
      
      // Act
      const privileges = await reputationModule.getPrivileges(testUser.id);

      // Assert
      expect(privileges).toContain('SUBMIT_CONTRIBUTION');
      
      if (reputation.level === 'SPROUT' || reputation.level === 'TREE' || reputation.level === 'FOREST') {
        expect(privileges).toContain('PEER_REVIEW');
      }
      
      if (reputation.level === 'TREE' || reputation.level === 'FOREST') {
        expect(privileges).toContain('EXPERT_VALIDATION');
      }
      
      if (reputation.level === 'FOREST') {
        expect(privileges).toContain('GOVERNANCE');
      }
    });
  });

  describe('validation weight based on reputation', () => {
    it('should assign higher validation weight to users with higher reputation', async () => {
      // Arrange
      const highReputationUser = await createTestUser(testDb);
      const lowReputationUser = await createTestUser(testDb);

      // Give high reputation user more points
      for (let i = 0; i < 10; i++) {
        const contribution = await createTestContribution(testDb, {
          userId: highReputationUser.id,
          type: 'CODE',
          value: 10,
          description: `High rep contribution ${i}`
        });
        await validationModule.validateContribution(contribution.id);
      }

      // Act
      const highRepWeight = await validationModule.getValidationWeight(highReputationUser.id);
      const lowRepWeight = await validationModule.getValidationWeight(lowReputationUser.id);

      // Assert
      expect(highRepWeight).toBeGreaterThan(lowRepWeight);
    });
  });

  describe('error handling', () => {
    it('should handle validation service errors gracefully', async () => {
      // Arrange
      const contribution = await createTestContribution(testDb, {
        userId: testUser.id,
        type: 'CODE',
        value: 10,
        description: 'Test contribution'
      });

      // Mock validation service error
      jest.spyOn(validationModule, 'validateContribution')
        .mockRejectedValue(new Error('Validation service unavailable'));

      // Act & Assert
      await expect(validationModule.validateContribution(contribution.id))
        .rejects.toThrow('Validation service unavailable');
    });

    it('should handle reputation calculation errors gracefully', async () => {
      // Arrange
      const invalidUser = { id: 'non-existent-user' };

      // Act & Assert
      await expect(reputationModule.getReputation(invalidUser.id))
        .rejects.toThrow('User not found');
    });
  });

  describe('concurrent operations', () => {
    it('should handle concurrent reputation updates correctly', async () => {
      // Arrange
      const contributions = [];
      for (let i = 0; i < 5; i++) {
        const contribution = await createTestContribution(testDb, {
          userId: testUser.id,
          type: 'CODE',
          value: 10,
          description: `Concurrent contribution ${i}`
        });
        contributions.push(contribution);
      }

      // Act
      const validationPromises = contributions.map(contribution =>
        validationModule.validateContribution(contribution.id)
      );
      
      await Promise.all(validationPromises);

      const finalReputation = await reputationModule.getReputation(testUser.id);

      // Assert
      expect(finalReputation.score).toBe(50); // 5 * 10 = 50
    });
  });
});
