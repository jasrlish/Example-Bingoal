import React, { useMemo } from 'react';
import { Goal } from '../types';
import { GoalTile } from './GoalTile';
import { CATEGORIES, CATEGORY_ACCENTS } from '../constants';

interface BingoGridProps {
  goals: Goal[];
  onToggleGoal: (id: string) => void;
  onEditGoal: (goal: Goal) => void;
  winningSquareIds: Set<string>;
}

export const BingoGrid: React.FC<BingoGridProps> = ({ goals, onToggleGoal, onEditGoal, winningSquareIds }) => {
  const sortedGoals = useMemo(() => {
    return [...goals].sort((a, b) => {
      if (a.row !== b.row) return a.row - b.row;
      return a.col - b.col;
    });
  }, [goals]);

  return (
    <div className="w-full">
      {/* Category Column Headers */}
      <div className="grid grid-cols-5 gap-2 md:gap-4 mb-4 md:mb-10">
        {CATEGORIES.map((category) => (
          <div key={category} className="text-center group">
            <div className={`h-1 md:h-2 w-6 md:w-12 mx-auto rounded-full mb-2 md:mb-4 transition-all duration-300 group-hover:scale-x-150 ${CATEGORY_ACCENTS[category]}`} />
            <span className="text-[7px] md:text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 block truncate px-0.5 transition-colors group-hover:text-gray-700">
              {category}
            </span>
          </div>
        ))}
      </div>

      {/* The Grid */}
      <div className="grid grid-cols-5 gap-2 md:gap-5 w-full max-w-5xl mx-auto">
        {sortedGoals.map((goal) => (
          <GoalTile 
            key={goal.id} 
            goal={goal} 
            onToggle={onToggleGoal} 
            onEdit={onEditGoal} 
            isWinning={winningSquareIds.has(goal.id)}
          />
        ))}
      </div>
    </div>
  );
};