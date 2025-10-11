// tests/utils/TestClient.ts
import { AuthService } from '../../src/core/auth/services/AuthService';
import { GovernanceService } from '../../src/core/governance/services/GovernanceService';
import { KnowledgeService } from '../../src/core/knowledge/services/KnowledgeService';
import { ReputationService } from '../../src/core/reputation/services/ReputationService';
import { SmartContractService } from '../../src/core/smart-contracts/services/SmartContractService';
import { ValidationService } from '../../src/core/validation/services/ValidationService';
import { Contribution, ContributionType, User } from '../../src/shared/types';

/**
 * Test Client for E2E Testing
 * Provides high-level methods for testing complete user workflows
 */

export class TestClient {
  private reputationService: ReputationService;
  private validationService: ValidationService;
  private smartContractService: SmartContractService;
  private knowledgeService: KnowledgeService;
  private governanceService: GovernanceService;
  private authService: AuthService;

  constructor(
    private testDb: TestDatabase,
    private testBlockchain: TestBlockchain
  ) {
    this.reputationService = new ReputationService();
    this.validationService = new ValidationService();
    this.smartContractService = new SmartContractService();
    this.knowledgeService = new KnowledgeService();
    this.governanceService = new GovernanceService();
    this.authService = new AuthService();
  }

  /**
   * Create a new test user
   */
  async createUser(userData: {
    name: string;
    email: string;
    walletAddress: string;
  }): Promise<User> {
    return await this.authService.register({
      ...userData,
      password: 'testpassword123'
    });
  }

  /**
   * Authenticate user and return session
   */
  async authenticate(credentials: {
    email: string;
    password: string;
  }): Promise<{ token: string; user: User }> {
    const session = await this.authService.authenticate(credentials);
    return {
      token: session.token,
      user: session.user
    };
  }

  /**
   * Submit a contribution for validation
   */
  async submitContribution(
    contributionData: {
      type: ContributionType;
      title: string;
      description: string;
      code?: string;
      content?: string;
      repository?: string;
      branch?: string;
    },
    authToken: string
  ): Promise<{ id: string; status: string }> {
    // Validate session
    const session = await this.authService.validateSession(authToken);
    if (!session) {
      throw new Error('Invalid or expired session');
    }

    const contribution: Contribution = {
      id: this.generateId(),
      userId: session.userId,
      type: contributionData.type,
      title: contributionData.title,
      description: contributionData.description,
      content: contributionData.code || contributionData.content || '',
      value: this.calculateContributionValue(contributionData.type),
      status: 'submitted',
      createdAt: new Date(),
      updatedAt: new Date()
    };

    // Store contribution in test database
    await this.testDb.storeContribution(contribution);

    return {
      id: contribution.id,
      status: contribution.status
    };
  }

  /**
   * Wait for contribution validation to complete
   */
  async waitForValidation(
    contributionId: string,
    timeoutMs: number = 10000
  ): Promise<void> {
    const startTime = Date.now();

    while (Date.now() - startTime < timeoutMs) {
      const contribution = await this.testDb.getContribution(contributionId);
      if (contribution.status === 'validated' || contribution.status === 'rejected') {
        return;
      }
      await new Promise(resolve => setTimeout(resolve, 100));
    }

    throw new Error(`Validation timeout after ${timeoutMs}ms`);
  }

  /**
   * Get validation status for a contribution
   */
  async getValidationStatus(contributionId: string): Promise<{
    status: string;
    validationScore: number;
    rejectionReason?: string;
    finalScore?: number;
  }> {
    const contribution = await this.testDb.getContribution(contributionId);
    const validationResult = await this.validationService.getValidationResult(contributionId);

    return {
      status: contribution.status,
      validationScore: validationResult?.validationScore || 0,
      rejectionReason: validationResult?.rejectionReason,
      finalScore: validationResult?.finalScore
    };
  }

  /**
   * Assign peer reviewers to a contribution
   */
  async assignPeerReviewers(contributionId: string): Promise<Array<{ id: string; name: string }>> {
    const reviewers = await this.validationService.assignPeerReviewers(contributionId, 3);
    return reviewers.map(reviewer => ({
      id: reviewer.id,
      name: reviewer.name
    }));
  }

  /**
   * Submit peer review for a contribution
   */
  async submitPeerReview(
    contributionId: string,
    reviewData: {
      reviewerId: string;
      score: number;
      comments: string;
      approved: boolean;
    }
  ): Promise<{ reviewId: string }> {
    const reviewId = await this.validationService.submitPeerReview(
      contributionId,
      reviewData.reviewerId,
      reviewData.score,
      reviewData.comments,
      reviewData.approved
    );

    return { reviewId };
  }

  /**
   * Wait for final validation to complete
   */
  async waitForFinalValidation(
    contributionId: string,
    timeoutMs: number = 15000
  ): Promise<void> {
    const startTime = Date.now();

    while (Date.now() - startTime < timeoutMs) {
      const contribution = await this.testDb.getContribution(contributionId);
      if (contribution.status === 'approved' || contribution.status === 'rejected') {
        return;
      }
      await new Promise(resolve => setTimeout(resolve, 200));
    }

    throw new Error(`Final validation timeout after ${timeoutMs}ms`);
  }

  /**
   * Get user reputation
   */
  async getReputation(userId: string): Promise<{
    score: number;
    level: string;
    lastUpdated: Date;
  }> {
    const reputation = await this.reputationService.getReputation(userId);
    return {
      score: reputation.score,
      level: reputation.level,
      lastUpdated: reputation.lastUpdated
    };
  }

  /**
   * Wait for reputation update to complete
   */
  async waitForReputationUpdate(
    userId: string,
    timeoutMs: number = 10000
  ): Promise<void> {
    const startTime = Date.now();
    const initialReputation = await this.getReputation(userId);

    while (Date.now() - startTime < timeoutMs) {
      const currentReputation = await this.getReputation(userId);
      if (currentReputation.lastUpdated > initialReputation.lastUpdated) {
        return;
      }
      await new Promise(resolve => setTimeout(resolve, 100));
    }

    throw new Error(`Reputation update timeout after ${timeoutMs}ms`);
  }

  /**
   * Distribute reward for a contribution
   */
  async distributeReward(
    userId: string,
    contributionId: string
  ): Promise<{
    transactionHash: string;
    status: string;
    amount: number;
  }> {
    const contribution = await this.testDb.getContribution(contributionId);
    const reputation = await this.getReputation(userId);
    const validationResult = await this.validationService.getValidationResult(contributionId);

    const rewardAmount = await this.smartContractService.calculateReward(
      contribution.value,
      reputation.score,
      validationResult.validationScore
    );

    const transaction = await this.smartContractService.distributeReward(
      userId,
      contributionId,
      rewardAmount
    );

    return {
      transactionHash: transaction.transactionHash,
      status: transaction.status,
      amount: rewardAmount
    };
  }

  /**
   * Get user dashboard data
   */
  async getUserDashboard(userId: string): Promise<{
    reputation: { score: number; level: string };
    recentRewards: Array<{
      contributionId: string;
      amount: number;
      transactionHash: string;
    }>;
  }> {
    const reputation = await this.getReputation(userId);
    const rewards = await this.testDb.getUserRewards(userId);

    return {
      reputation: {
        score: reputation.score,
        level: reputation.level
      },
      recentRewards: rewards.map(reward => ({
        contributionId: reward.contributionId,
        amount: reward.amount,
        transactionHash: reward.transactionHash
      }))
    };
  }

  /**
   * Get user rewards
   */
  async getUserRewards(userId: string): Promise<Array<{
    contributionId: string;
    amount: number;
    transactionHash: string;
  }>> {
    const rewards = await this.testDb.getUserRewards(userId);
    return rewards.map(reward => ({
      contributionId: reward.contributionId,
      amount: reward.amount,
      transactionHash: reward.transactionHash
    }));
  }

  /**
   * Get user privileges based on reputation level
   */
  async getUserPrivileges(userId: string): Promise<string[]> {
    const reputation = await this.getReputation(userId);
    return this.reputationService.getPrivileges(userId);
  }

  /**
   * Get user profile information
   */
  async getUserProfile(userId: string): Promise<{
    id: string;
    name: string;
    email: string;
    level: string;
    levelIcon: string;
  }> {
    const user = await this.authService.getUser(userId);
    const reputation = await this.getReputation(userId);

    const levelIcons = {
      'SEEDLING': '🌱',
      'SPROUT': '🌿',
      'TREE': '🌳',
      'FOREST': '🌲'
    };

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      level: reputation.level,
      levelIcon: levelIcons[reputation.level] || '🌱'
    };
  }

  /**
   * Boost user reputation for testing purposes
   */
  async boostUserReputation(userId: string, targetScore: number): Promise<void> {
    const currentReputation = await this.getReputation(userId);
    const neededScore = targetScore - currentReputation.score;

    if (neededScore <= 0) return;

    // Create high-value contributions to boost reputation
    const contributionValue = Math.ceil(neededScore / 10);
    for (let i = 0; i < 10; i++) {
      const contribution: Contribution = {
        id: `boost-${userId}-${i}`,
        userId,
        type: ContributionType.CODE,
        title: `Reputation Boost ${i}`,
        description: `Boosting reputation for testing`,
        content: `function boost${i}() { return true; }`,
        value: contributionValue,
        status: 'submitted',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      await this.reputationService.updateReputation(userId, contribution, 1.0);
    }
  }

  /**
   * Create a governance proposal
   */
  async createProposal(
    proposalData: {
      title: string;
      description: string;
      type: string;
      parameters: Record<string, any>;
    },
    authToken: string
  ): Promise<{ id: string; status: string }> {
    const session = await this.authService.validateSession(authToken);
    if (!session) {
      throw new Error('Invalid or expired session');
    }

    const proposal = await this.governanceService.createProposal(
      proposalData.title,
      proposalData.description,
      proposalData.type as any,
      session.userId
    );

    return {
      id: proposal.id,
      status: proposal.status
    };
  }

  /**
   * Vote on a governance proposal
   */
  async voteOnProposal(
    proposalId: string,
    voteData: {
      vote: 'yes' | 'no' | 'abstain';
      weight: number;
    },
    authToken: string
  ): Promise<{ status: string }> {
    const session = await this.authService.validateSession(authToken);
    if (!session) {
      throw new Error('Invalid or expired session');
    }

    await this.governanceService.castVote(
      proposalId,
      session.userId,
      voteData.vote,
      voteData.weight
    );

    return { status: 'recorded' };
  }

  /**
   * Wait for voting period to end
   */
  async waitForVotingPeriodEnd(
    proposalId: string,
    timeoutMs: number = 30000
  ): Promise<void> {
    const startTime = Date.now();

    while (Date.now() - startTime < timeoutMs) {
      const proposal = await this.governanceService.getProposal(proposalId);
      if (!proposal.isVotingPeriodActive) {
        return;
      }
      await new Promise(resolve => setTimeout(resolve, 500));
    }

    throw new Error(`Voting period timeout after ${timeoutMs}ms`);
  }

  /**
   * Get proposal results
   */
  async getProposalResults(proposalId: string): Promise<{
    status: string;
    totalVotes: number;
    yesVotes: number;
    noVotes: number;
    abstainVotes: number;
  }> {
    const results = await this.governanceService.getProposalResults(proposalId);
    return {
      status: results.status,
      totalVotes: results.totalVotes,
      yesVotes: results.yesVotes,
      noVotes: results.noVotes,
      abstainVotes: results.abstainVotes
    };
  }

  /**
   * Execute an approved proposal
   */
  async executeProposal(proposalId: string): Promise<{
    status: string;
    transactionHash: string;
  }> {
    const execution = await this.governanceService.executeProposal(proposalId);
    return {
      status: execution.status,
      transactionHash: execution.transactionHash
    };
  }

  /**
   * Generate unique ID for testing
   */
  private generateId(): string {
    return `test-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Calculate contribution value based on type
   */
  private calculateContributionValue(type: ContributionType): number {
    const values = {
      [ContributionType.CODE]: 50,
      [ContributionType.EDUCATION]: 40,
      [ContributionType.MENTORING]: 60
    };

    return values[type] || 30;
  }
}

/**
 * Test Database for E2E Testing
 */
export class TestDatabase {
  private contributions: Map<string, Contribution> = new Map();
  private rewards: Map<string, any[]> = new Map();

  async initialize(): Promise<void> {
    // Initialize test database
  }

  async cleanup(): Promise<void> {
    this.contributions.clear();
    this.rewards.clear();
  }

  async storeContribution(contribution: Contribution): Promise<void> {
    this.contributions.set(contribution.id, contribution);
  }

  async getContribution(contributionId: string): Promise<Contribution> {
    return this.contributions.get(contributionId);
  }

  async getUserRewards(userId: string): Promise<any[]> {
    return this.rewards.get(userId) || [];
  }
}

/**
 * Test Blockchain for E2E Testing
 */
export class TestBlockchain {
  private reputationScores: Map<string, number> = new Map();

  async initialize(): Promise<void> {
    // Initialize test blockchain
  }

  async cleanup(): Promise<void> {
    this.reputationScores.clear();
  }

  async getReputation(walletAddress: string): Promise<number> {
    return this.reputationScores.get(walletAddress) || 0;
  }

  async setReputation(walletAddress: string, score: number): Promise<void> {
    this.reputationScores.set(walletAddress, score);
  }
}
