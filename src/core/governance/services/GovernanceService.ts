// src/core/governance/services/GovernanceService.ts
import { 
  Proposal, 
  Vote, 
  ProposalType, 
  ProposalStatus,
  VoteChoice,
  GovernanceParameters,
  GovernanceMetrics,
  Delegation,
  GovernanceRole,
  Permission
} from '../../types';

/**
 * Governance Service implementing community-driven decision making from v12.tex
 * 
 * Features:
 * - Proposal creation and management
 * - Reputation-weighted voting
 * - Decision execution
 * - Community fund management
 */
export class GovernanceService {
  private proposals: Map<string, Proposal> = new Map();
  private votes: Map<string, Vote[]> = new Map();
  private delegations: Map<string, Delegation[]> = new Map();
  private roles: Map<string, GovernanceRole[]> = new Map();
  private parameters: GovernanceParameters;

  constructor() {
    this.parameters = this.getDefaultParameters();
  }

  /**
   * Create a new governance proposal
   */
  public async createProposal(
    title: string,
    description: string,
    type: ProposalType,
    proposerId: string,
    votingDuration: number = 7 * 24 * 60 * 60 * 1000 // 7 days
  ): Promise<Proposal> {
    const now = new Date();
    const proposal: Proposal = {
      id: this.generateId(),
      title,
      description,
      type,
      proposerId,
      status: ProposalStatus.ACTIVE,
      votingStart: now,
      votingEnd: new Date(now.getTime() + votingDuration),
      votes: [],
      threshold: this.parameters.approvalThreshold,
      quorum: this.parameters.quorumThreshold,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    this.proposals.set(proposal.id, proposal);
    return proposal;
  }

  /**
   * Cast a vote on a proposal
   */
  public async castVote(
    proposalId: string,
    voterId: string,
    choice: VoteChoice,
    weight: number
  ): Promise<Vote> {
    const proposal = this.proposals.get(proposalId);
    if (!proposal) {
      throw new Error(`Proposal ${proposalId} not found`);
    }

    if (proposal.status !== ProposalStatus.ACTIVE) {
      throw new Error('Proposal is not active for voting');
    }

    const now = new Date();
    if (now > proposal.votingEnd) {
      throw new Error('Voting period has ended');
    }

    const vote: Vote = {
      id: this.generateId(),
      proposalId,
      voterId,
      choice,
      weight,
      rationale: '',
      timestamp: now,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    // Store vote
    const proposalVotes = this.votes.get(proposalId) || [];
    proposalVotes.push(vote);
    this.votes.set(proposalId, proposalVotes);

    // Update proposal votes
    proposal.votes.push(vote);
    this.proposals.set(proposalId, proposal);

    return vote;
  }

  /**
   * Execute an approved proposal
   */
  public async executeProposal(proposalId: string): Promise<void> {
    const proposal = this.proposals.get(proposalId);
    if (!proposal) {
      throw new Error(`Proposal ${proposalId} not found`);
    }

    if (proposal.status !== ProposalStatus.PASSED) {
      throw new Error('Proposal must be passed before execution');
    }

    // Execute proposal based on type
    switch (proposal.type) {
      case ProposalType.SYSTEM_UPGRADE:
        await this.executeSystemUpgrade(proposal);
        break;
      case ProposalType.PARAMETER_CHANGE:
        await this.executeParameterChange(proposal);
        break;
      case ProposalType.FUND_ALLOCATION:
        await this.executeFundAllocation(proposal);
        break;
      case ProposalType.POLICY_CHANGE:
        await this.executePolicyChange(proposal);
        break;
      case ProposalType.MODULE_ADDITION:
        await this.executeModuleAddition(proposal);
        break;
    }

    proposal.status = ProposalStatus.EXECUTED;
    this.proposals.set(proposalId, proposal);
  }

  /**
   * Get proposal results
   */
  public async getProposalResults(proposalId: string): Promise<{
    totalVotes: number;
    yesVotes: number;
    noVotes: number;
    abstainVotes: number;
    totalWeight: number;
    approvalRate: number;
    quorumMet: boolean;
  }> {
    const proposal = this.proposals.get(proposalId);
    if (!proposal) {
      throw new Error(`Proposal ${proposalId} not found`);
    }

    const votes = this.votes.get(proposalId) || [];
    const totalVotes = votes.length;
    const yesVotes = votes.filter(v => v.choice === VoteChoice.YES).length;
    const noVotes = votes.filter(v => v.choice === VoteChoice.NO).length;
    const abstainVotes = votes.filter(v => v.choice === VoteChoice.ABSTAIN).length;
    
    const totalWeight = votes.reduce((sum, v) => sum + v.weight, 0);
    const yesWeight = votes
      .filter(v => v.choice === VoteChoice.YES)
      .reduce((sum, v) => sum + v.weight, 0);
    
    const approvalRate = totalWeight > 0 ? yesWeight / totalWeight : 0;
    const quorumMet = totalWeight >= proposal.quorum;

    return {
      totalVotes,
      yesVotes,
      noVotes,
      abstainVotes,
      totalWeight,
      approvalRate,
      quorumMet
    };
  }

  /**
   * Get governance metrics
   */
  public getMetrics(): GovernanceMetrics {
    const proposals = Array.from(this.proposals.values());
    const activeProposals = proposals.filter(p => p.status === ProposalStatus.ACTIVE).length;
    const passedProposals = proposals.filter(p => p.status === ProposalStatus.PASSED).length;
    
    const totalVotes = Array.from(this.votes.values()).reduce((sum, votes) => sum + votes.length, 0);
    const participationRate = proposals.length > 0 ? totalVotes / proposals.length : 0;
    
    const averageVotingWeight = totalVotes > 0 ? 
      Array.from(this.votes.values())
        .flat()
        .reduce((sum, vote) => sum + vote.weight, 0) / totalVotes : 0;

    const topProposers = Array.from(
      proposals.reduce((map, proposal) => {
        const count = map.get(proposal.proposerId) || 0;
        map.set(proposal.proposerId, count + 1);
        return map;
      }, new Map<string, number>())
    )
      .map(([proposerId, count]) => ({
        proposerId,
        proposalCount: count,
        passRate: proposals.filter(p => p.proposerId === proposerId && p.status === ProposalStatus.PASSED).length / count
      }))
      .sort((a, b) => b.proposalCount - a.proposalCount)
      .slice(0, 10);

    return {
      totalProposals: proposals.length,
      activeProposals,
      passedProposals,
      participationRate,
      averageVotingWeight,
      topProposers
    };
  }

  /**
   * Delegate voting power
   */
  public async delegateVotingPower(
    delegatorId: string,
    delegateId: string,
    weight: number,
    expiresAt?: Date
  ): Promise<Delegation> {
    const delegation: Delegation = {
      id: this.generateId(),
      delegatorId,
      delegateId,
      weight,
      expiresAt,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const delegations = this.delegations.get(delegatorId) || [];
    delegations.push(delegation);
    this.delegations.set(delegatorId, delegations);

    return delegation;
  }

  /**
   * Assign governance role
   */
  public async assignRole(
    userId: string,
    role: 'member' | 'moderator' | 'admin' | 'super_admin',
    permissions: Permission[],
    grantedBy: string,
    expiresAt?: Date
  ): Promise<GovernanceRole> {
    const governanceRole: GovernanceRole = {
      id: this.generateId(),
      userId,
      role,
      permissions,
      grantedAt: new Date(),
      grantedBy,
      expiresAt,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const roles = this.roles.get(userId) || [];
    roles.push(governanceRole);
    this.roles.set(userId, roles);

    return governanceRole;
  }

  /**
   * Get default governance parameters
   */
  private getDefaultParameters(): GovernanceParameters {
    return {
      id: this.generateId(),
      votingPeriod: 7, // days
      executionDelay: 1, // days
      quorumThreshold: 0.2, // 20%
      approvalThreshold: 0.66, // 66%
      minProposalDeposit: 100,
      maxProposalDeposit: 10000,
      createdAt: new Date(),
      updatedAt: new Date()
    };
  }

  /**
   * Execute system upgrade proposal
   */
  private async executeSystemUpgrade(proposal: Proposal): Promise<void> {
    console.log(`Executing system upgrade proposal: ${proposal.title}`);
    // Implementation would depend on specific upgrade requirements
  }

  /**
   * Execute parameter change proposal
   */
  private async executeParameterChange(proposal: Proposal): Promise<void> {
    console.log(`Executing parameter change proposal: ${proposal.title}`);
    // Implementation would update system parameters
  }

  /**
   * Execute fund allocation proposal
   */
  private async executeFundAllocation(proposal: Proposal): Promise<void> {
    console.log(`Executing fund allocation proposal: ${proposal.title}`);
    // Implementation would allocate community funds
  }

  /**
   * Execute policy change proposal
   */
  private async executePolicyChange(proposal: Proposal): Promise<void> {
    console.log(`Executing policy change proposal: ${proposal.title}`);
    // Implementation would update system policies
  }

  /**
   * Execute module addition proposal
   */
  private async executeModuleAddition(proposal: Proposal): Promise<void> {
    console.log(`Executing module addition proposal: ${proposal.title}`);
    // Implementation would add new system modules
  }

  /**
   * Generate unique ID
   */
  private generateId(): string {
    return Math.random().toString(36).substr(2, 9);
  }
}
