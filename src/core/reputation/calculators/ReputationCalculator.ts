// src/core/reputation/calculators/ReputationCalculator.ts
import { 
  Contribution, 
  ReputationScore, 
  ReputationLevel, 
  ContributionType,
  ReputationCalculation 
} from '../../types';
import { CONTRIBUTION_WEIGHTS, BONUS_LIMITS, COMMUNITY_CONTRIBUTION_TYPES } from '../constants/weights';

/**
 * Core reputation calculation engine implementing mathematical model from v12.tex
 * 
 * Formula: R_u(t) = Σ[i=1 to n] w_i · C_i(t) · V_i(t) · B_i(t)
 * 
 * Where:
 * - R_u(t): Reputation score of user u at time t
 * - w_i: Weight for contribution type i
 * - C_i(t): Contribution value of type i
 * - V_i(t): Validation score for contribution i (0-1)
 * - B_i(t): Bonus multiplier for contribution i
 */
export class ReputationCalculator {
  private readonly multipliers: Record<ContributionType, number>;

  constructor(multipliers?: Record<ContributionType, number>) {
    this.multipliers = multipliers || CONTRIBUTION_WEIGHTS;
  }

  /**
   * Calculate reputation score based on contributions
   * Implements the core mathematical model from v12.tex
   */
  public calculateReputation(contributions: Contribution[]): ReputationScore {
    const verifiedContributions = contributions.filter(c => c.verified);
    
    const baseScore = verifiedContributions.reduce((total, contribution) => {
      const multiplier = this.multipliers[contribution.type];
      return total + (contribution.value * multiplier * contribution.validationScore);
    }, 0);

    const bonuses = this.calculateBonuses(verifiedContributions);
    const finalScore = Math.round(baseScore + bonuses.total);

    return {
      userId: verifiedContributions[0]?.userId || '',
      score: finalScore,
      level: this.determineLevel(finalScore),
      contributions: verifiedContributions,
      lastUpdated: new Date(),
      id: '',
      createdAt: new Date(),
      updatedAt: new Date()
    };
  }

  /**
   * Calculate bonus points for consistency, quality, and community impact
   * Based on mathematical model from v12.tex
   */
  private calculateBonuses(contributions: Contribution[]): {
    consistency: number;
    quality: number;
    community: number;
    total: number;
  } {
    const consistency = this.calculateConsistencyBonus(contributions);
    const quality = this.calculateQualityBonus(contributions);
    const community = this.calculateCommunityBonus(contributions);

    return {
      consistency,
      quality,
      community,
      total: consistency + quality + community
    };
  }

  /**
   * Bonus for consistent contributions over time
   * B_consistency(t) = min(C_recent / C_threshold, B_max)
   */
  private calculateConsistencyBonus(contributions: Contribution[]): number {
    if (contributions.length < 10) return 0;
    
    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    
    const recentContributions = contributions.filter(
      c => c.createdAt > thirtyDaysAgo
    );
    
    return Math.min(recentContributions.length * 2, BONUS_LIMITS.CONSISTENCY_MAX);
  }

  /**
   * Bonus for high-quality contributions (verified by community)
   * B_quality(t) = min(Q_high / Q_threshold, B_max)
   */
  private calculateQualityBonus(contributions: Contribution[]): number {
    const highValueContributions = contributions.filter(c => c.value >= 10);
    return Math.min(highValueContributions.length * 3, BONUS_LIMITS.QUALITY_MAX);
  }

  /**
   * Bonus for community-focused contributions
   * B_community(t) = min(C_community / C_threshold, B_max)
   */
  private calculateCommunityBonus(contributions: Contribution[]): number {
    const communityContributions = contributions.filter(c => 
      COMMUNITY_CONTRIBUTION_TYPES.includes(c.type as any)
    );
    
    return Math.min(communityContributions.length * 2, BONUS_LIMITS.COMMUNITY_MAX);
  }

  /**
   * Determine reputation level based on score
   * Based on thresholds defined in constants
   */
  private determineLevel(score: number): ReputationLevel {
    if (score >= 501) return ReputationLevel.FOREST;
    if (score >= 151) return ReputationLevel.TREE;
    if (score >= 51) return ReputationLevel.SPROUT;
    return ReputationLevel.SEEDLING;
  }

  /**
   * Get reputation calculation details for transparency
   * Returns detailed breakdown of the calculation process
   */
  public getCalculationDetails(contributions: Contribution[]): ReputationCalculation {
    const verifiedContributions = contributions.filter(c => c.verified);
    
    const baseScore = verifiedContributions.reduce((total, contribution) => {
      const multiplier = this.multipliers[contribution.type];
      return total + (contribution.value * multiplier * contribution.validationScore);
    }, 0);

    const bonuses = this.calculateBonuses(verifiedContributions);

    return {
      baseScore,
      multipliers: this.multipliers,
      bonuses: {
        consistency: bonuses.consistency,
        quality: bonuses.quality,
        community: bonuses.community
      },
      finalScore: baseScore + bonuses.total
    };
  }

  /**
   * Update contribution weights (requires governance approval)
   */
  public updateWeights(newWeights: Record<ContributionType, number>): void {
    // Validate weights are within acceptable range
    Object.values(newWeights).forEach(weight => {
      if (weight < 0 || weight > 2.0) {
        throw new Error('Weight must be between 0 and 2.0');
      }
    });

    this.multipliers = { ...this.multipliers, ...newWeights };
  }

  /**
   * Get current contribution weights
   */
  public getWeights(): Record<ContributionType, number> {
    return { ...this.multipliers };
  }
}
