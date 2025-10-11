// src/core/reputation/services/ReputationService.ts
// Reputation service implementation
// MKK/GIOS methodology implementation

import {
  Contribution,
  ContributionType,
  ReputationLevel,
  ReputationScore
} from '../../../shared/types';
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
    // Mock implementation
  }

  getWeights(): Record<ContributionType, number> {
    return {
      [ContributionType.CODE]: 1.0,
      [ContributionType.EDUCATION]: 1.2,
      [ContributionType.MENTORING]: 1.5,
      [ContributionType.DESIGN]: 1.1,
      [ContributionType.DOCUMENTATION]: 1.0,
      [ContributionType.RESEARCH]: 1.3,
      [ContributionType.COMMUNITY]: 1.0,
      [ContributionType.TRANSLATION]: 0.9
    };
  }
}

// Mock implementation of IReputationCalculator
class ReputationCalculator implements IReputationCalculator {
  calculateReputation(contributions: Contribution[]): ReputationScore {
    const verifiedContributions = contributions.filter(c => c.verified);
    const totalScore = verifiedContributions.reduce((sum, c) => {
      const weight = this.getWeight(c.type);
      const bonus = c.validationScore > 0.8 ? 1.2 : 1.0;
      return sum + (c.value * weight * bonus);
    }, 0);

    const level = this.determineLevel(totalScore);

    return {
      userId: verifiedContributions[0]?.userId || 'unknown',
      score: Math.round(totalScore),
      level,
      contributions: verifiedContributions,
      lastUpdated: new Date()
    };
  }

  private getWeight(type: ContributionType): number {
    const weights = {
      [ContributionType.CODE]: 1.0,
      [ContributionType.EDUCATION]: 1.2,
      [ContributionType.MENTORING]: 1.5,
      [ContributionType.DESIGN]: 1.1,
      [ContributionType.DOCUMENTATION]: 1.0,
      [ContributionType.RESEARCH]: 1.3,
      [ContributionType.COMMUNITY]: 1.0,
      [ContributionType.TRANSLATION]: 0.9
    };
    return weights[type] || 1.0;
  }

  private determineLevel(score: number): ReputationLevel {
    if (score >= 1000) return ReputationLevel.ECOSYSTEM;
    if (score >= 500) return ReputationLevel.FOREST;
    if (score >= 200) return ReputationLevel.TREE;
    if (score >= 100) return ReputationLevel.SAPLING;
    if (score >= 50) return ReputationLevel.SPROUT;
    return ReputationLevel.SEEDLING;
  }
}
