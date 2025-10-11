// tests/integration/api-integration/APIIntegration.test.ts
import { Express } from 'express';
import request from 'supertest';
import { AuthService } from '../../../src/core/auth/services/AuthService';
import { GovernanceService } from '../../../src/core/governance/services/GovernanceService';
import { KnowledgeService } from '../../../src/core/knowledge/services/KnowledgeService';
import { ReputationService } from '../../../src/core/reputation/services/ReputationService';
import { SmartContractService } from '../../../src/core/smart-contracts/services/SmartContractService';
import { ValidationService } from '../../../src/core/validation/services/ValidationService';
import { createApp } from '../../../src/index';

/**
 * API Integration Tests
 * Tests all API endpoints and their integration with core modules
 *
 * API Endpoints Tested:
 * - Authentication: /api/auth/*
 * - Reputation: /api/reputation/*
 * - Validation: /api/validation/*
 * - Smart Contracts: /api/smart-contracts/*
 * - Knowledge: /api/knowledge/*
 * - Governance: /api/governance/*
 */

describe('API Integration Tests', () => {
  let app: Express;
  let authService: AuthService;
  let reputationService: ReputationService;
  let validationService: ValidationService;
  let smartContractService: SmartContractService;
  let knowledgeService: KnowledgeService;
  let governanceService: GovernanceService;

  let testUser: any;
  let authToken: string;

  beforeAll(async () => {
    // Initialize app and services
    app = await createApp();
    authService = new AuthService();
    reputationService = new ReputationService();
    validationService = new ValidationService();
    smartContractService = new SmartContractService();
    knowledgeService = new KnowledgeService();
    governanceService = new GovernanceService();

    // Create test user
    testUser = await authService.register({
      name: 'API Test User',
      email: 'apitest@example.com',
      password: 'testpassword123',
      walletAddress: '0x1234567890123456789012345678901234567890'
    });

    // Authenticate user
    const authSession = await authService.authenticate({
      email: 'apitest@example.com',
      password: 'testpassword123'
    });
    authToken = authSession.token;
  });

  describe('Authentication API Integration', () => {
    it('should authenticate user and return JWT token', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'apitest@example.com',
          password: 'testpassword123'
        })
        .expect(200);

      expect(response.body.token).toBeDefined();
      expect(response.body.user).toBeDefined();
      expect(response.body.user.email).toBe('apitest@example.com');
    });

    it('should reject invalid credentials', async () => {
      await request(app)
        .post('/api/auth/login')
        .send({
          email: 'apitest@example.com',
          password: 'wrongpassword'
        })
        .expect(401);
    });

    it('should refresh token successfully', async () => {
      const response = await request(app)
        .post('/api/auth/refresh')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.token).toBeDefined();
      expect(response.body.token).not.toBe(authToken);
    });

    it('should logout user successfully', async () => {
      await request(app)
        .post('/api/auth/logout')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);
    });
  });

  describe('Reputation API Integration', () => {
    it('should get user reputation', async () => {
      const response = await request(app)
        .get(`/api/reputation/users/${testUser.id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.userId).toBe(testUser.id);
      expect(response.body.score).toBeDefined();
      expect(response.body.level).toBeDefined();
      expect(response.body.lastUpdated).toBeDefined();
    });

    it('should calculate reputation for contributions', async () => {
      const response = await request(app)
        .post('/api/reputation/calculate')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          userId: testUser.id,
          contributions: [
            {
              type: 'CODE',
              value: 50,
              validationScore: 0.9
            },
            {
              type: 'EDUCATION',
              value: 30,
              validationScore: 0.8
            }
          ]
        })
        .expect(200);

      expect(response.body.reputationScore).toBeDefined();
      expect(response.body.reputationScore).toBeGreaterThan(0);
      expect(response.body.level).toBeDefined();
    });

    it('should update contribution weights', async () => {
      const response = await request(app)
        .put('/api/reputation/weights')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          weights: {
            CODE: 1.2,
            EDUCATION: 1.1,
            MENTORING: 1.3
          }
        })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.updatedWeights).toBeDefined();
    });

    it('should get reputation history', async () => {
      const response = await request(app)
        .get(`/api/reputation/users/${testUser.id}/history`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.history).toBeDefined();
      expect(Array.isArray(response.body.history)).toBe(true);
    });
  });

  describe('Validation API Integration', () => {
    it('should validate contribution', async () => {
      const response = await request(app)
        .post('/api/validation/validate')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          contributionId: 'test-contribution-1',
          type: 'CODE',
          content: 'function test() { return true; }',
          title: 'Test Contribution',
          description: 'A test contribution for validation'
        })
        .expect(200);

      expect(response.body.isValid).toBeDefined();
      expect(response.body.validationScore).toBeDefined();
      expect(response.body.validators).toBeDefined();
      expect(response.body.timestamp).toBeDefined();
    });

    it('should get validation status', async () => {
      const response = await request(app)
        .get('/api/validation/status/test-contribution-1')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.status).toBeDefined();
      expect(response.body.validationScore).toBeDefined();
      expect(response.body.validators).toBeDefined();
    });

    it('should assign peer reviewers', async () => {
      const response = await request(app)
        .post('/api/validation/assign-reviewers')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          contributionId: 'test-contribution-1',
          requiredReviewers: 3
        })
        .expect(200);

      expect(response.body.reviewers).toBeDefined();
      expect(Array.isArray(response.body.reviewers)).toBe(true);
      expect(response.body.reviewers.length).toBeGreaterThan(0);
    });

    it('should submit peer review', async () => {
      const response = await request(app)
        .post('/api/validation/peer-review')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          contributionId: 'test-contribution-1',
          reviewerId: testUser.id,
          score: 0.9,
          comments: 'Good implementation with minor suggestions',
          approved: true
        })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.reviewId).toBeDefined();
    });
  });

  describe('Smart Contracts API Integration', () => {
    it('should deploy smart contract', async () => {
      const response = await request(app)
        .post('/api/smart-contracts/deploy')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          templateId: 'reputation-token',
          parameters: {
            name: 'V12 Reputation Token',
            symbol: 'V12RT',
            initialSupply: 1000000
          }
        })
        .expect(200);

      expect(response.body.contractAddress).toBeDefined();
      expect(response.body.transactionHash).toBeDefined();
      expect(response.body.status).toBe('deployed');
    });

    it('should execute smart contract function', async () => {
      const response = await request(app)
        .post('/api/smart-contracts/execute')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          contractAddress: '0x1234567890123456789012345678901234567890',
          functionName: 'transfer',
          parameters: {
            to: '0x0987654321098765432109876543210987654321',
            amount: 100
          }
        })
        .expect(200);

      expect(response.body.transactionHash).toBeDefined();
      expect(response.body.status).toBe('confirmed');
    });

    it('should distribute reward', async () => {
      const response = await request(app)
        .post('/api/smart-contracts/distribute-reward')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          userId: testUser.id,
          contributionId: 'test-contribution-1',
          amount: 50,
          tokenType: 'V12RT'
        })
        .expect(200);

      expect(response.body.transactionHash).toBeDefined();
      expect(response.body.status).toBe('confirmed');
      expect(response.body.amount).toBe(50);
    });

    it('should get contract status', async () => {
      const response = await request(app)
        .get('/api/smart-contracts/status/0x1234567890123456789012345678901234567890')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.status).toBeDefined();
      expect(response.body.balance).toBeDefined();
      expect(response.body.lastTransaction).toBeDefined();
    });
  });

  describe('Knowledge API Integration', () => {
    it('should create knowledge item', async () => {
      const response = await request(app)
        .post('/api/knowledge/items')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          title: 'Advanced TypeScript Patterns',
          description: 'Learn advanced TypeScript design patterns',
          type: 'TUTORIAL',
          difficulty: 'ADVANCED',
          content: 'Advanced TypeScript content...',
          tags: ['typescript', 'design-patterns', 'advanced'],
          estimatedDuration: 120
        })
        .expect(200);

      expect(response.body.id).toBeDefined();
      expect(response.body.title).toBe('Advanced TypeScript Patterns');
      expect(response.body.authorId).toBe(testUser.id);
      expect(response.body.status).toBe('DRAFT');
    });

    it('should update knowledge item', async () => {
      const response = await request(app)
        .put('/api/knowledge/items/test-knowledge-item-1')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          title: 'Updated TypeScript Patterns',
          description: 'Updated description',
          status: 'PUBLISHED'
        })
        .expect(200);

      expect(response.body.id).toBe('test-knowledge-item-1');
      expect(response.body.title).toBe('Updated TypeScript Patterns');
      expect(response.body.status).toBe('PUBLISHED');
    });

    it('should get knowledge items', async () => {
      const response = await request(app)
        .get('/api/knowledge/items')
        .set('Authorization', `Bearer ${authToken}`)
        .query({
          type: 'TUTORIAL',
          difficulty: 'ADVANCED',
          limit: 10,
          offset: 0
        })
        .expect(200);

      expect(response.body.items).toBeDefined();
      expect(Array.isArray(response.body.items)).toBe(true);
      expect(response.body.total).toBeDefined();
      expect(response.body.limit).toBe(10);
      expect(response.body.offset).toBe(0);
    });

    it('should track learning progress', async () => {
      const response = await request(app)
        .put('/api/knowledge/progress')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          knowledgeItemId: 'test-knowledge-item-1',
          userId: testUser.id,
          completionPercentage: 0.5,
          timeSpent: 30
        })
        .expect(200);

      expect(response.body.progressId).toBeDefined();
      expect(response.body.completionPercentage).toBe(0.5);
      expect(response.body.status).toBe('IN_PROGRESS');
    });

    it('should create learning path', async () => {
      const response = await request(app)
        .post('/api/knowledge/learning-paths')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          title: 'Full-Stack Development Path',
          description: 'Complete path to become a full-stack developer',
          items: ['test-knowledge-item-1', 'test-knowledge-item-2'],
          difficulty: 'INTERMEDIATE',
          estimatedDuration: 200
        })
        .expect(200);

      expect(response.body.id).toBeDefined();
      expect(response.body.title).toBe('Full-Stack Development Path');
      expect(response.body.items).toHaveLength(2);
    });

    it('should issue certificate', async () => {
      const response = await request(app)
        .post('/api/knowledge/certificates')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          userId: testUser.id,
          knowledgeItemId: 'test-knowledge-item-1',
          completionDate: new Date().toISOString(),
          score: 95
        })
        .expect(200);

      expect(response.body.certificateId).toBeDefined();
      expect(response.body.userId).toBe(testUser.id);
      expect(response.body.score).toBe(95);
      expect(response.body.issuedAt).toBeDefined();
    });
  });

  describe('Governance API Integration', () => {
    it('should create governance proposal', async () => {
      const response = await request(app)
        .post('/api/governance/proposals')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          title: 'Update Contribution Weights',
          description: 'Propose to increase education contribution weight',
          type: 'SYSTEM_PARAMETER',
          parameters: {
            contributionType: 'EDUCATION',
            newWeight: 1.3
          },
          votingDuration: 7 * 24 * 60 * 60 * 1000 // 7 days
        })
        .expect(200);

      expect(response.body.id).toBeDefined();
      expect(response.body.title).toBe('Update Contribution Weights');
      expect(response.body.proposerId).toBe(testUser.id);
      expect(response.body.status).toBe('ACTIVE');
    });

    it('should get governance proposals', async () => {
      const response = await request(app)
        .get('/api/governance/proposals')
        .set('Authorization', `Bearer ${authToken}`)
        .query({
          status: 'ACTIVE',
          limit: 10,
          offset: 0
        })
        .expect(200);

      expect(response.body.proposals).toBeDefined();
      expect(Array.isArray(response.body.proposals)).toBe(true);
      expect(response.body.total).toBeDefined();
    });

    it('should cast vote on proposal', async () => {
      const response = await request(app)
        .post('/api/governance/votes')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          proposalId: 'test-proposal-1',
          vote: 'yes',
          weight: 100
        })
        .expect(200);

      expect(response.body.voteId).toBeDefined();
      expect(response.body.proposalId).toBe('test-proposal-1');
      expect(response.body.voterId).toBe(testUser.id);
      expect(response.body.choice).toBe('yes');
    });

    it('should get proposal results', async () => {
      const response = await request(app)
        .get('/api/governance/proposals/test-proposal-1/results')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.proposalId).toBe('test-proposal-1');
      expect(response.body.totalVotes).toBeDefined();
      expect(response.body.yesVotes).toBeDefined();
      expect(response.body.noVotes).toBeDefined();
      expect(response.body.abstainVotes).toBeDefined();
    });

    it('should execute approved proposal', async () => {
      const response = await request(app)
        .post('/api/governance/execute')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          proposalId: 'test-proposal-1'
        })
        .expect(200);

      expect(response.body.executionId).toBeDefined();
      expect(response.body.proposalId).toBe('test-proposal-1');
      expect(response.body.status).toBe('executed');
      expect(response.body.transactionHash).toBeDefined();
    });

    it('should delegate voting power', async () => {
      const response = await request(app)
        .post('/api/governance/delegate')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          delegateeId: 'test-delegatee-1',
          amount: 50
        })
        .expect(200);

      expect(response.body.delegationId).toBeDefined();
      expect(response.body.delegatorId).toBe(testUser.id);
      expect(response.body.delegateeId).toBe('test-delegatee-1');
      expect(response.body.amount).toBe(50);
    });
  });

  describe('Error Handling and Validation', () => {
    it('should handle invalid request data', async () => {
      await request(app)
        .post('/api/reputation/calculate')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          userId: '', // Invalid empty userId
          contributions: 'invalid' // Invalid contributions format
        })
        .expect(400);
    });

    it('should handle unauthorized requests', async () => {
      await request(app)
        .get(`/api/reputation/users/${testUser.id}`)
        .expect(401);
    });

    it('should handle invalid token', async () => {
      await request(app)
        .get(`/api/reputation/users/${testUser.id}`)
        .set('Authorization', 'Bearer invalid-token')
        .expect(401);
    });

    it('should handle resource not found', async () => {
      await request(app)
        .get('/api/reputation/users/non-existent-user')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404);
    });

    it('should handle rate limiting', async () => {
      // Make multiple requests to trigger rate limiting
      const promises = Array(100).fill(0).map(() =>
        request(app)
          .get(`/api/reputation/users/${testUser.id}`)
          .set('Authorization', `Bearer ${authToken}`)
      );

      const responses = await Promise.all(promises);

      // Some requests should be rate limited
      const rateLimitedResponses = responses.filter(res => res.status === 429);
      expect(rateLimitedResponses.length).toBeGreaterThan(0);
    });
  });

  describe('Performance and Load Testing', () => {
    it('should handle concurrent API requests', async () => {
      const startTime = Date.now();

      // Make 50 concurrent requests
      const promises = Array(50).fill(0).map(() =>
        request(app)
          .get(`/api/reputation/users/${testUser.id}`)
          .set('Authorization', `Bearer ${authToken}`)
      );

      const responses = await Promise.all(promises);
      const endTime = Date.now();

      // All requests should succeed
      responses.forEach(response => {
        expect(response.status).toBe(200);
      });

      // Should complete within reasonable time (2 seconds)
      expect(endTime - startTime).toBeLessThan(2000);
    });

    it('should handle large payload requests', async () => {
      const largeContributions = Array(1000).fill(0).map((_, index) => ({
        type: 'CODE',
        value: 10,
        validationScore: 0.9
      }));

      const response = await request(app)
        .post('/api/reputation/calculate')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          userId: testUser.id,
          contributions: largeContributions
        })
        .expect(200);

      expect(response.body.reputationScore).toBeDefined();
      expect(response.body.reputationScore).toBeGreaterThan(0);
    });
  });
});
