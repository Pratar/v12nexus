// src/core/reputation/interfaces/IReputationCalculator.ts
/**
 * Интерфейс калькулятора репутации
 * Реализует математическую модель из v12.tex
 */
export interface IReputationCalculator {
  /**
   * Рассчитать репутацию пользователя
   * Формула: R_u(t) = Σ[i=1 to n] w_i · C_i(t) · V_i(t) · B_i(t)
   */
  calculateReputation(userId: string): Promise<ReputationScore>;
  
  /**
   * Обновить репутацию после нового вклада
   */
  updateReputation(userId: string, contribution: Contribution): Promise<void>;
  
  /**
   * Получить историю репутации
   */
  getReputationHistory(userId: string): Promise<ReputationHistory[]>;
  
  /**
   * Получить детали расчета
   */
  getCalculationDetails(contributions: Contribution[]): ReputationCalculation;
  
  /**
   * Обновить веса типов вкладов
   */
  updateWeights(newWeights: Record<ContributionType, number>): void;
  
  /**
   * Получить текущие веса
   */
  getWeights(): Record<ContributionType, number>;
}
