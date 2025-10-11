// src/api/rest/controllers/ReputationController.ts
import { Request, Response } from 'express';
import { ReputationCalculator } from '../../../core/reputation/calculators/ReputationCalculator';
import { Contribution, ReputationScore } from '../../../shared/types';
import { ApiResponse } from '../../../shared/types/common';

export class ReputationController {
  private reputationCalculator: ReputationCalculator;

  constructor() {
    this.reputationCalculator = new ReputationCalculator();
  }

  /**
   * Получить репутацию пользователя
   */
  public async getUserReputation(req: Request, res: Response): Promise<void> {
    try {
      const { userId } = req.params;
      
      // In a real implementation, this would fetch from database
      const contributions: Contribution[] = []; // Mock data
      
      const reputation = this.reputationCalculator.calculateReputation(contributions);
      
      const response: ApiResponse<ReputationScore> = {
        success: true,
        data: reputation,
        timestamp: new Date()
      };

      res.json(response);
    } catch (error) {
      const response: ApiResponse = {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date()
      };

      res.status(500).json(response);
    }
  }

  /**
   * Calculate reputation for given contributions
   */
  public async calculateReputation(req: Request, res: Response): Promise<void> {
    try {
      const { contributions } = req.body;
      
      if (!Array.isArray(contributions)) {
        throw new Error('Contributions must be an array');
      }

      const reputation = this.reputationCalculator.calculateReputation(contributions);
      
      const response: ApiResponse<ReputationScore> = {
        success: true,
        data: reputation,
        timestamp: new Date()
      };

      res.json(response);
    } catch (error) {
      const response: ApiResponse = {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date()
      };

      res.status(400).json(response);
    }
  }

  /**
   * Get reputation history
   */
  public async getReputationHistory(req: Request, res: Response): Promise<void> {
    try {
      const { userId } = req.params;
      const { page = 1, limit = 10 } = req.query;
      
      // Mock implementation
      const history = [];
      
      const response: ApiResponse<any[]> = {
        success: true,
        data: history,
        timestamp: new Date()
      };

      res.json(response);
    } catch (error) {
      const response: ApiResponse = {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date()
      };

      res.status(500).json(response);
    }
  }

  /**
   * Get reputation metrics
   */
  public async getMetrics(req: Request, res: Response): Promise<void> {
    try {
      const metrics = {
        totalUsers: 0,
        averageScore: 0,
        levelDistribution: {},
        topContributors: []
      };
      
      const response: ApiResponse<any> = {
        success: true,
        data: metrics,
        timestamp: new Date()
      };

      res.json(response);
    } catch (error) {
      const response: ApiResponse = {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date()
      };

      res.status(500).json(response);
    }
  }

  /**
   * Update contribution weights
   */
  public async updateWeights(req: Request, res: Response): Promise<void> {
    try {
      const { weights } = req.body;
      
      if (!weights || typeof weights !== 'object') {
        throw new Error('Weights must be an object');
      }

      this.reputationCalculator.updateWeights(weights);
      
      const response: ApiResponse = {
        success: true,
        message: 'Weights updated successfully',
        timestamp: new Date()
      };

      res.json(response);
    } catch (error) {
      const response: ApiResponse = {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date()
      };

      res.status(400).json(response);
    }
  }
}
