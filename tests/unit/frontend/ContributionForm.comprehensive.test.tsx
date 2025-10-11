// tests/unit/frontend/ContributionForm.comprehensive.test.tsx
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { ContributionForm } from '../../../src/frontend/components/ContributionForm';
import { ContributionType } from '../../../src/shared/types';

/**
 * Comprehensive TDD Tests for ContributionForm Component
 * Based on architectural documentation and mathematical model from v12.tex
 *
 * Component Features:
 * - Form validation with mathematical constraints
 * - Contribution type selection with weights
 * - Quality, impact, and scope scoring
 * - Real-time validation feedback
 * - Integration with reputation system
 */

describe('ContributionForm - Comprehensive TDD Tests', () => {
  const mockOnSubmit = jest.fn();
  const mockOnCancel = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Form Rendering', () => {
    it('should render all form fields correctly', () => {
      // Act
      render(<ContributionForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);

      // Assert
      expect(screen.getByLabelText(/contribution type/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/title/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/description/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/content/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/quality score/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/impact score/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/scope score/i)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /submit/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /cancel/i })).toBeInTheDocument();
    });

    it('should display contribution type options with weights', () => {
      // Act
      render(<ContributionForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);

      // Assert
      expect(screen.getByText(/code \(weight: 1\.0\)/i)).toBeInTheDocument();
      expect(screen.getByText(/education \(weight: 1\.2\)/i)).toBeInTheDocument();
      expect(screen.getByText(/mentoring \(weight: 1\.5\)/i)).toBeInTheDocument();
      expect(screen.getByText(/review \(weight: 0\.8\)/i)).toBeInTheDocument();
      expect(screen.getByText(/documentation \(weight: 0\.7\)/i)).toBeInTheDocument();
    });
  });

  describe('Form Validation', () => {
    it('should validate required fields', async () => {
      // Act
      render(<ContributionForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);
      fireEvent.click(screen.getByRole('button', { name: /submit/i }));

      // Assert
      await waitFor(() => {
        expect(screen.getByText(/title is required/i)).toBeInTheDocument();
        expect(screen.getByText(/description is required/i)).toBeInTheDocument();
        expect(screen.getByText(/content is required/i)).toBeInTheDocument();
      });
      expect(mockOnSubmit).not.toHaveBeenCalled();
    });

    it('should validate title length', async () => {
      // Act
      render(<ContributionForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);

      fireEvent.change(screen.getByLabelText(/title/i), {
        target: { value: 'A' } // Too short
      });
      fireEvent.click(screen.getByRole('button', { name: /submit/i }));

      // Assert
      await waitFor(() => {
        expect(screen.getByText(/title must be at least 5 characters/i)).toBeInTheDocument();
      });
      expect(mockOnSubmit).not.toHaveBeenCalled();
    });

    it('should validate description length', async () => {
      // Act
      render(<ContributionForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);

      fireEvent.change(screen.getByLabelText(/description/i), {
        target: { value: 'Short' } // Too short
      });
      fireEvent.click(screen.getByRole('button', { name: /submit/i }));

      // Assert
      await waitFor(() => {
        expect(screen.getByText(/description must be at least 10 characters/i)).toBeInTheDocument();
      });
      expect(mockOnSubmit).not.toHaveBeenCalled();
    });

    it('should validate content length', async () => {
      // Act
      render(<ContributionForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);

      fireEvent.change(screen.getByLabelText(/content/i), {
        target: { value: 'Short' } // Too short
      });
      fireEvent.click(screen.getByRole('button', { name: /submit/i }));

      // Assert
      await waitFor(() => {
        expect(screen.getByText(/content must be at least 20 characters/i)).toBeInTheDocument();
      });
      expect(mockOnSubmit).not.toHaveBeenCalled();
    });
  });

  describe('Mathematical Model Integration', () => {
    it('should validate quality score range (0-1)', async () => {
      // Act
      render(<ContributionForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);

      fireEvent.change(screen.getByLabelText(/quality score/i), {
        target: { value: '1.5' } // Invalid > 1
      });
      fireEvent.click(screen.getByRole('button', { name: /submit/i }));

      // Assert
      await waitFor(() => {
        expect(screen.getByText(/quality score must be between 0 and 1/i)).toBeInTheDocument();
      });
      expect(mockOnSubmit).not.toHaveBeenCalled();
    });

    it('should validate impact score range (0-1)', async () => {
      // Act
      render(<ContributionForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);

      fireEvent.change(screen.getByLabelText(/impact score/i), {
        target: { value: '-0.5' } // Invalid < 0
      });
      fireEvent.click(screen.getByRole('button', { name: /submit/i }));

      // Assert
      await waitFor(() => {
        expect(screen.getByText(/impact score must be between 0 and 1/i)).toBeInTheDocument();
      });
      expect(mockOnSubmit).not.toHaveBeenCalled();
    });

    it('should validate scope score range (0-1)', async () => {
      // Act
      render(<ContributionForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);

      fireEvent.change(screen.getByLabelText(/scope score/i), {
        target: { value: '2.0' } // Invalid > 1
      });
      fireEvent.click(screen.getByRole('button', { name: /submit/i }));

      // Assert
      await waitFor(() => {
        expect(screen.getByText(/scope score must be between 0 and 1/i)).toBeInTheDocument();
      });
      expect(mockOnSubmit).not.toHaveBeenCalled();
    });

    it('should calculate contribution value using mathematical formula', async () => {
      // Act
      render(<ContributionForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);

      fireEvent.change(screen.getByLabelText(/contribution type/i), {
        target: { value: ContributionType.CODE }
      });
      fireEvent.change(screen.getByLabelText(/title/i), {
        target: { value: 'Test Contribution' }
      });
      fireEvent.change(screen.getByLabelText(/description/i), {
        target: { value: 'Test description for contribution' }
      });
      fireEvent.change(screen.getByLabelText(/content/i), {
        target: { value: 'Test content for contribution implementation' }
      });
      fireEvent.change(screen.getByLabelText(/quality score/i), {
        target: { value: '0.9' }
      });
      fireEvent.change(screen.getByLabelText(/impact score/i), {
        target: { value: '0.8' }
      });
      fireEvent.change(screen.getByLabelText(/scope score/i), {
        target: { value: '0.7' }
      });

      fireEvent.click(screen.getByRole('button', { name: /submit/i }));

      // Assert
      await waitFor(() => {
        expect(mockOnSubmit).toHaveBeenCalledWith({
          type: ContributionType.CODE,
          title: 'Test Contribution',
          description: 'Test description for contribution',
          content: 'Test content for contribution implementation',
          quality: 0.9,
          impact: 0.8,
          scope: 0.7,
          value: 0.9 * 0.8 * 0.7, // C_i(t) = Q_i(t) × I_i(t) × S_i(t)
          weight: 1.0 // CODE weight
        });
      });
    });
  });

  describe('User Experience', () => {
    it('should show real-time validation feedback', async () => {
      // Act
      render(<ContributionForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);

      fireEvent.change(screen.getByLabelText(/title/i), {
        target: { value: 'Test' }
      });

      // Assert
      await waitFor(() => {
        expect(screen.getByText(/title must be at least 5 characters/i)).toBeInTheDocument();
      });
    });

    it('should show contribution value preview', async () => {
      // Act
      render(<ContributionForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);

      fireEvent.change(screen.getByLabelText(/quality score/i), {
        target: { value: '0.9' }
      });
      fireEvent.change(screen.getByLabelText(/impact score/i), {
        target: { value: '0.8' }
      });
      fireEvent.change(screen.getByLabelText(/scope score/i), {
        target: { value: '0.7' }
      });

      // Assert
      await waitFor(() => {
        expect(screen.getByText(/contribution value: 0\.504/i)).toBeInTheDocument();
      });
    });

    it('should show estimated reputation impact', async () => {
      // Act
      render(<ContributionForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);

      fireEvent.change(screen.getByLabelText(/contribution type/i), {
        target: { value: ContributionType.MENTORING }
      });
      fireEvent.change(screen.getByLabelText(/quality score/i), {
        target: { value: '0.9' }
      });
      fireEvent.change(screen.getByLabelText(/impact score/i), {
        target: { value: '0.8' }
      });
      fireEvent.change(screen.getByLabelText(/scope score/i), {
        target: { value: '0.7' }
      });

      // Assert
      await waitFor(() => {
        expect(screen.getByText(/estimated reputation impact: 0\.756/i)).toBeInTheDocument();
      });
    });
  });

  describe('Form Submission', () => {
    it('should submit valid form data', async () => {
      // Act
      render(<ContributionForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);

      fireEvent.change(screen.getByLabelText(/contribution type/i), {
        target: { value: ContributionType.CODE }
      });
      fireEvent.change(screen.getByLabelText(/title/i), {
        target: { value: 'Test Contribution' }
      });
      fireEvent.change(screen.getByLabelText(/description/i), {
        target: { value: 'Test description for contribution' }
      });
      fireEvent.change(screen.getByLabelText(/content/i), {
        target: { value: 'Test content for contribution implementation' }
      });
      fireEvent.change(screen.getByLabelText(/quality score/i), {
        target: { value: '0.9' }
      });
      fireEvent.change(screen.getByLabelText(/impact score/i), {
        target: { value: '0.8' }
      });
      fireEvent.change(screen.getByLabelText(/scope score/i), {
        target: { value: '0.7' }
      });

      fireEvent.click(screen.getByRole('button', { name: /submit/i }));

      // Assert
      await waitFor(() => {
        expect(mockOnSubmit).toHaveBeenCalledWith({
          type: ContributionType.CODE,
          title: 'Test Contribution',
          description: 'Test description for contribution',
          content: 'Test content for contribution implementation',
          quality: 0.9,
          impact: 0.8,
          scope: 0.7,
          value: 0.504,
          weight: 1.0
        });
      });
    });

    it('should handle submission errors gracefully', async () => {
      // Arrange
      const mockOnSubmitError = jest.fn().mockRejectedValue(new Error('Submission failed'));
      render(<ContributionForm onSubmit={mockOnSubmitError} onCancel={mockOnCancel} />);

      // Fill valid form data
      fireEvent.change(screen.getByLabelText(/contribution type/i), {
        target: { value: ContributionType.CODE }
      });
      fireEvent.change(screen.getByLabelText(/title/i), {
        target: { value: 'Test Contribution' }
      });
      fireEvent.change(screen.getByLabelText(/description/i), {
        target: { value: 'Test description for contribution' }
      });
      fireEvent.change(screen.getByLabelText(/content/i), {
        target: { value: 'Test content for contribution implementation' }
      });
      fireEvent.change(screen.getByLabelText(/quality score/i), {
        target: { value: '0.9' }
      });
      fireEvent.change(screen.getByLabelText(/impact score/i), {
        target: { value: '0.8' }
      });
      fireEvent.change(screen.getByLabelText(/scope score/i), {
        target: { value: '0.7' }
      });

      fireEvent.click(screen.getByRole('button', { name: /submit/i }));

      // Assert
      await waitFor(() => {
        expect(screen.getByText(/submission failed/i)).toBeInTheDocument();
      });
    });
  });

  describe('Form Reset', () => {
    it('should reset form when cancel is clicked', () => {
      // Act
      render(<ContributionForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);

      fireEvent.change(screen.getByLabelText(/title/i), {
        target: { value: 'Test Title' }
      });
      fireEvent.click(screen.getByRole('button', { name: /cancel/i }));

      // Assert
      expect(mockOnCancel).toHaveBeenCalled();
      expect(screen.getByLabelText(/title/i)).toHaveValue('');
    });

    it('should reset form after successful submission', async () => {
      // Act
      render(<ContributionForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);

      fireEvent.change(screen.getByLabelText(/contribution type/i), {
        target: { value: ContributionType.CODE }
      });
      fireEvent.change(screen.getByLabelText(/title/i), {
        target: { value: 'Test Contribution' }
      });
      fireEvent.change(screen.getByLabelText(/description/i), {
        target: { value: 'Test description for contribution' }
      });
      fireEvent.change(screen.getByLabelText(/content/i), {
        target: { value: 'Test content for contribution implementation' }
      });
      fireEvent.change(screen.getByLabelText(/quality score/i), {
        target: { value: '0.9' }
      });
      fireEvent.change(screen.getByLabelText(/impact score/i), {
        target: { value: '0.8' }
      });
      fireEvent.change(screen.getByLabelText(/scope score/i), {
        target: { value: '0.7' }
      });

      fireEvent.click(screen.getByRole('button', { name: /submit/i }));

      // Assert
      await waitFor(() => {
        expect(mockOnSubmit).toHaveBeenCalled();
        expect(screen.getByLabelText(/title/i)).toHaveValue('');
        expect(screen.getByLabelText(/description/i)).toHaveValue('');
        expect(screen.getByLabelText(/content/i)).toHaveValue('');
      });
    });
  });

  describe('Accessibility', () => {
    it('should have proper ARIA labels', () => {
      // Act
      render(<ContributionForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);

      // Assert
      expect(screen.getByLabelText(/contribution type/i)).toHaveAttribute('aria-required', 'true');
      expect(screen.getByLabelText(/title/i)).toHaveAttribute('aria-required', 'true');
      expect(screen.getByLabelText(/description/i)).toHaveAttribute('aria-required', 'true');
      expect(screen.getByLabelText(/content/i)).toHaveAttribute('aria-required', 'true');
    });

    it('should have proper form validation attributes', () => {
      // Act
      render(<ContributionForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);

      // Assert
      expect(screen.getByLabelText(/quality score/i)).toHaveAttribute('min', '0');
      expect(screen.getByLabelText(/quality score/i)).toHaveAttribute('max', '1');
      expect(screen.getByLabelText(/impact score/i)).toHaveAttribute('min', '0');
      expect(screen.getByLabelText(/impact score/i)).toHaveAttribute('max', '1');
      expect(screen.getByLabelText(/scope score/i)).toHaveAttribute('min', '0');
      expect(screen.getByLabelText(/scope score/i)).toHaveAttribute('max', '1');
    });
  });
});
