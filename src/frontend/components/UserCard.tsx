// src/frontend/components/UserCard.tsx
import React from 'react';
import { ReputationLevel, ReputationScore } from '../../shared/types';

interface UserCardProps {
  user: {
    id: string;
    name: string;
    email: string;
    profileImage?: string;
  };
  reputation?: ReputationScore;
  showReputation?: boolean;
}

export const UserCard: React.FC<UserCardProps> = ({ 
  user, 
  reputation, 
  showReputation = true 
}) => {
  const getLevelColor = (level: ReputationLevel): string => {
    switch (level) {
      case ReputationLevel.SEEDLING:
        return 'text-green-600 bg-green-100';
      case ReputationLevel.SPROUT:
        return 'text-blue-600 bg-blue-100';
      case ReputationLevel.TREE:
        return 'text-purple-600 bg-purple-100';
      case ReputationLevel.FOREST:
        return 'text-gold-600 bg-gold-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  const getLevelIcon = (level: ReputationLevel): string => {
    switch (level) {
      case ReputationLevel.SEEDLING:
        return '🌱';
      case ReputationLevel.SPROUT:
        return '🌿';
      case ReputationLevel.TREE:
        return '🌳';
      case ReputationLevel.FOREST:
        return '🌲';
      default:
        return '👤';
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
      <div className="flex items-center space-x-4">
        <div className="flex-shrink-0">
          {user.profileImage ? (
            <img
              className="h-12 w-12 rounded-full"
              src={user.profileImage}
              alt={user.name}
            />
          ) : (
            <div className="h-12 w-12 rounded-full bg-gray-300 flex items-center justify-center">
              <span className="text-gray-600 font-medium">
                {user.name.charAt(0).toUpperCase()}
              </span>
            </div>
          )}
        </div>
        
        <div className="flex-1 min-w-0">
          <h3 className="text-lg font-medium text-gray-900 truncate">
            {user.name}
          </h3>
          <p className="text-sm text-gray-500 truncate">
            {user.email}
          </p>
          
          {showReputation && reputation && (
            <div className="mt-2 flex items-center space-x-2">
              <span className="text-sm font-medium text-gray-700">
                Reputation:
              </span>
              <span className="text-lg font-bold text-gray-900">
                {reputation.score}
              </span>
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${getLevelColor(reputation.level)}`}>
                {getLevelIcon(reputation.level)} {reputation.level}
              </span>
            </div>
          )}
        </div>
      </div>
      
      {showReputation && reputation && (
        <div className="mt-4">
          <div className="flex justify-between text-sm text-gray-500">
            <span>Contributions: {reputation.contributions.length}</span>
            <span>Last updated: {new Date(reputation.lastUpdated).toLocaleDateString()}</span>
          </div>
        </div>
      )}
    </div>
  );
};