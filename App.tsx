import React, { useState, useEffect, useCallback, useRef } from 'react';
import { BingoGrid } from './components/BingoGrid';
import { GoalEditor } from './components/GoalEditor';
import { SettingsModal } from './components/SettingsModal';
import { Gatekeeper } from './components/Gatekeeper';
import { CelebrationOverlay } from './components/CelebrationOverlay';
import { BingoalCard, Goal, Category } from './types';
import { CATEGORIES, FAMILY_MEMBERS } from './constants';
import { Trophy, Share2, Settings, Sparkles, Check, LogOut, Users, PartyPopper } from 'lucide-react';

const App: React.FC = () => {
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [cards, setCards] = useState<BingoalCard[]>([]);
  const [editingGoal, setEditingGoal] = useState<{goal: Goal, ownerName: string} | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [shareFeedback, setShareFeedback] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [isCelebrating, setIsCelebrating] = useState(false);

  // Track bingo counts to trigger celebration only on increase
  const prevBingoCounts = useRef<Record<string, number>>({});

  // Mobile/Browser detection
  useEffect(() => {
    const checkDevice = () => {
      const isMobileSize = window.innerWidth < 768;
      const hasTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
      setIsMobile(isMobileSize || hasTouch);
    };
    
    checkDevice();
    window.addEventListener('resize', checkDevice);
    return () => window.removeEventListener('resize', checkDevice);
  }, []);

  // Check auth session
  useEffect(() => {
    const auth = sessionStorage.getItem('bingoal_auth');
    if (auth === 'true') {
      setIsUnlocked(true);
    }
  }, []);

  const createInitialCard = useCallback((name: string) => {
    const initialGoals: Goal[] = [];
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 5; c++) {
        const category = CATEGORIES[c];
        const isFreeSpace = r === 2 && c === 2;
        initialGoals.push({
          id: `goal-${name}-${r}-${c}`,
          text: isFreeSpace ? 'FREE SPACE' : '', 
          isCompleted: isFreeSpace,
          category: category,
          row: r,
          col: c
        });
      }
    }
    return {
      id: `card-${name}`,
      ownerName: name,
      year: 2026,
      goals: initialGoals,
      rewards: []
    } as BingoalCard;
  }, []);

  // Bingo Detection Helper
  const getBingoInfo = useCallback((goals: Goal[]) => {
    const winningIds = new Set<string>();
    let bingoCount = 0;

    // Check Rows
    for (let r = 0; r < 5; r++) {
      const rowGoals = goals.filter(g => g.row === r);
      if (rowGoals.every(g => g.isCompleted)) {
        bingoCount++;
        rowGoals.forEach(g => winningIds.add(g.id));
      }
    }

    // Check Cols
    for (let c = 0; c < 5; c++) {
      const colGoals = goals.filter(g => g.col === c);
      if (colGoals.every(g => g.isCompleted)) {
        bingoCount++;
        colGoals.forEach(g => winningIds.add(g.id));
      }
    }

    // Check Diagonals
    const diag1 = goals.filter(g => g.row === g.col);
    if (diag1.every(g => g.isCompleted)) {
      bingoCount++;
      diag1.forEach(g => winningIds.add(g.id));
    }

    const diag2 = goals.filter(g => g.row + g.col === 4);
    if (diag2.every(g => g.isCompleted)) {
      bingoCount++;
      diag2.forEach(g => winningIds.add(g.id));
    }

    return { winningIds, bingoCount };
  }, []);

  useEffect(() => {
    const saved = localStorage.getItem('bingoal-family-cards-2026');
    if (saved) {
      const parsedCards = JSON.parse(saved);
      setCards(parsedCards);
      
      // Initialize prevBingoCounts
      const counts: Record<string, number> = {};
      parsedCards.forEach((c: BingoalCard) => {
        counts[c.ownerName] = getBingoInfo(c.goals).bingoCount;
      });
      prevBingoCounts.current = counts;
    } else {
      const initialCards = FAMILY_MEMBERS.map(name => createInitialCard(name));
      setCards(initialCards);
      const counts: Record<string, number> = {};
      initialCards.forEach(c => counts[c.ownerName] = 0);
      prevBingoCounts.current = counts;
    }
  }, [createInitialCard, getBingoInfo]);

  useEffect(() => {
    if (cards.length > 0) {
      localStorage.setItem('bingoal-family-cards-2026', JSON.stringify(cards));
      
      // Check for new bingos
      let newBingoDetected = false;
      cards.forEach(card => {
        const { bingoCount } = getBingoInfo(card.goals);
        const oldCount = prevBingoCounts.current[card.ownerName] || 0;
        if (bingoCount > oldCount) {
          newBingoDetected = true;
        }
        prevBingoCounts.current[card.ownerName] = bingoCount;
      });

      if (newBingoDetected) {
        setIsCelebrating(true);
      }
    }
  }, [cards, getBingoInfo]);

  const handleToggleGoal = useCallback((ownerName: string, goalId: string) => {
    setCards(prev => prev.map(card => {
      if (card.ownerName !== ownerName) return card;
      const updatedGoals = card.goals.map(g => {
        if (g.row === 2 && g.col === 2) return g;
        return g.id === goalId ? { ...g, isCompleted: !g.isCompleted } : g;
      });
      return { ...card, goals: updatedGoals };
    }));
  }, []);

  const handleSaveGoal = useCallback((ownerName: string, goalId: string, text: string) => {
    setCards(prev => prev.map(card => {
      if (card.ownerName !== ownerName) return card;
      const updatedGoals = card.goals.map(g => 
        g.id === goalId ? { ...g, text } : g
      );
      return { ...card, goals: updatedGoals };
    }));
    setEditingGoal(null);
  }, []);

  const handleImportBoards = useCallback((newCards: BingoalCard[]) => {
    if (Array.isArray(newCards)) setCards(newCards);
  }, []);

  const handleResetBoards = useCallback(() => {
    const initialCards = FAMILY_MEMBERS.map(name => createInitialCard(name));
    setCards(initialCards);
  }, [createInitialCard]);

  const handleLogout = () => {
    sessionStorage.removeItem('bingoal_auth');
    setIsUnlocked(false);
  };

  const handleShare = () => {
    if (cards.length === 0) return;
    const dataStr = JSON.stringify(cards);
    const base64 = btoa(unescape(encodeURIComponent(dataStr)));
    navigator.clipboard.writeText(base64);
    setShareFeedback(true);
    setTimeout(() => setShareFeedback(false), 2000);
  };

  const scrollToMember = (name: string) => {
    const element = document.getElementById(`board-${name}`);
    if (element) {
      const offset = isMobile ? 70 : 90;
      const bodyRect = document.body.getBoundingClientRect().top;
      const elementRect = element.getBoundingClientRect().top;
      const elementPosition = elementRect - bodyRect;
      const offsetPosition = elementPosition - offset;

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });
    }
  };

  if (!isUnlocked) return <Gatekeeper onUnlock={() => setIsUnlocked(true)} />;

  if (cards.length === 0) return (
    <div className="flex items-center justify-center h-screen bg-slate-50">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
    </div>
  );

  return (
    <div className={`min-h-screen bg-slate-50 transition-colors duration-500 ${isMobile ? 'pb-10' : ''}`}>
      {isCelebrating && <CelebrationOverlay onComplete={() => setIsCelebrating(false)} />}
      
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-xl border-b border-gray-100 shadow-sm px-2 md:px-6 py-2 md:py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 md:gap-4">
          <div className="flex items-center gap-1.5 md:gap-4 overflow-x-auto no-scrollbar py-1 flex-1">
            <div className="bg-indigo-600 p-1.5 md:p-2 rounded-xl text-white shrink-0 shadow-lg shadow-indigo-100">
              <Trophy className="w-4 h-4 md:w-5 h-5" />
            </div>
            {FAMILY_MEMBERS.map(name => (
              <button
                key={name}
                onClick={() => scrollToMember(name)}
                className="px-3 py-2 rounded-full bg-gray-50 border border-gray-100 text-[10px] md:text-xs font-black text-gray-500 hover:bg-indigo-50 hover:text-indigo-600 active:scale-95 transition-all whitespace-nowrap uppercase tracking-wider"
              >
                {name}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button onClick={handleShare} className={`flex items-center justify-center w-9 h-9 md:w-auto md:px-4 md:py-2 border rounded-full transition-all ${shareFeedback ? 'border-emerald-500 text-emerald-600 bg-emerald-50' : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'}`}>
              {shareFeedback ? <Check className="w-4 h-4" /> : <Share2 className="w-4 h-4" />}
              <span className="hidden lg:inline ml-2 text-xs font-bold">{shareFeedback ? 'Copied' : 'Share'}</span>
            </button>
            <button onClick={() => setShowSettings(true)} className="flex items-center justify-center w-9 h-9 md:w-auto md:px-4 md:py-2 bg-white border border-gray-200 rounded-full text-gray-700 hover:bg-gray-50 transition-colors">
              <Settings className="w-4 h-4" />
              <span className="hidden lg:inline ml-2 text-xs font-bold">Settings</span>
            </button>
            <button onClick={handleLogout} className="flex items-center justify-center w-9 h-9 md:w-auto md:px-4 md:py-2 bg-white border border-rose-100 rounded-full text-rose-600 hover:bg-rose-50 transition-colors">
              <LogOut className="w-4 h-4" />
              <span className="hidden lg:inline ml-2 text-xs font-bold">Exit</span>
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-8 md:py-16 space-y-24 md:space-y-40">
        <div className="text-center">
          <div className="inline-flex items-center gap-2 mb-4 bg-indigo-50 px-4 py-2 rounded-full border border-indigo-100">
            <Users className="w-4 h-4 text-indigo-600" />
            <span className="text-indigo-600 font-black uppercase tracking-widest text-[10px] md:text-xs">Family 2026</span>
          </div>
          <h1 className="text-5xl md:text-8xl font-black text-gray-900 font-outfit mb-4 tracking-tighter">
            Our <span className="text-transparent bg-clip-text bg-gradient-to-br from-indigo-600 via-purple-600 to-rose-500">Bingoals</span>
          </h1>
          <p className="text-gray-400 text-sm md:text-xl max-w-2xl mx-auto px-4 font-medium leading-relaxed">
            Six boards. One year. Endless growth. Tap any square to mark your progress.
          </p>
        </div>

        {cards.map((card, idx) => {
          const { winningIds, bingoCount } = getBingoInfo(card.goals);
          const progress = Math.round((card.goals.filter(g => g.isCompleted).length / card.goals.length) * 100);

          return (
            <section key={card.ownerName} id={`board-${card.ownerName}`} className="scroll-mt-20 md:scroll-mt-24 transition-all">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8 md:mb-12">
                <div className="flex items-center gap-4 md:gap-8">
                  <div className="text-6xl md:text-9xl font-black text-gray-100 font-outfit select-none leading-none -ml-2 md:-ml-4">
                    {idx + 1 < 10 ? `0${idx + 1}` : idx + 1}
                  </div>
                  <div>
                    <div className="flex items-center gap-3">
                      <h2 className="text-4xl md:text-7xl font-black text-gray-900 font-outfit tracking-tight">
                        {card.ownerName}
                      </h2>
                      {bingoCount > 0 && (
                        <div className="bg-amber-100 text-amber-700 px-3 py-1 rounded-full text-[10px] md:text-xs font-black uppercase flex items-center gap-1.5 animate-bounce shadow-sm border border-amber-200">
                          <PartyPopper className="w-3 h-3 md:w-4 h-4" />
                          Bingo!
                        </div>
                      )}
                    </div>
                    <p className="text-indigo-600 font-black uppercase tracking-[0.2em] text-[10px] md:text-sm mt-1">Vision Master</p>
                  </div>
                </div>

                <div className="flex items-stretch gap-3 md:gap-6 bg-white p-4 md:p-6 rounded-3xl shadow-xl shadow-indigo-100/20 border border-gray-100 self-start md:self-auto w-full md:w-auto">
                   <div className="flex-1 md:text-right pr-4 md:pr-6">
                      <p className="text-[8px] md:text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Progress</p>
                      <p className="text-2xl md:text-4xl font-black text-indigo-600 font-outfit">{progress}%</p>
                   </div>
                   <div className="w-[1px] bg-gray-100" />
                   <div className="flex-1 md:text-left pl-4 md:pl-6">
                      <p className="text-[8px] md:text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Bingos</p>
                      <p className="text-2xl md:text-4xl font-black text-rose-500 font-outfit">{bingoCount}</p>
                   </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-12">
                <div className="lg:col-span-8 order-2 lg:order-1">
                  <div className="bg-white p-2.5 md:p-10 rounded-[2.5rem] md:rounded-[4rem] shadow-2xl shadow-indigo-100/40 border border-indigo-50/50">
                    <BingoGrid 
                      goals={card.goals} 
                      onToggleGoal={(id) => handleToggleGoal(card.ownerName, id)} 
                      onEditGoal={(goal) => setEditingGoal({goal, ownerName: card.ownerName})} 
                      winningSquareIds={winningIds}
                    />
                  </div>
                </div>

                <div className="lg:col-span-4 flex flex-col gap-6 order-1 lg:order-2">
                  <div className="bg-indigo-600 rounded-3xl md:rounded-[2.5rem] p-6 md:p-10 text-white shadow-2xl shadow-indigo-200/50 relative overflow-hidden group">
                    <div className="absolute -right-4 -top-4 w-24 h-24 bg-white/10 rounded-full blur-2xl group-hover:bg-white/20 transition-all" />
                    <div className="flex items-center gap-3 mb-4 relative z-10">
                      <Sparkles className="w-5 h-5 text-indigo-200" />
                      <h2 className="text-xl md:text-2xl font-black font-outfit">Category Bonus</h2>
                    </div>
                    <p className="text-indigo-100 text-xs md:text-base leading-relaxed mb-8 font-medium opacity-90">
                      Finish any vertical line to unlock {card.ownerName}'s special category reward!
                    </p>
                    <div className="space-y-3 relative z-10">
                       {CATEGORIES.map((cat, i) => {
                         const isDone = card.goals.filter(g => g.col === i).every(g => g.isCompleted);
                         return (
                           <div key={i} className={`flex items-center justify-between p-4 rounded-2xl border transition-all duration-500 ${isDone ? 'bg-indigo-500 border-white/40 shadow-inner' : 'bg-white/10 border-white/5'}`}>
                              <span className={`text-[10px] md:text-sm font-black uppercase tracking-widest ${isDone ? 'line-through text-indigo-200 opacity-60' : 'text-white'}`}>{cat}</span>
                              {isDone && <Check className="w-4 h-4 text-emerald-400 shrink-0" />}
                           </div>
                         );
                       })}
                    </div>
                  </div>

                  <div className="bg-white rounded-3xl md:rounded-[2.5rem] p-8 border border-gray-100 shadow-sm flex-1 hidden lg:flex flex-col justify-center">
                    <h3 className="text-xs font-black text-gray-400 mb-8 uppercase tracking-[0.3em] text-center">Board Analytics</h3>
                    <div className="flex items-center justify-center gap-10">
                        <div className="text-center group">
                          <div className="w-20 h-20 rounded-full border-4 border-rose-50 flex items-center justify-center bg-rose-50/30 group-hover:scale-110 transition-transform">
                            <span className="text-3xl font-black text-rose-500">{card.goals.filter(g => g.isCompleted).length}</span>
                          </div>
                          <span className="text-[10px] font-black text-gray-400 block mt-4 uppercase tracking-tighter">Completed</span>
                        </div>
                        <div className="text-center group">
                          <div className="w-20 h-20 rounded-full border-4 border-indigo-50 flex items-center justify-center bg-indigo-50/30 group-hover:scale-110 transition-transform">
                            <span className="text-3xl font-black text-indigo-500">{25 - card.goals.filter(g => g.isCompleted).length}</span>
                          </div>
                          <span className="text-[10px] font-black text-gray-400 block mt-4 uppercase tracking-tighter">Remaining</span>
                        </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          );
        })}
      </div>

      {editingGoal && (
        <GoalEditor 
          goal={editingGoal.goal}
          onSave={(id, text) => handleSaveGoal(editingGoal.ownerName, id, text)}
          onClose={() => setEditingGoal(null)}
          existingGoalsInCat={cards.find(c => c.ownerName === editingGoal.ownerName)?.goals
            .filter(g => g.category === editingGoal.goal.category && g.text)
            .map(g => g.text) || []}
        />
      )}

      {showSettings && (
        <SettingsModal 
          onClose={() => setShowSettings(false)}
          onImport={handleImportBoards}
          onReset={handleResetBoards}
          cardData={cards} 
        />
      )}

      <footer className="bg-white border-t border-gray-100 py-16 md:py-24 text-center px-6">
        <div className="flex items-center justify-center gap-3 mb-6 text-indigo-600">
           <Trophy className="w-6 h-6 md:w-8 md:h-8" />
           <span className="font-black text-2xl md:text-3xl font-outfit tracking-tighter">Bingoals Family</span>
        </div>
        <p className="text-gray-400 text-xs md:text-sm font-black uppercase tracking-[0.4em]">
          Shared Vision • Collective Growth
        </p>
      </footer>
    </div>
  );
};

export default App;