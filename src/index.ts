// src/index.ts
import { ReputationService } from './core/reputation/services/ReputationService';
import { ValidationService } from './core/validation/services/ValidationService';
import { SmartContractService } from './core/smart-contracts/services/SmartContractService';
import { KnowledgeService } from './core/knowledge/services/KnowledgeService';
import { GovernanceService } from './core/governance/services/GovernanceService';
import { AuthService } from './core/auth/services/AuthService';
import { ContributionType, ReputationLevel } from './shared/types';

/**
 * Main application entry point
 * Demonstrates integration of all modules per architecture documentation
 */
export class V12NexusApp {
  private reputationService: ReputationService;
  private validationService: ValidationService;
  private smartContractService: SmartContractService;
  private knowledgeService: KnowledgeService;
  private governanceService: GovernanceService;
  private authService: AuthService;

  constructor() {
    this.reputationService = new ReputationService();
    this.validationService = new ValidationService();
    this.smartContractService = new SmartContractService();
    this.knowledgeService = new KnowledgeService();
    this.governanceService = new GovernanceService();
    this.authService = new AuthService();
  }

  /**
   * Initialize the application
   */
  public async initialize(): Promise<void> {
    console.log('Initializing V12 Nexus Application...');
    
    // Initialize all services
    await this.initializeServices();
    
    console.log('V12 Nexus Application successfully initialized!');
  }

  /**
   * Process new contribution
   * Full implementation of contribution processing flow
   */
  public async processContribution(contribution: any): Promise<any> {
    console.log('Processing contribution:', contribution.id);
    
    // Step 1: Validate contribution
    const validationResult = await this.validationService.validateContribution(contribution);
    console.log('Validation result:', validationResult.status);
    
    // Step 2: Update contribution with validation score
    contribution.verified = validationResult.status === 'approved';
    contribution.validationScore = validationResult.score;
    
    // Step 3: Update reputation
    await this.reputationService.updateReputation(contribution.userId, contribution);
    const reputation = await this.reputationService.calculateReputation(contribution.userId);
    console.log('Reputation calculated:', reputation.score, reputation.level);
    
    // Step 4: Distribute rewards if approved
    if (contribution.verified) {
      const reward = await this.smartContractService.distributeReward(
        contribution.id,
        contribution.userId,
        contribution.value
      );
      console.log('Reward distributed:', reward.status);
    }
    
    return {
      contribution,
      validationResult,
      reputation,
      reward: contribution.verified ? 'distributed' : 'not_distributed'
    };
  }

  /**
   * Create knowledge content
   */
  public async createKnowledgeContent(
    title: string,
    description: string,
    type: any,
    difficulty: any,
    authorId: string,
    content: string
  ): Promise<any> {
    console.log('Creating knowledge content:', title);
    
    const knowledgeItem = await this.knowledgeService.createKnowledgeItem(
      title,
      description,
      type,
      difficulty,
      authorId,
      content
    );
    
    console.log('Knowledge content created:', knowledgeItem.id);
    return knowledgeItem;
  }

  /**
   * Create governance proposal
   */
  public async createProposal(
    title: string,
    description: string,
    type: any,
    proposerId: string
  ): Promise<any> {
    console.log('Creating governance proposal:', title);
    
    const proposal = await this.governanceService.createProposal(
      title,
      description,
      type,
      proposerId
    );
    
    console.log('Governance proposal created:', proposal.id);
    return proposal;
  }

  /**
   * Authenticate user
   */
  public async authenticateUser(credentials: any): Promise<any> {
    console.log('Authenticating user:', credentials.email || credentials.walletAddress);
    
    const session = await this.authService.authenticate(credentials);
    console.log('User authenticated:', session.userId);
    
    return session;
  }

  /**
   * Get application metrics
   */
  public getMetrics(): any {
    return {
      reputation: {
        weights: this.reputationService.getWeights()
      },
      validation: {
        // Add validation metrics
      },
      smartContracts: this.smartContractService.getMetrics(),
      knowledge: this.knowledgeService.getMetrics(),
      governance: this.governanceService.getMetrics(),
      auth: this.authService.getMetrics()
    };
  }

  /**
   * Initialize all services
   */
  private async initializeServices(): Promise<void> {
    // Initialize validation rules
    console.log('Initializing validation service...');
    
    // Initialize smart contracts
    console.log('Initializing smart contract service...');
    
    // Initialize knowledge base
    console.log('Initializing knowledge service...');
    
    // Initialize governance
    console.log('Initializing governance service...');
    
    // Initialize authentication
    console.log('Initializing auth service...');
    
    console.log('All services initialized');
  }
}

// Export for use in other modules
export * from './shared/types';
export * from './core/reputation/services/ReputationService';
export * from './core/validation/services/ValidationService';
export * from './core/smart-contracts/services/SmartContractService';
export * from './core/knowledge/services/KnowledgeService';
export * from './core/governance/services/GovernanceService';
export * from './core/auth/services/AuthService';
