# Reputation Module - Technical Specification

> **Module:** `src/core/reputation/`  
> **Version:** 1.0.0  
> **Status:** Implemented (Core), In Progress (Advanced Features)  
> **Mathematical Model:** Based on v12.tex equations 1-5

## 🎯 Module Overview

The Reputation Module is the core algorithmic engine of Project v12 Nexus, responsible for calculating, managing, and tracking user reputation scores based on verified contributions. It implements the mathematical model defined in the white paper with >95% accuracy and >90% fairness.

## 📐 Mathematical Foundation

### Core Reputation Equation
```
R_u(t) = Σ[i=1 to n] w_i · C_i(t) · V_i(t) · B_i(t)
```

**Where:**
- `R_u(t)`: Reputation score of user u at time t
- `w_i`: Weight for contribution type i
- `C_i(t)`: Contribution value of type i
- `V_i(t)`: Validation score for contribution i (0-1)
- `B_i(t)`: Bonus multiplier for contribution i

### Contribution Type Weights
```typescript
const CONTRIBUTION_WEIGHTS = {
  CODE: 1.0,           // Base coding contributions
  REVIEW: 0.8,         // Code reviews and feedback
  EDUCATION: 1.2,      // Educational content creation
  MENTORING: 1.5,      // Mentoring and guidance
  DESIGN: 0.9,         // UI/UX design work
  DOCUMENTATION: 0.7,  // Documentation writing
  TESTING: 0.6,        // Testing and QA
  BUG_FIX: 0.8,        // Bug fixes
  FEATURE: 1.1         // New feature development
};
```

### Bonus Calculation
```
B_total(t) = B_consistency(t) + B_quality(t) + B_community(t)

B_consistency(t) = min(C_recent / C_threshold, B_max)
B_quality(t) = min(Q_high / Q_threshold, B_max)
B_community(t) = min(C_community / C_threshold, B_max)
```

**Maximum Bonus Limits:**
- Consistency: 20 points
- Quality: 30 points
- Community: 25 points

## 🏗️ Architecture

### Component Diagram
```
┌──────────────────────────────────────────────────────────┐
│            Reputation Module                              │
│                                                           │
│  ┌─────────────────┐  ┌─────────────────┐              │
│  │ Reputation      │  │ Contribution    │              │
│  │ Calculator      │  │ Weight Manager  │              │
│  └────────┬────────┘  └────────┬────────┘              │
│           │                     │                        │
│           └──────────┬──────────┘                        │
│                      ▼                                    │
│           ┌─────────────────┐                           │
│           │ Bonus           │                           │
│           │ Calculator      │                           │
│           └────────┬────────┘                           │
│                    │                                      │
│           ┌────────▼────────┐                           │
│           │ Reputation      │                           │
│           │ Level Manager   │                           │
│           └────────┬────────┘                           │
│                    │                                      │
│           ┌────────▼────────┐                           │
│           │ Reputation      │                           │
│           │ Repository      │                           │
│           └─────────────────┘                           │
└──────────────────────────────────────────────────────────┘
```

## 📦 Core Components

### 1. ReputationCalculator

**Responsibility:** Core reputation calculation engine implementing the mathematical model.

**Location:** `src/core/reputation/calculators/ReputationCalculator.ts`

**Interface:**
```typescript
interface IReputationCalculator {
  /**
   * Calculate reputation score based on contributions
   * @param contributions - Array of verified contributions
   * @returns Calculated reputation score
   */
  calculateReputation(contributions: Contribution[]): ReputationScore;
  
  /**
   * Get calculation details for transparency
   * @param contributions - Array of verified contributions
   * @returns Detailed calculation breakdown
   */
  getCalculationDetails(contributions: Contribution[]): ReputationCalculation;
  
  /**
   * Determine reputation level based on score
   * @param score - Reputation score
   * @returns Reputation level (Seedling, Sprout, Tree, Forest)
   */
  determineLevel(score: number): ReputationLevel;
}
```

**Implementation:**
```typescript
export class ReputationCalculator implements IReputationCalculator {
  private readonly multipliers: Record<ContributionType, number>;
  
  constructor(multipliers?: Record<ContributionType, number>) {
    this.multipliers = multipliers || CONTRIBUTION_WEIGHTS;
  }
  
  public calculateReputation(contributions: Contribution[]): ReputationScore {
    const verifiedContributions = contributions.filter(c => c.verified);
    
    const baseScore = verifiedContributions.reduce((total, contribution) => {
      const multiplier = this.multipliers[contribution.type];
      return total + (contribution.value * multiplier);
    }, 0);
    
    const bonuses = this.calculateBonuses(verifiedContributions);
    const finalScore = Math.round(baseScore + bonuses.total);
    
    return {
      userId: verifiedContributions[0]?.userId || '',
      score: finalScore,
      level: this.determineLevel(finalScore),
      contributions: verifiedContributions,
      lastUpdated: new Date()
    };
  }
  
  private calculateBonuses(contributions: Contribution[]) {
    return {
      consistency: this.calculateConsistencyBonus(contributions),
      quality: this.calculateQualityBonus(contributions),
      community: this.calculateCommunityBonus(contributions),
      get total() {
        return this.consistency + this.quality + this.community;
      }
    };
  }
}
```

### 2. ContributionWeightManager

**Responsibility:** Manage contribution type weights with dynamic adjustment capabilities.

**Location:** `src/core/reputation/managers/ContributionWeightManager.ts`

**Interface:**
```typescript
interface IContributionWeightManager {
  /**
   * Get weight for contribution type
   * @param type - Contribution type
   * @returns Weight value (0-2.0)
   */
  getWeight(type: ContributionType): number;
  
  /**
   * Update weight for contribution type
   * @param type - Contribution type
   * @param weight - New weight value
   * @requires Governance approval for changes
   */
  updateWeight(type: ContributionType, weight: number): Promise<void>;
  
  /**
   * Get all weights
   * @returns Record of all contribution weights
   */
  getAllWeights(): Record<ContributionType, number>;
}
```

**Implementation:**
```typescript
export class ContributionWeightManager implements IContributionWeightManager {
  private weights: Map<ContributionType, number>;
  
  constructor(
    private readonly repository: IWeightRepository,
    private readonly governance: IGovernanceService
  ) {
    this.weights = new Map(Object.entries(CONTRIBUTION_WEIGHTS));
  }
  
  public getWeight(type: ContributionType): number {
    return this.weights.get(type) || 1.0;
  }
  
  public async updateWeight(
    type: ContributionType,
    weight: number
  ): Promise<void> {
    // Validate weight range
    if (weight < 0 || weight > 2.0) {
      throw new Error('Weight must be between 0 and 2.0');
    }
    
    // Require governance approval
    const approved = await this.governance.isApproved(
      'UPDATE_WEIGHT',
      { type, weight }
    );
    
    if (!approved) {
      throw new Error('Weight update requires governance approval');
    }
    
    this.weights.set(type, weight);
    await this.repository.saveWeight(type, weight);
  }
}
```

### 3. BonusCalculator

**Responsibility:** Calculate consistency, quality, and community bonuses.

**Location:** `src/core/reputation/calculators/BonusCalculator.ts`

**Interface:**
```typescript
interface IBonusCalculator {
  /**
   * Calculate consistency bonus for regular contributions
   * @param contributions - User contributions
   * @returns Consistency bonus (0-20)
   */
  calculateConsistencyBonus(contributions: Contribution[]): number;
  
  /**
   * Calculate quality bonus for high-value contributions
   * @param contributions - User contributions
   * @returns Quality bonus (0-30)
   */
  calculateQualityBonus(contributions: Contribution[]): number;
  
  /**
   * Calculate community bonus for community-focused work
   * @param contributions - User contributions
   * @returns Community bonus (0-25)
   */
  calculateCommunityBonus(contributions: Contribution[]): number;
}
```

**Implementation:**
```typescript
export class BonusCalculator implements IBonusCalculator {
  private readonly CONSISTENCY_MAX = 20;
  private readonly QUALITY_MAX = 30;
  private readonly COMMUNITY_MAX = 25;
  
  public calculateConsistencyBonus(contributions: Contribution[]): number {
    if (contributions.length < 10) return 0;
    
    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    
    const recentContributions = contributions.filter(
      c => c.createdAt > thirtyDaysAgo
    );
    
    return Math.min(recentContributions.length * 2, this.CONSISTENCY_MAX);
  }
  
  public calculateQualityBonus(contributions: Contribution[]): number {
    const highValueContributions = contributions.filter(
      c => c.value >= 10
    );
    
    return Math.min(highValueContributions.length * 3, this.QUALITY_MAX);
  }
  
  public calculateCommunityBonus(contributions: Contribution[]): number {
    const communityTypes = [
      ContributionType.EDUCATION,
      ContributionType.MENTORING,
      ContributionType.DOCUMENTATION
    ];
    
    const communityContributions = contributions.filter(
      c => communityTypes.includes(c.type)
    );
    
    return Math.min(communityContributions.length * 2, this.COMMUNITY_MAX);
  }
}
```

### 4. ReputationLevelManager

**Responsibility:** Determine and manage reputation levels with associated privileges.

**Location:** `src/core/reputation/managers/ReputationLevelManager.ts`

**Interface:**
```typescript
interface IReputationLevelManager {
  /**
   * Determine reputation level based on score
   * @param score - Reputation score
   * @returns Reputation level
   */
  determineLevel(score: number): ReputationLevel;
  
  /**
   * Get level benefits and privileges
   * @param level - Reputation level
   * @returns Level benefits
   */
  getLevelBenefits(level: ReputationLevel): LevelBenefits;
  
  /**
   * Check if user has privilege
   * @param userId - User ID
   * @param privilege - Privilege to check
   * @returns True if user has privilege
   */
  hasPrivilege(userId: string, privilege: Privilege): Promise<boolean>;
}
```

**Level Thresholds:**
```typescript
enum ReputationLevel {
  SEEDLING = 'seedling',    // 0-50 points
  SPROUT = 'sprout',        // 51-150 points
  TREE = 'tree',            // 151-500 points
  FOREST = 'forest'         // 501+ points
}

const LEVEL_THRESHOLDS = {
  [ReputationLevel.SEEDLING]: { min: 0, max: 50 },
  [ReputationLevel.SPROUT]: { min: 51, max: 150 },
  [ReputationLevel.TREE]: { min: 151, max: 500 },
  [ReputationLevel.FOREST]: { min: 501, max: Infinity }
};

const LEVEL_PRIVILEGES = {
  [ReputationLevel.SEEDLING]: ['SUBMIT_CONTRIBUTION'],
  [ReputationLevel.SPROUT]: ['SUBMIT_CONTRIBUTION', 'PEER_REVIEW'],
  [ReputationLevel.TREE]: ['SUBMIT_CONTRIBUTION', 'PEER_REVIEW', 'EXPERT_VALIDATION'],
  [ReputationLevel.FOREST]: ['SUBMIT_CONTRIBUTION', 'PEER_REVIEW', 'EXPERT_VALIDATION', 'GOVERNANCE']
};
```

## 🔄 Data Flow

### Reputation Update Flow
```
1. New contribution validated
   ↓
2. Fetch user's contribution history from repository
   ↓
3. Filter verified contributions
   ↓
4. Apply contribution type weights
   ↓
5. Calculate base score
   ↓
6. Calculate bonus multipliers
   ↓
7. Aggregate final reputation score
   ↓
8. Determine reputation level
   ↓
9. Update database and cache
   ↓
10. Emit reputation update event
   ↓
11. Notify user and update UI
```

## 📊 Quality Metrics

### Performance Requirements
- **Calculation time**: <50ms for <1000 contributions
- **Cache hit rate**: >90%
- **Database query time**: <20ms

### Accuracy Requirements
- **Calculation precision**: >95%
- **Fairness score**: >90%
- **Consistency**: >98% across re-calculations

### Scalability Requirements
- **Concurrent calculations**: >100/second
- **Users supported**: >100,000
- **Contributions per user**: >10,000

## 🧪 Testing Strategy

### Unit Tests
```typescript
describe('ReputationCalculator', () => {
  it('should calculate reputation correctly', () => {
    const contributions = [
      { type: 'CODE', value: 10, verified: true },
      { type: 'REVIEW', value: 5, verified: true }
    ];
    
    const score = calculator.calculateReputation(contributions);
    expect(score.score).toBe(14); // 10*1.0 + 5*0.8 = 14
  });
  
  it('should apply bonus multipliers', () => {
    const contributions = createManyContributions(15, 'CODE', 10);
    const score = calculator.calculateReputation(contributions);
    expect(score.score).toBeGreaterThan(150); // Base + bonuses
  });
});
```

### Integration Tests
```typescript
describe('Reputation Module Integration', () => {
  it('should update reputation on new contribution', async () => {
    const contribution = await createContribution(userId, 'CODE', 10);
    await validationModule.validate(contribution);
    
    const reputation = await reputationModule.getReputation(userId);
    expect(reputation.score).toBeGreaterThan(0);
  });
});
```

### Performance Tests
```typescript
describe('Reputation Performance', () => {
  it('should calculate 1000 contributions in <50ms', () => {
    const contributions = createManyContributions(1000);
    const start = Date.now();
    calculator.calculateReputation(contributions);
    const duration = Date.now() - start;
    expect(duration).toBeLessThan(50);
  });
});
```

## 📁 Module Structure

```
src/core/reputation/
├── calculators/
│   ├── ReputationCalculator.ts
│   ├── BonusCalculator.ts
│   └── index.ts
├── managers/
│   ├── ContributionWeightManager.ts
│   ├── ReputationLevelManager.ts
│   └── index.ts
├── services/
│   ├── ReputationService.ts
│   ├── ReputationEventEmitter.ts
│   └── index.ts
├── repositories/
│   ├── ReputationRepository.ts
│   ├── ContributionRepository.ts
│   └── index.ts
├── types/
│   ├── Contribution.ts
│   ├── ReputationScore.ts
│   ├── ReputationLevel.ts
│   └── index.ts
├── constants/
│   ├── weights.ts
│   ├── levels.ts
│   └── index.ts
├── utils/
│   ├── validators.ts
│   ├── formatters.ts
│   └── index.ts
└── tests/
    ├── unit/
    ├── integration/
    └── performance/
```

## 🔗 Dependencies

### Internal Dependencies
- **Validation Module**: For contribution verification status
- **Auth Module**: For user authentication
- **Event Bus**: For reputation update events

### External Dependencies
- **PostgreSQL**: Primary data store
- **Redis**: Caching layer
- **TypeScript**: Type safety
- **Jest**: Testing framework

## 🚀 Implementation Roadmap

### Phase 1: Core Calculation (Completed)
- [x] Basic reputation calculator
- [x] Contribution type weights
- [x] Reputation level determination
- [x] Unit tests

### Phase 2: Advanced Features (In Progress)
- [ ] Bonus calculation system
- [ ] Dynamic weight management
- [ ] Privilege system
- [ ] Integration tests

### Phase 3: Optimization (Planned)
- [ ] Caching strategy
- [ ] Batch calculations
- [ ] Performance optimization
- [ ] Load testing

### Phase 4: Governance Integration (Planned)
- [ ] Community-driven weight updates
- [ ] Reputation-based voting
- [ ] Dispute resolution
- [ ] Audit system

## 📚 References

- **Mathematical Model**: `docs/v12.tex` (Equations 1-5)
- **GIOS Framework**: `docs/gios.tex` (Section 3)
- **Architecture**: `docs/ARCHITECTURE.md`
- **API Documentation**: `docs/api/reputation.md`

---

**Next Steps:**
1. Complete bonus calculation implementation
2. Add privilege management system
3. Implement caching strategy
4. Conduct load testing
5. Integrate with governance module
