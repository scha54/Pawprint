import { useState, useEffect, useRef } from 'react';
import { Swords, RotateCcw, ArrowLeft, Trophy, Play } from 'lucide-react';
import { getSavedCharacters } from '../utils/storage';
import { simulateBattle } from '../utils/scoring';
import type { DogCharacter } from '../types/character';
import type { BattleLogEntry } from '../utils/scoring';
import CharacterCard from './CharacterCard';

const AI_OPPONENTS: DogCharacter[] = [
  {
    id: 'ai_vacuum',
    name: 'The Dreaded Vacuum',
    breed: 'Mechanical Beast',
    rarity: 'legendary',
    class: 'Chaos Devourer',
    stats: { hp: 90, attack: 85, defense: 95, speed: 45 },
    abilities: [
      { name: 'Roaring Vortex', description: 'Emits a deafening hum, dealing area sonic damage.', type: 'active' },
      { name: 'Dustbin Ingestion', description: 'Devours everything in its path to self-repair.', type: 'ultimate' },
    ],
    weakness: 'Stairs',
    backstory: 'A loud, terrifying contraption that sucks up dirt and pet souls. Dogs worldwide have sworn eternal vengeance.',
    imageUrl: 'https://images.unsplash.com/photo-1558317374-067fb5f30001?auto=format&fit=crop&q=80&w=400',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'ai_mailman',
    name: 'Sir Mailman',
    breed: 'Human',
    rarity: 'epic',
    class: 'Letter Knight',
    stats: { hp: 75, attack: 80, defense: 60, speed: 90 },
    abilities: [
      { name: 'Mailbox Clatter', description: 'Drops mail violently, creating a high-decibel distraction.', type: 'active' },
      { name: 'Swift Delivery Retreat', description: 'Disappears into a metal truck before retaliation can be made.', type: 'ultimate' },
    ],
    weakness: 'Friendly Dogs',
    backstory: 'An enigmatic trespasser who walks onto the porch daily, leaves strange papers, and vanishes without playing.',
    imageUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'ai_squirrel',
    name: 'Buster Squirrel',
    breed: 'Rodent King',
    rarity: 'rare',
    class: 'Treetop Rogue',
    stats: { hp: 60, attack: 70, defense: 55, speed: 100 },
    abilities: [
      { name: 'Tail Flick Mockery', description: 'Flicks tail from high branch, reducing enemy defense by 30%.', type: 'active' },
      { name: 'Acorn Bombardment', description: 'Unleashes a barrage of hard nuts from the canopy.', type: 'ultimate' },
    ],
    weakness: 'Peanuts',
    backstory: 'A twitchy acrobat who mocks dogs from safety. Legend says he has never been caught.',
    imageUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=400',
    createdAt: new Date().toISOString(),
  }
];

interface BattleArenaProps {
  onBack: () => void;
}

export default function BattleArena({ onBack }: BattleArenaProps) {
  const [characters, setCharacters] = useState<DogCharacter[]>([]);
  const [selectedDogAId, setSelectedDogAId] = useState<string>('');
  const [selectedDogBId, setSelectedDogBId] = useState<string>('');

  // Battle state
  const [battleInProgress, setBattleInProgress] = useState(false);
  const [battleFinished, setBattleFinished] = useState(false);
  const [currentRoundIdx, setCurrentRoundIdx] = useState(-1);
  const [battleLogs, setBattleLogs] = useState<BattleLogEntry[]>([]);
  const [winnerId, setWinnerId] = useState<string>('');
  const [dogAHp, setDogAHp] = useState(0);
  const [dogBHp, setDogBHp] = useState(0);

  const logsEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const list = getSavedCharacters();
    setCharacters(list);
    
    const allCombatants = [...list, ...AI_OPPONENTS];
    if (allCombatants.length > 0) setSelectedDogAId(allCombatants[0].id);
    if (allCombatants.length > 1) setSelectedDogBId(allCombatants[1].id);
  }, []);

  const allCombatants = [...characters, ...AI_OPPONENTS];
  const dogA = allCombatants.find((c) => c.id === selectedDogAId);
  const dogB = allCombatants.find((c) => c.id === selectedDogBId);

  // Auto-scroll battle logs
  useEffect(() => {
    logsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [currentRoundIdx]);

  const startBattleSimulation = () => {
    if (!dogA || !dogB) return;

    const result = simulateBattle(dogA, dogB);
    setBattleLogs(result.logs);
    setWinnerId(result.winner.id);
    
    // Reset battle runner state
    setBattleInProgress(true);
    setBattleFinished(false);
    setCurrentRoundIdx(0);
    setDogAHp(dogA.stats.hp * 3);
    setDogBHp(dogB.stats.hp * 3);
  };

  // Turn-based log ticker
  useEffect(() => {
    if (!battleInProgress || currentRoundIdx === -1 || currentRoundIdx >= battleLogs.length) {
      if (battleInProgress && currentRoundIdx >= battleLogs.length) {
        setBattleInProgress(false);
        setBattleFinished(true);
      }
      return;
    }

    const timer = setTimeout(() => {
      const currentLog = battleLogs[currentRoundIdx];
      // Update health values depending on attacker/defender
      if (currentLog.attacker === dogA?.name) {
        setDogBHp(currentLog.defenderHp);
      } else {
        setDogAHp(currentLog.defenderHp);
      }

      setCurrentRoundIdx((prev) => prev + 1);
    }, 1800); // 1.8 seconds per round for reading enjoyment

    return () => clearTimeout(timer);
  }, [battleInProgress, currentRoundIdx, battleLogs, dogA, dogB]);

  const handleReset = () => {
    setBattleInProgress(false);
    setBattleFinished(false);
    setCurrentRoundIdx(-1);
    setBattleLogs([]);
    setWinnerId('');
    if (dogA) setDogAHp(dogA.stats.hp * 3);
    if (dogB) setDogBHp(dogB.stats.hp * 3);
  };

  const renderDropdownOptions = (excludeId: string) => {
    return (
      <>
        {characters.length > 0 && (
          <optgroup label="Your Pack Roster">
            {characters.map((c) => (
              <option key={c.id} value={c.id} disabled={c.id === excludeId}>
                {c.name} ({c.breed})
              </option>
            ))}
          </optgroup>
        )}
        <optgroup label="AI Opponents / Bosses">
          {AI_OPPONENTS.map((c) => (
            <option key={c.id} value={c.id} disabled={c.id === excludeId}>
              {c.name} ({c.breed})
            </option>
          ))}
        </optgroup>
      </>
    );
  };

  return (
    <div className="w-full max-w-5xl mx-auto flex flex-col gap-8">
      {/* Header */}
      <div className="flex justify-between items-center">
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 text-sm font-semibold text-gray-400 hover:text-white transition-all cursor-pointer light:text-slate-500 light:hover:text-slate-800"
          id="arena-back-home-btn"
        >
          <ArrowLeft size={16} />
          <span>Home</span>
        </button>
        <div className="flex items-center gap-2">
          <Swords className="text-indigo-400 animate-pulse" size={24} />
          <h1 className="font-display font-extrabold text-2xl text-white tracking-tight light:text-slate-900">
            Dog Battle Arena
          </h1>
        </div>
        <div className="w-16" /> {/* Balance spacer */}
      </div>

      {/* Battle Grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
        
        {/* Left Side: Dog A */}
        <div className="md:col-span-4 flex flex-col items-center gap-4">
          {!battleInProgress && !battleFinished ? (
            <div className="w-full flex flex-col gap-2">
              <label className="text-xs font-semibold text-gray-400 tracking-wider text-left light:text-slate-500">
                SELECT DOG A:
              </label>
              <select
                value={selectedDogAId}
                onChange={(e) => {
                  setSelectedDogAId(e.target.value);
                  if (e.target.value === selectedDogBId) {
                    const fallback = allCombatants.find((c) => c.id !== e.target.value);
                    if (fallback) setSelectedDogBId(fallback.id);
                  }
                }}
                className="w-full p-3 bg-gray-900 border border-gray-800 text-white rounded-xl outline-none font-semibold text-sm transition-all focus:border-indigo-500 light:bg-white light:border-slate-200 light:text-slate-800"
                id="select-dog-a"
              >
                {renderDropdownOptions(selectedDogBId)}
              </select>
            </div>
          ) : (
            <div className="text-center w-full">
              <span className="inline-block text-xs font-bold px-3 py-1 bg-red-950 text-red-300 border border-red-900/50 rounded-full uppercase tracking-wider mb-2">
                HP: {dogAHp} / {dogA ? dogA.stats.hp * 3 : 100}
              </span>
              <div className="w-full h-2.5 bg-gray-900 rounded-full overflow-hidden border border-gray-850 light:bg-slate-200">
                <div
                  className="h-full bg-red-500 transition-all duration-300"
                  style={{ width: `${dogA ? (dogAHp / (dogA.stats.hp * 3)) * 100 : 0}%` }}
                />
              </div>
            </div>
          )}

          {dogA && (
            <div className={`w-full transition-all duration-300 ${battleFinished && winnerId !== dogA.id ? 'opacity-40 scale-95 blur-[0.5px]' : ''}`}>
              <CharacterCard dog={dogA} showActions={false} />
            </div>
          )}
        </div>

        {/* Center Section: Versus & Logs */}
        <div className="md:col-span-4 flex flex-col justify-center items-center h-full min-h-[300px]">
          {!battleInProgress && !battleFinished ? (
            <div className="glass-panel p-6 rounded-2xl w-full text-center flex flex-col items-center gap-4">
              <div className="p-4 bg-indigo-500/10 rounded-full text-indigo-400 animate-spin-slow">
                <Swords size={32} />
              </div>
              <h3 className="font-display font-bold text-lg text-white light:text-slate-900">
                Matchup Ready
              </h3>
              <p className="text-gray-400 text-xs max-w-[200px] light:text-slate-500">
                Select your combatants and let the duel begin!
              </p>
              {characters.length < 2 && (
                <p className="text-[10px] text-indigo-400 leading-normal max-w-[190px]">
                  Tip: Create more custom cards on the homepage to fight using your own dog characters!
                </p>
              )}
              <button
                onClick={startBattleSimulation}
                className="w-full flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-bold text-sm rounded-xl cursor-pointer shadow-md hover:shadow-indigo-500/15 transition-all duration-200 active:scale-95"
                id="start-battle-btn"
              >
                <Play size={16} />
                <span>Start Battle</span>
              </button>
            </div>
          ) : (
            <div className="w-full flex flex-col gap-4">
              {/* Active Arena Log */}
              <div className="glass-panel p-4 rounded-2xl border border-gray-800/80 w-full flex flex-col h-[280px] text-left">
                <span className="text-[10px] font-bold text-indigo-400 tracking-widest uppercase mb-3 block border-b border-gray-800/60 pb-1.5">
                  BATTLE LOG
                </span>
                
                <div className="flex-1 overflow-y-auto space-y-3 pr-1 flex flex-col">
                  {battleLogs.slice(0, currentRoundIdx + 1).map((log, idx) => (
                    <div
                      key={idx}
                      className={`text-xs p-2.5 rounded-xl border leading-relaxed animate-[fade-in-up_0.2s_ease-out] ${
                        log.attacker === dogA?.name
                          ? 'bg-indigo-950/20 border-indigo-900/40 text-indigo-200 ml-4'
                          : 'bg-purple-950/20 border-purple-900/40 text-purple-200 mr-4'
                      }`}
                    >
                      <div className="flex justify-between items-center mb-1 text-[9px] font-bold opacity-60">
                        <span>ROUND {log.round}</span>
                        <span>-{log.damage} DMG</span>
                      </div>
                      <p>{log.logText}</p>
                    </div>
                  ))}
                  <div ref={logsEndRef} />
                </div>
              </div>

              {/* Reset/Finish Actions */}
              {battleFinished && (
                <div className="glass-panel p-5 rounded-2xl text-center border border-yellow-500/20 bg-yellow-500/5 animate-[scale-up_0.3s_ease-out]">
                  <div className="flex items-center justify-center gap-1 text-yellow-500 mb-1.5">
                    <Trophy size={18} className="animate-bounce" />
                    <span className="font-display font-extrabold text-sm uppercase tracking-wider">
                      Match Finished!
                    </span>
                  </div>
                  <h4 className="font-display font-bold text-white text-lg mb-4 light:text-slate-900">
                    {winnerId === dogA?.id ? dogA?.name : dogB?.name} Wins!
                  </h4>
                  <button
                    onClick={handleReset}
                    className="w-full flex items-center justify-center gap-1.5 py-2.5 bg-gray-900 hover:bg-gray-800 border border-gray-800 text-white font-semibold text-xs rounded-xl cursor-pointer transition-all duration-200 active:scale-95 light:bg-white light:border-slate-200 light:text-slate-700 light:hover:bg-slate-50"
                    id="rematch-btn"
                  >
                    <RotateCcw size={14} />
                    <span>Rematch</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Side: Dog B */}
        <div className="md:col-span-4 flex flex-col items-center gap-4">
          {!battleInProgress && !battleFinished ? (
            <div className="w-full flex flex-col gap-2">
              <label className="text-xs font-semibold text-gray-400 tracking-wider text-left light:text-slate-500">
                SELECT DOG B:
              </label>
              <select
                value={selectedDogBId}
                onChange={(e) => {
                  setSelectedDogBId(e.target.value);
                  if (e.target.value === selectedDogAId) {
                    const fallback = allCombatants.find((c) => c.id !== e.target.value);
                    if (fallback) setSelectedDogAId(fallback.id);
                  }
                }}
                className="w-full p-3 bg-gray-900 border border-gray-800 text-white rounded-xl outline-none font-semibold text-sm transition-all focus:border-indigo-500 light:bg-white light:border-slate-200 light:text-slate-800"
                id="select-dog-b"
              >
                {renderDropdownOptions(selectedDogAId)}
              </select>
            </div>
          ) : (
            <div className="text-center w-full">
              <span className="inline-block text-xs font-bold px-3 py-1 bg-red-950 text-red-300 border border-red-900/50 rounded-full uppercase tracking-wider mb-2">
                HP: {dogBHp} / {dogB ? dogB.stats.hp * 3 : 100}
              </span>
              <div className="w-full h-2.5 bg-gray-900 rounded-full overflow-hidden border border-gray-850 light:bg-slate-200">
                <div
                  className="h-full bg-red-500 transition-all duration-300"
                  style={{ width: `${dogB ? (dogBHp / (dogB.stats.hp * 3)) * 100 : 0}%` }}
                />
              </div>
            </div>
          )}

          {dogB && (
            <div className={`w-full transition-all duration-300 ${battleFinished && winnerId !== dogB.id ? 'opacity-40 scale-95 blur-[0.5px]' : ''}`}>
              <CharacterCard dog={dogB} showActions={false} />
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
