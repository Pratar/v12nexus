// src/core/reputation/services/ReputationService.ts
// Reputation service implementation
// MKK/GIOS methodology implementation

import {
  Contribution,
  ContributionType,
  ReputationLevel,
  ReputationScore
} from '../../../shared/types';
import { ReputationCalculator } from '../calculators/ReputationCalculator';
import { IReputationCalculator } from '../interfaces/IReputationCalculator';

export class ReputationService {
  private calculator: IReputationCalculator;
  private reputationData: Map<string, ReputationScore> = new Map();
  private contributions: Map<string, Contribution[]> = new Map();

  constructor(calculator?: IReputationCalculator) {
    this.calculator = calculator || new ReputationCalculator();
  }

  async addContribution(contribution: Contribution): Promise<void> {
    const userId = contribution.userId;
    const userContributions = this.contributions.get(userId) || [];
    userContributions.push(contribution);
    this.contributions.set(userId, userContributions);
  }

  async updateReputation(userId: string, contribution: Contribution): Promise<void> {
    if (!contribution.verified) {
      return; // Only update for verified contributions
    }

    const currentReputation = this.reputationData.get(userId) || {
      userId,
      score: 0,
      level: ReputationLevel.SEEDLING,
      contributions: [],
      lastUpdated: new Date()
    };

    currentReputation.contributions.push(contribution);
    const newReputation = this.calculator.calculateReputation(currentReputation.contributions);

    currentReputation.score = newReputation.score;
    currentReputation.level = newReputation.level;
    currentReputation.lastUpdated = new Date();

    this.reputationData.set(userId, currentReputation);
  }

  async calculateReputation(userId: string): Promise<ReputationScore> {
    const contributions = this.contributions.get(userId) || [];

    if (contributions.length === 0) {
      return {
        userId,
        score: 0,
        level: ReputationLevel.SEEDLING,
        contributions: [],
        lastUpdated: new Date()
      };
    }

    const reputationScore = this.calculator.calculateReputation(contributions);

    return {
      userId,
      score: reputationScore.score,
      level: reputationScore.level,
      contributions,
      lastUpdated: new Date()
    };
  }

  async getReputationHistory(userId: string): Promise<any[]> {
    // Mock implementation
    return [];
  }

  updateWeights(weights: Partial<Record<ContributionType, number>>): void {
    if (this.calculator.updateWeights) {
      this.calculator.updateWeights(weights);
    }
  }

  getWeights(): Record<ContributionType, number> {
    return this.calculator.getWeights();
  }
}
