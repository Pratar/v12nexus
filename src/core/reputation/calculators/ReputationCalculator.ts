// src/core/reputation/calculators/ReputationCalculator.ts
import {
  Contribution,
  ContributionType,
  ReputationCalculation,
  ReputationLevel,
  ReputationScore
} from '../../../shared/types';
import { BONUS_LIMITS, COMMUNITY_CONTRIBUTION_TYPES, CONTRIBUTION_WEIGHTS } from '../constants/weights';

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
  private multipliers: Record<ContributionType, number>;

  constructor(multipliers?: Record<ContributionType, number>) {
    this.multipliers = multipliers || CONTRIBUTION_WEIGHTS;
  }

  /**
   * Calculate reputation score based on contributions
   * Implements the core mathematical model from v12.tex
   * Formula: R_u(t) = Σ[i=1 to n] w_i · C_i(t) · V_i(t) · B_i(t) · Q_i(t)
   */
  public calculateReputation(contributions: Contribution[]): ReputationScore {
    const verifiedContributions = contributions.filter(c => c.verified);

    // Calculate base score using exact mathematical formula
    const baseScore = verifiedContributions.reduce((total, contribution) => {
      const weight = this.multipliers[contribution.type] || 1.0; // w_i with fallback
      const contributionValue = contribution.value; // C_i(t)
      const validationScore = contribution.validationScore; // V_i(t)
      const qualityFactor = this.calculateQualityFactor(contribution); // Q_i(t)
      const bonusMultiplier = this.calculateBonusMultiplier(contribution); // B_i(t)

      // R_u(t) = Σ w_i · C_i(t) · V_i(t) · B_i(t) · Q_i(t)
      return total + (weight * contributionValue * validationScore * bonusMultiplier * qualityFactor);
    }, 0);

    const finalScore = Math.round(baseScore);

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
   * Calculate quality factor Q_i(t) for a contribution
   * Based on contribution metadata and validation scores
   */
  private calculateQualityFactor(contribution: Contribution): number {
    // Base quality from validation score
    let qualityFactor = contribution.validationScore;

    // Additional quality factors from metadata
    if (contribution.metadata) {
      const technicalAccuracy = contribution.metadata.technicalAccuracy || 0.5;
      const codeQuality = contribution.metadata.codeQuality || 0.5;
      const documentation = contribution.metadata.documentation || 0.5;
      const innovation = contribution.metadata.innovation || 0.5;
      const communityValue = contribution.metadata.communityValue || 0.5;

      // Weighted average of quality metrics
      qualityFactor = (
        technicalAccuracy * 0.25 +
        codeQuality * 0.25 +
        documentation * 0.15 +
        innovation * 0.15 +
        communityValue * 0.20
      );
    }

    // Ensure quality factor is between 0.1 and 1.0
    return Math.max(0.1, Math.min(1.0, qualityFactor));
  }

  /**
   * Calculate bonus multiplier B_i(t) for a contribution
   * Based on contribution characteristics and community impact
   */
  private calculateBonusMultiplier(contribution: Contribution): number {
    let bonusMultiplier = 1.0;

    // High validation score bonus
    if (contribution.validationScore > 0.9) {
      bonusMultiplier += 0.2;
    } else if (contribution.validationScore > 0.8) {
      bonusMultiplier += 0.1;
    }

    // High value contribution bonus
    if (contribution.value >= 10) {
      bonusMultiplier += 0.1;
    }

    // Community contribution bonus
    if (COMMUNITY_CONTRIBUTION_TYPES.includes(contribution.type as any)) {
      bonusMultiplier += 0.15;
    }

    // Ensure bonus multiplier is between 1.0 and 2.0
    return Math.max(1.0, Math.min(2.0, bonusMultiplier));
  }

  /**
   * Calculate bonus points for consistency, quality, and community impact
   * Based on mathematical model from v12.tex
   * Note: These are now calculated per-contribution in calculateBonusMultiplier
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

    const calculationDetails = verifiedContributions.map(contribution => {
      const weight = this.multipliers[contribution.type] || 1.0; // w_i with fallback
      const contributionValue = contribution.value;
      const validationScore = contribution.validationScore;
      const qualityFactor = this.calculateQualityFactor(contribution);
      const bonusMultiplier = this.calculateBonusMultiplier(contribution);

      return {
        contribution,
        weight,
        contributionValue,
        validationScore,
        qualityFactor,
        bonusMultiplier,
        contributionScore: weight * contributionValue * validationScore * bonusMultiplier * qualityFactor
      };
    });

    const baseScore = calculationDetails.reduce((total, detail) => total + detail.contributionScore, 0);

    return {
      baseScore,
      multipliers: this.multipliers,
      bonuses: {
        consistency: 0, // Now calculated per-contribution
        quality: 0,     // Now calculated per-contribution
        community: 0    // Now calculated per-contribution
      },
      finalScore: baseScore,
      calculationDetails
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
