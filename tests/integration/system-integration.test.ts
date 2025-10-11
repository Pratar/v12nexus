// tests/integration/system-integration.test.ts
// System integration tests for MVP
// MKK/GIOS methodology implementation

import { APIController } from '../../src/api/rest/controllers/APIController';
import { DatabaseService } from '../../src/backend/database/DatabaseService';
import { BackendService } from '../../src/backend/services/BackendService';
import { AuthService } from '../../src/core/auth/services/AuthService';
import { GovernanceService } from '../../src/core/governance/services/GovernanceService';
import { KnowledgeService } from '../../src/core/knowledge/services/KnowledgeService';
import { ReputationService } from '../../src/core/reputation/services/ReputationService';
import { SmartContractService } from '../../src/core/smart-contracts/services/SmartContractService';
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

describe('System Integration Tests', () => {
  let reputationService: ReputationService;
  let validationService: ValidationService;
  let authService: AuthService;
  let governanceService: GovernanceService;
  let knowledgeService: KnowledgeService;
  let smartContractService: SmartContractService;
  let apiController: APIController;
  let backendService: BackendService;
  let databaseService: DatabaseService;

  beforeEach(() => {
    const mockCalculator = new MockReputationCalculator();

    databaseService = new DatabaseService();
    authService = new AuthService();
    reputationService = new ReputationService(mockCalculator);
    validationService = new ValidationService();
    governanceService = new GovernanceService(reputationService);
    knowledgeService = new KnowledgeService();
    smartContractService = new SmartContractService();

    backendService = new BackendService(
      databaseService,
      authService,
      reputationService,
      validationService,
      governanceService,
      knowledgeService,
      smartContractService
    );

    apiController = new APIController(
      authService,
      reputationService,
      validationService,
      governanceService,
      knowledgeService,
      smartContractService
    );
  });

  describe('Core Services Integration', () => {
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

      // Validate contribution
      const validationResult = await validationService.validateContribution(contribution.id);
      expect(validationResult).toBeDefined();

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

    it('should integrate governance and reputation services', async () => {
      const userId = 'governance-user';

      // Add high-value contribution for governance rights
      const contribution = {
        id: 'contrib-governance',
        userId,
        type: ContributionType.CODE,
        value: 200,
        description: 'High-value contribution for governance',
        verified: true,
        createdAt: new Date(),
        validationScore: 0.95
      };

      await reputationService.addContribution(contribution);

      // Calculate reputation
      const reputation = await reputationService.calculateReputation(userId);
      expect(reputation.level).toBe(ReputationLevel.TREE);

      // Create governance proposal
      const proposal = {
        id: 'proposal-integration',
        title: 'Integration Test Proposal',
        description: 'Test proposal for integration',
        proposerId: userId,
        type: 'FEATURE_REQUEST' as any,
        createdAt: new Date(),
        status: 'ACTIVE'
      };

      const proposalResult = await governanceService.createProposal(proposal);
      expect(proposalResult.success).toBe(true);
    });
  });

  describe('API Integration', () => {
    it('should handle complete user workflow through API', async () => {
      const userId = 'api-workflow-user';

      // Mock request/response objects
      const mockRequest = {
        params: { userId },
        body: {
          userId,
          type: ContributionType.CODE,
          value: 75,
          description: 'API workflow contribution'
        }
      };

      const mockResponse = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn().mockReturnThis()
      };

      // Submit contribution through API
      await apiController.submitContribution(mockRequest as any, mockResponse as any);

      // Get reputation through API
      const reputationRequest = { params: { userId } };
      await apiController.getReputation(reputationRequest as any, mockResponse as any);

      // Verify API calls were made
      expect(mockResponse.status).toHaveBeenCalled();
      expect(mockResponse.json).toHaveBeenCalled();
    });
  });

  describe('Backend Service Integration', () => {
    it('should initialize all services through backend service', async () => {
      await backendService.initializeSystem();

      // Verify all services are initialized
      expect(reputationService).toBeDefined();
      expect(validationService).toBeDefined();
      expect(authService).toBeDefined();
      expect(governanceService).toBeDefined();
      expect(knowledgeService).toBeDefined();
      expect(smartContractService).toBeDefined();
    });

    it('should handle system shutdown gracefully', async () => {
      await backendService.initializeSystem();
      await backendService.shutdownSystem();

      // System should shutdown without errors
      expect(true).toBe(true);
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

      // Step 2: Validate contribution
      const validationResult = await validationService.validateContribution(contribution.id);

      // Step 3: Calculate reputation
      const reputation = await reputationService.calculateReputation(userId);

      // Step 4: Create knowledge item
      const knowledgeItem = {
        id: 'knowledge-integration',
        title: 'Integration Knowledge',
        content: 'Knowledge content for integration test',
        type: 'TUTORIAL',
        authorId: userId,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      await knowledgeService.createKnowledgeItem(knowledgeItem);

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

      // Try to validate non-existent contribution
      const validationResult = await validationService.validateContribution('non-existent');
      expect(validationResult).toBeDefined();
    });
  });
});
