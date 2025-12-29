import React, { useState } from 'react';
import { Lock, Trophy, ArrowRight } from 'lucide-react';
import { APP_PASSWORD } from '../constants';

interface GatekeeperProps {
  onUnlock: () => void;
}

export const Gatekeeper: React.FC<GatekeeperProps> = ({ onUnlock }) => {
  const [input, setInput] = useState('');
  const [error, setError] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Always fetch the latest custom password from localStorage right at the moment of submission
    const customPassword = localStorage.getItem('bingoal_v1_access_key');
    const currentActivePassword = customPassword || APP_PASSWORD;
    
    if (input === currentActivePassword) {
      sessionStorage.setItem('bingoal_auth', 'true');
      onUnlock();
    } else {
      setError(true);
      setInput(''); // Clear input on error to allow immediate retry
      setTimeout(() => setError(false), 500);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <div className={`w-full max-w-md bg-white rounded-[2.5rem] shadow-2xl shadow-indigo-100 p-10 border border-indigo-50 transition-transform ${error ? 'animate-bounce' : ''}`}>
        <div className="flex flex-col items-center text-center">
          <div className="bg-indigo-600 p-4 rounded-2xl text-white mb-6 shadow-lg shadow-indigo-200">
            <Trophy className="w-8 h-8" />
          </div>
          
          <span className="text-indigo-600 font-bold uppercase tracking-widest text-xs mb-2">Private Board</span>
          <h1 className="text-3xl font-black text-gray-900 font-outfit mb-4">Bingoals 2026</h1>
          <p className="text-gray-500 mb-8 leading-relaxed">
            This vision board is private. Please enter the password to view and manage your goals.
          </p>

          <form onSubmit={handleSubmit} className="w-full space-y-4">
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="password"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Enter password..."
                className={`w-full pl-12 pr-4 py-4 bg-gray-50 border-2 rounded-2xl focus:outline-none transition-all font-medium ${error ? 'border-rose-300 bg-rose-50 text-rose-600' : 'border-gray-100 focus:border-indigo-500 focus:bg-white text-gray-900'}`}
                autoFocus
              />
            </div>
            <button
              type="submit"
              className="w-full py-4 bg-gray-900 text-white rounded-2xl font-bold hover:bg-black transition-all flex items-center justify-center gap-2 group shadow-xl shadow-gray-200"
            >
              Unlock Board
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
          </form>
          
          {error && (
            <p className="mt-4 text-sm font-bold text-rose-500 animate-pulse">
              Incorrect password. Try again.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};