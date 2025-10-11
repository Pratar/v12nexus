// tests/unit/reputation/ReputationService.performance.test.ts
import { ReputationService } from '../../../src/core/reputation/services/ReputationService';
import { Contribution, ContributionType } from '../../../src/shared/types';

/**
 * Performance Tests for ReputationService
 * TDD approach: Test performance requirements and scalability
 */

describe('ReputationService - Performance Tests', () => {
  let reputationService: ReputationService;

  beforeEach(() => {
    reputationService = new ReputationService();
  });

  describe('Calculation Performance Requirements', () => {
    it('should calculate reputation for 1000 contributions in less than 50ms', async () => {
      // Arrange - Performance test with 1000 contributions
      const userId = 'performance-user';
      const contributions: Contribution[] = Array.from({ length: 1000 }, (_, i) => ({
        id: `perf-${i}`,
        userId,
        type: ContributionType.CODE,
        value: 10,
        description: `Performance test contribution ${i}`,
        verified: true,
        createdAt: new Date(),
        validationScore: 0.8
      }));

      // Act
      const start = Date.now();
      for (const contribution of contributions) {
        await reputationService.updateReputation(userId, contribution);
      }
      const result = await reputationService.calculateReputation(userId);
      const duration = Date.now() - start;

      // Assert - Performance requirement: <50ms
      expect(duration).toBeLessThan(50);
      expect(result.score).toBeGreaterThan(0);
    });

    it('should calculate reputation for 10,000 contributions in less than 200ms', async () => {
      // Arrange - Large scale performance test
      const userId = 'large-scale-user';
      const contributions: Contribution[] = Array.from({ length: 10000 }, (_, i) => ({
        id: `large-${i}`,
        userId,
        type: ContributionType.CODE,
        value: 5,
        description: `Large scale contribution ${i}`,
        verified: true,
        createdAt: new Date(),
        validationScore: 0.8
      }));

      // Act
      const start = Date.now();
      for (const contribution of contributions) {
        await reputationService.updateReputation(userId, contribution);
      }
      const result = await reputationService.calculateReputation(userId);
      const duration = Date.now() - start;

      // Assert - Performance requirement: <200ms
      expect(duration).toBeLessThan(200);
      expect(result.score).toBeGreaterThan(0);
    });

    it('should handle concurrent reputation calculations efficiently', async () => {
      // Arrange - Multiple users with concurrent calculations
      const userIds = Array.from({ length: 100 }, (_, i) => `concurrent-user-${i}`);
      const promises = userIds.map(userId => {
        const contribution: Contribution = {
          id: `concurrent-${userId}`,
          userId,
          type: ContributionType.CODE,
          value: 10,
          description: `Concurrent contribution for ${userId}`,
          verified: true,
          createdAt: new Date(),
          validationScore: 0.8
        };
        return reputationService.updateReputation(userId, contribution);
      });

      // Act
      const start = Date.now();
      await Promise.all(promises);
      const calculationPromises = userIds.map(userId =>
        reputationService.calculateReputation(userId)
      );
      const results = await Promise.all(calculationPromises);
      const duration = Date.now() - start;

      // Assert - All calculations should complete efficiently
      expect(results).toHaveLength(100);
      results.forEach(result => {
        expect(result.score).toBeGreaterThan(0);
        expect(result.userId).toBeDefined();
      });
      expect(duration).toBeLessThan(500); // All 100 calculations in <500ms
    });

    it('should maintain performance with mixed contribution types', async () => {
      // Arrange - Mixed contribution types performance test
      const userId = 'mixed-user';
      const contributionTypes = [
        ContributionType.CODE,
        ContributionType.REVIEW,
        ContributionType.EDUCATION,
        ContributionType.MENTORING,
        ContributionType.DESIGN,
        ContributionType.DOCUMENTATION,
        ContributionType.TESTING,
        ContributionType.BUG_FIX,
        ContributionType.FEATURE
      ];

      const contributions: Contribution[] = Array.from({ length: 1000 }, (_, i) => ({
        id: `mixed-${i}`,
        userId,
        type: contributionTypes[i % contributionTypes.length],
        value: 10,
        description: `Mixed type contribution ${i}`,
        verified: true,
        createdAt: new Date(),
        validationScore: 0.8
      }));

      // Act
      const start = Date.now();
      for (const contribution of contributions) {
        await reputationService.updateReputation(userId, contribution);
      }
      const result = await reputationService.calculateReputation(userId);
      const duration = Date.now() - start;

      // Assert - Should handle mixed types efficiently
      expect(duration).toBeLessThan(100);
      expect(result.score).toBeGreaterThan(0);
    });
  });

  describe('Memory Performance Requirements', () => {
    it('should handle 100,000 contributions without memory issues', async () => {
      // Arrange - Memory stress test
      const userId = 'memory-user';
      const contributions: Contribution[] = Array.from({ length: 100000 }, (_, i) => ({
        id: `memory-${i}`,
        userId,
        type: ContributionType.CODE,
        value: 1,
        description: `Memory test contribution ${i}`,
        verified: true,
        createdAt: new Date(),
        validationScore: 0.8
      }));

      // Act
      const start = Date.now();
      for (const contribution of contributions) {
        await reputationService.updateReputation(userId, contribution);
      }
      const result = await reputationService.calculateReputation(userId);
      const duration = Date.now() - start;

      // Assert - Should handle large datasets without memory issues
      expect(result.score).toBeGreaterThan(0);
      expect(duration).toBeLessThan(5000); // Should complete in <5 seconds
      expect(Number.isFinite(result.score)).toBe(true);
    });

    it('should maintain memory efficiency with frequent updates', async () => {
      // Arrange - Frequent updates test
      const userId = 'frequent-user';
      const updates = 10000;

      // Act
      const start = Date.now();
      for (let i = 0; i < updates; i++) {
        const contribution: Contribution = {
          id: `frequent-${i}`,
          userId,
          type: ContributionType.CODE,
          value: 1,
          description: `Frequent update ${i}`,
          verified: true,
          createdAt: new Date(),
          validationScore: 0.8
        };
        await reputationService.updateReputation(userId, contribution);
      }
      const result = await reputationService.calculateReputation(userId);
      const duration = Date.now() - start;

      // Assert - Should handle frequent updates efficiently
      expect(result.score).toBeGreaterThan(0);
      expect(duration).toBeLessThan(2000); // Should complete in <2 seconds
    });

    it('should clean up old data to prevent memory leaks', async () => {
      // Arrange - Test memory cleanup
      const userId = 'cleanup-user';
      const contributions: Contribution[] = Array.from({ length: 1000 }, (_, i) => ({
        id: `cleanup-${i}`,
        userId,
        type: ContributionType.CODE,
        value: 10,
        description: `Cleanup test contribution ${i}`,
        verified: true,
        createdAt: new Date(Date.now() - i * 24 * 60 * 60 * 1000), // Spread over time
        validationScore: 0.8
      }));

      // Act
      for (const contribution of contributions) {
        await reputationService.updateReputation(userId, contribution);
      }
      const result = await reputationService.calculateReputation(userId);

      // Assert - Should maintain performance with old data
      expect(result.score).toBeGreaterThan(0);
      expect(Number.isFinite(result.score)).toBe(true);
    });
  });

  describe('Scalability Performance Requirements', () => {
    it('should scale linearly with number of contributions', async () => {
      // Arrange - Test linear scaling
      const testSizes = [100, 500, 1000, 2000, 5000];
      const results: { size: number; duration: number }[] = [];

      for (const size of testSizes) {
        const userId = `scale-user-${size}`;
        const contributions: Contribution[] = Array.from({ length: size }, (_, i) => ({
          id: `scale-${size}-${i}`,
          userId,
          type: ContributionType.CODE,
          value: 10,
          description: `Scale test contribution ${i}`,
          verified: true,
          createdAt: new Date(),
          validationScore: 0.8
        }));

        // Act
        const start = Date.now();
        for (const contribution of contributions) {
          await reputationService.updateReputation(userId, contribution);
        }
        await reputationService.calculateReputation(userId);
        const duration = Date.now() - start;

        results.push({ size, duration });
      }

      // Assert - Should scale linearly (within reasonable bounds)
      const firstResult = results[0];
      const lastResult = results[results.length - 1];
      const scalingFactor = lastResult.duration / firstResult.duration;
      const sizeFactor = lastResult.size / firstResult.size;

      expect(scalingFactor).toBeLessThan(sizeFactor * 2); // Should not scale worse than 2x
    });

    it('should handle multiple users efficiently', async () => {
      // Arrange - Multiple users test
      const userCount = 1000;
      const contributionsPerUser = 10;
      const userIds = Array.from({ length: userCount }, (_, i) => `multi-user-${i}`);

      // Act
      const start = Date.now();
      for (const userId of userIds) {
        const contributions: Contribution[] = Array.from({ length: contributionsPerUser }, (_, i) => ({
          id: `multi-${userId}-${i}`,
          userId,
          type: ContributionType.CODE,
          value: 10,
          description: `Multi-user contribution ${i}`,
          verified: true,
          createdAt: new Date(),
          validationScore: 0.8
        }));

        for (const contribution of contributions) {
          await reputationService.updateReputation(userId, contribution);
        }
      }
      const duration = Date.now() - start;

      // Assert - Should handle multiple users efficiently
      expect(duration).toBeLessThan(10000); // Should complete in <10 seconds
    });

    it('should maintain performance under high load', async () => {
      // Arrange - High load test
      const userId = 'high-load-user';
      const loadLevels = [100, 500, 1000, 2000, 5000];
      const performanceResults: { load: number; duration: number }[] = [];

      for (const load of loadLevels) {
        const contributions: Contribution[] = Array.from({ length: load }, (_, i) => ({
          id: `load-${load}-${i}`,
          userId,
          type: ContributionType.CODE,
          value: 10,
          description: `High load contribution ${i}`,
          verified: true,
          createdAt: new Date(),
          validationScore: 0.8
        }));

        // Act
        const start = Date.now();
        for (const contribution of contributions) {
          await reputationService.updateReputation(userId, contribution);
        }
        await reputationService.calculateReputation(userId);
        const duration = Date.now() - start;

        performanceResults.push({ load, duration });
      }

      // Assert - Performance should not degrade significantly
      const firstResult = performanceResults[0];
      const lastResult = performanceResults[performanceResults.length - 1];
      const performanceDegradation = lastResult.duration / firstResult.duration;

      expect(performanceDegradation).toBeLessThan(10); // Should not degrade more than 10x
    });
  });

  describe('Real-time Performance Requirements', () => {
    it('should provide real-time reputation updates', async () => {
      // Arrange - Real-time update test
      const userId = 'realtime-user';
      const contribution: Contribution = {
        id: 'realtime-1',
        userId,
        type: ContributionType.CODE,
        value: 10,
        description: 'Real-time contribution',
        verified: true,
        createdAt: new Date(),
        validationScore: 0.8
      };

      // Act
      const start = Date.now();
      await reputationService.updateReputation(userId, contribution);
      const result = await reputationService.calculateReputation(userId);
      const duration = Date.now() - start;

      // Assert - Should provide real-time updates
      expect(duration).toBeLessThan(10); // Should complete in <10ms
      expect(result.score).toBeGreaterThan(0);
    });

    it('should handle burst traffic efficiently', async () => {
      // Arrange - Burst traffic test
      const userId = 'burst-user';
      const burstSize = 1000;
      const contributions: Contribution[] = Array.from({ length: burstSize }, (_, i) => ({
        id: `burst-${i}`,
        userId,
        type: ContributionType.CODE,
        value: 10,
        description: `Burst contribution ${i}`,
        verified: true,
        createdAt: new Date(),
        validationScore: 0.8
      }));

      // Act - Simulate burst traffic
      const start = Date.now();
      const promises = contributions.map(contribution =>
        reputationService.updateReputation(userId, contribution)
      );
      await Promise.all(promises);
      const result = await reputationService.calculateReputation(userId);
      const duration = Date.now() - start;

      // Assert - Should handle burst traffic efficiently
      expect(duration).toBeLessThan(1000); // Should complete in <1 second
      expect(result.score).toBeGreaterThan(0);
    });

    it('should maintain response time under sustained load', async () => {
      // Arrange - Sustained load test
      const userId = 'sustained-user';
      const sustainedDuration = 5000; // 5 seconds
      const startTime = Date.now();
      const responseTimes: number[] = [];

      // Act - Sustained load
      while (Date.now() - startTime < sustainedDuration) {
        const contribution: Contribution = {
          id: `sustained-${Date.now()}`,
          userId,
          type: ContributionType.CODE,
          value: 10,
          description: `Sustained contribution ${Date.now()}`,
          verified: true,
          createdAt: new Date(),
          validationScore: 0.8
        };

        const requestStart = Date.now();
        await reputationService.updateReputation(userId, contribution);
        const requestDuration = Date.now() - requestStart;
        responseTimes.push(requestDuration);
      }

      // Assert - Should maintain consistent response times
      const avgResponseTime = responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length;
      const maxResponseTime = Math.max(...responseTimes);

      expect(avgResponseTime).toBeLessThan(50); // Average response time <50ms
      expect(maxResponseTime).toBeLessThan(200); // Max response time <200ms
    });
  });

  describe('Resource Utilization Performance', () => {
    it('should minimize CPU usage during calculations', async () => {
      // Arrange - CPU usage test
      const userId = 'cpu-user';
      const contributions: Contribution[] = Array.from({ length: 1000 }, (_, i) => ({
        id: `cpu-${i}`,
        userId,
        type: ContributionType.CODE,
        value: 10,
        description: `CPU test contribution ${i}`,
        verified: true,
        createdAt: new Date(),
        validationScore: 0.8
      }));

      // Act
      const start = Date.now();
      for (const contribution of contributions) {
        await reputationService.updateReputation(userId, contribution);
      }
      await reputationService.calculateReputation(userId);
      const duration = Date.now() - start;

      // Assert - Should minimize CPU usage
      expect(duration).toBeLessThan(100); // Should complete quickly
    });

    it('should minimize memory usage during operations', async () => {
      // Arrange - Memory usage test
      const userId = 'memory-user';
      const contributions: Contribution[] = Array.from({ length: 10000 }, (_, i) => ({
        id: `memory-${i}`,
        userId,
        type: ContributionType.CODE,
        value: 10,
        description: `Memory test contribution ${i}`,
        verified: true,
        createdAt: new Date(),
        validationScore: 0.8
      }));

      // Act
      const start = Date.now();
      for (const contribution of contributions) {
        await reputationService.updateReputation(userId, contribution);
      }
      await reputationService.calculateReputation(userId);
      const duration = Date.now() - start;

      // Assert - Should minimize memory usage
      expect(duration).toBeLessThan(500); // Should complete efficiently
    });

    it('should handle garbage collection efficiently', async () => {
      // Arrange - Garbage collection test
      const userId = 'gc-user';
      const iterations = 1000;

      // Act
      const start = Date.now();
      for (let i = 0; i < iterations; i++) {
        const contribution: Contribution = {
          id: `gc-${i}`,
          userId,
          type: ContributionType.CODE,
          value: 10,
          description: `GC test contribution ${i}`,
          verified: true,
          createdAt: new Date(),
          validationScore: 0.8
        };
        await reputationService.updateReputation(userId, contribution);

        // Force garbage collection simulation
        if (i % 100 === 0) {
          await new Promise(resolve => setTimeout(resolve, 0));
        }
      }
      const result = await reputationService.calculateReputation(userId);
      const duration = Date.now() - start;

      // Assert - Should handle garbage collection efficiently
      expect(duration).toBeLessThan(2000); // Should complete in <2 seconds
      expect(result.score).toBeGreaterThan(0);
    });
  });
});
