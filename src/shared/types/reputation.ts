// src/shared/types/reputation.ts
import { BaseEntity } from './common';

export enum ContributionType {
  CODE = 'code',
  REVIEW = 'review',
  EDUCATION = 'education',
  MENTORING = 'mentoring',
  DESIGN = 'design',
  DOCUMENTATION = 'documentation',
  TESTING = 'testing',
  BUG_FIX = 'bug_fix',
  FEATURE = 'feature'
}

export enum ReputationLevel {
  SEEDLING = 'seedling',    // 0-50 points
  SPROUT = 'sprout',        // 51-150 points
  TREE = 'tree',            // 151-500 points
  FOREST = 'forest'         // 501+ points
}

export interface Contribution extends BaseEntity {
  userId: string;
  type: ContributionType;
  value: number;
  description: string;
  verified: boolean;
  validationScore: number;
  metadata?: Record<string, any>;
}

export interface ReputationScore extends BaseEntity {
  userId: string;
  score: number;
  level: ReputationLevel;
  contributions: Contribution[];
  lastUpdated: Date;
}

export interface ReputationCalculation {
  baseScore: number;
  multipliers: Record<ContributionType, number>;
  bonuses: {
    consistency: number;
    quality: number;
    community: number;
  };
  finalScore: number;
  calculationDetails?: Array<{
    contribution: Contribution;
    weight: number;
    contributionValue: number;
    validationScore: number;
    qualityFactor: number;
    bonusMultiplier: number;
    contributionScore: number;
  }>;
}

export interface ReputationHistory extends BaseEntity {
  userId: string;
  oldScore: number;
  newScore: number;
  change: number;
  reason: string;
  contributionId?: string;
}

export interface LevelBenefits {
  level: ReputationLevel;
  privileges: Privilege[];
  requirements: {
    minScore: number;
    maxScore: number;
  };
}

export enum Privilege {
  SUBMIT_CONTRIBUTION = 'submit_contribution',
  PEER_REVIEW = 'peer_review',
  EXPERT_VALIDATION = 'expert_validation',
  GOVERNANCE = 'governance',
  CREATE_COURSES = 'create_courses',
  MANAGE_CONTENT = 'manage_content'
}

export interface ReputationUpdate {
  userId: string;
  oldScore: number;
  newScore: number;
  level: ReputationLevel;
  timestamp: Date;
}

export interface ReputationMetrics {
  totalUsers: number;
  averageScore: number;
  levelDistribution: Record<ReputationLevel, number>;
  topContributors: Array<{
    userId: string;
    score: number;
    level: ReputationLevel;
  }>;
}
