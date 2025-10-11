// tests/e2e/user-journeys/CompleteGovernanceFlow.test.ts
import { TestBlockchain } from '../../utils/TestBlockchain';
import { TestClient } from '../../utils/TestClient';
import { TestDatabase } from '../../utils/TestDatabase';

/**
 * Complete Governance Flow - End-to-End Tests
 * Based on architectural documentation and mathematical model from v12.tex
 *
 * User Journey:
 * 1. User registers and builds reputation
 * 2. User creates proposal with sufficient reputation
 * 3. Community votes on proposal with reputation-weighted power
 * 4. Proposal is executed based on voting results
 * 5. Smart contracts handle reward distribution
 */

describe('Complete Governance Flow - End-to-End', () => {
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
    // Create test user with sufficient reputation
    testUser = await testClient.createUser({
      name: 'Governance User',
      email: 'governance@example.com',
      walletAddress: '0x1234567890123456789012345678901234567890'
    });

    // Build reputation through contributions
    const authResponse = await testClient.authenticate({
      email: 'governance@example.com',
      password: 'testpassword'
    });
    authToken = authResponse.token;

    // Submit multiple contributions to build reputation
    for (let i = 0; i < 10; i++) {
      await testClient.submitContribution({
        type: 'CODE',
        title: `Contribution ${i + 1}`,
        description: `Description for contribution ${i + 1}`,
        content: `Content for contribution ${i + 1}`,
        quality: 0.9,
        impact: 0.8,
        scope: 0.7
      }, authToken);
    }

    // Validate contributions to increase reputation
    const contributions = await testClient.getUserContributions(testUser.id, authToken);
    for (const contribution of contributions.data) {
      await testClient.validateContribution(contribution.id, {
        level: 'PEER_REVIEW',
        scores: {
          technicalAccuracy: 0.9,
          codeQuality: 0.8,
          documentation: 0.7,
          innovation: 0.6,
          communityValue: 0.8
        },
        feedback: 'Good contribution'
      }, authToken);
    }
  });

  afterAll(async () => {
    await testDb.cleanup();
    await testBlockchain.cleanup();
  });

  describe('Proposal Creation Flow', () => {
    it('should create proposal with sufficient reputation', async () => {
      // Act
      const proposalResponse = await testClient.createProposal({
        title: 'Platform Upgrade to v2.0',
        description: 'Proposal to upgrade platform to version 2.0 with new features',
        type: 'PLATFORM_UPGRADE',
        category: 'TECHNICAL',
        implementationPlan: 'Phase 1: Backend upgrade, Phase 2: Frontend update',
        duration: 7
      }, authToken);

      // Assert
      expect(proposalResponse.success).toBe(true);
      expect(proposalResponse.data.title).toBe('Platform Upgrade to v2.0');
      expect(proposalResponse.data.type).toBe('PLATFORM_UPGRADE');
      expect(proposalResponse.data.status).toBe('DRAFT');
      expect(proposalResponse.data.creatorId).toBe(testUser.id);
    });

    it('should reject proposal creation with insufficient reputation', async () => {
      // Arrange - Create user with low reputation
      const lowReputationUser = await testClient.createUser({
        name: 'Low Rep User',
        email: 'lowrep@example.com',
        walletAddress: '0x1111111111111111111111111111111111111111'
      });

      const lowRepAuth = await testClient.authenticate({
        email: 'lowrep@example.com',
        password: 'testpassword'
      });

      // Act
      const proposalResponse = await testClient.createProposal({
        title: 'Test Proposal',
        description: 'Test proposal description',
        type: 'PLATFORM_UPGRADE',
        category: 'TECHNICAL'
      }, lowRepAuth.token);

      // Assert
      expect(proposalResponse.success).toBe(false);
      expect(proposalResponse.error.code).toBe('AUTHORIZATION_ERROR');
      expect(proposalResponse.error.message).toContain('Insufficient reputation level');
    });

    it('should validate proposal data before creation', async () => {
      // Act
      const proposalResponse = await testClient.createProposal({
        title: '', // Invalid empty title
        description: 'Test proposal description',
        type: 'INVALID_TYPE', // Invalid type
        category: 'TECHNICAL'
      }, authToken);

      // Assert
      expect(proposalResponse.success).toBe(false);
      expect(proposalResponse.error.code).toBe('VALIDATION_ERROR');
    });
  });

  describe('Voting Flow', () => {
    let proposalId: string;

    beforeEach(async () => {
      // Create a proposal for voting
      const proposalResponse = await testClient.createProposal({
        title: 'Test Voting Proposal',
        description: 'Proposal for testing voting functionality',
        type: 'PLATFORM_UPGRADE',
        category: 'TECHNICAL',
        implementationPlan: 'Test implementation',
        duration: 7
      }, authToken);

      proposalId = proposalResponse.data.id;
    });

    it('should vote on proposal with reputation-weighted power', async () => {
      // Act
      const voteResponse = await testClient.voteOnProposal(proposalId, {
        vote: 'FOR',
        reasoning: 'This proposal will improve the platform',
        stake: 100
      }, authToken);

      // Assert
      expect(voteResponse.success).toBe(true);
      expect(voteResponse.data.proposalId).toBe(proposalId);
      expect(voteResponse.data.vote).toBe('FOR');
      expect(voteResponse.data.voteWeight).toBeGreaterThan(0);
      expect(voteResponse.data.voteWeight).toBeLessThanOrEqual(1000); // Based on reputation
    });

    it('should calculate vote weight based on reputation score', async () => {
      // Arrange - Get user reputation
      const userResponse = await testClient.getUserProfile(testUser.id, authToken);
      const reputationScore = userResponse.data.reputation.score;

      // Act
      const voteResponse = await testClient.voteOnProposal(proposalId, {
        vote: 'FOR',
        reasoning: 'Test vote',
        stake: 100
      }, authToken);

      // Assert
      // Vote weight should be proportional to reputation score
      expect(voteResponse.data.voteWeight).toBeGreaterThan(reputationScore * 0.5);
      expect(voteResponse.data.voteWeight).toBeLessThan(reputationScore * 2);
    });

    it('should prevent double voting', async () => {
      // Act - First vote
      const firstVote = await testClient.voteOnProposal(proposalId, {
        vote: 'FOR',
        reasoning: 'First vote',
        stake: 100
      }, authToken);

      // Second vote should fail
      const secondVote = await testClient.voteOnProposal(proposalId, {
        vote: 'AGAINST',
        reasoning: 'Second vote',
        stake: 100
      }, authToken);

      // Assert
      expect(firstVote.success).toBe(true);
      expect(secondVote.success).toBe(false);
      expect(secondVote.error.code).toBe('VALIDATION_ERROR');
      expect(secondVote.error.message).toContain('Already voted');
    });

    it('should validate vote data', async () => {
      // Act
      const voteResponse = await testClient.voteOnProposal(proposalId, {
        vote: 'INVALID_VOTE', // Invalid vote type
        reasoning: 'Test vote',
        stake: 100
      }, authToken);

      // Assert
      expect(voteResponse.success).toBe(false);
      expect(voteResponse.error.code).toBe('VALIDATION_ERROR');
      expect(voteResponse.error.message).toContain('Invalid vote type');
    });
  });

  describe('Proposal Execution Flow', () => {
    let proposalId: string;

    beforeEach(async () => {
      // Create a proposal
      const proposalResponse = await testClient.createProposal({
        title: 'Test Execution Proposal',
        description: 'Proposal for testing execution functionality',
        type: 'PLATFORM_UPGRADE',
        category: 'TECHNICAL',
        implementationPlan: 'Test implementation plan',
        duration: 7
      }, authToken);

      proposalId = proposalResponse.data.id;
    });

    it('should execute proposal when voting threshold is met', async () => {
      // Arrange - Create multiple users to vote
      const voters = [];
      for (let i = 0; i < 5; i++) {
        const voter = await testClient.createUser({
          name: `Voter ${i + 1}`,
          email: `voter${i + 1}@example.com`,
          walletAddress: `0x${(i + 1).toString().padStart(40, '0')}`
        });

        // Build reputation for voters
        const voterAuth = await testClient.authenticate({
          email: `voter${i + 1}@example.com`,
          password: 'testpassword'
        });

        // Submit and validate contributions
        for (let j = 0; j < 5; j++) {
          const contribResponse = await testClient.submitContribution({
            type: 'CODE',
            title: `Voter ${i + 1} Contribution ${j + 1}`,
            description: `Description for voter ${i + 1} contribution ${j + 1}`,
            content: `Content for voter ${i + 1} contribution ${j + 1}`,
            quality: 0.8,
            impact: 0.7,
            scope: 0.6
          }, voterAuth.token);

          await testClient.validateContribution(contribResponse.data.id, {
            level: 'PEER_REVIEW',
            scores: {
              technicalAccuracy: 0.8,
              codeQuality: 0.7,
              documentation: 0.6,
              innovation: 0.5,
              communityValue: 0.7
            },
            feedback: 'Good contribution'
          }, voterAuth.token);
        }

        voters.push({ user: voter, auth: voterAuth });
      }

      // Act - All voters vote FOR
      for (const voter of voters) {
        await testClient.voteOnProposal(proposalId, {
          vote: 'FOR',
          reasoning: 'This proposal will improve the platform',
          stake: 100
        }, voter.auth.token);
      }

      // Wait for voting period to end
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Check proposal status
      const proposalResponse = await testClient.getProposal(proposalId, authToken);

      // Assert
      expect(proposalResponse.data.status).toBe('EXECUTED');
      expect(proposalResponse.data.executedAt).toBeDefined();
    });

    it('should reject proposal when voting threshold is not met', async () => {
      // Arrange - Create users who vote AGAINST
      const voters = [];
      for (let i = 0; i < 3; i++) {
        const voter = await testClient.createUser({
          name: `Against Voter ${i + 1}`,
          email: `against${i + 1}@example.com`,
          walletAddress: `0x${(i + 10).toString().padStart(40, '0')}`
        });

        const voterAuth = await testClient.authenticate({
          email: `against${i + 1}@example.com`,
          password: 'testpassword'
        });

        // Build reputation
        for (let j = 0; j < 3; j++) {
          const contribResponse = await testClient.submitContribution({
            type: 'CODE',
            title: `Against Voter ${i + 1} Contribution ${j + 1}`,
            description: `Description for against voter ${i + 1} contribution ${j + 1}`,
            content: `Content for against voter ${i + 1} contribution ${j + 1}`,
            quality: 0.7,
            impact: 0.6,
            scope: 0.5
          }, voterAuth.token);

          await testClient.validateContribution(contribResponse.data.id, {
            level: 'PEER_REVIEW',
            scores: {
              technicalAccuracy: 0.7,
              codeQuality: 0.6,
              documentation: 0.5,
              innovation: 0.4,
              communityValue: 0.6
            },
            feedback: 'Good contribution'
          }, voterAuth.token);
        }

        voters.push({ user: voter, auth: voterAuth });
      }

      // Act - All voters vote AGAINST
      for (const voter of voters) {
        await testClient.voteOnProposal(proposalId, {
          vote: 'AGAINST',
          reasoning: 'This proposal has issues',
          stake: 100
        }, voter.auth.token);
      }

      // Wait for voting period to end
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Check proposal status
      const proposalResponse = await testClient.getProposal(proposalId, authToken);

      // Assert
      expect(proposalResponse.data.status).toBe('REJECTED');
      expect(proposalResponse.data.rejectedAt).toBeDefined();
    });
  });

  describe('Smart Contract Integration', () => {
    it('should deploy governance contract on proposal creation', async () => {
      // Act
      const proposalResponse = await testClient.createProposal({
        title: 'Smart Contract Proposal',
        description: 'Proposal that requires smart contract deployment',
        type: 'SMART_CONTRACT',
        category: 'TECHNICAL',
        implementationPlan: 'Deploy new governance contract',
        duration: 7
      }, authToken);

      // Assert
      expect(proposalResponse.success).toBe(true);
      expect(proposalResponse.data.contractAddress).toBeDefined();
      expect(proposalResponse.data.contractAddress).toMatch(/^0x[a-fA-F0-9]{40}$/);
    });

    it('should execute smart contract when proposal is approved', async () => {
      // Arrange
      const proposalResponse = await testClient.createProposal({
        title: 'Smart Contract Execution Proposal',
        description: 'Proposal that executes smart contract function',
        type: 'SMART_CONTRACT',
        category: 'TECHNICAL',
        implementationPlan: 'Execute contract function',
        duration: 7
      }, authToken);

      const proposalId = proposalResponse.data.id;

      // Create voters and vote FOR
      const voters = [];
      for (let i = 0; i < 3; i++) {
        const voter = await testClient.createUser({
          name: `Contract Voter ${i + 1}`,
          email: `contract${i + 1}@example.com`,
          walletAddress: `0x${(i + 20).toString().padStart(40, '0')}`
        });

        const voterAuth = await testClient.authenticate({
          email: `contract${i + 1}@example.com`,
          password: 'testpassword'
        });

        // Build reputation
        for (let j = 0; j < 3; j++) {
          const contribResponse = await testClient.submitContribution({
            type: 'CODE',
            title: `Contract Voter ${i + 1} Contribution ${j + 1}`,
            description: `Description for contract voter ${i + 1} contribution ${j + 1}`,
            content: `Content for contract voter ${i + 1} contribution ${j + 1}`,
            quality: 0.8,
            impact: 0.7,
            scope: 0.6
          }, voterAuth.token);

          await testClient.validateContribution(contribResponse.data.id, {
            level: 'PEER_REVIEW',
            scores: {
              technicalAccuracy: 0.8,
              codeQuality: 0.7,
              documentation: 0.6,
              innovation: 0.5,
              communityValue: 0.7
            },
            feedback: 'Good contribution'
          }, voterAuth.token);
        }

        voters.push({ user: voter, auth: voterAuth });
      }

      // Act - Vote FOR
      for (const voter of voters) {
        await testClient.voteOnProposal(proposalId, {
          vote: 'FOR',
          reasoning: 'This contract will improve governance',
          stake: 100
        }, voter.auth.token);
      }

      // Wait for execution
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Check contract execution
      const proposalResponse2 = await testClient.getProposal(proposalId, authToken);
      const contractResponse = await testClient.getContractStatus(proposalResponse.data.contractAddress);

      // Assert
      expect(proposalResponse2.data.status).toBe('EXECUTED');
      expect(contractResponse.executed).toBe(true);
      expect(contractResponse.transactionHash).toBeDefined();
    });
  });

  describe('Mathematical Model Integration', () => {
    it('should calculate vote weights using mathematical formula', async () => {
      // Arrange
      const proposalResponse = await testClient.createProposal({
        title: 'Mathematical Model Test Proposal',
        description: 'Proposal for testing mathematical model',
        type: 'PLATFORM_UPGRADE',
        category: 'TECHNICAL',
        implementationPlan: 'Test mathematical model',
        duration: 7
      }, authToken);

      const proposalId = proposalResponse.data.id;

      // Get user reputation
      const userResponse = await testClient.getUserProfile(testUser.id, authToken);
      const reputationScore = userResponse.data.reputation.score;

      // Act
      const voteResponse = await testClient.voteOnProposal(proposalId, {
        vote: 'FOR',
        reasoning: 'Test mathematical model',
        stake: 100
      }, authToken);

      // Assert
      // Vote weight should be calculated using: Voting_Power = Reputation_Score × Stake_Factor × Participation_Factor
      const expectedVoteWeight = reputationScore * 1.0 * 1.0; // Assuming stake and participation factors are 1.0
      expect(voteResponse.data.voteWeight).toBeCloseTo(expectedVoteWeight, 1);
    });

    it('should apply time decay to voting power', async () => {
      // Arrange
      const proposalResponse = await testClient.createProposal({
        title: 'Time Decay Test Proposal',
        description: 'Proposal for testing time decay',
        type: 'PLATFORM_UPGRADE',
        category: 'TECHNICAL',
        implementationPlan: 'Test time decay',
        duration: 7
      }, authToken);

      const proposalId = proposalResponse.data.id;

      // Wait for time decay to apply
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Act
      const voteResponse = await testClient.voteOnProposal(proposalId, {
        vote: 'FOR',
        reasoning: 'Test time decay',
        stake: 100
      }, authToken);

      // Assert
      // Vote weight should be reduced by time decay factor
      const userResponse = await testClient.getUserProfile(testUser.id, authToken);
      const reputationScore = userResponse.data.reputation.score;
      const timeDecayFactor = Math.exp(-0.1 * 2); // λ = 0.1, t = 2 seconds
      const expectedVoteWeight = reputationScore * timeDecayFactor;

      expect(voteResponse.data.voteWeight).toBeCloseTo(expectedVoteWeight, 1);
    });
  });

  describe('Error Handling', () => {
    it('should handle proposal creation errors gracefully', async () => {
      // Act
      const proposalResponse = await testClient.createProposal({
        title: 'Error Test Proposal',
        description: 'Proposal for testing error handling',
        type: 'INVALID_TYPE', // Invalid type
        category: 'TECHNICAL',
        implementationPlan: 'Test error handling',
        duration: 7
      }, authToken);

      // Assert
      expect(proposalResponse.success).toBe(false);
      expect(proposalResponse.error.code).toBe('VALIDATION_ERROR');
    });

    it('should handle voting errors gracefully', async () => {
      // Arrange
      const proposalResponse = await testClient.createProposal({
        title: 'Voting Error Test Proposal',
        description: 'Proposal for testing voting errors',
        type: 'PLATFORM_UPGRADE',
        category: 'TECHNICAL',
        implementationPlan: 'Test voting errors',
        duration: 7
      }, authToken);

      const proposalId = proposalResponse.data.id;

      // Act
      const voteResponse = await testClient.voteOnProposal(proposalId, {
        vote: 'INVALID_VOTE', // Invalid vote
        reasoning: 'Test voting error',
        stake: 100
      }, authToken);

      // Assert
      expect(voteResponse.success).toBe(false);
      expect(voteResponse.error.code).toBe('VALIDATION_ERROR');
    });
  });
});
