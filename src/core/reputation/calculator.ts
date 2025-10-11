// src/core/reputation/calculator.ts
import { 
  Contribution, 
  ReputationScore, 
  ReputationLevel, 
  ContributionType,
  ReputationCalculation 
} from './types';

export class ReputationCalculator {
  private readonly multipliers: { [key in ContributionType]: number } = {
    [ContributionType.CODE]: 1.0,
    [ContributionType.REVIEW]: 0.8,
    [ContributionType.EDUCATION]: 1.2,
    [ContributionType.MENTORING]: 1.5,
    [ContributionType.DESIGN]: 0.9,
    [ContributionType.DOCUMENTATION]: 0.7,
    [ContributionType.TESTING]: 0.6,
    [ContributionType.BUG_FIX]: 0.8,
    [ContributionType.FEATURE]: 1.1
  };

  /**
   * Calculate reputation score based on contributions
   */
  public calculateReputation(contributions: Contribution[]): ReputationScore {
    const verifiedContributions = contributions.filter(c => c.verified);
    
    const baseScore = verifiedContributions.reduce((total, contribution) => {
      const multiplier = this.multipliers[contribution.type];
      return total + (contribution.value * multiplier);
    }, 0);

    const bonuses = this.calculateBonuses(verifiedContributions);
    const finalScore = Math.round(baseScore + bonuses.total);

    return {
      userId: verifiedContributions[0]?.userId || '',
      score: finalScore,
      level: this.determineLevel(finalScore),
      contributions: verifiedContributions,
      lastUpdated: new Date()
    };
  }

  /**
   * Calculate bonus points for consistency, quality, and community impact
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
   */
  private calculateConsistencyBonus(contributions: Contribution[]): number {
    if (contributions.length < 10) return 0;
    
    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    
    const recentContributions = contributions.filter(
      c => c.createdAt > thirtyDaysAgo
    );
    
    return Math.min(recentContributions.length * 2, 20);
  }

  /**
   * Bonus for high-quality contributions (verified by community)
   */
  private calculateQualityBonus(contributions: Contribution[]): number {
    const highValueContributions = contributions.filter(c => c.value >= 10);
    return Math.min(highValueContributions.length * 3, 30);
  }

  /**
   * Bonus for community-focused contributions
   */
  private calculateCommunityBonus(contributions: Contribution[]): number {
    const communityTypes = [
      ContributionType.EDUCATION,
      ContributionType.MENTORING,
      ContributionType.DOCUMENTATION
    ];
    
    const communityContributions = contributions.filter(c => 
      communityTypes.includes(c.type)
    );
    
    return Math.min(communityContributions.length * 2, 25);
  }

  /**
   * Determine reputation level based on score
   */
  private determineLevel(score: number): ReputationLevel {
    if (score >= 501) return ReputationLevel.FOREST;
    if (score >= 151) return ReputationLevel.TREE;
    if (score >= 51) return ReputationLevel.SPROUT;
    return ReputationLevel.SEEDLING;
  }

  /**
   * Get reputation calculation details for transparency
   */
  public getCalculationDetails(contributions: Contribution[]): ReputationCalculation {
    const verifiedContributions = contributions.filter(c => c.verified);
    
    const baseScore = verifiedContributions.reduce((total, contribution) => {
      const multiplier = this.multipliers[contribution.type];
      return total + (contribution.value * multiplier);
    }, 0);

    const bonuses = this.calculateBonuses(verifiedContributions);

    return {
      baseScore,
      multipliers: this.multipliers,
      bonuses: {
        consistency: bonuses.consistency,
        quality: bonuses.quality,
        community: bonuses.community
      }
    };
  }
}
