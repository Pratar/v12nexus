// src/core/reputation/constants/weights.ts
import { ContributionType } from '../../../shared/types';

/**
 * Contribution type weights based on mathematical model from v12.tex
 * These weights determine the relative value of different contribution types
 */
export const CONTRIBUTION_WEIGHTS: Record<ContributionType, number> = {
  [ContributionType.CODE]: 1.0,           // Base coding contributions
  [ContributionType.REVIEW]: 0.8,         // Code reviews and feedback
  [ContributionType.EDUCATION]: 1.2,     // Educational content creation
  [ContributionType.MENTORING]: 1.5,     // Mentoring and guidance
  [ContributionType.DESIGN]: 0.9,        // UI/UX design work
  [ContributionType.DOCUMENTATION]: 0.7, // Documentation writing
  [ContributionType.TESTING]: 0.6,       // Testing and QA
  [ContributionType.BUG_FIX]: 0.8,       // Bug fixes
  [ContributionType.FEATURE]: 1.1        // New feature development
};

/**
 * Maximum bonus limits to prevent gaming
 */
export const BONUS_LIMITS = {
  CONSISTENCY_MAX: 20,
  QUALITY_MAX: 30,
  COMMUNITY_MAX: 25
} as const;

/**
 * Reputation level thresholds
 */
export const LEVEL_THRESHOLDS = {
  SEEDLING: { min: 0, max: 50 },
  SPROUT: { min: 51, max: 150 },
  TREE: { min: 151, max: 500 },
  FOREST: { min: 501, max: Infinity }
} as const;

/**
 * Community-focused contribution types for community bonus
 */
export const COMMUNITY_CONTRIBUTION_TYPES = [
  ContributionType.EDUCATION,
  ContributionType.MENTORING,
  ContributionType.DOCUMENTATION
] as const;
