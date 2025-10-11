// src/shared/types/index.ts
// Core types for V12Nexus system
// MKK/GIOS methodology implementation

export enum ContributionType {
  CODE = 'CODE',
  EDUCATION = 'EDUCATION',
  MENTORING = 'MENTORING',
  DESIGN = 'DESIGN',
  DOCUMENTATION = 'DOCUMENTATION',
  RESEARCH = 'RESEARCH',
  COMMUNITY = 'COMMUNITY',
  TRANSLATION = 'TRANSLATION'
}

export enum ReputationLevel {
  SEEDLING = 'SEEDLING',
  SPROUT = 'SPROUT',
  SAPLING = 'SAPLING',
  TREE = 'TREE',
  FOREST = 'FOREST',
  ECOSYSTEM = 'ECOSYSTEM'
}

export enum UserRole {
  USER = 'USER',
  ADMIN = 'ADMIN',
  MODERATOR = 'MODERATOR',
  VALIDATOR = 'VALIDATOR'
}

export enum ValidationStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  UNDER_REVIEW = 'UNDER_REVIEW'
}

export enum ProposalType {
  PLATFORM_UPGRADE = 'PLATFORM_UPGRADE',
  POLICY_CHANGE = 'POLICY_CHANGE',
  FEATURE_REQUEST = 'FEATURE_REQUEST',
  BUG_FIX = 'BUG_FIX'
}

export enum VoteType {
  YES = 'YES',
  NO = 'NO',
  ABSTAIN = 'ABSTAIN'
}

export enum ContractType {
  GOVERNANCE = 'GOVERNANCE',
  REWARD = 'REWARD',
  VALIDATION = 'VALIDATION'
}

export enum ContractStatus {
  DRAFT = 'DRAFT',
  DEPLOYED = 'DEPLOYED',
  ACTIVE = 'ACTIVE',
  PAUSED = 'PAUSED',
  TERMINATED = 'TERMINATED'
}

export interface Contribution {
  id: string;
  userId: string;
  type: ContributionType;
  value: number;
  description: string;
  verified: boolean;
  createdAt: Date;
  validationScore: number;
}

export interface ReputationScore {
  userId: string;
  score: number;
  level: ReputationLevel;
  contributions: Contribution[];
  lastUpdated: Date;
}

export interface ValidationRule {
  id: string;
  name: string;
  description: string;
  weight: number;
  isActive: boolean;
}

export interface ValidationResult {
  contributionId: string;
  status: ValidationStatus;
  score: number;
  rules: ValidationRule[];
  validatorId?: string;
  timestamp: Date;
}

export interface ValidationRequest {
  contributionId: string;
  level: ValidationLevel;
  rules: ValidationRule[];
}

export interface User {
  id: string;
  username: string;
  email: string;
  passwordHash: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface AuthSession {
  id: string;
  userId: string;
  token: string;
  expiresAt: Date;
  createdAt: Date;
}

export interface AuthProviderAccount {
  id: string;
  userId: string;
  provider: string;
  providerAccountId: string;
  createdAt: Date;
}

export interface Proposal {
  id: string;
  title: string;
  description: string;
  type: ProposalType;
  creatorId: string;
  status: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Vote {
  id: string;
  proposalId: string;
  userId: string;
  type: VoteType;
  weight: number;
  timestamp: Date;
}

export interface SmartContract {
  id: string;
  address: string;
  type: ContractType;
  status: ContractStatus;
  deployedAt: Date;
  updatedAt: Date;
}

export interface KnowledgeItem {
  id: string;
  title: string;
  content: string;
  type: string;
  authorId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface KnowledgeModule {
  id: string;
  name: string;
  description: string;
  items: KnowledgeItem[];
  createdAt: Date;
  updatedAt: Date;
}

export interface LearningPath {
  id: string;
  title: string;
  description: string;
  modules: KnowledgeModule[];
  difficulty: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Validator {
  userId: string;
  level: ValidationLevel;
  reliabilityScore: number;
  isActive: boolean;
}

export interface Reward {
  id: string;
  userId: string;
  amount: number;
  type: string;
  contributionId: string;
  distributedAt: Date;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
  };
}

export interface TestClient {
  registerUser(user: User): Promise<ApiResponse>;
  authenticateUser(userId: string, password: string): Promise<ApiResponse>;
  submitContribution(contribution: Contribution, token: string): Promise<ApiResponse>;
  getUserProfile(userId: string, token: string): Promise<ApiResponse>;
  createProposal(proposal: Proposal, token: string): Promise<ApiResponse>;
  voteOnProposal(proposalId: string, vote: Vote, token: string): Promise<ApiResponse>;
  getValidationStatus(contributionId: string): Promise<ApiResponse>;
  waitForValidation(contributionId: string, timeout: number): Promise<void>;
  waitForFinalValidation(contributionId: string, timeout: number): Promise<void>;
  boostUserReputation(userId: string, amount: number): Promise<void>;
}
