// src/index.ts
import { ReputationService } from './core/reputation/services/ReputationService';
import { ValidationService } from './core/validation/services/ValidationService';
import { SmartContractService } from './core/smart-contracts/services/SmartContractService';
import { KnowledgeService } from './core/knowledge/services/KnowledgeService';
import { ContributionType, ReputationLevel } from './shared/types';

/**
 * Главная точка входа приложения
 * Демонстрирует интеграцию всех модулей согласно архитектурной документации
 */
export class V12NexusApp {
  private reputationService: ReputationService;
  private validationService: ValidationService;
  private smartContractService: SmartContractService;
  private knowledgeService: KnowledgeService;

  constructor() {
    this.reputationService = new ReputationService();
    this.validationService = new ValidationService();
    this.smartContractService = new SmartContractService();
    this.knowledgeService = new KnowledgeService();
  }

  /**
   * Инициализация приложения
   */
  public async initialize(): Promise<void> {
    console.log('Инициализация V12 Nexus Application...');
    
    // Инициализация сервисов
    await this.initializeServices();
    
    console.log('V12 Nexus Application успешно инициализировано!');
  }

  /**
   * Обработать новый вклад
   * Полная реализация потока обработки вкладов
   */
  public async processContribution(contribution: any): Promise<any> {
    console.log('Обработка вклада:', contribution.id);
    
    // Шаг 1: Валидация вклада
    const validationResult = await this.validationService.validateContribution(contribution);
    console.log('Результат валидации:', validationResult.status);
    
    // Шаг 2: Обновление вклада с оценкой валидации
    contribution.verified = validationResult.status === 'approved';
    contribution.validationScore = validationResult.score;
    
    // Шаг 3: Обновление репутации
    await this.reputationService.updateReputation(contribution.userId, contribution);
    const reputation = await this.reputationService.calculateReputation(contribution.userId);
    console.log('Репутация рассчитана:', reputation.score, reputation.level);
    
    // Шаг 4: Распределение наград если одобрено
    if (contribution.verified) {
      const reward = await this.smartContractService.distributeReward(
        contribution.id,
        contribution.userId,
        contribution.value
      );
      console.log('Награда распределена:', reward.status);
    }
    
    return {
      contribution,
      validationResult,
      reputation,
      reward: contribution.verified ? 'distributed' : 'not_distributed'
    };
  }

  /**
   * Создать образовательный контент
   */
  public async createKnowledgeContent(
    title: string,
    description: string,
    type: any,
    difficulty: any,
    authorId: string,
    content: string
  ): Promise<any> {
    console.log('Создание образовательного контента:', title);
    
    const knowledgeItem = await this.knowledgeService.createKnowledgeItem(
      title,
      description,
      type,
      difficulty,
      authorId,
      content
    );
    
    console.log('Образовательный контент создан:', knowledgeItem.id);
    return knowledgeItem;
  }

  /**
   * Получить метрики приложения
   */
  public getMetrics(): any {
    return {
      reputation: {
        weights: this.reputationService.getWeights()
      },
      validation: {
        // Добавить метрики валидации
      },
      smartContracts: this.smartContractService.getMetrics(),
      knowledge: this.knowledgeService.getMetrics()
    };
  }

  /**
   * Инициализировать все сервисы
   */
  private async initializeServices(): Promise<void> {
    // Инициализация правил валидации
    console.log('Инициализация сервиса валидации...');
    
    // Инициализация смарт-контрактов
    console.log('Инициализация сервиса смарт-контрактов...');
    
    // Инициализация базы знаний
    console.log('Инициализация сервиса знаний...');
    
    console.log('Все сервисы инициализированы');
  }
}

// Экспорт для использования в других модулях
export * from './shared/types';
export * from './core/reputation/services/ReputationService';
export * from './core/validation/services/ValidationService';
export * from './core/smart-contracts/services/SmartContractService';
export * from './core/knowledge/services/KnowledgeService';
