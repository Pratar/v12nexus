// src/core/reputation/interfaces/IReputationCalculator.ts
// Reputation calculator interface
// MKK/GIOS methodology implementation

import { Contribution, ContributionType, ReputationScore } from '../../../shared/types';

export interface IReputationCalculator {
  calculateReputation(contributions: Contribution[]): ReputationScore;
  getWeights(): Record<ContributionType, number>;
  updateWeights?(weights: Partial<Record<ContributionType, number>>): void;
}
