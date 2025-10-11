// tests/unit/governance/GovernanceService.comprehensive.test.ts
import { GovernanceService } from '../../../src/core/governance/services/GovernanceService';
import { Contribution, ContributionType, GovernanceProposal, Vote, VotingPower } from '../../../src/shared/types';

/**
 * Comprehensive TDD Tests for Governance Module
 * Based on architectural documentation and mathematical model from v12.tex
 * 
 * Mathematical Foundation:
 * Voting_Power(u) = Reputation_Score(u) × Governance_Participation(u) × Time_Decay(t)
 * where Time_Decay(t) = e^(-λt) with λ = 0.1
 * 
 * Where:
 * - Voting_Power(u): Voting power of user u
 * - Reputation_Score(u): Reputation score of user u
 * - Governance_Participation(u): Governance participation score of user u
 * - Time_Decay(t): Time decay factor at time t
 * - λ = 0.1: Decay constant
 */

describe('GovernanceService - Comprehensive TDD Tests', () => {
  let governanceService: GovernanceService;

  beforeEach(() => {
    governanceService = new GovernanceService();
  });

  describe('Mathematical Model Implementation - Voting Power Calculation', () => {
    it('should implement exact formula: Voting_Power(u) = Reputation_Score(u) × Governance_Participation(u) × Time_Decay(t)', async () => {
      // Arrange - Known voting power parameters
      const reputationScore = 100; // Reputation_Score(u) = 100
      const governanceParticipation = 0.8; // Governance_Participation(u) = 0.8
      const timeElapsed = 10; // t = 10 days
      const decayConstant = 0.1; // λ = 0.1

      // Act
      const result = await governanceService.calculateVotingPower(
        reputationScore,
        governanceParticipation,
        timeElapsed,
        decayConstant
      );

      // Assert - Mathematical verification
      // Expected: 100 × 0.8 × e^(-0.1×10) = 80 × e^(-1) ≈ 80 × 0.368 ≈ 29.44
      const timeDecay = Math.exp(-decayConstant * timeElapsed);
      const expectedVotingPower = reputationScore * governanceParticipation * timeDecay;
      expect(result.votingPower).toBeCloseTo(expectedVotingPower, 2);
      expect(result.reputationScore).toBe(reputationScore);
      expect(result.governanceParticipation).toBe(governanceParticipation);
    });

    it('should apply reputation score correctly', async () => {
      // Arrange - Test reputation score impact
      const reputationScores = [0, 50, 100, 200, 500];
      const governanceParticipation = 0.8;
      const timeElapsed = 0; // No time decay
      const decayConstant = 0.1;

      for (const reputationScore of reputationScores) {
        // Act
        const result = await governanceService.calculateVotingPower(
          reputationScore,
          governanceParticipation,
          timeElapsed,
          decayConstant
        );

        // Assert - Voting power should be proportional to reputation score
        // Expected: reputationScore × 0.8 × e^(-0.1×0) = reputationScore × 0.8 × 1 = reputationScore × 0.8
        const expectedVotingPower = reputationScore * governanceParticipation;
        expect(result.votingPower).toBeCloseTo(expectedVotingPower, 2);
      }
    });

    it('should apply governance participation correctly', async () => {
      // Arrange - Test governance participation impact
      const reputationScore = 100;
      const governanceParticipations = [0.0, 0.25, 0.5, 0.75, 1.0];
      const timeElapsed = 0; // No time decay
      const decayConstant = 0.1;

      for (const governanceParticipation of governanceParticipations) {
        // Act
        const result = await governanceService.calculateVotingPower(
          reputationScore,
          governanceParticipation,
          timeElapsed,
          decayConstant
        );

        // Assert - Voting power should be proportional to governance participation
        // Expected: 100 × governanceParticipation × e^(-0.1×0) = 100 × governanceParticipation × 1 = 100 × governanceParticipation
        const expectedVotingPower = reputationScore * governanceParticipation;
        expect(result.votingPower).toBeCloseTo(expectedVotingPower, 2);
      }
    });

    it('should apply time decay correctly: Time_Decay(t) = e^(-λt)', async () => {
      // Arrange - Test time decay impact
      const reputationScore = 100;
      const governanceParticipation = 0.8;
      const decayConstant = 0.1;
      const timeElapsedValues = [0, 1, 5, 10, 20];

      for (const timeElapsed of timeElapsedValues) {
        // Act
        const result = await governanceService.calculateVotingPower(
          reputationScore,
          governanceParticipation,
          timeElapsed,
          decayConstant
        );

        // Assert - Time decay should be applied correctly
        const timeDecay = Math.exp(-decayConstant * timeElapsed);
        const expectedVotingPower = reputationScore * governanceParticipation * timeDecay;
        expect(result.votingPower).toBeCloseTo(expectedVotingPower, 2);
        expect(result.timeDecay).toBeCloseTo(timeDecay, 4);
      }
    });

    it('should handle zero time elapsed (no decay)', async () => {
      // Arrange
      const reputationScore = 100;
      const governanceParticipation = 0.8;
      const timeElapsed = 0; // No time elapsed
      const decayConstant = 0.1;

      // Act
      const result = await governanceService.calculateVotingPower(
        reputationScore,
        governanceParticipation,
        timeElapsed,
        decayConstant
      );

      // Assert - No decay should result in full voting power
      // Expected: 100 × 0.8 × e^(-0.1×0) = 80 × e^0 = 80 × 1 = 80
      const expectedVotingPower = reputationScore * governanceParticipation;
      expect(result.votingPower).toBeCloseTo(expectedVotingPower, 2);
      expect(result.timeDecay).toBe(1);
    });

    it('should handle high time elapsed (maximum decay)', async () => {
      // Arrange
      const reputationScore = 100;
      const governanceParticipation = 0.8;
      const timeElapsed = 100; // High time elapsed
      const decayConstant = 0.1;

      // Act
      const result = await governanceService.calculateVotingPower(
        reputationScore,
        governanceParticipation,
        timeElapsed,
        decayConstant
      );

      // Assert - High time elapsed should result in minimal voting power
      // Expected: 100 × 0.8 × e^(-0.1×100) = 80 × e^(-10) ≈ 80 × 0.000045 ≈ 0.0036
      const timeDecay = Math.exp(-decayConstant * timeElapsed);
      const expectedVotingPower = reputationScore * governanceParticipation * timeDecay;
      expect(result.votingPower).toBeCloseTo(expectedVotingPower, 4);
    });
  });

  describe('Proposal Management System', () => {
    it('should create proposals correctly', async () => {
      // Arrange
      const proposal: GovernanceProposal = {
        id: 'proposal-1',
        title: 'System Upgrade Proposal',
        description: 'Proposal to upgrade the system',
        proposerId: 'user1',
        proposalType: 'SYSTEM_UPGRADE',
        parameters: {
          version: '2.0.0',
          features: ['feature1', 'feature2']
        },
        votingStartDate: new Date(),
        votingEndDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
        executionDate: new Date(Date.now() + 8 * 24 * 60 * 60 * 1000), // 8 days
        status: 'ACTIVE',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      // Act
      const result = await governanceService.createProposal(proposal);

      // Assert - Proposal should be created successfully
      expect(result.id).toBe('proposal-1');
      expect(result.title).toBe('System Upgrade Proposal');
      expect(result.proposerId).toBe('user1');
      expect(result.status).toBe('ACTIVE');
    });

    it('should update proposal status correctly', async () => {
      // Arrange - Create proposal first
      const proposal: GovernanceProposal = {
        id: 'proposal-update',
        title: 'Update Test Proposal',
        description: 'Proposal for testing updates',
        proposerId: 'user1',
        proposalType: 'PARAMETER_CHANGE',
        parameters: { parameter: 'value' },
        votingStartDate: new Date(),
        votingEndDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        executionDate: new Date(Date.now() + 8 * 24 * 60 * 60 * 1000),
        status: 'ACTIVE',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      await governanceService.createProposal(proposal);

      // Act - Update proposal status
      const result = await governanceService.updateProposalStatus('proposal-update', 'APPROVED');

      // Assert - Proposal status should be updated
      expect(result.id).toBe('proposal-update');
      expect(result.status).toBe('APPROVED');
    });

    it('should retrieve proposals correctly', async () => {
      // Arrange - Create multiple proposals
      const proposals: GovernanceProposal[] = [
        {
          id: 'proposal-retrieve-1',
          title: 'Proposal 1',
          description: 'Description 1',
          proposerId: 'user1',
          proposalType: 'SYSTEM_UPGRADE',
          parameters: {},
          votingStartDate: new Date(),
          votingEndDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
          executionDate: new Date(Date.now() + 8 * 24 * 60 * 60 * 1000),
          status: 'ACTIVE',
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          id: 'proposal-retrieve-2',
          title: 'Proposal 2',
          description: 'Description 2',
          proposerId: 'user2',
          proposalType: 'FUND_ALLOCATION',
          parameters: { amount: 1000 },
          votingStartDate: new Date(),
          votingEndDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
          executionDate: new Date(Date.now() + 8 * 24 * 60 * 60 * 1000),
          status: 'ACTIVE',
          createdAt: new Date(),
          updatedAt: new Date()
        }
      ];

      // Create proposals
      for (const proposal of proposals) {
        await governanceService.createProposal(proposal);
      }

      // Act
      const result = await governanceService.getProposals();

      // Assert - Should retrieve all proposals
      expect(result).toHaveLength(2);
      expect(result[0].id).toBe('proposal-retrieve-1');
      expect(result[1].id).toBe('proposal-retrieve-2');
    });
  });

  describe('Voting System Implementation', () => {
    it('should cast votes correctly', async () => {
      // Arrange
      const vote: Vote = {
        id: 'vote-1',
        proposalId: 'proposal-1',
        voterId: 'user1',
        voteType: 'FOR',
        votingPower: 50,
        timestamp: new Date(),
        reason: 'I support this proposal'
      };

      // Act
      const result = await governanceService.castVote(vote);

      // Assert - Vote should be cast successfully
      expect(result.id).toBe('vote-1');
      expect(result.proposalId).toBe('proposal-1');
      expect(result.voterId).toBe('user1');
      expect(result.voteType).toBe('FOR');
      expect(result.votingPower).toBe(50);
    });

    it('should calculate vote totals correctly', async () => {
      // Arrange - Multiple votes for same proposal
      const votes: Vote[] = [
        {
          id: 'vote-1',
          proposalId: 'proposal-1',
          voterId: 'user1',
          voteType: 'FOR',
          votingPower: 50,
          timestamp: new Date(),
          reason: 'Support'
        },
        {
          id: 'vote-2',
          proposalId: 'proposal-1',
          voterId: 'user2',
          voteType: 'FOR',
          votingPower: 30,
          timestamp: new Date(),
          reason: 'Support'
        },
        {
          id: 'vote-3',
          proposalId: 'proposal-1',
          voterId: 'user3',
          voteType: 'AGAINST',
          votingPower: 20,
          timestamp: new Date(),
          reason: 'Oppose'
        },
        {
          id: 'vote-4',
          proposalId: 'proposal-1',
          voterId: 'user4',
          voteType: 'ABSTAIN',
          votingPower: 10,
          timestamp: new Date(),
          reason: 'Neutral'
        }
      ];

      // Cast votes
      for (const vote of votes) {
        await governanceService.castVote(vote);
      }

      // Act
      const result = await governanceService.calculateVoteTotals('proposal-1');

      // Assert - Vote totals should be calculated correctly
      expect(result.forVotes).toBe(80); // 50 + 30
      expect(result.againstVotes).toBe(20);
      expect(result.abstainVotes).toBe(10);
      expect(result.totalVotes).toBe(110);
      expect(result.totalVotingPower).toBe(110);
    });

    it('should handle vote delegation correctly', async () => {
      // Arrange
      const delegatorId = 'user1';
      const delegateId = 'user2';
      const votingPower = 100;

      // Act
      const result = await governanceService.delegateVotingPower(
        delegatorId,
        delegateId,
        votingPower
      );

      // Assert - Delegation should be successful
      expect(result.delegatorId).toBe(delegatorId);
      expect(result.delegateId).toBe(delegateId);
      expect(result.delegatedPower).toBe(votingPower);
      expect(result.status).toBe('ACTIVE');
    });

    it('should prevent double voting', async () => {
      // Arrange - Same user voting twice
      const vote1: Vote = {
        id: 'vote-1',
        proposalId: 'proposal-1',
        voterId: 'user1',
        voteType: 'FOR',
        votingPower: 50,
        timestamp: new Date(),
        reason: 'First vote'
      };

      const vote2: Vote = {
        id: 'vote-2',
        proposalId: 'proposal-1',
        voterId: 'user1', // Same voter
        voteType: 'AGAINST',
        votingPower: 50,
        timestamp: new Date(),
        reason: 'Second vote'
      };

      // Cast first vote
      await governanceService.castVote(vote1);

      // Act & Assert - Second vote should be rejected
      await expect(governanceService.castVote(vote2))
        .rejects.toThrow('User has already voted on this proposal');
    });
  });

  describe('Proposal Execution System', () => {
    it('should execute approved proposals correctly', async () => {
      // Arrange - Approved proposal
      const proposal: GovernanceProposal = {
        id: 'proposal-execute',
        title: 'Execution Test Proposal',
        description: 'Proposal for testing execution',
        proposerId: 'user1',
        proposalType: 'PARAMETER_CHANGE',
        parameters: { parameter: 'newValue' },
        votingStartDate: new Date(),
        votingEndDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        executionDate: new Date(Date.now() + 8 * 24 * 60 * 60 * 1000),
        status: 'APPROVED',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      await governanceService.createProposal(proposal);

      // Act
      const result = await governanceService.executeProposal('proposal-execute');

      // Assert - Proposal should be executed successfully
      expect(result.proposalId).toBe('proposal-execute');
      expect(result.status).toBe('EXECUTED');
      expect(result.executionDate).toBeDefined();
    });

    it('should prevent execution of non-approved proposals', async () => {
      // Arrange - Non-approved proposal
      const proposal: GovernanceProposal = {
        id: 'proposal-no-execute',
        title: 'Non-Approved Proposal',
        description: 'Proposal that should not be executed',
        proposerId: 'user1',
        proposalType: 'PARAMETER_CHANGE',
        parameters: { parameter: 'value' },
        votingStartDate: new Date(),
        votingEndDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        executionDate: new Date(Date.now() + 8 * 24 * 60 * 60 * 1000),
        status: 'REJECTED', // Not approved
        createdAt: new Date(),
        updatedAt: new Date()
      };

      await governanceService.createProposal(proposal);

      // Act & Assert - Execution should be prevented
      await expect(governanceService.executeProposal('proposal-no-execute'))
        .rejects.toThrow('Proposal must be approved before execution');
    });

    it('should calculate execution probability correctly', async () => {
      // Arrange - Proposal with known vote distribution
      const proposal: GovernanceProposal = {
        id: 'proposal-probability',
        title: 'Probability Test Proposal',
        description: 'Proposal for testing probability calculation',
        proposerId: 'user1',
        proposalType: 'SYSTEM_UPGRADE',
        parameters: {},
        votingStartDate: new Date(),
        votingEndDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        executionDate: new Date(Date.now() + 8 * 24 * 60 * 60 * 1000),
        status: 'ACTIVE',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      await governanceService.createProposal(proposal);

      // Add votes
      const votes: Vote[] = [
        {
          id: 'vote-prob-1',
          proposalId: 'proposal-probability',
          voterId: 'user1',
          voteType: 'FOR',
          votingPower: 60,
          timestamp: new Date(),
          reason: 'Support'
        },
        {
          id: 'vote-prob-2',
          proposalId: 'proposal-probability',
          voterId: 'user2',
          voteType: 'AGAINST',
          votingPower: 40,
          timestamp: new Date(),
          reason: 'Oppose'
        }
      ];

      for (const vote of votes) {
        await governanceService.castVote(vote);
      }

      // Act
      const result = await governanceService.calculateExecutionProbability('proposal-probability');

      // Assert - Execution probability should be calculated correctly
      // Expected: 60 / (60 + 40) = 0.6 = 60%
      expect(result.probability).toBeCloseTo(0.6, 2);
      expect(result.confidence).toBeGreaterThan(0);
    });
  });

  describe('Community Fund Management', () => {
    it('should manage community fund correctly', async () => {
      // Arrange
      const fundAmount = 10000;
      const allocationAmount = 1000;

      // Act
      const result = await governanceService.allocateCommunityFund(
        'proposal-fund',
        allocationAmount,
        fundAmount
      );

      // Assert - Fund allocation should be successful
      expect(result.proposalId).toBe('proposal-fund');
      expect(result.allocatedAmount).toBe(allocationAmount);
      expect(result.remainingFund).toBe(fundAmount - allocationAmount);
    });

    it('should prevent over-allocation of community fund', async () => {
      // Arrange
      const fundAmount = 1000;
      const allocationAmount = 1500; // More than available

      // Act & Assert - Over-allocation should be prevented
      await expect(governanceService.allocateCommunityFund(
        'proposal-over-allocate',
        allocationAmount,
        fundAmount
      )).rejects.toThrow('Insufficient funds for allocation');
    });

    it('should track fund transactions correctly', async () => {
      // Arrange - Multiple fund transactions
      const transactions = [
        { proposalId: 'proposal-1', amount: 500, type: 'ALLOCATION' },
        { proposalId: 'proposal-2', amount: 300, type: 'ALLOCATION' },
        { proposalId: 'proposal-3', amount: 200, type: 'REVERSAL' }
      ];

      // Act
      const result = await governanceService.trackFundTransactions(transactions);

      // Assert - Fund transactions should be tracked correctly
      expect(result.totalAllocated).toBe(800); // 500 + 300
      expect(result.totalReversed).toBe(200);
      expect(result.netAllocation).toBe(600); // 800 - 200
    });
  });

  describe('Performance Requirements', () => {
    it('should create proposals in less than 5 seconds', async () => {
      // Arrange
      const proposal: GovernanceProposal = {
        id: 'performance-proposal',
        title: 'Performance Test Proposal',
        description: 'Proposal for testing performance',
        proposerId: 'user1',
        proposalType: 'SYSTEM_UPGRADE',
        parameters: { version: '2.0.0' },
        votingStartDate: new Date(),
        votingEndDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        executionDate: new Date(Date.now() + 8 * 24 * 60 * 60 * 1000),
        status: 'ACTIVE',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      // Act
      const start = Date.now();
      const result = await governanceService.createProposal(proposal);
      const duration = Date.now() - start;

      // Assert - Performance requirement: <5 seconds
      expect(duration).toBeLessThan(5000);
      expect(result.id).toBe('performance-proposal');
    });

    it('should handle concurrent voting operations', async () => {
      // Arrange - Multiple concurrent votes
      const votes: Vote[] = Array.from({ length: 10 }, (_, i) => ({
        id: `concurrent-vote-${i}`,
        proposalId: 'proposal-concurrent',
        voterId: `user${i}`,
        voteType: i % 2 === 0 ? 'FOR' : 'AGAINST',
        votingPower: 50,
        timestamp: new Date(),
        reason: `Concurrent vote ${i}`
      }));

      // Act
      const start = Date.now();
      const promises = votes.map(vote => governanceService.castVote(vote));
      const results = await Promise.all(promises);
      const duration = Date.now() - start;

      // Assert - All votes should be cast successfully
      expect(results).toHaveLength(10);
      results.forEach(result => {
        expect(result.id).toBeDefined();
        expect(result.proposalId).toBe('proposal-concurrent');
      });
      expect(duration).toBeLessThan(10000); // All 10 votes in <10 seconds
    });
  });

  describe('Edge Cases and Error Handling', () => {
    it('should handle invalid proposal types', async () => {
      // Arrange
      const proposal = {
        id: 'invalid-type',
        title: 'Invalid Type Proposal',
        description: 'Proposal with invalid type',
        proposerId: 'user1',
        proposalType: 'INVALID_TYPE' as any,
        parameters: {},
        votingStartDate: new Date(),
        votingEndDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        executionDate: new Date(Date.now() + 8 * 24 * 60 * 60 * 1000),
        status: 'ACTIVE',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      // Act & Assert
      await expect(governanceService.createProposal(proposal as GovernanceProposal))
        .rejects.toThrow('Invalid proposal type');
    });

    it('should handle negative voting power', async () => {
      // Arrange
      const vote: Vote = {
        id: 'negative-power',
        proposalId: 'proposal-1',
        voterId: 'user1',
        voteType: 'FOR',
        votingPower: -50, // Negative voting power
        timestamp: new Date(),
        reason: 'Invalid vote'
      };

      // Act & Assert
      await expect(governanceService.castVote(vote))
        .rejects.toThrow('Voting power must be positive');
    });

    it('should handle zero voting power', async () => {
      // Arrange
      const vote: Vote = {
        id: 'zero-power',
        proposalId: 'proposal-1',
        voterId: 'user1',
        voteType: 'FOR',
        votingPower: 0, // Zero voting power
        timestamp: new Date(),
        reason: 'No power vote'
      };

      // Act & Assert
      await expect(governanceService.castVote(vote))
        .rejects.toThrow('Voting power must be greater than zero');
    });

    it('should handle invalid vote types', async () => {
      // Arrange
      const vote = {
        id: 'invalid-vote',
        proposalId: 'proposal-1',
        voterId: 'user1',
        voteType: 'INVALID_VOTE' as any,
        votingPower: 50,
        timestamp: new Date(),
        reason: 'Invalid vote type'
      };

      // Act & Assert
      await expect(governanceService.castVote(vote as Vote))
        .rejects.toThrow('Invalid vote type');
    });

    it('should handle non-existent proposals', async () => {
      // Act & Assert
      await expect(governanceService.getProposal('non-existent'))
        .rejects.toThrow('Proposal not found');
    });

    it('should handle invalid time decay parameters', async () => {
      // Arrange
      const reputationScore = 100;
      const governanceParticipation = 0.8;
      const timeElapsed = 10;
      const decayConstant = -0.1; // Invalid negative decay constant

      // Act & Assert
      await expect(governanceService.calculateVotingPower(
        reputationScore,
        governanceParticipation,
        timeElapsed,
        decayConstant
      )).rejects.toThrow('Decay constant must be positive');
    });
  });

  describe('Mathematical Precision', () => {
    it('should maintain precision in voting power calculations', async () => {
      // Arrange - Test with precise values
      const reputationScore = 100.5; // Precise value
      const governanceParticipation = 0.666; // Precise value
      const timeElapsed = 7.5; // Precise value
      const decayConstant = 0.1;

      // Act
      const result = await governanceService.calculateVotingPower(
        reputationScore,
        governanceParticipation,
        timeElapsed,
        decayConstant
      );

      // Assert - Should maintain precision
      // Expected: 100.5 × 0.666 × e^(-0.1×7.5) ≈ 100.5 × 0.666 × 0.472 ≈ 31.6
      const timeDecay = Math.exp(-decayConstant * timeElapsed);
      const expectedVotingPower = reputationScore * governanceParticipation * timeDecay;
      expect(result.votingPower).toBeCloseTo(expectedVotingPower, 2);
    });

    it('should handle floating-point edge cases', async () => {
      // Arrange - Test floating-point edge cases
      const edgeCases = [
        { reputation: 0.1, participation: 0.1, time: 0.1 },
        { reputation: 999.999, participation: 0.999, time: 99.999 }
      ];

      for (const edgeCase of edgeCases) {
        // Act
        const result = await governanceService.calculateVotingPower(
          edgeCase.reputation,
          edgeCase.participation,
          edgeCase.time,
          0.1
        );

        // Assert - Should handle edge cases correctly
        const timeDecay = Math.exp(-0.1 * edgeCase.time);
        const expectedVotingPower = edgeCase.reputation * edgeCase.participation * timeDecay;
        expect(result.votingPower).toBeCloseTo(expectedVotingPower, 3);
      }
    });
  });
});
