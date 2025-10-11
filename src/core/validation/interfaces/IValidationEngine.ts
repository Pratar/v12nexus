// src/core/validation/interfaces/IValidationEngine.ts
import { Contribution, ValidationResult, ValidationStatus, Validator } from '../../../shared/types';

/**
 * Интерфейс движка валидации
 * Реализует многоуровневую систему валидации из v12.tex
 */
export interface IValidationEngine {
  /**
   * Валидировать вклад через многоуровневую систему
   * V_i(t) = α·V_auto(t) + β·V_peer(t) + γ·V_expert(t)
   */
  validateContribution(contribution: Contribution): Promise<ValidationResult>;

  /**
   * Получить статус валидации
   */
  getValidationStatus(contributionId: string): Promise<ValidationStatus>;

  /**
   * Назначить валидаторов
   */
  assignValidators(contributionId: string): Promise<Validator[]>;

  /**
   * Получить метрики валидации
   */
  getValidationMetrics(): Promise<ValidationMetrics>;
}
