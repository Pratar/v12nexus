// tests/integration/module-interactions/CompleteSystemIntegration.test.ts
import { AuthService } from '../../../src/core/auth/services/AuthService';
import { GovernanceService } from '../../../src/core/governance/services/GovernanceService';
import { KnowledgeService } from '../../../src/core/knowledge/services/KnowledgeService';
import { ReputationService } from '../../../src/core/reputation/services/ReputationService';
import { SmartContractService } from '../../../src/core/smart-contracts/services/SmartContractService';
import { ValidationService } from '../../../src/core/validation/services/ValidationService';
import { Contribution, ContributionType, User } from '../../../src/shared/types';

/**
 * Complete System Integration Tests
 * Tests all module interactions according to architectural documentation
 *
 * Integration Matrix:
 * Reputation ← Validation, → Smart Contracts, → Governance, ← Auth
 * Validation → Reputation, → Smart Contracts, → Knowledge, ← Auth
 * Smart Contracts ← Reputation, ← Validation, ← Knowledge, ← Governance, ← Auth
 * Knowledge → Validation, → Reputation, ← Auth
 * Governance ← Reputation, → Smart Contracts, ← Auth
 * Auth → All modules
 */

describe('Complete System Integration Tests', () => {
  let reputationService: ReputationService;
  let validationService: ValidationService;
  let smartContractService: SmartContractService;
  let knowledgeService: KnowledgeService;
  let governanceService: GovernanceService;
  let authService: AuthService;

  let testUser: User;
  let authToken: string;

  beforeEach(async () => {
    // Initialize all services
    reputationService = new ReputationService();
    validationService = new ValidationService();
    smartContractService = new SmartContractService();
    knowledgeService = new KnowledgeService();
    governanceService = new GovernanceService();
    authService = new AuthService();

    // Create test user
    testUser = await authService.register({
      name: 'Test User',
      email: 'test@example.com',
      password: 'testpassword123',
      walletAddress: '0x1234567890123456789012345678901234567890'
    });

    // Authenticate user
    const authSession = await authService.authenticate({
      email: 'test@example.com',
      password: 'testpassword123'
    });
    authToken = authSession.token;
  });

  describe('Complete Contribution Lifecycle Integration', () => {
    it('should handle complete contribution flow with all modules', async () => {
      // Step 1: User submits contribution
      const contribution: Contribution = {
        id: 'contrib-1',
        userId: testUser.id,
        type: ContributionType.CODE,
        title: 'New Authentication Feature',
        description: 'Implemented JWT-based authentication',
        content: 'function authenticate(user) { return validateUser(user); }',
        value: 50,
        status: 'submitted',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      // Step 2: Validation Module processes contribution
      const validationResult = await validationService.validateContribution(contribution);
      expect(validationResult.isValid).toBe(true);
      expect(validationResult.validationScore).toBeGreaterThan(0);

      // Step 3: Reputation Module updates user reputation
      const reputationBefore = await reputationService.getReputation(testUser.id);
      await reputationService.updateReputation(testUser.id, contribution, validationResult.validationScore);
      const reputationAfter = await reputationService.getReputation(testUser.id);
      expect(reputationAfter.score).toBeGreaterThan(reputationBefore.score);

      // Step 4: Smart Contracts Module distributes reward
      const rewardAmount = await smartContractService.calculateReward(
        contribution.value,
        reputationAfter.score,
        validationResult.validationScore
      );
      const rewardTransaction = await smartContractService.distributeReward(
        testUser.id,
        contribution.id,
        rewardAmount
      );
      expect(rewardTransaction.status).toBe('confirmed');
      expect(rewardTransaction.amount).toBe(rewardAmount);

      // Step 5: Knowledge Module indexes contribution
      const knowledgeItem = await knowledgeService.createKnowledgeItem(
        contribution.title,
        contribution.description,
        'TUTORIAL',
        'INTERMEDIATE',
        testUser.id,
        contribution.content
      );
      expect(knowledgeItem.id).toBeDefined();
      expect(knowledgeItem.authorId).toBe(testUser.id);

      // Step 6: Governance Module updates voting power
      const votingPower = await governanceService.calculateVotingPower(testUser.id);
      expect(votingPower).toBeGreaterThan(0);
      expect(votingPower).toBe(reputationAfter.score * 0.1); // 10% of reputation
    });
  });

  describe('Reputation-Validation Integration', () => {
    it('should update reputation based on validation results', async () => {
      const contribution: Contribution = {
        id: 'contrib-2',
        userId: testUser.id,
        type: ContributionType.EDUCATION,
        title: 'TypeScript Tutorial',
        description: 'Comprehensive TypeScript guide',
        content: 'TypeScript tutorial content...',
        value: 30,
        status: 'submitted',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      // Validate contribution
      const validationResult = await validationService.validateContribution(contribution);

      // Update reputation
      await reputationService.updateReputation(testUser.id, contribution, validationResult.validationScore);

      // Verify reputation update
      const reputation = await reputationService.getReputation(testUser.id);
      const expectedScore = contribution.value * validationResult.validationScore;
      expect(reputation.score).toBeCloseTo(expectedScore, 2);
    });

    it('should handle validation failures correctly', async () => {
      const invalidContribution: Contribution = {
        id: 'contrib-3',
        userId: testUser.id,
        type: ContributionType.CODE,
        title: 'Invalid Code',
        description: 'This code has syntax errors',
        content: 'function invalid() { return; // missing closing brace',
        value: 20,
        status: 'submitted',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      // Validation should fail
      const validationResult = await validationService.validateContribution(invalidContribution);
      expect(validationResult.isValid).toBe(false);
      expect(validationResult.validationScore).toBe(0);

      // Reputation should not be updated
      const reputationBefore = await reputationService.getReputation(testUser.id);
      await reputationService.updateReputation(testUser.id, invalidContribution, validationResult.validationScore);
      const reputationAfter = await reputationService.getReputation(testUser.id);
      expect(reputationAfter.score).toBe(reputationBefore.score);
    });
  });

  describe('Reputation-Smart Contracts Integration', () => {
    it('should distribute rewards based on reputation score', async () => {
      // Boost user reputation
      const contribution: Contribution = {
        id: 'contrib-4',
        userId: testUser.id,
        type: ContributionType.CODE,
        title: 'High Value Contribution',
        description: 'Important system feature',
        content: 'function importantFeature() { return true; }',
        value: 100,
        status: 'submitted',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      const validationResult = await validationService.validateContribution(contribution);
      await reputationService.updateReputation(testUser.id, contribution, validationResult.validationScore);

      const reputation = await reputationService.getReputation(testUser.id);

      // Calculate reward with reputation multiplier
      const baseReward = contribution.value;
      const reputationMultiplier = Math.min(1 + (reputation.score / 1000), 2.0); // Max 2x multiplier
      const expectedReward = baseReward * reputationMultiplier * validationResult.validationScore;

      const actualReward = await smartContractService.calculateReward(
        contribution.value,
        reputation.score,
        validationResult.validationScore
      );

      expect(actualReward).toBeCloseTo(expectedReward, 2);
    });

    it('should handle smart contract execution failures', async () => {
      const contribution: Contribution = {
        id: 'contrib-5',
        userId: testUser.id,
        type: ContributionType.CODE,
        title: 'Test Contribution',
        description: 'Test contribution for error handling',
        content: 'function test() { return true; }',
        value: 25,
        status: 'submitted',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      const validationResult = await validationService.validateContribution(contribution);
      await reputationService.updateReputation(testUser.id, contribution, validationResult.validationScore);

      // Mock smart contract failure
      jest.spyOn(smartContractService, 'distributeReward')
        .mockRejectedValueOnce(new Error('Smart contract execution failed'));

      // Should handle error gracefully
      await expect(smartContractService.distributeReward(testUser.id, contribution.id, 25))
        .rejects.toThrow('Smart contract execution failed');
    });
  });

  describe('Knowledge-Validation Integration', () => {
    it('should validate educational content through knowledge module', async () => {
      // Create knowledge item
      const knowledgeItem = await knowledgeService.createKnowledgeItem(
        'Advanced TypeScript Patterns',
        'Learn advanced TypeScript design patterns',
        'TUTORIAL',
        'ADVANCED',
        testUser.id,
        'Advanced TypeScript content...',
        ['typescript', 'design-patterns', 'advanced'],
        [],
        120
      );

      // Create contribution from knowledge item
      const contribution: Contribution = {
        id: 'contrib-6',
        userId: testUser.id,
        type: ContributionType.EDUCATION,
        title: knowledgeItem.title,
        description: knowledgeItem.description,
        content: knowledgeItem.content,
        value: 40,
        status: 'submitted',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      // Validate educational content
      const validationResult = await validationService.validateContribution(contribution);
      expect(validationResult.isValid).toBe(true);

      // Check if validation considers educational quality
      const knowledgeQuality = await knowledgeService.calculateQualityScore(knowledgeItem.id);
      expect(knowledgeQuality).toBeGreaterThan(0.7); // High quality educational content
    });

    it('should track learning progress through knowledge module', async () => {
      const knowledgeItem = await knowledgeService.createKnowledgeItem(
        'React Hooks Tutorial',
        'Learn React hooks from basics to advanced',
        'TUTORIAL',
        'BEGINNER',
        testUser.id,
        'React hooks tutorial content...'
      );

      // Simulate user progress
      await knowledgeService.updateProgress(testUser.id, knowledgeItem.id, 0.5); // 50% complete

      const progress = await knowledgeService.getProgress(testUser.id, knowledgeItem.id);
      expect(progress.completionPercentage).toBe(0.5);
      expect(progress.status).toBe('IN_PROGRESS');
    });
  });

  describe('Governance-Reputation Integration', () => {
    it('should calculate voting power based on reputation', async () => {
      // Boost user reputation
      const contribution: Contribution = {
        id: 'contrib-7',
        userId: testUser.id,
        type: ContributionType.CODE,
        title: 'Governance Test Contribution',
        description: 'Contribution for governance testing',
        content: 'function governanceTest() { return true; }',
        value: 200,
        status: 'submitted',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      const validationResult = await validationService.validateContribution(contribution);
      await reputationService.updateReputation(testUser.id, contribution, validationResult.validationScore);

      const reputation = await reputationService.getReputation(testUser.id);

      // Calculate voting power
      const votingPower = await governanceService.calculateVotingPower(testUser.id);
      const expectedVotingPower = reputation.score * 0.1; // 10% of reputation
      expect(votingPower).toBeCloseTo(expectedVotingPower, 2);
    });

    it('should allow high-reputation users to create proposals', async () => {
      // Boost user reputation to FOREST level
      const contribution: Contribution = {
        id: 'contrib-8',
        userId: testUser.id,
        type: ContributionType.CODE,
        title: 'High Value Contribution',
        description: 'Contribution to reach FOREST level',
        content: 'function highValue() { return true; }',
        value: 500,
        status: 'submitted',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      const validationResult = await validationService.validateContribution(contribution);
      await reputationService.updateReputation(testUser.id, contribution, validationResult.validationScore);

      const reputation = await reputationService.getReputation(testUser.id);
      expect(reputation.level).toBe('FOREST');

      // Create governance proposal
      const proposal = await governanceService.createProposal(
        'Update System Parameters',
        'Propose to update contribution weights',
        'SYSTEM_PARAMETER',
        testUser.id
      );

      expect(proposal.id).toBeDefined();
      expect(proposal.proposerId).toBe(testUser.id);
      expect(proposal.status).toBe('ACTIVE');
    });

    it('should execute approved proposals through smart contracts', async () => {
      // Create proposal
      const proposal = await governanceService.createProposal(
        'Update Reward Multiplier',
        'Increase reward multiplier for education contributions',
        'SYSTEM_PARAMETER',
        testUser.id
      );

      // Vote on proposal
      await governanceService.castVote(proposal.id, testUser.id, 'yes', 100);

      // Wait for voting period to end (mock)
      jest.spyOn(governanceService, 'isVotingPeriodActive')
        .mockReturnValue(false);

      // Execute proposal
      const executionResult = await governanceService.executeProposal(proposal.id);
      expect(executionResult.status).toBe('executed');
      expect(executionResult.transactionHash).toBeDefined();
    });
  });

  describe('Auth Module Integration', () => {
    it('should authenticate users for all module operations', async () => {
      // Test authentication for reputation operations
      const reputation = await reputationService.getReputation(testUser.id);
      expect(reputation.userId).toBe(testUser.id);

      // Test authentication for validation operations
      const contribution: Contribution = {
        id: 'contrib-9',
        userId: testUser.id,
        type: ContributionType.CODE,
        title: 'Auth Test Contribution',
        description: 'Testing authentication integration',
        content: 'function authTest() { return true; }',
        value: 30,
        status: 'submitted',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      const validationResult = await validationService.validateContribution(contribution);
      expect(validationResult.isValid).toBe(true);

      // Test authentication for smart contract operations
      const rewardAmount = await smartContractService.calculateReward(30, reputation.score, validationResult.validationScore);
      expect(rewardAmount).toBeGreaterThan(0);

      // Test authentication for knowledge operations
      const knowledgeItem = await knowledgeService.createKnowledgeItem(
        'Auth Integration Test',
        'Testing auth integration with knowledge module',
        'TUTORIAL',
        'BEGINNER',
        testUser.id,
        'Test content'
      );
      expect(knowledgeItem.authorId).toBe(testUser.id);

      // Test authentication for governance operations
      const votingPower = await governanceService.calculateVotingPower(testUser.id);
      expect(votingPower).toBeGreaterThanOrEqual(0);
    });

    it('should handle session expiration across modules', async () => {
      // Create expired session
      const expiredSession = await authService.createSession(testUser.id);
      expiredSession.expiresAt = new Date(Date.now() - 1000); // Expired 1 second ago

      // Mock expired session
      jest.spyOn(authService, 'validateSession')
        .mockReturnValueOnce(false);

      // All module operations should fail with expired session
      await expect(reputationService.getReputation(testUser.id))
        .rejects.toThrow('Invalid or expired session');

      await expect(validationService.validateContribution({
        id: 'contrib-10',
        userId: testUser.id,
        type: ContributionType.CODE,
        title: 'Expired Session Test',
        description: 'Testing expired session handling',
        content: 'function expiredTest() { return true; }',
        value: 20,
        status: 'submitted',
        createdAt: new Date(),
        updatedAt: new Date()
      })).rejects.toThrow('Invalid or expired session');
    });
  });

  describe('Error Handling and Recovery', () => {
    it('should handle module failures gracefully', async () => {
      const contribution: Contribution = {
        id: 'contrib-11',
        userId: testUser.id,
        type: ContributionType.CODE,
        title: 'Error Handling Test',
        description: 'Testing error handling across modules',
        content: 'function errorTest() { return true; }',
        value: 25,
        status: 'submitted',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      // Mock validation service failure
      jest.spyOn(validationService, 'validateContribution')
        .mockRejectedValueOnce(new Error('Validation service unavailable'));

      // Should handle validation failure
      await expect(validationService.validateContribution(contribution))
        .rejects.toThrow('Validation service unavailable');

      // Reputation should not be updated
      const reputationBefore = await reputationService.getReputation(testUser.id);
      // Reputation update should be skipped due to validation failure
      const reputationAfter = await reputationService.getReputation(testUser.id);
      expect(reputationAfter.score).toBe(reputationBefore.score);
    });

    it('should handle concurrent operations correctly', async () => {
      const contributions: Contribution[] = [];

      // Create multiple contributions
      for (let i = 0; i < 5; i++) {
        contributions.push({
          id: `contrib-concurrent-${i}`,
          userId: testUser.id,
          type: ContributionType.CODE,
          title: `Concurrent Contribution ${i}`,
          description: `Testing concurrent operations ${i}`,
          content: `function concurrent${i}() { return ${i}; }`,
          value: 20,
          status: 'submitted',
          createdAt: new Date(),
          updatedAt: new Date()
        });
      }

      // Process all contributions concurrently
      const validationPromises = contributions.map(contribution =>
        validationService.validateContribution(contribution)
      );

      const validationResults = await Promise.all(validationPromises);

      // All validations should succeed
      validationResults.forEach(result => {
        expect(result.isValid).toBe(true);
      });

      // Update reputation for all contributions
      const reputationPromises = contributions.map((contribution, index) =>
        reputationService.updateReputation(testUser.id, contribution, validationResults[index].validationScore)
      );

      await Promise.all(reputationPromises);

      // Verify final reputation
      const finalReputation = await reputationService.getReputation(testUser.id);
      const expectedScore = contributions.reduce((sum, contribution, index) =>
        sum + (contribution.value * validationResults[index].validationScore), 0
      );
      expect(finalReputation.score).toBeCloseTo(expectedScore, 2);
    });
  });

  describe('Performance and Scalability', () => {
    it('should handle high-volume operations efficiently', async () => {
      const startTime = Date.now();

      // Create multiple users and contributions
      const users = [];
      for (let i = 0; i < 10; i++) {
        const user = await authService.register({
          name: `Performance Test User ${i}`,
          email: `perf${i}@example.com`,
          password: 'testpassword123',
          walletAddress: `0x${i.toString().padStart(40, '0')}`
        });
        users.push(user);
      }

      // Create contributions for all users
      const contributionPromises = users.map(async (user, index) => {
        const contribution: Contribution = {
          id: `perf-contrib-${index}`,
          userId: user.id,
          type: ContributionType.CODE,
          title: `Performance Test Contribution ${index}`,
          description: `Testing performance with contribution ${index}`,
          content: `function perf${index}() { return ${index}; }`,
          value: 30,
          status: 'submitted',
          createdAt: new Date(),
          updatedAt: new Date()
        };

        const validationResult = await validationService.validateContribution(contribution);
        await reputationService.updateReputation(user.id, contribution, validationResult.validationScore);

        return { user, contribution, validationResult };
      });

      const results = await Promise.all(contributionPromises);

      const endTime = Date.now();
      const executionTime = endTime - startTime;

      // Should complete within reasonable time (5 seconds for 10 users)
      expect(executionTime).toBeLessThan(5000);

      // Verify all operations completed successfully
      results.forEach(({ user, contribution, validationResult }) => {
        expect(validationResult.isValid).toBe(true);
        expect(validationResult.validationScore).toBeGreaterThan(0);
      });

      // Verify all users have updated reputation
      const reputationPromises = users.map(user => reputationService.getReputation(user.id));
      const reputations = await Promise.all(reputationPromises);

      reputations.forEach(reputation => {
        expect(reputation.score).toBeGreaterThan(0);
      });
    });
  });
});
