import React from 'react';
import { Goal } from '../types';
import { CATEGORY_COLORS, CATEGORY_ACCENTS } from '../constants';
import { Check, Edit2, Star, Sparkles } from 'lucide-react';

interface GoalTileProps {
  goal: Goal;
  onToggle: (id: string) => void;
  onEdit: (goal: Goal) => void;
  isWinning?: boolean;
}

export const GoalTile: React.FC<GoalTileProps> = ({ goal, onToggle, onEdit, isWinning }) => {
  const isFreeSpace = goal.row === 2 && goal.col === 2;
  const colorClass = isFreeSpace ? 'bg-amber-50 border-amber-300' : CATEGORY_COLORS[goal.category];
  const accentClass = isFreeSpace ? 'bg-amber-500' : CATEGORY_ACCENTS[goal.category];

  const handleTileClick = () => {
    if (isFreeSpace) return;
    
    // If the goal is empty, tapping it opens the editor
    if (!goal.text || goal.text.trim() === '') {
      onEdit(goal);
    } else {
      onToggle(goal.id);
    }
  };

  return (
    <div 
      className={`relative group h-32 md:h-44 w-full p-3 md:p-5 rounded-2xl md:rounded-[2.5rem] border-2 transition-all duration-500 flex flex-col items-center justify-center overflow-hidden touch-manipulation select-none
        ${isFreeSpace ? 'cursor-default ring-4 ring-amber-100' : 'cursor-pointer'}
        ${isWinning 
            ? 'bg-amber-50 border-amber-400 shadow-xl shadow-amber-200 ring-4 ring-amber-100 animate-celebrate z-10' 
            : goal.isCompleted && !isFreeSpace 
              ? 'bg-white border-gray-200 opacity-95' 
              : `${colorClass} hover:shadow-xl active:scale-95 ${!isFreeSpace ? 'hover:-translate-y-1' : ''}`
        }`}
      onClick={handleTileClick}
    >
      {/* Header Area: Category Tag and Edit Button */}
      <div className="absolute top-2 left-0 right-0 flex flex-col items-center gap-1.5 z-20">
        <span className={`text-[6px] md:text-[8px] font-black uppercase tracking-[0.15em] px-2.5 py-1 rounded-full shadow-sm transition-colors ${isWinning ? 'bg-amber-500 text-white' : goal.isCompleted && !isFreeSpace ? 'bg-gray-100 text-gray-400' : `${accentClass} text-white`}`}>
          {isFreeSpace ? 'Bonus' : goal.category}
        </span>
        
        {!isFreeSpace && !goal.isCompleted && (
          <button 
            onClick={(e) => {
              e.stopPropagation();
              onEdit(goal);
            }}
            className="lg:opacity-0 lg:group-hover:opacity-100 opacity-100 p-2 bg-white/40 backdrop-blur-md border border-black/5 rounded-full shadow-sm hover:bg-white hover:scale-110 transition-all active:scale-90"
            title="Edit Goal"
          >
            <Edit2 className="w-3 h-3 md:w-3.5 h-3.5 text-gray-500" />
          </button>
        )}
      </div>

      {/* Main Content Area - Positioned with top padding to clear the header area */}
      <div className="flex flex-col items-center justify-center w-full h-full pt-12 md:pt-16">
        {isFreeSpace ? (
          <div className="flex flex-col items-center">
            <Star className={`w-8 h-8 md:w-12 md:h-12 text-amber-500 mb-1 fill-amber-500 transition-transform duration-500 ${isWinning ? 'scale-125' : ''}`} />
            <p className="text-[10px] md:text-sm font-black text-amber-700 uppercase tracking-widest">Free Space</p>
          </div>
        ) : (
          <>
            {isWinning && (
              <Sparkles className="absolute top-2 right-2 w-3 h-3 md:w-4 h-4 text-amber-500 animate-pulse" />
            )}
            <p className={`w-full text-center break-words hyphens-auto transition-all leading-[1.2]
              ${isWinning ? 'text-amber-900 scale-105 font-black' : goal.isCompleted ? 'text-gray-300 line-through font-bold' : 'text-gray-900 font-bold'}
              ${goal.text ? 'text-[10px] md:text-lg' : 'text-[8px] md:text-sm text-gray-400 italic font-medium'}`}
              style={{
                display: '-webkit-box',
                WebkitLineClamp: 3,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden'
              }}
            >
              {goal.text || "Tap to set goal"}
            </p>
          </>
        )}
      </div>

      {/* Completion Status */}
      {goal.isCompleted && (
        <div className={`absolute bottom-3 right-3 flex items-center justify-center ${isWinning ? 'scale-110' : ''}`}>
          <div className={`${isFreeSpace || isWinning ? 'bg-amber-500' : 'bg-emerald-500'} rounded-full p-1 shadow-md transform transition-all`}>
            <Check className="w-3 h-3 md:w-4 h-4 text-white font-black" />
          </div>
        </div>
      )}
      
      {/* Visual Accent for winning state */}
      {isWinning && (
        <div className="absolute inset-0 bg-gradient-to-tr from-amber-500/10 to-transparent pointer-events-none" />
      )}
    </div>
  );
};