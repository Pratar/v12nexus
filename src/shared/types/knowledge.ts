// src/shared/types/knowledge.ts
import { BaseEntity } from './common';

export enum KnowledgeType {
  COURSE = 'course',
  TUTORIAL = 'tutorial',
  DOCUMENTATION = 'documentation',
  ARTICLE = 'article',
  VIDEO = 'video',
  PODCAST = 'podcast',
  WORKSHOP = 'workshop'
}

export enum KnowledgeStatus {
  DRAFT = 'draft',
  PUBLISHED = 'published',
  ARCHIVED = 'archived',
  UNDER_REVIEW = 'under_review'
}

export enum DifficultyLevel {
  BEGINNER = 'beginner',
  INTERMEDIATE = 'intermediate',
  ADVANCED = 'advanced',
  EXPERT = 'expert'
}

export interface KnowledgeItem extends BaseEntity {
  title: string;
  description: string;
  type: KnowledgeType;
  status: KnowledgeStatus;
  difficulty: DifficultyLevel;
  authorId: string;
  content: string;
  tags: string[];
  prerequisites: string[];
  estimatedDuration: number; // in minutes
  rating: number;
  viewCount: number;
  completionCount: number;
  metadata?: Record<string, any>;
}

export interface KnowledgeModule extends BaseEntity {
  title: string;
  description: string;
  knowledgeItems: string[]; // IDs of KnowledgeItem
  authorId: string;
  difficulty: DifficultyLevel;
  estimatedDuration: number;
  prerequisites: string[];
  isPublic: boolean;
  enrollmentCount: number;
  completionRate: number;
}

export interface LearningPath extends BaseEntity {
  title: string;
  description: string;
  modules: string[]; // IDs of KnowledgeModule
  targetAudience: string;
  estimatedDuration: number;
  difficulty: DifficultyLevel;
  isPublic: boolean;
  enrollmentCount: number;
  completionRate: number;
}

export interface UserProgress extends BaseEntity {
  userId: string;
  knowledgeItemId: string;
  progress: number; // 0-100
  completedAt?: Date;
  startedAt: Date;
  lastAccessedAt: Date;
  timeSpent: number; // in minutes
}

export interface KnowledgeRating extends BaseEntity {
  userId: string;
  knowledgeItemId: string;
  rating: number; // 1-5
  review?: string;
  helpful: boolean;
}

export interface KnowledgeMetrics {
  totalItems: number;
  totalModules: number;
  totalLearningPaths: number;
  averageRating: number;
  completionRate: number;
  topRatedItems: Array<{
    id: string;
    title: string;
    rating: number;
    viewCount: number;
  }>;
  popularTags: Array<{
    tag: string;
    count: number;
  }>;
}

export interface SearchFilters {
  type?: KnowledgeType[];
  difficulty?: DifficultyLevel[];
  tags?: string[];
  authorId?: string;
  minRating?: number;
  maxDuration?: number;
  isPublic?: boolean;
}

export interface SearchResult {
  items: KnowledgeItem[];
  modules: KnowledgeModule[];
  learningPaths: LearningPath[];
  totalCount: number;
  facets: {
    types: Record<KnowledgeType, number>;
    difficulties: Record<DifficultyLevel, number>;
    tags: Record<string, number>;
  };
}
