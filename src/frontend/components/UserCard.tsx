// src/frontend/components/UserCard.tsx
import React from 'react';
import { User, ReputationScore, ReputationLevel } from '@/types';

interface UserCardProps {
  user: User;
  reputation: ReputationScore;
  onReputationUpdate?: (userId: string) => void;
}

const ReputationLevelIcon: React.FC<{ level: ReputationLevel }> = ({ level }) => {
  const icons = {
    [ReputationLevel.SEEDLING]: '🌱',
    [ReputationLevel.SPROUT]: '🌿',
    [ReputationLevel.TREE]: '🌳',
    [ReputationLevel.FOREST]: '🌲'
  };

  return <span className="text-2xl">{icons[level]}</span>;
};

const ReputationLevelName: React.FC<{ level: ReputationLevel }> = ({ level }) => {
  const names = {
    [ReputationLevel.SEEDLING]: 'Seedling',
    [ReputationLevel.SPROUT]: 'Sprout',
    [ReputationLevel.TREE]: 'Tree',
    [ReputationLevel.FOREST]: 'Forest'
  };

  return <span className="font-semibold text-gray-700">{names[level]}</span>;
};

export const UserCard: React.FC<UserCardProps> = ({ 
  user, 
  reputation, 
  onReputationUpdate 
}) => {
  const handleUpdateClick = () => {
    if (onReputationUpdate) {
      onReputationUpdate(user.id);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200 hover:shadow-lg transition-shadow">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold text-lg">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">{user.name}</h3>
            <p className="text-sm text-gray-500">{user.email}</p>
          </div>
        </div>
        
        <div className="text-right">
          <div className="flex items-center space-x-2">
            <ReputationLevelIcon level={reputation.level} />
            <ReputationLevelName level={reputation.level} />
          </div>
          <p className="text-sm text-gray-500">
            {reputation.score} points
          </p>
        </div>
      </div>

      <div className="mb-4">
        <div className="flex justify-between text-sm text-gray-600 mb-2">
          <span>Contributions</span>
          <span>{reputation.contributions.length}</span>
        </div>
        
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div 
            className="bg-gradient-to-r from-blue-500 to-purple-600 h-2 rounded-full transition-all duration-300"
            style={{ 
              width: `${Math.min((reputation.score / 500) * 100, 100)}%` 
            }}
          />
        </div>
      </div>

      <div className="flex justify-between items-center">
        <div className="text-xs text-gray-500">
          Last updated: {reputation.lastUpdated.toLocaleDateString()}
        </div>
        
        {onReputationUpdate && (
          <button
            onClick={handleUpdateClick}
            className="px-3 py-1 bg-blue-500 text-white text-sm rounded hover:bg-blue-600 transition-colors"
          >
            Update
          </button>
        )}
      </div>
    </div>
  );
};

export default UserCard;
