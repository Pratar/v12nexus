// src/core/reputation/services/ReputationService.ts
import { IReputationCalculator } from '../interfaces/IReputationCalculator';
import { 
  Contribution, 
  ReputationScore, 
  ReputationLevel, 
  ContributionType,
  ReputationCalculation,
  ReputationHistory
} from '../../types';
import { CONTRIBUTION_WEIGHTS, BONUS_LIMITS, COMMUNITY_CONTRIBUTION_TYPES } from '../constants/weights';

/**
 * Сервис управления репутацией
 * Реализует полную математическую модель из v12.tex
 * 
 * Формула: R_u(t) = Σ[i=1 to n] w_i · C_i(t) · V_i(t) · B_i(t)
 * 
 * Где:
 * - R_u(t): Репутация пользователя u в момент времени t
 * - w_i: Вес типа вклада i
 * - C_i(t): Значение вклада типа i
 * - V_i(t): Оценка валидации вклада i (0-1)
 * - B_i(t): Бонусный множитель для вклада i
 */
export class ReputationService implements IReputationCalculator {
  private readonly multipliers: Record<ContributionType, number>;
  private readonly contributionHistory: Map<string, Contribution[]> = new Map();
  private readonly reputationHistory: Map<string, ReputationHistory[]> = new Map();

  constructor(multipliers?: Record<ContributionType, number>) {
    this.multipliers = multipliers || CONTRIBUTION_WEIGHTS;
  }

  /**
   * Рассчитать репутацию пользователя
   * Полная реализация математической модели
   */
  public async calculateReputation(userId: string): Promise<ReputationScore> {
    const contributions = this.contributionHistory.get(userId) || [];
    const verifiedContributions = contributions.filter(c => c.verified);
    
    if (verifiedContributions.length === 0) {
      return this.createEmptyReputationScore(userId);
    }

    // Основная формула: R_u(t) = Σ w_i · C_i(t) · V_i(t) · B_i(t)
    const baseScore = verifiedContributions.reduce((total, contribution) => {
      const weight = this.multipliers[contribution.type];
      const bonusMultiplier = this.calculateBonusMultiplier(contribution, verifiedContributions);
      
      return total + (contribution.value * weight * contribution.validationScore * bonusMultiplier);
    }, 0);

    const finalScore = Math.round(baseScore);
    const level = this.determineLevel(finalScore);

    const reputationScore: ReputationScore = {
      id: this.generateId(),
      userId,
      score: finalScore,
      level,
      contributions: verifiedContributions,
      lastUpdated: new Date(),
      createdAt: new Date(),
      updatedAt: new Date()
    };

    // Сохранить в историю
    await this.saveReputationHistory(userId, reputationScore);

    return reputationScore;
  }

  /**
   * Обновить репутацию после нового вклада
   */
  public async updateReputation(userId: string, contribution: Contribution): Promise<void> {
    // Добавить вклад в историю
    const contributions = this.contributionHistory.get(userId) || [];
    contributions.push(contribution);
    this.contributionHistory.set(userId, contributions);

    // Пересчитать репутацию
    const newReputation = await this.calculateReputation(userId);
    
    // Получить старую репутацию для истории
    const oldReputation = this.getLastReputationScore(userId);
    
    if (oldReputation) {
      const change = newReputation.score - oldReputation.score;
      
      const historyEntry: ReputationHistory = {
        id: this.generateId(),
        userId,
        oldScore: oldReputation.score,
        newScore: newReputation.score,
        change,
        reason: `Новый вклад: ${contribution.description}`,
        contributionId: contribution.id,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      const history = this.reputationHistory.get(userId) || [];
      history.push(historyEntry);
      this.reputationHistory.set(userId, history);
    }
  }

  /**
   * Получить историю репутации
   */
  public async getReputationHistory(userId: string): Promise<ReputationHistory[]> {
    return this.reputationHistory.get(userId) || [];
  }

  /**
   * Получить детали расчета репутации
   */
  public getCalculationDetails(contributions: Contribution[]): ReputationCalculation {
    const verifiedContributions = contributions.filter(c => c.verified);
    
    const baseScore = verifiedContributions.reduce((total, contribution) => {
      const weight = this.multipliers[contribution.type];
      const bonusMultiplier = this.calculateBonusMultiplier(contribution, verifiedContributions);
      
      return total + (contribution.value * weight * contribution.validationScore * bonusMultiplier);
    }, 0);

    const bonuses = this.calculateDetailedBonuses(verifiedContributions);

    return {
      baseScore,
      multipliers: this.multipliers,
      bonuses: {
        consistency: bonuses.consistency,
        quality: bonuses.quality,
        community: bonuses.community
      },
      finalScore: baseScore + bonuses.total
    };
  }

  /**
   * Обновить веса типов вкладов
   */
  public updateWeights(newWeights: Record<ContributionType, number>): void {
    // Валидация весов
    Object.values(newWeights).forEach(weight => {
      if (weight < 0 || weight > 2.0) {
        throw new Error('Вес должен быть между 0 и 2.0');
      }
    });

    this.multipliers = { ...this.multipliers, ...newWeights };
  }

  /**
   * Получить текущие веса
   */
  public getWeights(): Record<ContributionType, number> {
    return { ...this.multipliers };
  }

  /**
   * Рассчитать бонусный множитель для вклада
   * B_i(t) = 1 + B_consistency(t) + B_quality(t) + B_community(t)
   */
  private calculateBonusMultiplier(contribution: Contribution, allContributions: Contribution[]): number {
    const bonuses = this.calculateDetailedBonuses(allContributions);
    const totalBonus = bonuses.consistency + bonuses.quality + bonuses.community;
    
    // Нормализация бонуса в множитель (1.0 - 1.5)
    return 1.0 + (totalBonus / 100);
  }

  /**
   * Рассчитать детальные бонусы
   */
  private calculateDetailedBonuses(contributions: Contribution[]): {
    consistency: number;
    quality: number;
    community: number;
    total: number;
  } {
    const consistency = this.calculateConsistencyBonus(contributions);
    const quality = this.calculateQualityBonus(contributions);
    const community = this.calculateCommunityBonus(contributions);

    return {
      consistency,
      quality,
      community,
      total: consistency + quality + community
    };
  }

  /**
   * Бонус за консистентность вкладов
   * B_consistency(t) = min(C_recent / C_threshold, B_max)
   */
  private calculateConsistencyBonus(contributions: Contribution[]): number {
    if (contributions.length < 10) return 0;
    
    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    
    const recentContributions = contributions.filter(
      c => c.createdAt > thirtyDaysAgo
    );
    
    return Math.min(recentContributions.length * 2, BONUS_LIMITS.CONSISTENCY_MAX);
  }

  /**
   * Бонус за качество вкладов
   * B_quality(t) = min(Q_high / Q_threshold, B_max)
   */
  private calculateQualityBonus(contributions: Contribution[]): number {
    const highValueContributions = contributions.filter(c => c.value >= 10);
    return Math.min(highValueContributions.length * 3, BONUS_LIMITS.QUALITY_MAX);
  }

  /**
   * Бонус за сообщественно-ориентированные вклады
   * B_community(t) = min(C_community / C_threshold, B_max)
   */
  private calculateCommunityBonus(contributions: Contribution[]): number {
    const communityContributions = contributions.filter(c => 
      COMMUNITY_CONTRIBUTION_TYPES.includes(c.type as any)
    );
    
    return Math.min(communityContributions.length * 2, BONUS_LIMITS.COMMUNITY_MAX);
  }

  /**
   * Определить уровень репутации
   */
  private determineLevel(score: number): ReputationLevel {
    if (score >= 501) return ReputationLevel.FOREST;
    if (score >= 151) return ReputationLevel.TREE;
    if (score >= 51) return ReputationLevel.SPROUT;
    return ReputationLevel.SEEDLING;
  }

  /**
   * Создать пустой счет репутации
   */
  private createEmptyReputationScore(userId: string): ReputationScore {
    return {
      id: this.generateId(),
      userId,
      score: 0,
      level: ReputationLevel.SEEDLING,
      contributions: [],
      lastUpdated: new Date(),
      createdAt: new Date(),
      updatedAt: new Date()
    };
  }

  /**
   * Получить последний счет репутации
   */
  private getLastReputationScore(userId: string): ReputationScore | null {
    const history = this.reputationHistory.get(userId) || [];
    if (history.length === 0) return null;
    
    const lastEntry = history[history.length - 1];
    return {
      id: this.generateId(),
      userId,
      score: lastEntry.newScore,
      level: this.determineLevel(lastEntry.newScore),
      contributions: [],
      lastUpdated: new Date(),
      createdAt: new Date(),
      updatedAt: new Date()
    };
  }

  /**
   * Сохранить историю репутации
   */
  private async saveReputationHistory(userId: string, reputationScore: ReputationScore): Promise<void> {
    // В реальной реализации здесь будет сохранение в БД
    console.log(`Сохранение репутации для пользователя ${userId}: ${reputationScore.score}`);
  }

  /**
   * Генерация уникального ID
   */
  private generateId(): string {
    return Math.random().toString(36).substr(2, 9);
  }
}
