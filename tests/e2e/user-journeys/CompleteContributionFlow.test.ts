// tests/e2e/user-journeys/CompleteContributionFlow.test.ts
import { TestClient } from '../../utils/TestClient';
import { TestDatabase } from '../../utils/TestDatabase';
import { TestBlockchain } from '../../utils/TestBlockchain';

describe('Complete Contribution Flow - End-to-End', () => {
  let testClient: TestClient;
  let testDb: TestDatabase;
  let testBlockchain: TestBlockchain;
  let testUser: any;
  let authToken: string;

  beforeAll(async () => {
    testDb = new TestDatabase();
    testBlockchain = new TestBlockchain();
    testClient = new TestClient(testDb, testBlockchain);
    
    await testDb.initialize();
    await testBlockchain.initialize();
  });

  beforeEach(async () => {
    // Create test user
    testUser = await testClient.createUser({
      name: 'Test User',
      email: 'test@example.com',
      walletAddress: '0x1234567890123456789012345678901234567890'
    });

    // Authenticate user
    const authResponse = await testClient.authenticate({
      email: 'test@example.com',
      password: 'testpassword'
    });
    authToken = authResponse.token;
  });

  afterAll(async () => {
    await testDb.cleanup();
    await testBlockchain.cleanup();
  });

  describe('successful contribution submission flow', () => {
    it('should complete full contribution lifecycle', async () => {
      // Step 1: User submits contribution
      const contributionResponse = await testClient.submitContribution({
        type: 'CODE',
        title: 'New Feature Implementation',
        description: 'Added user authentication feature',
        code: 'function authenticate(user) { return validateUser(user); }',
        repository: 'https://github.com/test/repo',
        branch: 'feature/auth'
      }, authToken);

      expect(contributionResponse.status).toBe('submitted');
      expect(contributionResponse.id).toBeDefined();

      const contributionId = contributionResponse.id;

      // Step 2: System automatically validates contribution
      await testClient.waitForValidation(contributionId, 10000); // 10 second timeout

      const validationStatus = await testClient.getValidationStatus(contributionId);
      expect(validationStatus.status).toBe('validated');
      expect(validationStatus.validationScore).toBeGreaterThan(0);

      // Step 3: Peer reviewers validate contribution
      const peerReviewers = await testClient.assignPeerReviewers(contributionId);
      expect(peerReviewers.length).toBeGreaterThan(0);

      // Simulate peer reviews
      for (const reviewer of peerReviewers) {
        await testClient.submitPeerReview(contributionId, {
          reviewerId: reviewer.id,
          score: 0.9,
          comments: 'Good implementation, minor suggestions',
          approved: true
        });
      }

      // Step 4: Final validation and reputation update
      await testClient.waitForFinalValidation(contributionId, 15000);

      const finalValidation = await testClient.getValidationStatus(contributionId);
      expect(finalValidation.status).toBe('approved');
      expect(finalValidation.finalScore).toBeGreaterThan(0.8);

      // Step 5: Reputation is updated
      const reputationBefore = await testClient.getReputation(testUser.id);
      
      await testClient.waitForReputationUpdate(testUser.id, 10000);

      const reputationAfter = await testClient.getReputation(testUser.id);
      expect(reputationAfter.score).toBeGreaterThan(reputationBefore.score);
      expect(reputationAfter.lastUpdated).toBeDefined();

      // Step 6: Rewards are distributed via smart contract
      const rewardTransaction = await testClient.distributeReward(testUser.id, contributionId);
      expect(rewardTransaction.transactionHash).toBeDefined();
      expect(rewardTransaction.status).toBe('confirmed');

      // Step 7: User sees updated reputation and rewards
      const userDashboard = await testClient.getUserDashboard(testUser.id);
      expect(userDashboard.reputation.score).toBe(reputationAfter.score);
      expect(userDashboard.recentRewards).toContainEqual({
        contributionId,
        amount: expect.any(Number),
        transactionHash: rewardTransaction.transactionHash
      });

      // Step 8: Verify blockchain state
      const blockchainReputation = await testBlockchain.getReputation(testUser.walletAddress);
      expect(blockchainReputation).toBe(reputationAfter.score);
    });
  });

  describe('contribution rejection flow', () => {
    it('should handle rejected contributions correctly', async () => {
      // Step 1: Submit invalid contribution
      const contributionResponse = await testClient.submitContribution({
        type: 'CODE',
        title: 'Invalid Contribution',
        description: 'This contribution violates guidelines',
        code: 'malicious code here',
        repository: 'invalid-url',
        branch: 'invalid-branch'
      }, authToken);

      const contributionId = contributionResponse.id;

      // Step 2: Automatic validation should fail
      await testClient.waitForValidation(contributionId, 10000);

      const validationStatus = await testClient.getValidationStatus(contributionId);
      expect(validationStatus.status).toBe('rejected');
      expect(validationStatus.rejectionReason).toBeDefined();

      // Step 3: Reputation should not be updated
      const reputationBefore = await testClient.getReputation(testUser.id);
      
      // Wait to ensure no reputation update occurs
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const reputationAfter = await testClient.getReputation(testUser.id);
      expect(reputationAfter.score).toBe(reputationBefore.score);

      // Step 4: No rewards should be distributed
      const rewards = await testClient.getUserRewards(testUser.id);
      expect(rewards).not.toContainEqual(
        expect.objectContaining({ contributionId })
      );
    });
  });

  describe('reputation level upgrade flow', () => {
    it('should upgrade user level when threshold is reached', async () => {
      // Step 1: Submit multiple contributions to reach threshold
      const contributions = [];
      for (let i = 0; i < 6; i++) {
        const contributionResponse = await testClient.submitContribution({
          type: 'CODE',
          title: `Contribution ${i}`,
          description: `Test contribution ${i}`,
          code: `function test${i}() { return ${i}; }`,
          repository: 'https://github.com/test/repo',
          branch: 'main'
        }, authToken);
        contributions.push(contributionResponse);
      }

      // Step 2: Validate all contributions
      for (const contribution of contributions) {
        await testClient.waitForValidation(contribution.id, 10000);
        await testClient.waitForFinalValidation(contribution.id, 15000);
      }

      // Step 3: Check reputation level upgrade
      const reputation = await testClient.getReputation(testUser.id);
      expect(reputation.level).toBe('SPROUT');
      expect(reputation.score).toBeGreaterThanOrEqual(51);

      // Step 4: Verify new privileges
      const privileges = await testClient.getUserPrivileges(testUser.id);
      expect(privileges).toContain('PEER_REVIEW');
      expect(privileges).toContain('SUBMIT_CONTRIBUTION');

      // Step 5: Verify UI updates
      const userProfile = await testClient.getUserProfile(testUser.id);
      expect(userProfile.level).toBe('SPROUT');
      expect(userProfile.levelIcon).toBe('🌿');
    });
  });

  describe('governance participation flow', () => {
    it('should allow high-reputation users to participate in governance', async () => {
      // Step 1: Boost user reputation to FOREST level
      await testClient.boostUserReputation(testUser.id, 600);

      // Step 2: Create governance proposal
      const proposalResponse = await testClient.createProposal({
        title: 'Update Contribution Weights',
        description: 'Propose to increase education contribution weight',
        type: 'SYSTEM_PARAMETER',
        parameters: {
          contributionType: 'EDUCATION',
          newWeight: 1.3
        }
      }, authToken);

      expect(proposalResponse.status).toBe('submitted');
      expect(proposalResponse.id).toBeDefined();

      const proposalId = proposalResponse.id;

      // Step 3: Vote on proposal
      const voteResponse = await testClient.voteOnProposal(proposalId, {
        vote: 'yes',
        weight: 600 // User's reputation weight
      }, authToken);

      expect(voteResponse.status).toBe('recorded');

      // Step 4: Wait for voting period to end
      await testClient.waitForVotingPeriodEnd(proposalId, 30000);

      // Step 5: Check proposal results
      const proposalResults = await testClient.getProposalResults(proposalId);
      expect(proposalResults.status).toBe('approved');
      expect(proposalResults.totalVotes).toBeGreaterThan(0);

      // Step 6: Verify proposal execution
      const executionResult = await testClient.executeProposal(proposalId);
      expect(executionResult.status).toBe('executed');
      expect(executionResult.transactionHash).toBeDefined();
    });
  });

  describe('error handling and recovery', () => {
    it('should handle network errors gracefully', async () => {
      // Step 1: Submit contribution
      const contributionResponse = await testClient.submitContribution({
        type: 'CODE',
        title: 'Network Test',
        description: 'Testing network error handling',
        code: 'function test() { return true; }',
        repository: 'https://github.com/test/repo',
        branch: 'main'
      }, authToken);

      // Step 2: Simulate network error during validation
      jest.spyOn(testClient, 'waitForValidation')
        .mockRejectedValueOnce(new Error('Network timeout'));

      // Step 3: Should handle error gracefully
      await expect(testClient.waitForValidation(contributionResponse.id, 5000))
        .rejects.toThrow('Network timeout');

      // Step 4: Retry should work
      jest.restoreAllMocks();
      await testClient.waitForValidation(contributionResponse.id, 10000);

      const validationStatus = await testClient.getValidationStatus(contributionResponse.id);
      expect(validationStatus.status).toBe('validated');
    });
  });

  describe('performance and load testing', () => {
    it('should handle multiple concurrent contributions', async () => {
      // Step 1: Create multiple users
      const users = [];
      for (let i = 0; i < 10; i++) {
        const user = await testClient.createUser({
          name: `Test User ${i}`,
          email: `test${i}@example.com`,
          walletAddress: `0x${i.toString().padStart(40, '0')}`
        });
        users.push(user);
      }

      // Step 2: Submit contributions concurrently
      const contributionPromises = users.map(async (user, index) => {
        const authResponse = await testClient.authenticate({
          email: user.email,
          password: 'testpassword'
        });

        return testClient.submitContribution({
          type: 'CODE',
          title: `Concurrent Contribution ${index}`,
          description: `Test concurrent contribution ${index}`,
          code: `function concurrent${index}() { return ${index}; }`,
          repository: 'https://github.com/test/repo',
          branch: 'main'
        }, authResponse.token);
      });

      const contributions = await Promise.all(contributionPromises);

      // Step 3: Verify all contributions were submitted
      expect(contributions).toHaveLength(10);
      contributions.forEach(contribution => {
        expect(contribution.status).toBe('submitted');
        expect(contribution.id).toBeDefined();
      });

      // Step 4: Wait for all validations to complete
      const validationPromises = contributions.map(contribution =>
        testClient.waitForFinalValidation(contribution.id, 30000)
      );

      await Promise.all(validationPromises);

      // Step 5: Verify all users have updated reputation
      const reputationPromises = users.map(user => testClient.getReputation(user.id));
      const reputations = await Promise.all(reputationPromises);

      reputations.forEach(reputation => {
        expect(reputation.score).toBeGreaterThan(0);
      });
    });
  });
});
