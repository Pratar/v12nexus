// tests/unit/knowledge/KnowledgeService.comprehensive.test.ts
import { KnowledgeService } from '../../../src/core/knowledge/services/KnowledgeService';
import { Contribution, ContributionType, KnowledgeItem, LearningPath, UserProgress } from '../../../src/shared/types';

/**
 * Comprehensive TDD Tests for Knowledge Module
 * Based on architectural documentation and mathematical model from v12.tex
 * 
 * Mathematical Foundation:
 * K_quality(t) = (C_completeness × 0.3) + (C_accuracy × 0.4) + (C_relevance × 0.3)
 * 
 * Where:
 * - K_quality(t): Knowledge quality score at time t
 * - C_completeness: Completeness score (0-1)
 * - C_accuracy: Accuracy score (0-1)
 * - C_relevance: Relevance score (0-1)
 */

describe('KnowledgeService - Comprehensive TDD Tests', () => {
  let knowledgeService: KnowledgeService;

  beforeEach(() => {
    knowledgeService = new KnowledgeService();
  });

  describe('Mathematical Model Implementation - Knowledge Quality Assessment', () => {
    it('should implement exact formula: K_quality(t) = (C_completeness × 0.3) + (C_accuracy × 0.4) + (C_relevance × 0.3)', async () => {
      // Arrange - Knowledge item with known quality metrics
      const knowledgeItem: KnowledgeItem = {
        id: 'quality-test',
        title: 'Quality Test Knowledge',
        content: 'Test content',
        type: 'ARTICLE',
        authorId: 'user1',
        completeness: 0.8, // C_completeness = 0.8
        accuracy: 0.9,     // C_accuracy = 0.9
        relevance: 0.7,    // C_relevance = 0.7
        createdAt: new Date(),
        updatedAt: new Date()
      };

      // Act
      const result = await knowledgeService.assessKnowledgeQuality(knowledgeItem);

      // Assert - Mathematical verification
      // Expected: 0.8×0.3 + 0.9×0.4 + 0.7×0.3 = 0.24 + 0.36 + 0.21 = 0.81
      const expectedQuality = knowledgeItem.completeness * 0.3 + knowledgeItem.accuracy * 0.4 + knowledgeItem.relevance * 0.3;
      expect(result.qualityScore).toBeCloseTo(expectedQuality, 2);
      expect(result.knowledgeItemId).toBe('quality-test');
    });

    it('should apply completeness weight correctly (0.3)', async () => {
      // Arrange - Test completeness weight
      const knowledgeItem: KnowledgeItem = {
        id: 'completeness-test',
        title: 'Completeness Test',
        content: 'Test content',
        type: 'ARTICLE',
        authorId: 'user1',
        completeness: 1.0, // Perfect completeness
        accuracy: 0.0,     // Zero accuracy
        relevance: 0.0,    // Zero relevance
        createdAt: new Date(),
        updatedAt: new Date()
      };

      // Act
      const result = await knowledgeService.assessKnowledgeQuality(knowledgeItem);

      // Assert - Only completeness should contribute
      // Expected: 1.0×0.3 + 0.0×0.4 + 0.0×0.3 = 0.3
      expect(result.qualityScore).toBeCloseTo(0.3, 2);
    });

    it('should apply accuracy weight correctly (0.4)', async () => {
      // Arrange - Test accuracy weight
      const knowledgeItem: KnowledgeItem = {
        id: 'accuracy-test',
        title: 'Accuracy Test',
        content: 'Test content',
        type: 'ARTICLE',
        authorId: 'user1',
        completeness: 0.0, // Zero completeness
        accuracy: 1.0,     // Perfect accuracy
        relevance: 0.0,   // Zero relevance
        createdAt: new Date(),
        updatedAt: new Date()
      };

      // Act
      const result = await knowledgeService.assessKnowledgeQuality(knowledgeItem);

      // Assert - Only accuracy should contribute
      // Expected: 0.0×0.3 + 1.0×0.4 + 0.0×0.3 = 0.4
      expect(result.qualityScore).toBeCloseTo(0.4, 2);
    });

    it('should apply relevance weight correctly (0.3)', async () => {
      // Arrange - Test relevance weight
      const knowledgeItem: KnowledgeItem = {
        id: 'relevance-test',
        title: 'Relevance Test',
        content: 'Test content',
        type: 'ARTICLE',
        authorId: 'user1',
        completeness: 0.0, // Zero completeness
        accuracy: 0.0,    // Zero accuracy
        relevance: 1.0,   // Perfect relevance
        createdAt: new Date(),
        updatedAt: new Date()
      };

      // Act
      const result = await knowledgeService.assessKnowledgeQuality(knowledgeItem);

      // Assert - Only relevance should contribute
      // Expected: 0.0×0.3 + 0.0×0.4 + 1.0×0.3 = 0.3
      expect(result.qualityScore).toBeCloseTo(0.3, 2);
    });

    it('should handle perfect quality scores', async () => {
      // Arrange - Perfect quality knowledge item
      const knowledgeItem: KnowledgeItem = {
        id: 'perfect-quality',
        title: 'Perfect Quality Knowledge',
        content: 'Perfect content',
        type: 'ARTICLE',
        authorId: 'user1',
        completeness: 1.0, // Perfect completeness
        accuracy: 1.0,     // Perfect accuracy
        relevance: 1.0,    // Perfect relevance
        createdAt: new Date(),
        updatedAt: new Date()
      };

      // Act
      const result = await knowledgeService.assessKnowledgeQuality(knowledgeItem);

      // Assert - Perfect quality should score 1.0
      // Expected: 1.0×0.3 + 1.0×0.4 + 1.0×0.3 = 1.0
      expect(result.qualityScore).toBeCloseTo(1.0, 2);
    });

    it('should handle zero quality scores', async () => {
      // Arrange - Zero quality knowledge item
      const knowledgeItem: KnowledgeItem = {
        id: 'zero-quality',
        title: 'Zero Quality Knowledge',
        content: 'Zero quality content',
        type: 'ARTICLE',
        authorId: 'user1',
        completeness: 0.0, // Zero completeness
        accuracy: 0.0,     // Zero accuracy
        relevance: 0.0,    // Zero relevance
        createdAt: new Date(),
        updatedAt: new Date()
      };

      // Act
      const result = await knowledgeService.assessKnowledgeQuality(knowledgeItem);

      // Assert - Zero quality should score 0.0
      // Expected: 0.0×0.3 + 0.0×0.4 + 0.0×0.3 = 0.0
      expect(result.qualityScore).toBeCloseTo(0.0, 2);
    });
  });

  describe('Content Management System', () => {
    it('should create knowledge items correctly', async () => {
      // Arrange
      const knowledgeItem: KnowledgeItem = {
        id: 'create-test',
        title: 'Test Knowledge Item',
        content: 'Test content for knowledge item',
        type: 'ARTICLE',
        authorId: 'user1',
        completeness: 0.8,
        accuracy: 0.9,
        relevance: 0.7,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      // Act
      const result = await knowledgeService.createKnowledgeItem(knowledgeItem);

      // Assert - Knowledge item should be created successfully
      expect(result.id).toBe('create-test');
      expect(result.title).toBe('Test Knowledge Item');
      expect(result.authorId).toBe('user1');
      expect(result.qualityScore).toBeGreaterThan(0);
    });

    it('should update knowledge items correctly', async () => {
      // Arrange - Existing knowledge item
      const existingItem: KnowledgeItem = {
        id: 'update-test',
        title: 'Original Title',
        content: 'Original content',
        type: 'ARTICLE',
        authorId: 'user1',
        completeness: 0.5,
        accuracy: 0.6,
        relevance: 0.7,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      // Create the item first
      await knowledgeService.createKnowledgeItem(existingItem);

      // Update the item
      const updatedItem = {
        ...existingItem,
        title: 'Updated Title',
        content: 'Updated content',
        completeness: 0.9,
        accuracy: 0.8,
        relevance: 0.9
      };

      // Act
      const result = await knowledgeService.updateKnowledgeItem(updatedItem);

      // Assert - Knowledge item should be updated successfully
      expect(result.title).toBe('Updated Title');
      expect(result.content).toBe('Updated content');
      expect(result.completeness).toBe(0.9);
      expect(result.accuracy).toBe(0.8);
      expect(result.relevance).toBe(0.9);
    });

    it('should retrieve knowledge items correctly', async () => {
      // Arrange - Create multiple knowledge items
      const knowledgeItems: KnowledgeItem[] = [
        {
          id: 'retrieve-1',
          title: 'Knowledge Item 1',
          content: 'Content 1',
          type: 'ARTICLE',
          authorId: 'user1',
          completeness: 0.8,
          accuracy: 0.9,
          relevance: 0.7,
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          id: 'retrieve-2',
          title: 'Knowledge Item 2',
          content: 'Content 2',
          type: 'TUTORIAL',
          authorId: 'user2',
          completeness: 0.9,
          accuracy: 0.8,
          relevance: 0.9,
          createdAt: new Date(),
          updatedAt: new Date()
        }
      ];

      // Create items
      for (const item of knowledgeItems) {
        await knowledgeService.createKnowledgeItem(item);
      }

      // Act
      const result = await knowledgeService.getKnowledgeItems();

      // Assert - Should retrieve all knowledge items
      expect(result).toHaveLength(2);
      expect(result[0].id).toBe('retrieve-1');
      expect(result[1].id).toBe('retrieve-2');
    });

    it('should delete knowledge items correctly', async () => {
      // Arrange - Create knowledge item
      const knowledgeItem: KnowledgeItem = {
        id: 'delete-test',
        title: 'Delete Test Knowledge',
        content: 'Content to be deleted',
        type: 'ARTICLE',
        authorId: 'user1',
        completeness: 0.8,
        accuracy: 0.9,
        relevance: 0.7,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      await knowledgeService.createKnowledgeItem(knowledgeItem);

      // Act
      const result = await knowledgeService.deleteKnowledgeItem('delete-test');

      // Assert - Knowledge item should be deleted successfully
      expect(result.success).toBe(true);
      expect(result.deletedItemId).toBe('delete-test');
    });
  });

  describe('Learning Path Management', () => {
    it('should create learning paths correctly', async () => {
      // Arrange
      const learningPath: LearningPath = {
        id: 'path-1',
        title: 'Introduction to Programming',
        description: 'Learn the basics of programming',
        authorId: 'user1',
        knowledgeItemIds: ['item-1', 'item-2', 'item-3'],
        difficulty: 'BEGINNER',
        estimatedDuration: 120, // minutes
        createdAt: new Date(),
        updatedAt: new Date()
      };

      // Act
      const result = await knowledgeService.createLearningPath(learningPath);

      // Assert - Learning path should be created successfully
      expect(result.id).toBe('path-1');
      expect(result.title).toBe('Introduction to Programming');
      expect(result.knowledgeItemIds).toHaveLength(3);
      expect(result.difficulty).toBe('BEGINNER');
    });

    it('should update learning paths correctly', async () => {
      // Arrange - Create learning path first
      const learningPath: LearningPath = {
        id: 'path-update',
        title: 'Original Path',
        description: 'Original description',
        authorId: 'user1',
        knowledgeItemIds: ['item-1'],
        difficulty: 'BEGINNER',
        estimatedDuration: 60,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      await knowledgeService.createLearningPath(learningPath);

      // Update the path
      const updatedPath = {
        ...learningPath,
        title: 'Updated Path',
        description: 'Updated description',
        knowledgeItemIds: ['item-1', 'item-2'],
        estimatedDuration: 90
      };

      // Act
      const result = await knowledgeService.updateLearningPath(updatedPath);

      // Assert - Learning path should be updated successfully
      expect(result.title).toBe('Updated Path');
      expect(result.description).toBe('Updated description');
      expect(result.knowledgeItemIds).toHaveLength(2);
      expect(result.estimatedDuration).toBe(90);
    });

    it('should retrieve learning paths correctly', async () => {
      // Arrange - Create multiple learning paths
      const learningPaths: LearningPath[] = [
        {
          id: 'path-retrieve-1',
          title: 'Path 1',
          description: 'Description 1',
          authorId: 'user1',
          knowledgeItemIds: ['item-1'],
          difficulty: 'BEGINNER',
          estimatedDuration: 60,
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          id: 'path-retrieve-2',
          title: 'Path 2',
          description: 'Description 2',
          authorId: 'user2',
          knowledgeItemIds: ['item-2'],
          difficulty: 'INTERMEDIATE',
          estimatedDuration: 120,
          createdAt: new Date(),
          updatedAt: new Date()
        }
      ];

      // Create paths
      for (const path of learningPaths) {
        await knowledgeService.createLearningPath(path);
      }

      // Act
      const result = await knowledgeService.getLearningPaths();

      // Assert - Should retrieve all learning paths
      expect(result).toHaveLength(2);
      expect(result[0].id).toBe('path-retrieve-1');
      expect(result[1].id).toBe('path-retrieve-2');
    });
  });

  describe('User Progress Tracking', () => {
    it('should track user progress correctly', async () => {
      // Arrange
      const userProgress: UserProgress = {
        id: 'progress-1',
        userId: 'user1',
        learningPathId: 'path-1',
        knowledgeItemId: 'item-1',
        progress: 0.5, // 50% complete
        completed: false,
        startedAt: new Date(),
        updatedAt: new Date()
      };

      // Act
      const result = await knowledgeService.updateUserProgress(userProgress);

      // Assert - Progress should be tracked successfully
      expect(result.userId).toBe('user1');
      expect(result.learningPathId).toBe('path-1');
      expect(result.knowledgeItemId).toBe('item-1');
      expect(result.progress).toBe(0.5);
      expect(result.completed).toBe(false);
    });

    it('should calculate overall learning path progress', async () => {
      // Arrange - Multiple progress entries for same learning path
      const progressEntries: UserProgress[] = [
        {
          id: 'progress-1',
          userId: 'user1',
          learningPathId: 'path-1',
          knowledgeItemId: 'item-1',
          progress: 1.0, // 100% complete
          completed: true,
          startedAt: new Date(),
          updatedAt: new Date()
        },
        {
          id: 'progress-2',
          userId: 'user1',
          learningPathId: 'path-1',
          knowledgeItemId: 'item-2',
          progress: 0.5, // 50% complete
          completed: false,
          startedAt: new Date(),
          updatedAt: new Date()
        },
        {
          id: 'progress-3',
          userId: 'user1',
          learningPathId: 'path-1',
          knowledgeItemId: 'item-3',
          progress: 0.0, // 0% complete
          completed: false,
          startedAt: new Date(),
          updatedAt: new Date()
        }
      ];

      // Create progress entries
      for (const progress of progressEntries) {
        await knowledgeService.updateUserProgress(progress);
      }

      // Act
      const result = await knowledgeService.getUserProgress('user1', 'path-1');

      // Assert - Overall progress should be calculated correctly
      // Expected: (1.0 + 0.5 + 0.0) / 3 = 0.5 = 50%
      expect(result.overallProgress).toBeCloseTo(0.5, 2);
      expect(result.completedItems).toBe(1);
      expect(result.totalItems).toBe(3);
    });

    it('should mark items as completed when progress reaches 100%', async () => {
      // Arrange
      const userProgress: UserProgress = {
        id: 'completion-test',
        userId: 'user1',
        learningPathId: 'path-1',
        knowledgeItemId: 'item-1',
        progress: 1.0, // 100% complete
        completed: false, // Initially not completed
        startedAt: new Date(),
        updatedAt: new Date()
      };

      // Act
      const result = await knowledgeService.updateUserProgress(userProgress);

      // Assert - Item should be marked as completed
      expect(result.progress).toBe(1.0);
      expect(result.completed).toBe(true);
    });
  });

  describe('Rating System Implementation', () => {
    it('should calculate average ratings correctly', async () => {
      // Arrange - Multiple ratings for same knowledge item
      const ratings = [
        { userId: 'user1', rating: 5, comment: 'Excellent' },
        { userId: 'user2', rating: 4, comment: 'Very good' },
        { userId: 'user3', rating: 3, comment: 'Good' },
        { userId: 'user4', rating: 5, comment: 'Excellent' },
        { userId: 'user5', rating: 2, comment: 'Fair' }
      ];

      // Act
      const result = await knowledgeService.calculateAverageRating('item-1', ratings);

      // Assert - Average rating should be calculated correctly
      // Expected: (5 + 4 + 3 + 5 + 2) / 5 = 19 / 5 = 3.8
      expect(result.averageRating).toBeCloseTo(3.8, 2);
      expect(result.totalRatings).toBe(5);
      expect(result.ratingDistribution).toBeDefined();
    });

    it('should handle single rating correctly', async () => {
      // Arrange - Single rating
      const ratings = [
        { userId: 'user1', rating: 4, comment: 'Good' }
      ];

      // Act
      const result = await knowledgeService.calculateAverageRating('item-1', ratings);

      // Assert - Single rating should be handled correctly
      expect(result.averageRating).toBe(4);
      expect(result.totalRatings).toBe(1);
    });

    it('should handle zero ratings correctly', async () => {
      // Arrange - No ratings
      const ratings: any[] = [];

      // Act
      const result = await knowledgeService.calculateAverageRating('item-1', ratings);

      // Assert - Zero ratings should be handled correctly
      expect(result.averageRating).toBe(0);
      expect(result.totalRatings).toBe(0);
    });
  });

  describe('Performance Requirements', () => {
    it('should load content in less than 2 seconds', async () => {
      // Arrange - Large knowledge item
      const knowledgeItem: KnowledgeItem = {
        id: 'performance-test',
        title: 'Performance Test Knowledge',
        content: 'Large content '.repeat(1000), // Large content
        type: 'ARTICLE',
        authorId: 'user1',
        completeness: 0.8,
        accuracy: 0.9,
        relevance: 0.7,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      // Act
      const start = Date.now();
      const result = await knowledgeService.createKnowledgeItem(knowledgeItem);
      const duration = Date.now() - start;

      // Assert - Performance requirement: <2 seconds
      expect(duration).toBeLessThan(2000);
      expect(result.id).toBe('performance-test');
    });

    it('should handle concurrent content operations', async () => {
      // Arrange - Multiple concurrent operations
      const knowledgeItems: KnowledgeItem[] = Array.from({ length: 10 }, (_, i) => ({
        id: `concurrent-${i}`,
        title: `Concurrent Knowledge ${i}`,
        content: `Content ${i}`,
        type: 'ARTICLE',
        authorId: `user${i}`,
        completeness: 0.8,
        accuracy: 0.9,
        relevance: 0.7,
        createdAt: new Date(),
        updatedAt: new Date()
      }));

      // Act
      const start = Date.now();
      const promises = knowledgeItems.map(item => knowledgeService.createKnowledgeItem(item));
      const results = await Promise.all(promises);
      const duration = Date.now() - start;

      // Assert - All operations should complete successfully
      expect(results).toHaveLength(10);
      results.forEach(result => {
        expect(result.id).toBeDefined();
        expect(result.title).toBeDefined();
      });
      expect(duration).toBeLessThan(5000); // All 10 operations in <5 seconds
    });
  });

  describe('Edge Cases and Error Handling', () => {
    it('should handle invalid knowledge item types', async () => {
      // Arrange
      const knowledgeItem = {
        id: 'invalid-type',
        title: 'Invalid Type Knowledge',
        content: 'Test content',
        type: 'INVALID_TYPE' as any,
        authorId: 'user1',
        completeness: 0.8,
        accuracy: 0.9,
        relevance: 0.7,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      // Act & Assert
      await expect(knowledgeService.createKnowledgeItem(knowledgeItem as KnowledgeItem))
        .rejects.toThrow('Invalid knowledge item type');
    });

    it('should handle negative quality scores', async () => {
      // Arrange
      const knowledgeItem: KnowledgeItem = {
        id: 'negative-quality',
        title: 'Negative Quality Knowledge',
        content: 'Test content',
        type: 'ARTICLE',
        authorId: 'user1',
        completeness: -0.1, // Negative completeness
        accuracy: 0.9,
        relevance: 0.7,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      // Act & Assert
      await expect(knowledgeService.assessKnowledgeQuality(knowledgeItem))
        .rejects.toThrow('Quality scores must be between 0 and 1');
    });

    it('should handle quality scores greater than 1', async () => {
      // Arrange
      const knowledgeItem: KnowledgeItem = {
        id: 'excessive-quality',
        title: 'Excessive Quality Knowledge',
        content: 'Test content',
        type: 'ARTICLE',
        authorId: 'user1',
        completeness: 1.1, // Greater than 1
        accuracy: 0.9,
        relevance: 0.7,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      // Act & Assert
      await expect(knowledgeService.assessKnowledgeQuality(knowledgeItem))
        .rejects.toThrow('Quality scores must be between 0 and 1');
    });

    it('should handle empty content', async () => {
      // Arrange
      const knowledgeItem: KnowledgeItem = {
        id: 'empty-content',
        title: 'Empty Content Knowledge',
        content: '', // Empty content
        type: 'ARTICLE',
        authorId: 'user1',
        completeness: 0.8,
        accuracy: 0.9,
        relevance: 0.7,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      // Act
      const result = await knowledgeService.createKnowledgeItem(knowledgeItem);

      // Assert - Should handle empty content gracefully
      expect(result.id).toBe('empty-content');
      expect(result.content).toBe('');
    });

    it('should handle non-existent knowledge items', async () => {
      // Act & Assert
      await expect(knowledgeService.getKnowledgeItem('non-existent'))
        .rejects.toThrow('Knowledge item not found');
    });

    it('should handle invalid progress values', async () => {
      // Arrange
      const userProgress: UserProgress = {
        id: 'invalid-progress',
        userId: 'user1',
        learningPathId: 'path-1',
        knowledgeItemId: 'item-1',
        progress: 1.5, // Invalid progress > 1
        completed: false,
        startedAt: new Date(),
        updatedAt: new Date()
      };

      // Act & Assert
      await expect(knowledgeService.updateUserProgress(userProgress))
        .rejects.toThrow('Progress must be between 0 and 1');
    });
  });

  describe('Mathematical Precision', () => {
    it('should maintain precision in quality calculations', async () => {
      // Arrange - Test with precise values
      const knowledgeItem: KnowledgeItem = {
        id: 'precision-test',
        title: 'Precision Test Knowledge',
        content: 'Test content',
        type: 'ARTICLE',
        authorId: 'user1',
        completeness: 0.333, // Precise value
        accuracy: 0.666,      // Precise value
        relevance: 0.999,     // Precise value
        createdAt: new Date(),
        updatedAt: new Date()
      };

      // Act
      const result = await knowledgeService.assessKnowledgeQuality(knowledgeItem);

      // Assert - Should maintain precision
      // Expected: 0.333×0.3 + 0.666×0.4 + 0.999×0.3 = 0.0999 + 0.2664 + 0.2997 = 0.666
      expect(result.qualityScore).toBeCloseTo(0.666, 3);
    });

    it('should handle floating-point edge cases', async () => {
      // Arrange - Test floating-point edge cases
      const edgeCases = [
        { completeness: 0.0, accuracy: 0.0, relevance: 0.0 },
        { completeness: 0.1, accuracy: 0.2, relevance: 0.3 },
        { completeness: 0.9, accuracy: 0.8, relevance: 0.7 },
        { completeness: 1.0, accuracy: 1.0, relevance: 1.0 }
      ];

      for (const edgeCase of edgeCases) {
        const knowledgeItem: KnowledgeItem = {
          id: `edge-case-${edgeCase.completeness}`,
          title: `Edge Case ${edgeCase.completeness}`,
          content: 'Test content',
          type: 'ARTICLE',
          authorId: 'user1',
          completeness: edgeCase.completeness,
          accuracy: edgeCase.accuracy,
          relevance: edgeCase.relevance,
          createdAt: new Date(),
          updatedAt: new Date()
        };

        // Act
        const result = await knowledgeService.assessKnowledgeQuality(knowledgeItem);

        // Assert - Should handle edge cases correctly
        const expectedQuality = edgeCase.completeness * 0.3 + edgeCase.accuracy * 0.4 + edgeCase.relevance * 0.3;
        expect(result.qualityScore).toBeCloseTo(expectedQuality, 3);
      }
    });
  });
});
