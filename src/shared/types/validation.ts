// src/shared/types/validation.ts
import { BaseEntity } from './common';

export enum ValidationLevel {
  AUTOMATIC = 'automatic',
  PEER_REVIEW = 'peer_review',
  EXPERT = 'expert'
}

export enum ValidationStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  NEEDS_REVISION = 'needs_revision'
}

export interface ValidationRule extends BaseEntity {
  name: string;
  description: string;
  level: ValidationLevel;
  criteria: ValidationCriteria[];
  weight: number;
  isActive: boolean;
}

export interface ValidationCriteria {
  field: string;
  operator: 'equals' | 'greater_than' | 'less_than' | 'contains' | 'regex';
  value: any;
  message: string;
}

export interface ValidationResult extends BaseEntity {
  contributionId: string;
  validatorId: string;
  level: ValidationLevel;
  status: ValidationStatus;
  score: number;
  feedback: string;
  criteriaResults: CriteriaResult[];
  metadata?: Record<string, any>;
}

export interface CriteriaResult {
  criteriaId: string;
  passed: boolean;
  actualValue: any;
  expectedValue: any;
  message: string;
}

export interface ValidationRequest extends BaseEntity {
  contributionId: string;
  requestedLevel: ValidationLevel;
  priority: 'low' | 'medium' | 'high' | 'critical';
  assignedValidator?: string;
  deadline?: Date;
}

export interface ValidationMetrics {
  totalValidations: number;
  approvalRate: number;
  averageScore: number;
  levelDistribution: Record<ValidationLevel, number>;
  topValidators: Array<{
    validatorId: string;
    validationsCount: number;
    averageScore: number;
  }>;
}

export interface ValidatorProfile extends BaseEntity {
  userId: string;
  level: ValidationLevel;
  specializations: string[];
  isActive: boolean;
  validationCount: number;
  averageScore: number;
  reliabilityScore: number;
}
