// src/core/knowledge/services/KnowledgeService.ts
import { 
  KnowledgeItem, 
  KnowledgeModule, 
  LearningPath,
  UserProgress,
  KnowledgeRating,
  KnowledgeType,
  KnowledgeStatus,
  DifficultyLevel,
  SearchFilters,
  SearchResult,
  KnowledgeMetrics
} from '../../types';

/**
 * Knowledge Management Service implementing educational content system from v12.tex
 * 
 * Features:
 * - Content creation and management
 * - Learning path construction
 * - Progress tracking
 * - Rating and review system
 * - Search and discovery
 */
export class KnowledgeService {
  private items: Map<string, KnowledgeItem> = new Map();
  private modules: Map<string, KnowledgeModule> = new Map();
  private learningPaths: Map<string, LearningPath> = new Map();
  private userProgress: Map<string, UserProgress[]> = new Map();
  private ratings: Map<string, KnowledgeRating[]> = new Map();

  /**
   * Create a new knowledge item
   */
  public async createKnowledgeItem(
    title: string,
    description: string,
    type: KnowledgeType,
    difficulty: DifficultyLevel,
    authorId: string,
    content: string,
    tags: string[] = [],
    prerequisites: string[] = [],
    estimatedDuration: number = 30
  ): Promise<KnowledgeItem> {
    const item: KnowledgeItem = {
      id: this.generateId(),
      title,
      description,
      type,
      status: KnowledgeStatus.DRAFT,
      difficulty,
      authorId,
      content,
      tags,
      prerequisites,
      estimatedDuration,
      rating: 0,
      viewCount: 0,
      completionCount: 0,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    this.items.set(item.id, item);
    return item;
  }

  /**
   * Update knowledge item
   */
  public async updateKnowledgeItem(
    id: string,
    updates: Partial<KnowledgeItem>
  ): Promise<KnowledgeItem> {
    const item = this.items.get(id);
    if (!item) {
      throw new Error(`Knowledge item ${id} not found`);
    }

    const updatedItem = {
      ...item,
      ...updates,
      updatedAt: new Date()
    };

    this.items.set(id, updatedItem);
    return updatedItem;
  }

  /**
   * Publish knowledge item
   */
  public async publishKnowledgeItem(id: string): Promise<KnowledgeItem> {
    return this.updateKnowledgeItem(id, { status: KnowledgeStatus.PUBLISHED });
  }

  /**
   * Create knowledge module
   */
  public async createKnowledgeModule(
    title: string,
    description: string,
    knowledgeItemIds: string[],
    authorId: string,
    difficulty: DifficultyLevel,
    prerequisites: string[] = []
  ): Promise<KnowledgeModule> {
    // Validate that all knowledge items exist
    for (const itemId of knowledgeItemIds) {
      if (!this.items.has(itemId)) {
        throw new Error(`Knowledge item ${itemId} not found`);
      }
    }

    const totalDuration = knowledgeItemIds.reduce((total, itemId) => {
      const item = this.items.get(itemId)!;
      return total + item.estimatedDuration;
    }, 0);

    const module: KnowledgeModule = {
      id: this.generateId(),
      title,
      description,
      knowledgeItems: knowledgeItemIds,
      authorId,
      difficulty,
      estimatedDuration: totalDuration,
      prerequisites,
      isPublic: false,
      enrollmentCount: 0,
      completionRate: 0,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    this.modules.set(module.id, module);
    return module;
  }

  /**
   * Create learning path
   */
  public async createLearningPath(
    title: string,
    description: string,
    moduleIds: string[],
    targetAudience: string,
    difficulty: DifficultyLevel,
    prerequisites: string[] = []
  ): Promise<LearningPath> {
    // Validate that all modules exist
    for (const moduleId of moduleIds) {
      if (!this.modules.has(moduleId)) {
        throw new Error(`Knowledge module ${moduleId} not found`);
      }
    }

    const totalDuration = moduleIds.reduce((total, moduleId) => {
      const module = this.modules.get(moduleId)!;
      return total + module.estimatedDuration;
    }, 0);

    const learningPath: LearningPath = {
      id: this.generateId(),
      title,
      description,
      modules: moduleIds,
      targetAudience,
      estimatedDuration: totalDuration,
      difficulty,
      isPublic: false,
      enrollmentCount: 0,
      completionRate: 0,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    this.learningPaths.set(learningPath.id, learningPath);
    return learningPath;
  }

  /**
   * Track user progress
   */
  public async trackProgress(
    userId: string,
    knowledgeItemId: string,
    progress: number
  ): Promise<UserProgress> {
    const existingProgress = this.getUserProgress(userId, knowledgeItemId);
    
    if (existingProgress) {
      const updatedProgress = {
        ...existingProgress,
        progress: Math.max(existingProgress.progress, progress),
        lastAccessedAt: new Date(),
        timeSpent: existingProgress.timeSpent + 1, // Increment by 1 minute
        updatedAt: new Date()
      };

      if (progress >= 100 && !existingProgress.completedAt) {
        updatedProgress.completedAt = new Date();
        this.incrementCompletionCount(knowledgeItemId);
      }

      this.updateUserProgress(userId, knowledgeItemId, updatedProgress);
      return updatedProgress;
    } else {
      const newProgress: UserProgress = {
        id: this.generateId(),
        userId,
        knowledgeItemId,
        progress,
        startedAt: new Date(),
        lastAccessedAt: new Date(),
        timeSpent: 1,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      if (progress >= 100) {
        newProgress.completedAt = new Date();
        this.incrementCompletionCount(knowledgeItemId);
      }

      this.addUserProgress(userId, newProgress);
      return newProgress;
    }
  }

  /**
   * Rate knowledge item
   */
  public async rateKnowledgeItem(
    userId: string,
    knowledgeItemId: string,
    rating: number,
    review?: string,
    helpful: boolean = true
  ): Promise<KnowledgeRating> {
    if (rating < 1 || rating > 5) {
      throw new Error('Rating must be between 1 and 5');
    }

    const knowledgeRating: KnowledgeRating = {
      id: this.generateId(),
      userId,
      knowledgeItemId,
      rating,
      review,
      helpful,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    this.addRating(knowledgeItemId, knowledgeRating);
    this.updateItemRating(knowledgeItemId);
    
    return knowledgeRating;
  }

  /**
   * Search knowledge items
   */
  public async searchKnowledge(
    query: string,
    filters: SearchFilters = {}
  ): Promise<SearchResult> {
    let items = Array.from(this.items.values())
      .filter(item => item.status === KnowledgeStatus.PUBLISHED);

    // Apply text search
    if (query) {
      const searchTerms = query.toLowerCase().split(' ');
      items = items.filter(item => 
        searchTerms.some(term => 
          item.title.toLowerCase().includes(term) ||
          item.description.toLowerCase().includes(term) ||
          item.tags.some(tag => tag.toLowerCase().includes(term))
        )
      );
    }

    // Apply filters
    if (filters.type && filters.type.length > 0) {
      items = items.filter(item => filters.type!.includes(item.type));
    }

    if (filters.difficulty && filters.difficulty.length > 0) {
      items = items.filter(item => filters.difficulty!.includes(item.difficulty));
    }

    if (filters.tags && filters.tags.length > 0) {
      items = items.filter(item => 
        filters.tags!.some(tag => item.tags.includes(tag))
      );
    }

    if (filters.authorId) {
      items = items.filter(item => item.authorId === filters.authorId);
    }

    if (filters.minRating) {
      items = items.filter(item => item.rating >= filters.minRating!);
    }

    if (filters.maxDuration) {
      items = items.filter(item => item.estimatedDuration <= filters.maxDuration!);
    }

    if (filters.isPublic !== undefined) {
      items = items.filter(item => item.status === KnowledgeStatus.PUBLISHED);
    }

    // Sort by rating and view count
    items.sort((a, b) => {
      const scoreA = a.rating * 0.7 + Math.log(a.viewCount + 1) * 0.3;
      const scoreB = b.rating * 0.7 + Math.log(b.viewCount + 1) * 0.3;
      return scoreB - scoreA;
    });

    // Generate facets
    const facets = this.generateFacets(items);

    return {
      items,
      modules: [],
      learningPaths: [],
      totalCount: items.length,
      facets
    };
  }

  /**
   * Get knowledge metrics
   */
  public getMetrics(): KnowledgeMetrics {
    const items = Array.from(this.items.values());
    const modules = Array.from(this.modules.values());
    const learningPaths = Array.from(this.learningPaths.values());

    const totalRating = items.reduce((sum, item) => sum + item.rating, 0);
    const averageRating = items.length > 0 ? totalRating / items.length : 0;

    const totalCompletions = items.reduce((sum, item) => sum + item.completionCount, 0);
    const totalViews = items.reduce((sum, item) => sum + item.viewCount, 0);
    const completionRate = totalViews > 0 ? totalCompletions / totalViews : 0;

    const topRatedItems = items
      .sort((a, b) => b.rating - a.rating)
      .slice(0, 10)
      .map(item => ({
        id: item.id,
        title: item.title,
        rating: item.rating,
        viewCount: item.viewCount
      }));

    const tagCounts = new Map<string, number>();
    items.forEach(item => {
      item.tags.forEach(tag => {
        tagCounts.set(tag, (tagCounts.get(tag) || 0) + 1);
      });
    });

    const popularTags = Array.from(tagCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([tag, count]) => ({ tag, count }));

    return {
      totalItems: items.length,
      totalModules: modules.length,
      totalLearningPaths: learningPaths.length,
      averageRating,
      completionRate,
      topRatedItems,
      popularTags
    };
  }

  /**
   * Get knowledge item by ID
   */
  public getKnowledgeItem(id: string): KnowledgeItem | undefined {
    return this.items.get(id);
  }

  /**
   * Get knowledge module by ID
   */
  public getKnowledgeModule(id: string): KnowledgeModule | undefined {
    return this.modules.get(id);
  }

  /**
   * Get learning path by ID
   */
  public getLearningPath(id: string): LearningPath | undefined {
    return this.learningPaths.get(id);
  }

  /**
   * Get user progress for a knowledge item
   */
  private getUserProgress(userId: string, knowledgeItemId: string): UserProgress | undefined {
    const userProgresses = this.userProgress.get(userId) || [];
    return userProgresses.find(p => p.knowledgeItemId === knowledgeItemId);
  }

  /**
   * Add user progress
   */
  private addUserProgress(userId: string, progress: UserProgress): void {
    const userProgresses = this.userProgress.get(userId) || [];
    userProgresses.push(progress);
    this.userProgress.set(userId, userProgresses);
  }

  /**
   * Update user progress
   */
  private updateUserProgress(userId: string, knowledgeItemId: string, progress: UserProgress): void {
    const userProgresses = this.userProgress.get(userId) || [];
    const index = userProgresses.findIndex(p => p.knowledgeItemId === knowledgeItemId);
    if (index !== -1) {
      userProgresses[index] = progress;
      this.userProgress.set(userId, userProgresses);
    }
  }

  /**
   * Add rating to knowledge item
   */
  private addRating(knowledgeItemId: string, rating: KnowledgeRating): void {
    const ratings = this.ratings.get(knowledgeItemId) || [];
    ratings.push(rating);
    this.ratings.set(knowledgeItemId, ratings);
  }

  /**
   * Update item rating based on all ratings
   */
  private updateItemRating(knowledgeItemId: string): void {
    const ratings = this.ratings.get(knowledgeItemId) || [];
    if (ratings.length === 0) return;

    const averageRating = ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length;
    const item = this.items.get(knowledgeItemId);
    if (item) {
      item.rating = Math.round(averageRating * 10) / 10; // Round to 1 decimal
      this.items.set(knowledgeItemId, item);
    }
  }

  /**
   * Increment completion count for knowledge item
   */
  private incrementCompletionCount(knowledgeItemId: string): void {
    const item = this.items.get(knowledgeItemId);
    if (item) {
      item.completionCount++;
      this.items.set(knowledgeItemId, item);
    }
  }

  /**
   * Generate search facets
   */
  private generateFacets(items: KnowledgeItem[]): SearchResult['facets'] {
    const types: Record<KnowledgeType, number> = {} as any;
    const difficulties: Record<DifficultyLevel, number> = {} as any;
    const tags: Record<string, number> = {};

    items.forEach(item => {
      types[item.type] = (types[item.type] || 0) + 1;
      difficulties[item.difficulty] = (difficulties[item.difficulty] || 0) + 1;
      
      item.tags.forEach(tag => {
        tags[tag] = (tags[tag] || 0) + 1;
      });
    });

    return { types, difficulties, tags };
  }

  /**
   * Generate unique ID
   */
  private generateId(): string {
    return Math.random().toString(36).substr(2, 9);
  }
}
