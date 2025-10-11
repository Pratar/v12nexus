// tests/utils/TestClient.ts
import { TestBlockchain } from './TestBlockchain';
import { TestDatabase } from './TestDatabase';

/**
 * Test Client for End-to-End Testing
 * Provides a unified interface for testing all system components
 * Based on architectural documentation and mathematical model from v12.tex
 */

export class TestClient {
  private testDb: TestDatabase;
  private testBlockchain: TestBlockchain;

  constructor(testDb: TestDatabase, testBlockchain: TestBlockchain) {
    this.testDb = testDb;
    this.testBlockchain = testBlockchain;
  }

  // User Management
  async createUser(userData: {
    name: string;
    email: string;
    walletAddress: string;
  }): Promise<any> {
    return this.testDb.createUser(userData);
  }

  async authenticate(credentials: {
    email: string;
    password: string;
  }): Promise<any> {
    return this.testDb.authenticate(credentials);
  }

  async getUserProfile(userId: string, token?: string): Promise<any> {
    return this.testDb.getUserProfile(userId, token);
  }

  // Contribution Management
  async submitContribution(contributionData: {
    type: string;
    title: string;
    description: string;
    content: string;
    quality: number;
    impact: number;
    scope: number;
  }, token: string): Promise<any> {
    return this.testDb.submitContribution(contributionData, token);
  }

  async getContribution(contributionId: string, token?: string): Promise<any> {
    return this.testDb.getContribution(contributionId, token);
  }

  async getUserContributions(userId: string, token: string, pagination?: {
    page: number;
    limit: number;
  }): Promise<any> {
    return this.testDb.getUserContributions(userId, token, pagination);
  }

  // Validation Management
  async validateContribution(contributionId: string, validationData: {
    level: string;
    scores: {
      technicalAccuracy: number;
      codeQuality: number;
      documentation: number;
      innovation: number;
      communityValue: number;
    };
    feedback: string;
  }, token: string): Promise<any> {
    return this.testDb.validateContribution(contributionId, validationData, token);
  }

  // Reputation Management
  async calculateReputation(userId: string, token: string): Promise<any> {
    return this.testDb.calculateReputation(userId, token);
  }

  async getReputationHistory(userId: string, token: string): Promise<any> {
    return this.testDb.getReputationHistory(userId, token);
  }

  // Governance Management
  async createProposal(proposalData: {
    title: string;
    description: string;
    type: string;
    category: string;
    implementationPlan?: string;
    duration?: number;
  }, token: string): Promise<any> {
    return this.testDb.createProposal(proposalData, token);
  }

  async getProposal(proposalId: string, token: string): Promise<any> {
    return this.testDb.getProposal(proposalId, token);
  }

  async voteOnProposal(proposalId: string, voteData: {
    vote: string;
    reasoning: string;
    stake: number;
  }, token: string): Promise<any> {
    return this.testDb.voteOnProposal(proposalId, voteData, token);
  }

  // Knowledge Management
  async createContent(contentData: {
    title: string;
    type: string;
    content: string;
    category: string;
    tags: string[];
    difficulty: string;
    estimatedTime: number;
    quality: {
      completeness: number;
      accuracy: number;
      relevance: number;
    };
  }, token: string): Promise<any> {
    return this.testDb.createContent(contentData, token);
  }

  async searchContent(query: string, filters?: {
    type?: string;
    category?: string;
    page?: number;
    limit?: number;
  }): Promise<any> {
    return this.testDb.searchContent(query, filters);
  }

  // Analytics
  async getUserAnalytics(userId: string, period: string, metrics: string[], token: string): Promise<any> {
    return this.testDb.getUserAnalytics(userId, period, metrics, token);
  }

  async getTopUsersByReputation(limit: number): Promise<any> {
    return this.testDb.getTopUsersByReputation(limit);
  }

  // Smart Contract Management
  async getContractStatus(contractAddress: string): Promise<any> {
    return this.testBlockchain.getContractStatus(contractAddress);
  }

  async deployContract(contractData: {
    type: string;
    parameters: any;
  }): Promise<any> {
    return this.testBlockchain.deployContract(contractData);
  }

  // Utility Methods
  async waitForTransaction(transactionHash: string): Promise<any> {
    return this.testBlockchain.waitForTransaction(transactionHash);
  }

  async getBlockchainStatus(): Promise<any> {
    return this.testBlockchain.getStatus();
  }
}
