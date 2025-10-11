// src/core/reputation/types.ts
export interface User {
  id: string;
  address: string;
  name: string;
  email: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Contribution {
  id: string;
  userId: string;
  type: ContributionType;
  value: number;
  description: string;
  verified: boolean;
  createdAt: Date;
}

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

export interface ReputationScore {
  userId: string;
  score: number;
  level: ReputationLevel;
  contributions: Contribution[];
  lastUpdated: Date;
}

export enum ReputationLevel {
  SEEDLING = 'seedling',    // 0-50 points
  SPROUT = 'sprout',        // 51-150 points
  TREE = 'tree',            // 151-500 points
  FOREST = 'forest'         // 501+ points
}

export interface ReputationCalculation {
  baseScore: number;
  multipliers: {
    [key in ContributionType]: number;
  };
  bonuses: {
    consistency: number;
    quality: number;
    community: number;
  };
}
