// tests/integration/database-integration/DatabaseIntegration.comprehensive.test.ts
import { DatabaseService } from '../../../src/backend/database/DatabaseService';
import { ContributionType, ReputationLevel } from '../../../src/shared/types';

/**
 * Comprehensive TDD Tests for Database Integration
 * Based on architectural documentation and mathematical model from v12.tex
 *
 * Database Features:
 * - User management with reputation tracking
 * - Contribution storage and retrieval
 * - Reputation calculation persistence
 * - Validation result storage
 * - Governance data management
 * - Transaction integrity
 */

describe('Database Integration - Comprehensive TDD Tests', () => {
  let databaseService: DatabaseService;

  beforeEach(async () => {
    databaseService = new DatabaseService();
    await databaseService.initialize();
    await databaseService.clearTestData();
  });

  afterEach(async () => {
    await databaseService.clearTestData();
    await databaseService.close();
  });

  describe('User Management', () => {
    it('should create user with reputation data', async () => {
      // Arrange
      const userData = {
        name: 'John Doe',
        email: 'john@example.com',
        password: 'securePassword123',
        walletAddress: '0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6'
      };

      // Act
      const user = await databaseService.createUser(userData);

      // Assert
      expect(user.id).toBeDefined();
      expect(user.name).toBe('John Doe');
      expect(user.email).toBe('john@example.com');
      expect(user.walletAddress).toBe('0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6');
      expect(user.reputation.score).toBe(0);
      expect(user.reputation.level).toBe(ReputationLevel.SEEDLING);
      expect(user.reputation.contributions).toBe(0);
    });

    it('should retrieve user by ID with reputation data', async () => {
      // Arrange
      const userData = {
        name: 'Jane Doe',
        email: 'jane@example.com',
        password: 'securePassword123',
        walletAddress: '0x1234567890123456789012345678901234567890'
      };
      const createdUser = await databaseService.createUser(userData);

      // Act
      const retrievedUser = await databaseService.getUserById(createdUser.id);

      // Assert
      expect(retrievedUser).toBeDefined();
      expect(retrievedUser.id).toBe(createdUser.id);
      expect(retrievedUser.name).toBe('Jane Doe');
      expect(retrievedUser.reputation.score).toBe(0);
      expect(retrievedUser.reputation.level).toBe(ReputationLevel.SEEDLING);
    });

    it('should update user reputation with mathematical accuracy', async () => {
      // Arrange
      const userData = {
        name: 'Test User',
        email: 'test@example.com',
        password: 'securePassword123',
        walletAddress: '0x1111111111111111111111111111111111111111'
      };
      const user = await databaseService.createUser(userData);

      // Act
      const updatedUser = await databaseService.updateUserReputation(user.id, {
        score: 150,
        level: ReputationLevel.SPROUT,
        contributions: 25
      });

      // Assert
      expect(updatedUser.reputation.score).toBe(150);
      expect(updatedUser.reputation.level).toBe(ReputationLevel.SPROUT);
      expect(updatedUser.reputation.contributions).toBe(25);
    });

    it('should track reputation history with timestamps', async () => {
      // Arrange
      const userData = {
        name: 'History User',
        email: 'history@example.com',
        password: 'securePassword123',
        walletAddress: '0x2222222222222222222222222222222222222222'
      };
      const user = await databaseService.createUser(userData);

      // Act
      await databaseService.addReputationHistory(user.id, {
        score: 100,
        change: 50,
        reason: 'contribution_validated',
        timestamp: new Date('2024-10-01')
      });

      await databaseService.addReputationHistory(user.id, {
        score: 150,
        change: 50,
        reason: 'contribution_validated',
        timestamp: new Date('2024-10-11')
      });

      const history = await databaseService.getReputationHistory(user.id);

      // Assert
      expect(history).toHaveLength(2);
      expect(history[0].score).toBe(100);
      expect(history[0].change).toBe(50);
      expect(history[1].score).toBe(150);
      expect(history[1].change).toBe(50);
    });
  });

  describe('Contribution Management', () => {
    it('should create contribution with validation data', async () => {
      // Arrange
      const userData = {
        name: 'Contributor',
        email: 'contributor@example.com',
        password: 'securePassword123',
        walletAddress: '0x3333333333333333333333333333333333333333'
      };
      const user = await databaseService.createUser(userData);

      const contributionData = {
        userId: user.id,
        type: ContributionType.CODE,
        title: 'Test Contribution',
        description: 'Test description for contribution',
        content: 'Test content for contribution implementation',
        quality: 0.9,
        impact: 0.8,
        scope: 0.7,
        value: 0.9 * 0.8 * 0.7 // C_i(t) = Q_i(t) × I_i(t) × S_i(t)
      };

      // Act
      const contribution = await databaseService.createContribution(contributionData);

      // Assert
      expect(contribution.id).toBeDefined();
      expect(contribution.userId).toBe(user.id);
      expect(contribution.type).toBe(ContributionType.CODE);
      expect(contribution.title).toBe('Test Contribution');
      expect(contribution.quality).toBe(0.9);
      expect(contribution.impact).toBe(0.8);
      expect(contribution.scope).toBe(0.7);
      expect(contribution.value).toBeCloseTo(0.504, 3);
      expect(contribution.status).toBe('PENDING');
    });

    it('should retrieve contributions by user with pagination', async () => {
      // Arrange
      const userData = {
        name: 'Multi Contributor',
        email: 'multi@example.com',
        password: 'securePassword123',
        walletAddress: '0x4444444444444444444444444444444444444444'
      };
      const user = await databaseService.createUser(userData);

      // Create multiple contributions
      for (let i = 0; i < 5; i++) {
        await databaseService.createContribution({
          userId: user.id,
          type: ContributionType.CODE,
          title: `Contribution ${i + 1}`,
          description: `Description ${i + 1}`,
          content: `Content ${i + 1}`,
          quality: 0.8,
          impact: 0.7,
          scope: 0.6,
          value: 0.8 * 0.7 * 0.6
        });
      }

      // Act
      const contributions = await databaseService.getContributionsByUser(user.id, {
        page: 1,
        limit: 3
      });

      // Assert
      expect(contributions.data).toHaveLength(3);
      expect(contributions.pagination.total).toBe(5);
      expect(contributions.pagination.page).toBe(1);
      expect(contributions.pagination.limit).toBe(3);
      expect(contributions.pagination.pages).toBe(2);
    });

    it('should update contribution status and validation score', async () => {
      // Arrange
      const userData = {
        name: 'Validator',
        email: 'validator@example.com',
        password: 'securePassword123',
        walletAddress: '0x5555555555555555555555555555555555555555'
      };
      const user = await databaseService.createUser(userData);

      const contributionData = {
        userId: user.id,
        type: ContributionType.CODE,
        title: 'Test Contribution',
        description: 'Test description',
        content: 'Test content',
        quality: 0.9,
        impact: 0.8,
        scope: 0.7,
        value: 0.504
      };
      const contribution = await databaseService.createContribution(contributionData);

      // Act
      const updatedContribution = await databaseService.updateContributionStatus(contribution.id, {
        status: 'VALIDATED',
        validationScore: 0.85,
        validatedAt: new Date()
      });

      // Assert
      expect(updatedContribution.status).toBe('VALIDATED');
      expect(updatedContribution.validationScore).toBe(0.85);
      expect(updatedContribution.validatedAt).toBeDefined();
    });
  });

  describe('Validation Management', () => {
    it('should create validation record with multi-level scoring', async () => {
      // Arrange
      const userData = {
        name: 'Validator User',
        email: 'validator@example.com',
        password: 'securePassword123',
        walletAddress: '0x6666666666666666666666666666666666666666'
      };
      const user = await databaseService.createUser(userData);

      const contributionData = {
        userId: user.id,
        type: ContributionType.CODE,
        title: 'Test Contribution',
        description: 'Test description',
        content: 'Test content',
        quality: 0.9,
        impact: 0.8,
        scope: 0.7,
        value: 0.504
      };
      const contribution = await databaseService.createContribution(contributionData);

      const validationData = {
        contributionId: contribution.id,
        validatorId: user.id,
        level: 'PEER_REVIEW',
        scores: {
          technicalAccuracy: 0.9,
          codeQuality: 0.8,
          documentation: 0.7,
          innovation: 0.6,
          communityValue: 0.8
        },
        feedback: 'Good implementation with minor improvements needed'
      };

      // Act
      const validation = await databaseService.createValidation(validationData);

      // Assert
      expect(validation.id).toBeDefined();
      expect(validation.contributionId).toBe(contribution.id);
      expect(validation.validatorId).toBe(user.id);
      expect(validation.level).toBe('PEER_REVIEW');
      expect(validation.scores.technicalAccuracy).toBe(0.9);
      expect(validation.feedback).toBe('Good implementation with minor improvements needed');
    });

    it('should calculate weighted validation score correctly', async () => {
      // Arrange
      const userData = {
        name: 'Score Calculator',
        email: 'score@example.com',
        password: 'securePassword123',
        walletAddress: '0x7777777777777777777777777777777777777777'
      };
      const user = await databaseService.createUser(userData);

      const contributionData = {
        userId: user.id,
        type: ContributionType.CODE,
        title: 'Test Contribution',
        description: 'Test description',
        content: 'Test content',
        quality: 0.9,
        impact: 0.8,
        scope: 0.7,
        value: 0.504
      };
      const contribution = await databaseService.createContribution(contributionData);

      const validationData = {
        contributionId: contribution.id,
        validatorId: user.id,
        level: 'PEER_REVIEW',
        scores: {
          technicalAccuracy: 0.9,
          codeQuality: 0.8,
          documentation: 0.7,
          innovation: 0.6,
          communityValue: 0.8
        }
      };

      // Act
      const validation = await databaseService.createValidation(validationData);
      const weightedScore = await databaseService.calculateWeightedValidationScore(validation.id);

      // Assert
      // Expected: (0.9×0.3 + 0.8×0.25 + 0.7×0.2 + 0.6×0.15 + 0.8×0.1) = 0.8
      expect(weightedScore).toBeCloseTo(0.8, 2);
    });
  });

  describe('Reputation Calculation', () => {
    it('should calculate reputation using mathematical formula', async () => {
      // Arrange
      const userData = {
        name: 'Reputation Calculator',
        email: 'reputation@example.com',
        password: 'securePassword123',
        walletAddress: '0x8888888888888888888888888888888888888888'
      };
      const user = await databaseService.createUser(userData);

      // Create contributions with known values
      const contributions = [
        {
          userId: user.id,
          type: ContributionType.CODE,
          title: 'Code Contribution',
          description: 'Code description',
          content: 'Code content',
          quality: 0.9,
          impact: 0.8,
          scope: 0.7,
          value: 0.504,
          validationScore: 0.85,
          bonusMultiplier: 1.2
        },
        {
          userId: user.id,
          type: ContributionType.EDUCATION,
          title: 'Education Contribution',
          description: 'Education description',
          content: 'Education content',
          quality: 0.8,
          impact: 0.9,
          scope: 0.8,
          value: 0.576,
          validationScore: 0.9,
          bonusMultiplier: 1.1
        }
      ];

      for (const contribData of contributions) {
        await databaseService.createContribution(contribData);
      }

      // Act
      const reputation = await databaseService.calculateUserReputation(user.id);

      // Assert
      // Expected: w_CODE(1.0) × C_i(0.504) × V_i(0.85) × B_i(1.2) + w_EDUCATION(1.2) × C_i(0.576) × V_i(0.9) × B_i(1.1)
      // = 1.0 × 0.504 × 0.85 × 1.2 + 1.2 × 0.576 × 0.9 × 1.1
      // = 0.51408 + 0.684288 = 1.198368
      expect(reputation.score).toBeCloseTo(1.198, 3);
      expect(reputation.level).toBe(ReputationLevel.SEEDLING);
    });

    it('should update reputation level based on score thresholds', async () => {
      // Arrange
      const userData = {
        name: 'Level Tester',
        email: 'level@example.com',
        password: 'securePassword123',
        walletAddress: '0x9999999999999999999999999999999999999999'
      };
      const user = await databaseService.createUser(userData);

      // Act - Update to SPROUT level
      await databaseService.updateUserReputation(user.id, {
        score: 100,
        level: ReputationLevel.SPROUT,
        contributions: 20
      });

      // Assert
      const updatedUser = await databaseService.getUserById(user.id);
      expect(updatedUser.reputation.score).toBe(100);
      expect(updatedUser.reputation.level).toBe(ReputationLevel.SPROUT);
    });
  });

  describe('Governance Management', () => {
    it('should create proposal with governance data', async () => {
      // Arrange
      const userData = {
        name: 'Proposal Creator',
        email: 'proposal@example.com',
        password: 'securePassword123',
        walletAddress: '0xaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa'
      };
      const user = await databaseService.createUser(userData);

      const proposalData = {
        creatorId: user.id,
        title: 'Platform Upgrade Proposal',
        description: 'Proposal to upgrade platform to version 2.0',
        type: 'PLATFORM_UPGRADE',
        category: 'TECHNICAL',
        implementationPlan: 'Phase 1: Backend upgrade, Phase 2: Frontend update',
        duration: 7
      };

      // Act
      const proposal = await databaseService.createProposal(proposalData);

      // Assert
      expect(proposal.id).toBeDefined();
      expect(proposal.creatorId).toBe(user.id);
      expect(proposal.title).toBe('Platform Upgrade Proposal');
      expect(proposal.type).toBe('PLATFORM_UPGRADE');
      expect(proposal.status).toBe('DRAFT');
    });

    it('should record vote with reputation-weighted power', async () => {
      // Arrange
      const userData = {
        name: 'Voter',
        email: 'voter@example.com',
        password: 'securePassword123',
        walletAddress: '0xbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb'
      };
      const user = await databaseService.createUser(userData);

      const proposalData = {
        creatorId: user.id,
        title: 'Test Proposal',
        description: 'Test proposal description',
        type: 'PLATFORM_UPGRADE',
        category: 'TECHNICAL'
      };
      const proposal = await databaseService.createProposal(proposalData);

      const voteData = {
        proposalId: proposal.id,
        voterId: user.id,
        vote: 'FOR',
        reasoning: 'This proposal will improve the platform',
        stake: 100,
        voteWeight: 150 // Based on reputation score
      };

      // Act
      const vote = await databaseService.recordVote(voteData);

      // Assert
      expect(vote.id).toBeDefined();
      expect(vote.proposalId).toBe(proposal.id);
      expect(vote.voterId).toBe(user.id);
      expect(vote.vote).toBe('FOR');
      expect(vote.voteWeight).toBe(150);
    });
  });

  describe('Transaction Integrity', () => {
    it('should maintain ACID properties during reputation update', async () => {
      // Arrange
      const userData = {
        name: 'ACID Tester',
        email: 'acid@example.com',
        password: 'securePassword123',
        walletAddress: '0xcccccccccccccccccccccccccccccccccccccccc'
      };
      const user = await databaseService.createUser(userData);

      // Act
      await databaseService.transaction(async (tx) => {
        await tx.updateUserReputation(user.id, {
          score: 100,
          level: ReputationLevel.SPROUT,
          contributions: 10
        });

        await tx.addReputationHistory(user.id, {
          score: 100,
          change: 100,
          reason: 'contribution_validated',
          timestamp: new Date()
        });
      });

      // Assert
      const updatedUser = await databaseService.getUserById(user.id);
      expect(updatedUser.reputation.score).toBe(100);
      expect(updatedUser.reputation.level).toBe(ReputationLevel.SPROUT);

      const history = await databaseService.getReputationHistory(user.id);
      expect(history).toHaveLength(1);
      expect(history[0].score).toBe(100);
    });

    it('should rollback transaction on error', async () => {
      // Arrange
      const userData = {
        name: 'Rollback Tester',
        email: 'rollback@example.com',
        password: 'securePassword123',
        walletAddress: '0xdddddddddddddddddddddddddddddddddddddddd'
      };
      const user = await databaseService.createUser(userData);

      // Act & Assert
      await expect(
        databaseService.transaction(async (tx) => {
          await tx.updateUserReputation(user.id, {
            score: 100,
            level: ReputationLevel.SPROUT,
            contributions: 10
          });

          // Simulate error
          throw new Error('Simulated error');
        })
      ).rejects.toThrow('Simulated error');

      // Verify rollback
      const userAfterError = await databaseService.getUserById(user.id);
      expect(userAfterError.reputation.score).toBe(0);
      expect(userAfterError.reputation.level).toBe(ReputationLevel.SEEDLING);
    });
  });

  describe('Performance Optimization', () => {
    it('should use indexes for efficient reputation queries', async () => {
      // Arrange
      const users = [];
      for (let i = 0; i < 100; i++) {
        const userData = {
          name: `User ${i}`,
          email: `user${i}@example.com`,
          password: 'securePassword123',
          walletAddress: `0x${i.toString().padStart(40, '0')}`
        };
        const user = await databaseService.createUser(userData);
        users.push(user);
      }

      // Act
      const startTime = Date.now();
      const topUsers = await databaseService.getTopUsersByReputation(10);
      const endTime = Date.now();

      // Assert
      expect(topUsers).toHaveLength(10);
      expect(endTime - startTime).toBeLessThan(100); // Should be fast with indexes
    });

    it('should use pagination for large datasets', async () => {
      // Arrange
      const userData = {
        name: 'Pagination Tester',
        email: 'pagination@example.com',
        password: 'securePassword123',
        walletAddress: '0xeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee'
      };
      const user = await databaseService.createUser(userData);

      // Create 50 contributions
      for (let i = 0; i < 50; i++) {
        await databaseService.createContribution({
          userId: user.id,
          type: ContributionType.CODE,
          title: `Contribution ${i + 1}`,
          description: `Description ${i + 1}`,
          content: `Content ${i + 1}`,
          quality: 0.8,
          impact: 0.7,
          scope: 0.6,
          value: 0.336
        });
      }

      // Act
      const page1 = await databaseService.getContributionsByUser(user.id, {
        page: 1,
        limit: 20
      });
      const page2 = await databaseService.getContributionsByUser(user.id, {
        page: 2,
        limit: 20
      });

      // Assert
      expect(page1.data).toHaveLength(20);
      expect(page2.data).toHaveLength(20);
      expect(page1.pagination.total).toBe(50);
      expect(page1.pagination.pages).toBe(3);
    });
  });
});
