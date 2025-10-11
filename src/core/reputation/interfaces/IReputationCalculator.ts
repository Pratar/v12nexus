// src/core/reputation/interfaces/IReputationCalculator.ts
// Reputation calculator interface
// MKK/GIOS methodology implementation

import { Contribution, ReputationScore } from '../../../shared/types';

export interface IReputationCalculator {
  calculateReputation(contributions: Contribution[]): ReputationScore;
}
