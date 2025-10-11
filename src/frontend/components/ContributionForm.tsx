// src/frontend/components/ContributionForm.tsx
import React, { useState } from 'react';
import { ContributionType } from '../../shared/types';

interface ContributionFormProps {
  onSubmit: (contribution: any) => void;
  onCancel: () => void;
  userId: string;
}

export const ContributionForm: React.FC<ContributionFormProps> = ({
  onSubmit,
  onCancel,
  userId
}) => {
  const [formData, setFormData] = useState({
    type: ContributionType.CODE,
    description: '',
    value: 0,
    metadata: {}
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const contribution = {
        ...formData,
        userId,
        verified: false,
        validationScore: 0,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      await onSubmit(contribution);
    } catch (error) {
      console.error('Error submitting contribution:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'value' ? Number(value) : value
    }));
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
      <h2 className="text-xl font-bold text-gray-900 mb-4">
        Submit New Contribution
      </h2>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="type" className="block text-sm font-medium text-gray-700 mb-1">
            Contribution Type
          </label>
          <select
            id="type"
            name="type"
            value={formData.type}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          >
            <option value={ContributionType.CODE}>Code</option>
            <option value={ContributionType.REVIEW}>Review</option>
            <option value={ContributionType.EDUCATION}>Education</option>
            <option value={ContributionType.MENTORING}>Mentoring</option>
            <option value={ContributionType.DESIGN}>Design</option>
            <option value={ContributionType.DOCUMENTATION}>Documentation</option>
            <option value={ContributionType.TESTING}>Testing</option>
            <option value={ContributionType.BUG_FIX}>Bug Fix</option>
            <option value={ContributionType.FEATURE}>Feature</option>
          </select>
        </div>

        <div>
          <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
            Description
          </label>
          <textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            rows={4}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Describe your contribution..."
            required
          />
        </div>

        <div>
          <label htmlFor="value" className="block text-sm font-medium text-gray-700 mb-1">
            Value (Points)
          </label>
          <input
            type="number"
            id="value"
            name="value"
            value={formData.value}
            onChange={handleChange}
            min="1"
            max="100"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>

        <div className="flex justify-end space-x-3 pt-4">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 border border-gray-300 rounded-md hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-500"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
          >
            {isSubmitting ? 'Submitting...' : 'Submit Contribution'}
          </button>
        </div>
      </form>
    </div>
  );
};
