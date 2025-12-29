import React, { useState, useEffect } from 'react';
import { Goal } from '../types';
import { geminiService } from '../services/geminiService';
import { Sparkles, X, Check, Loader2, RefreshCw } from 'lucide-react';

interface GoalEditorProps {
  goal: Goal | null;
  onSave: (id: string, text: string) => void;
  onClose: () => void;
  existingGoalsInCat: string[];
}

export const GoalEditor: React.FC<GoalEditorProps> = ({ goal, onSave, onClose, existingGoalsInCat }) => {
  const [text, setText] = useState(goal?.text || '');
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (goal) {
      setText(goal.text);
      setSuggestions([]); // Clear suggestions when opening a new goal
    }
  }, [goal]);

  const handleGetSuggestions = async () => {
    if (!goal) return;
    setIsLoading(true);
    const ideas = await geminiService.suggestGoals(goal.category, existingGoalsInCat);
    setSuggestions(ideas);
    setIsLoading(false);
  };

  const selectSuggestion = (s: string) => {
    setText(s);
  };

  if (!goal) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center p-0 md:p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-white rounded-t-[2.5rem] md:rounded-[2.5rem] shadow-2xl w-full max-w-lg overflow-hidden animate-in slide-in-from-bottom md:zoom-in duration-300">
        <div className="p-6 md:p-10">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h3 className="text-2xl font-black text-gray-900 font-outfit">Set Your Goal</h3>
              <p className="text-[10px] font-black text-indigo-600 uppercase tracking-[0.2em] mt-1">{goal.category} Dimension</p>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors active:scale-90">
              <X className="w-6 h-6 text-gray-400" />
            </button>
          </div>

          <div className="mb-8">
            <textarea
              className="w-full p-5 md:p-6 bg-slate-50 border-2 border-slate-100 rounded-2xl md:rounded-3xl focus:border-indigo-500 focus:bg-white focus:outline-none transition-all text-lg md:text-xl font-bold text-gray-800 placeholder:text-gray-300 min-h-[120px]"
              rows={3}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="What's the big vision?"
              autoFocus
            />
          </div>

          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <button
                onClick={handleGetSuggestions}
                disabled={isLoading}
                className="flex items-center gap-2.5 px-4 py-2 bg-indigo-50 text-indigo-600 rounded-full font-black text-[10px] md:text-xs uppercase tracking-wider hover:bg-indigo-100 transition-all disabled:opacity-50 active:scale-95 group"
              >
                {isLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Sparkles className="w-4 h-4 group-hover:rotate-12 transition-transform" />
                )}
                {suggestions.length > 0 ? 'Refresh Ideas' : 'AI Goal Assistant'}
              </button>
              
              {suggestions.length > 0 && (
                <button 
                  onClick={() => setSuggestions([])}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {suggestions.length > 0 && (
              <div className="grid grid-cols-1 gap-2.5 max-h-[220px] overflow-y-auto pr-2 custom-scrollbar">
                {suggestions.map((s, i) => (
                  <button
                    key={i}
                    onClick={() => selectSuggestion(s)}
                    className="w-full text-left p-4 text-xs md:text-sm font-bold bg-white hover:bg-indigo-50 text-gray-600 hover:text-indigo-700 rounded-xl border border-gray-100 hover:border-indigo-200 transition-all active:scale-[0.98] animate-in fade-in slide-in-from-left duration-200"
                    style={{ animationDelay: `${i * 50}ms` }}
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
            
            {isLoading && suggestions.length === 0 && (
              <div className="py-8 flex flex-col items-center justify-center text-indigo-300 gap-3">
                <RefreshCw className="w-8 h-8 animate-spin" />
                <span className="text-[10px] font-black uppercase tracking-widest animate-pulse">Consulting the Coach...</span>
              </div>
            )}
          </div>

          <div className="flex flex-col md:flex-row gap-3 pt-6 border-t border-gray-50">
            <button
              onClick={onClose}
              className="order-2 md:order-1 flex-1 py-4 px-6 rounded-2xl md:rounded-3xl border-2 border-gray-100 font-black text-xs md:text-sm uppercase tracking-widest text-gray-400 hover:bg-gray-50 transition-all"
            >
              Cancel
            </button>
            <button
              onClick={() => onSave(goal.id, text)}
              className="order-1 md:order-2 flex-[2] py-4 px-6 rounded-2xl md:rounded-3xl bg-gray-900 text-white font-black text-xs md:text-sm uppercase tracking-widest hover:bg-black shadow-xl shadow-gray-200 transition-all flex items-center justify-center gap-3 active:scale-95"
            >
              <Check className="w-5 h-5" />
              Lock it in
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};