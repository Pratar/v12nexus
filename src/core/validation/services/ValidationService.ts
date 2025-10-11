// src/core/validation/services/ValidationService.ts
import { 
  ValidationRule, 
  ValidationResult, 
  ValidationRequest, 
  ValidationLevel,
  ValidationStatus,
  CriteriaResult,
  ValidatorProfile
} from '../../types';
import { Contribution } from '../../types';

/**
 * Multi-level validation service implementing validation hierarchy from v12.tex
 * 
 * Validation Levels:
 * 1. Automatic: Basic checks and automated validation
 * 2. Peer Review: Community member validation
 * 3. Expert: Specialized expert validation
 */
export class ValidationService {
  private rules: Map<string, ValidationRule> = new Map();
  private validators: Map<string, ValidatorProfile> = new Map();

  constructor() {
    this.initializeDefaultRules();
  }

  /**
   * Validate a contribution through the multi-level validation system
   */
  public async validateContribution(
    contribution: Contribution,
    requestedLevel: ValidationLevel = ValidationLevel.AUTOMATIC
  ): Promise<ValidationResult> {
    const validationRequest = await this.createValidationRequest(
      contribution.id,
      requestedLevel
    );

    switch (requestedLevel) {
      case ValidationLevel.AUTOMATIC:
        return this.performAutomaticValidation(contribution);
      
      case ValidationLevel.PEER_REVIEW:
        return this.performPeerReviewValidation(contribution, validationRequest);
      
      case ValidationLevel.EXPERT:
        return this.performExpertValidation(contribution, validationRequest);
      
      default:
        throw new Error(`Unknown validation level: ${requestedLevel}`);
    }
  }

  /**
   * Perform automatic validation using predefined rules
   */
  private async performAutomaticValidation(contribution: Contribution): Promise<ValidationResult> {
    const applicableRules = Array.from(this.rules.values())
      .filter(rule => rule.level === ValidationLevel.AUTOMATIC && rule.isActive);

    const criteriaResults: CriteriaResult[] = [];
    let totalScore = 0;
    let passedRules = 0;

    for (const rule of applicableRules) {
      const result = this.evaluateRule(rule, contribution);
      criteriaResults.push(...result.criteriaResults);
      
      if (result.passed) {
        totalScore += rule.weight;
        passedRules++;
      }
    }

    const finalScore = passedRules > 0 ? totalScore / passedRules : 0;
    const status = finalScore >= 0.7 ? ValidationStatus.APPROVED : ValidationStatus.REJECTED;

    return {
      id: '',
      contributionId: contribution.id,
      validatorId: 'system',
      level: ValidationLevel.AUTOMATIC,
      status,
      score: finalScore,
      feedback: this.generateFeedback(criteriaResults, finalScore),
      criteriaResults,
      createdAt: new Date(),
      updatedAt: new Date()
    };
  }

  /**
   * Perform peer review validation
   */
  private async performPeerReviewValidation(
    contribution: Contribution,
    request: ValidationRequest
  ): Promise<ValidationResult> {
    // First perform automatic validation
    const automaticResult = await this.performAutomaticValidation(contribution);
    
    if (automaticResult.status === ValidationStatus.REJECTED) {
      return automaticResult;
    }

    // Assign peer reviewer
    const peerReviewer = await this.assignPeerReviewer(contribution);
    
    if (!peerReviewer) {
      throw new Error('No available peer reviewers');
    }

    // Perform peer review
    const peerResult = await this.performPeerReview(contribution, peerReviewer);
    
    // Combine results
    const combinedScore = (automaticResult.score + peerResult.score) / 2;
    const status = combinedScore >= 0.8 ? ValidationStatus.APPROVED : 
                   combinedScore >= 0.6 ? ValidationStatus.NEEDS_REVISION : 
                   ValidationStatus.REJECTED;

    return {
      id: '',
      contributionId: contribution.id,
      validatorId: peerReviewer.userId,
      level: ValidationLevel.PEER_REVIEW,
      status,
      score: combinedScore,
      feedback: `${automaticResult.feedback}\n\nPeer Review: ${peerResult.feedback}`,
      criteriaResults: [...automaticResult.criteriaResults, ...peerResult.criteriaResults],
      createdAt: new Date(),
      updatedAt: new Date()
    };
  }

  /**
   * Perform expert validation
   */
  private async performExpertValidation(
    contribution: Contribution,
    request: ValidationRequest
  ): Promise<ValidationResult> {
    // First perform peer review
    const peerResult = await this.performPeerReviewValidation(contribution, request);
    
    if (peerResult.status === ValidationStatus.REJECTED) {
      return peerResult;
    }

    // Assign expert validator
    const expertValidator = await this.assignExpertValidator(contribution);
    
    if (!expertValidator) {
      throw new Error('No available expert validators');
    }

    // Perform expert validation
    const expertResult = await this.performExpertReview(contribution, expertValidator);
    
    // Combine all results
    const combinedScore = (peerResult.score + expertResult.score) / 2;
    const status = combinedScore >= 0.9 ? ValidationStatus.APPROVED : 
                   combinedScore >= 0.7 ? ValidationStatus.NEEDS_REVISION : 
                   ValidationStatus.REJECTED;

    return {
      id: '',
      contributionId: contribution.id,
      validatorId: expertValidator.userId,
      level: ValidationLevel.EXPERT,
      status,
      score: combinedScore,
      feedback: `${peerResult.feedback}\n\nExpert Review: ${expertResult.feedback}`,
      criteriaResults: [...peerResult.criteriaResults, ...expertResult.criteriaResults],
      createdAt: new Date(),
      updatedAt: new Date()
    };
  }

  /**
   * Evaluate a validation rule against a contribution
   */
  private evaluateRule(rule: ValidationRule, contribution: Contribution): {
    passed: boolean;
    criteriaResults: CriteriaResult[];
  } {
    const criteriaResults: CriteriaResult[] = [];
    let passedCriteria = 0;

    for (const criteria of rule.criteria) {
      const actualValue = this.getFieldValue(contribution, criteria.field);
      const passed = this.evaluateCriteria(criteria, actualValue);
      
      criteriaResults.push({
        criteriaId: criteria.field,
        passed,
        actualValue,
        expectedValue: criteria.value,
        message: criteria.message
      });

      if (passed) {
        passedCriteria++;
      }
    }

    const passed = passedCriteria === rule.criteria.length;
    
    return {
      passed,
      criteriaResults
    };
  }

  /**
   * Evaluate a single criteria
   */
  private evaluateCriteria(criteria: any, actualValue: any): boolean {
    switch (criteria.operator) {
      case 'equals':
        return actualValue === criteria.value;
      case 'greater_than':
        return actualValue > criteria.value;
      case 'less_than':
        return actualValue < criteria.value;
      case 'contains':
        return String(actualValue).includes(String(criteria.value));
      case 'regex':
        return new RegExp(criteria.value).test(String(actualValue));
      default:
        return false;
    }
  }

  /**
   * Get field value from contribution object
   */
  private getFieldValue(contribution: Contribution, field: string): any {
    const fields = field.split('.');
    let value: any = contribution;
    
    for (const f of fields) {
      value = value?.[f];
    }
    
    return value;
  }

  /**
   * Generate feedback based on validation results
   */
  private generateFeedback(criteriaResults: CriteriaResult[], score: number): string {
    const failedCriteria = criteriaResults.filter(c => !c.passed);
    
    if (failedCriteria.length === 0) {
      return `Validation passed with score: ${score.toFixed(2)}`;
    }

    const feedback = failedCriteria.map(c => 
      `- ${c.message} (Expected: ${c.expectedValue}, Actual: ${c.actualValue})`
    ).join('\n');

    return `Validation issues found:\n${feedback}\n\nScore: ${score.toFixed(2)}`;
  }

  /**
   * Assign a peer reviewer for the contribution
   */
  private async assignPeerReviewer(contribution: Contribution): Promise<ValidatorProfile | null> {
    const peerReviewers = Array.from(this.validators.values())
      .filter(v => v.level === ValidationLevel.PEER_REVIEW && v.isActive)
      .sort((a, b) => b.reliabilityScore - a.reliabilityScore);

    return peerReviewers[0] || null;
  }

  /**
   * Assign an expert validator for the contribution
   */
  private async assignExpertValidator(contribution: Contribution): Promise<ValidatorProfile | null> {
    const expertValidators = Array.from(this.validators.values())
      .filter(v => v.level === ValidationLevel.EXPERT && v.isActive)
      .sort((a, b) => b.reliabilityScore - a.reliabilityScore);

    return expertValidators[0] || null;
  }

  /**
   * Perform peer review (simplified implementation)
   */
  private async performPeerReview(
    contribution: Contribution,
    reviewer: ValidatorProfile
  ): Promise<ValidationResult> {
    // Simplified peer review logic
    const score = Math.random() * 0.3 + 0.7; // Random score between 0.7-1.0
    
    return {
      id: '',
      contributionId: contribution.id,
      validatorId: reviewer.userId,
      level: ValidationLevel.PEER_REVIEW,
      status: score >= 0.8 ? ValidationStatus.APPROVED : ValidationStatus.NEEDS_REVISION,
      score,
      feedback: `Peer review completed by ${reviewer.userId}`,
      criteriaResults: [],
      createdAt: new Date(),
      updatedAt: new Date()
    };
  }

  /**
   * Perform expert review (simplified implementation)
   */
  private async performExpertReview(
    contribution: Contribution,
    expert: ValidatorProfile
  ): Promise<ValidationResult> {
    // Simplified expert review logic
    const score = Math.random() * 0.2 + 0.8; // Random score between 0.8-1.0
    
    return {
      id: '',
      contributionId: contribution.id,
      validatorId: expert.userId,
      level: ValidationLevel.EXPERT,
      status: score >= 0.9 ? ValidationStatus.APPROVED : ValidationStatus.NEEDS_REVISION,
      score,
      feedback: `Expert review completed by ${expert.userId}`,
      criteriaResults: [],
      createdAt: new Date(),
      updatedAt: new Date()
    };
  }

  /**
   * Create validation request
   */
  private async createValidationRequest(
    contributionId: string,
    level: ValidationLevel
  ): Promise<ValidationRequest> {
    return {
      id: '',
      contributionId,
      requestedLevel: level,
      priority: 'medium',
      createdAt: new Date(),
      updatedAt: new Date()
    };
  }

  /**
   * Initialize default validation rules
   */
  private initializeDefaultRules(): void {
    const defaultRules: ValidationRule[] = [
      {
        id: 'basic-completeness',
        name: 'Basic Completeness Check',
        description: 'Ensures contribution has required fields',
        level: ValidationLevel.AUTOMATIC,
        criteria: [
          {
            field: 'description',
            operator: 'greater_than',
            value: 10,
            message: 'Description must be at least 10 characters'
          },
          {
            field: 'value',
            operator: 'greater_than',
            value: 0,
            message: 'Contribution value must be positive'
          }
        ],
        weight: 1.0,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ];

    defaultRules.forEach(rule => {
      this.rules.set(rule.id, rule);
    });
  }

  /**
   * Add validation rule
   */
  public addRule(rule: ValidationRule): void {
    this.rules.set(rule.id, rule);
  }

  /**
   * Get validation rule by ID
   */
  public getRule(id: string): ValidationRule | undefined {
    return this.rules.get(id);
  }

  /**
   * Register validator
   */
  public registerValidator(validator: ValidatorProfile): void {
    this.validators.set(validator.userId, validator);
  }

  /**
   * Get validator by ID
   */
  public getValidator(id: string): ValidatorProfile | undefined {
    return this.validators.get(id);
  }
}
