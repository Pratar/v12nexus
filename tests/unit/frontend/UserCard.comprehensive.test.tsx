// tests/unit/frontend/UserCard.comprehensive.test.tsx
import { render, screen } from '@testing-library/react';
import { UserCard } from '../../../src/frontend/components/UserCard';
import { ReputationLevel, User } from '../../../src/shared/types';

/**
 * Comprehensive TDD Tests for UserCard Component
 * Based on architectural documentation and mathematical model from v12.tex
 *
 * Component Features:
 * - Display user reputation with mathematical accuracy
 * - Show reputation level with visual indicators
 * - Display contribution statistics
 * - Show reputation history trends
 * - Integration with reputation system
 */

describe('UserCard - Comprehensive TDD Tests', () => {
  const mockUser: User = {
    id: 'user123',
    name: 'John Doe',
    email: 'john@example.com',
    walletAddress: '0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6',
    reputation: {
      score: 150,
      level: ReputationLevel.SPROUT,
      contributions: 25,
      history: [
        {
          timestamp: new Date('2024-10-01'),
          score: 100,
          change: 10,
          reason: 'contribution_validated'
        },
        {
          timestamp: new Date('2024-10-11'),
          score: 150,
          change: 50,
          reason: 'contribution_validated'
        }
      ]
    },
    permissions: {
      canSubmitContributions: true,
      canReviewContributions: true,
      canVoteOnProposals: true,
      canCreateProposals: false
    },
    joinedAt: new Date('2024-09-01'),
    lastActive: new Date('2024-10-11')
  };

  describe('Component Rendering', () => {
    it('should render user information correctly', () => {
      // Act
      render(<UserCard user={mockUser} />);

      // Assert
      expect(screen.getByText('John Doe')).toBeInTheDocument();
      expect(screen.getByText('john@example.com')).toBeInTheDocument();
      expect(screen.getByText('0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6')).toBeInTheDocument();
    });

    it('should render reputation score with mathematical accuracy', () => {
      // Act
      render(<UserCard user={mockUser} />);

      // Assert
      expect(screen.getByText('150')).toBeInTheDocument();
      expect(screen.getByText('SPROUT')).toBeInTheDocument();
      expect(screen.getByText('25 contributions')).toBeInTheDocument();
    });

    it('should render reputation level with correct styling', () => {
      // Act
      render(<UserCard user={mockUser} />);

      // Assert
      const levelElement = screen.getByText('SPROUT');
      expect(levelElement).toHaveClass('reputation-level-sprout');
    });
  });

  describe('Reputation Level Display', () => {
    it('should display SEEDLING level correctly', () => {
      // Arrange
      const seedlingUser = {
        ...mockUser,
        reputation: {
          ...mockUser.reputation,
          score: 25,
          level: ReputationLevel.SEEDLING
        }
      };

      // Act
      render(<UserCard user={seedlingUser} />);

      // Assert
      expect(screen.getByText('25')).toBeInTheDocument();
      expect(screen.getByText('SEEDLING')).toBeInTheDocument();
      expect(screen.getByText('SEEDLING')).toHaveClass('reputation-level-seedling');
    });

    it('should display TREE level correctly', () => {
      // Arrange
      const treeUser = {
        ...mockUser,
        reputation: {
          ...mockUser.reputation,
          score: 300,
          level: ReputationLevel.TREE
        }
      };

      // Act
      render(<UserCard user={treeUser} />);

      // Assert
      expect(screen.getByText('300')).toBeInTheDocument();
      expect(screen.getByText('TREE')).toBeInTheDocument();
      expect(screen.getByText('TREE')).toHaveClass('reputation-level-tree');
    });

    it('should display FOREST level correctly', () => {
      // Arrange
      const forestUser = {
        ...mockUser,
        reputation: {
          ...mockUser.reputation,
          score: 750,
          level: ReputationLevel.FOREST
        }
      };

      // Act
      render(<UserCard user={forestUser} />);

      // Assert
      expect(screen.getByText('750')).toBeInTheDocument();
      expect(screen.getByText('FOREST')).toBeInTheDocument();
      expect(screen.getByText('FOREST')).toHaveClass('reputation-level-forest');
    });
  });

  describe('Contribution Statistics', () => {
    it('should display contribution count correctly', () => {
      // Act
      render(<UserCard user={mockUser} />);

      // Assert
      expect(screen.getByText('25 contributions')).toBeInTheDocument();
    });

    it('should display contribution breakdown by type', () => {
      // Arrange
      const userWithBreakdown = {
        ...mockUser,
        reputation: {
          ...mockUser.reputation,
          contributionBreakdown: {
            CODE: 10,
            EDUCATION: 8,
            REVIEW: 5,
            MENTORING: 2
          }
        }
      };

      // Act
      render(<UserCard user={userWithBreakdown} />);

      // Assert
      expect(screen.getByText('Code: 10')).toBeInTheDocument();
      expect(screen.getByText('Education: 8')).toBeInTheDocument();
      expect(screen.getByText('Review: 5')).toBeInTheDocument();
      expect(screen.getByText('Mentoring: 2')).toBeInTheDocument();
    });
  });

  describe('Reputation History', () => {
    it('should display reputation trend correctly', () => {
      // Act
      render(<UserCard user={mockUser} />);

      // Assert
      expect(screen.getByText('+50 this month')).toBeInTheDocument();
      expect(screen.getByText('Trend: ↗️')).toBeInTheDocument();
    });

    it('should display negative trend correctly', () => {
      // Arrange
      const userWithNegativeTrend = {
        ...mockUser,
        reputation: {
          ...mockUser.reputation,
          score: 100,
          history: [
            {
              timestamp: new Date('2024-10-01'),
              score: 150,
              change: -50,
              reason: 'reputation_decay'
            },
            {
              timestamp: new Date('2024-10-11'),
              score: 100,
              change: -50,
              reason: 'reputation_decay'
            }
          ]
        }
      };

      // Act
      render(<UserCard user={userWithNegativeTrend} />);

      // Assert
      expect(screen.getByText('-50 this month')).toBeInTheDocument();
      expect(screen.getByText('Trend: ↘️')).toBeInTheDocument();
    });

    it('should display stable trend correctly', () => {
      // Arrange
      const userWithStableTrend = {
        ...mockUser,
        reputation: {
          ...mockUser.reputation,
          score: 150,
          history: [
            {
              timestamp: new Date('2024-10-01'),
              score: 150,
              change: 0,
              reason: 'no_change'
            },
            {
              timestamp: new Date('2024-10-11'),
              score: 150,
              change: 0,
              reason: 'no_change'
            }
          ]
        }
      };

      // Act
      render(<UserCard user={userWithStableTrend} />);

      // Assert
      expect(screen.getByText('0 this month')).toBeInTheDocument();
      expect(screen.getByText('Trend: ➡️')).toBeInTheDocument();
    });
  });

  describe('Permission Display', () => {
    it('should display user permissions correctly', () => {
      // Act
      render(<UserCard user={mockUser} />);

      // Assert
      expect(screen.getByText('✅ Can submit contributions')).toBeInTheDocument();
      expect(screen.getByText('✅ Can review contributions')).toBeInTheDocument();
      expect(screen.getByText('✅ Can vote on proposals')).toBeInTheDocument();
      expect(screen.getByText('❌ Can create proposals')).toBeInTheDocument();
    });

    it('should display all permissions as enabled for FOREST level', () => {
      // Arrange
      const forestUser = {
        ...mockUser,
        reputation: {
          ...mockUser.reputation,
          score: 750,
          level: ReputationLevel.FOREST
        },
        permissions: {
          canSubmitContributions: true,
          canReviewContributions: true,
          canVoteOnProposals: true,
          canCreateProposals: true
        }
      };

      // Act
      render(<UserCard user={forestUser} />);

      // Assert
      expect(screen.getByText('✅ Can submit contributions')).toBeInTheDocument();
      expect(screen.getByText('✅ Can review contributions')).toBeInTheDocument();
      expect(screen.getByText('✅ Can vote on proposals')).toBeInTheDocument();
      expect(screen.getByText('✅ Can create proposals')).toBeInTheDocument();
    });
  });

  describe('Mathematical Model Integration', () => {
    it('should calculate reputation percentage correctly', () => {
      // Act
      render(<UserCard user={mockUser} />);

      // Assert
      // For SPROUT level (50-150), score 150 should be 100% of level
      expect(screen.getByText('100% of SPROUT level')).toBeInTheDocument();
    });

    it('should calculate progress to next level correctly', () => {
      // Arrange
      const userNearNextLevel = {
        ...mockUser,
        reputation: {
          ...mockUser.reputation,
          score: 140,
          level: ReputationLevel.SPROUT
        }
      };

      // Act
      render(<UserCard user={userNearNextLevel} />);

      // Assert
      // For SPROUT level (50-150), score 140 is 90% of level
      expect(screen.getByText('90% of SPROUT level')).toBeInTheDocument();
      expect(screen.getByText('10 points to TREE')).toBeInTheDocument();
    });

    it('should display mathematical formula explanation', () => {
      // Act
      render(<UserCard user={mockUser} showFormula={true} />);

      // Assert
      expect(screen.getByText(/R_u\(t\) = Σ w_i · C_i\(t\) · V_i\(t\) · B_i\(t\)/)).toBeInTheDocument();
    });
  });

  describe('User Activity', () => {
    it('should display join date correctly', () => {
      // Act
      render(<UserCard user={mockUser} />);

      // Assert
      expect(screen.getByText('Joined: September 1, 2024')).toBeInTheDocument();
    });

    it('should display last active date correctly', () => {
      // Act
      render(<UserCard user={mockUser} />);

      // Assert
      expect(screen.getByText('Last active: October 11, 2024')).toBeInTheDocument();
    });

    it('should display activity status correctly', () => {
      // Act
      render(<UserCard user={mockUser} />);

      // Assert
      expect(screen.getByText('Status: Active')).toBeInTheDocument();
    });

    it('should display inactive status for old last active date', () => {
      // Arrange
      const inactiveUser = {
        ...mockUser,
        lastActive: new Date('2024-09-01') // 40 days ago
      };

      // Act
      render(<UserCard user={inactiveUser} />);

      // Assert
      expect(screen.getByText('Status: Inactive')).toBeInTheDocument();
    });
  });

  describe('Responsive Design', () => {
    it('should adapt to mobile viewport', () => {
      // Arrange
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 375
      });

      // Act
      render(<UserCard user={mockUser} />);

      // Assert
      expect(screen.getByTestId('user-card')).toHaveClass('mobile-view');
    });

    it('should adapt to desktop viewport', () => {
      // Arrange
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 1024
      });

      // Act
      render(<UserCard user={mockUser} />);

      // Assert
      expect(screen.getByTestId('user-card')).toHaveClass('desktop-view');
    });
  });

  describe('Accessibility', () => {
    it('should have proper ARIA labels', () => {
      // Act
      render(<UserCard user={mockUser} />);

      // Assert
      expect(screen.getByTestId('user-card')).toHaveAttribute('role', 'article');
      expect(screen.getByTestId('reputation-score')).toHaveAttribute('aria-label', 'Reputation score: 150');
      expect(screen.getByTestId('reputation-level')).toHaveAttribute('aria-label', 'Reputation level: SPROUT');
    });

    it('should have proper heading hierarchy', () => {
      // Act
      render(<UserCard user={mockUser} />);

      // Assert
      expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('John Doe');
      expect(screen.getByRole('heading', { level: 3 })).toHaveTextContent('Reputation');
    });
  });

  describe('Error Handling', () => {
    it('should handle missing user data gracefully', () => {
      // Arrange
      const incompleteUser = {
        id: 'user123',
        name: 'John Doe',
        email: 'john@example.com',
        walletAddress: '0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6'
      } as User;

      // Act
      render(<UserCard user={incompleteUser} />);

      // Assert
      expect(screen.getByText('Reputation data unavailable')).toBeInTheDocument();
    });

    it('should handle invalid reputation data gracefully', () => {
      // Arrange
      const userWithInvalidReputation = {
        ...mockUser,
        reputation: {
          score: -100, // Invalid negative score
          level: 'INVALID_LEVEL' as ReputationLevel,
          contributions: -5 // Invalid negative contributions
        }
      };

      // Act
      render(<UserCard user={userWithInvalidReputation} />);

      // Assert
      expect(screen.getByText('Invalid reputation data')).toBeInTheDocument();
    });
  });
});
