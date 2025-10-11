// src/shared/types/smart-contracts.ts
import { BaseEntity } from './common';

export enum ContractType {
  REPUTATION_REWARD = 'reputation_reward',
  CONTRIBUTION_VALIDATION = 'contribution_validation',
  GOVERNANCE_VOTING = 'governance_voting',
  KNOWLEDGE_SHARING = 'knowledge_sharing',
  PEER_REVIEW = 'peer_review'
}

export enum ContractStatus {
  DRAFT = 'draft',
  DEPLOYED = 'deployed',
  ACTIVE = 'active',
  PAUSED = 'paused',
  TERMINATED = 'terminated'
}

export interface SmartContract extends BaseEntity {
  name: string;
  type: ContractType;
  status: ContractStatus;
  address: string;
  abi: any[];
  bytecode: string;
  version: string;
  deployedAt?: Date;
  gasLimit: number;
  metadata?: Record<string, any>;
}

export interface ContractExecution extends BaseEntity {
  contractId: string;
  functionName: string;
  parameters: any[];
  transactionHash: string;
  gasUsed: number;
  status: 'pending' | 'success' | 'failed';
  error?: string;
  blockNumber?: number;
}

export interface RewardDistribution extends BaseEntity {
  contributionId: string;
  userId: string;
  amount: number;
  tokenType: string;
  contractId: string;
  transactionHash?: string;
  status: 'pending' | 'completed' | 'failed';
}

export interface GovernanceProposal extends BaseEntity {
  title: string;
  description: string;
  proposerId: string;
  contractId: string;
  votingStart: Date;
  votingEnd: Date;
  status: 'active' | 'passed' | 'rejected' | 'expired';
  votes: Vote[];
  threshold: number;
}

export interface Vote extends BaseEntity {
  proposalId: string;
  voterId: string;
  choice: 'yes' | 'no' | 'abstain';
  weight: number;
  transactionHash?: string;
}

export interface ContractMetrics {
  totalContracts: number;
  activeContracts: number;
  totalExecutions: number;
  successRate: number;
  averageGasUsed: number;
  totalRewardsDistributed: number;
}

export interface ContractTemplate {
  name: string;
  type: ContractType;
  template: string;
  parameters: ContractParameter[];
  description: string;
}

export interface ContractParameter {
  name: string;
  type: string;
  required: boolean;
  description: string;
  defaultValue?: any;
}
