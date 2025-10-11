// src/shared/types/governance.ts
import { BaseEntity } from './common';

export enum ProposalType {
  SYSTEM_UPGRADE = 'system_upgrade',
  PARAMETER_CHANGE = 'parameter_change',
  FUND_ALLOCATION = 'fund_allocation',
  POLICY_CHANGE = 'policy_change',
  MODULE_ADDITION = 'module_addition'
}

export enum ProposalStatus {
  DRAFT = 'draft',
  ACTIVE = 'active',
  PASSED = 'passed',
  REJECTED = 'rejected',
  EXECUTED = 'executed',
  EXPIRED = 'expired'
}

export enum VoteChoice {
  YES = 'yes',
  NO = 'no',
  ABSTAIN = 'abstain'
}

export interface Proposal extends BaseEntity {
  title: string;
  description: string;
  type: ProposalType;
  proposerId: string;
  status: ProposalStatus;
  votingStart: Date;
  votingEnd: Date;
  executionDeadline?: Date;
  votes: Vote[];
  threshold: number;
  quorum: number;
  metadata?: Record<string, any>;
}

export interface Vote extends BaseEntity {
  proposalId: string;
  voterId: string;
  choice: VoteChoice;
  weight: number;
  rationale?: string;
  timestamp: Date;
}

export interface GovernanceParameters extends BaseEntity {
  votingPeriod: number; // in days
  executionDelay: number; // in days
  quorumThreshold: number; // percentage
  approvalThreshold: number; // percentage
  minProposalDeposit: number;
  maxProposalDeposit: number;
}

export interface GovernanceMetrics {
  totalProposals: number;
  activeProposals: number;
  passedProposals: number;
  participationRate: number;
  averageVotingWeight: number;
  topProposers: Array<{
    proposerId: string;
    proposalCount: number;
    passRate: number;
  }>;
}

export interface Delegation extends BaseEntity {
  delegatorId: string;
  delegateId: string;
  weight: number;
  expiresAt?: Date;
  isActive: boolean;
}

export interface GovernanceRole extends BaseEntity {
  userId: string;
  role: 'member' | 'moderator' | 'admin' | 'super_admin';
  permissions: Permission[];
  grantedAt: Date;
  grantedBy: string;
  expiresAt?: Date;
}

export enum Permission {
  CREATE_PROPOSAL = 'create_proposal',
  VOTE = 'vote',
  EXECUTE_PROPOSAL = 'execute_proposal',
  MANAGE_USERS = 'manage_users',
  MANAGE_SYSTEM = 'manage_system',
  MODERATE_CONTENT = 'moderate_content',
  VIEW_ANALYTICS = 'view_analytics'
}
