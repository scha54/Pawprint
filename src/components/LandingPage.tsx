import { useState, useEffect } from 'react';
import { Swords, Plus, Sparkles, Trash2 } from 'lucide-react';
import { getSavedCharacters, deleteCharacter } from '../utils/storage';
import type { DogCharacter } from '../types/character';
import CharacterCard from './CharacterCard';

interface LandingPageProps {
  onCreateClick: () => void;
  onBattleClick: () => void;
}

export default function LandingPage({ onCreateClick, onBattleClick }: LandingPageProps) {
  const [savedDogs, setSavedDogs] = useState<DogCharacter[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [classFilter, setClassFilter] = useState('all');
  const [rarityFilter, setRarityFilter] = useState('all');
  const [sortBy, setSortBy] = useState('date_newest');

  // Load saved dogs to display a roster
  useEffect(() => {
    setSavedDogs(getSavedCharacters());
  }, []);

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('Are you sure you want to delete this character card?')) {
      deleteCharacter(id);
      setSavedDogs(getSavedCharacters());
    }
  };

  // Mock character card for showcase
  const showcaseDog: DogCharacter = {
    id: 'showcase_max',
    name: 'Max the Chaos Ranger',
    breed: 'Golden Retriever',
    rarity: 'legendary',
    class: 'Chaos Ranger',
    stats: { hp: 85, attack: 95, defense: 75, speed: 90 },
    abilities: [
      {
        name: 'Sock Relocation Strike',
        description: 'Steals clean laundry, reducing target agility by 50% due to frustration.',
        type: 'active',
      },
      {
        name: 'Infinite Zoomies',
        description: 'Charges around the lawn at supersonic speeds, dealing area-of-effect joy damage.',
        type: 'ultimate',
      },
    ],
    weakness: 'The Dreaded Vacuum Cleaner',
    backstory: 'Forged in the depths of the laundry basket, Max has sworn to liberate all socks from the oppression of drawers.',
    imageUrl: 'https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&q=80&w=400',
    createdAt: new Date().toISOString(),
  };

  return (
    <div className="w-full max-w-5xl mx-auto flex flex-col gap-16 py-8">
      {/* Hero Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center text-left">
        
        {/* Left column: Headings and CTAs */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 rounded-full text-xs font-semibold w-fit animate-pulse">
            <Sparkles size={14} />
            <span>AI-Powered Dog RPG Cards</span>
          </div>

          <h1 className="font-display font-extrabold text-4xl sm:text-5xl lg:text-6xl text-white tracking-tight leading-none light:text-slate-900">
            Turn your dog into a <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-500 bg-clip-text text-transparent">legend.</span>
          </h1>

          <p className="text-gray-400 text-base sm:text-lg leading-relaxed max-w-xl light:text-slate-600">
            Upload a photo of your dog, answer 5 quick personality questions, and watch our AI model forge a custom, high-fidelity tabletop RPG character card complete with stats, abilities, and story lore.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 mt-2">
            <button
              onClick={onCreateClick}
              className="flex items-center justify-center gap-2 px-8 py-4 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-600 hover:from-indigo-600 hover:via-purple-600 hover:to-pink-700 text-white font-extrabold text-base rounded-2xl shadow-xl hover:shadow-indigo-500/20 transition-all duration-200 cursor-pointer active:scale-95 hover:-translate-y-0.5"
              id="hero-create-btn"
            >
              <Plus size={18} />
              <span>Create My Dog</span>
            </button>

            <button
              onClick={onBattleClick}
              className="flex items-center justify-center gap-2 px-8 py-4 bg-gray-900/50 hover:bg-gray-800/80 border border-gray-800 text-white font-bold text-base rounded-2xl transition-all duration-200 cursor-pointer active:scale-95 hover:-translate-y-0.5 light:bg-white light:border-slate-200 light:text-slate-700 light:hover:bg-slate-50"
              id="hero-battle-btn"
            >
              <Swords size={18} />
              <span>Enter Battle Arena</span>
            </button>
          </div>

          {/* Quick info row */}
          <div className="grid grid-cols-3 gap-4 border-t border-gray-900 pt-8 mt-4 light:border-slate-100">
            <div>
              <div className="text-white font-bold text-lg sm:text-xl light:text-slate-900">100%</div>
              <div className="text-gray-500 text-xs sm:text-sm">Personalized</div>
            </div>
            <div>
              <div className="text-white font-bold text-lg sm:text-xl light:text-slate-900">Fast</div>
              <div className="text-gray-500 text-xs sm:text-sm">Instant Generation</div>
            </div>
            <div>
              <div className="text-white font-bold text-lg sm:text-xl light:text-slate-900">Free</div>
              <div className="text-gray-500 text-xs sm:text-sm">No Signup Required</div>
            </div>
          </div>
        </div>

        {/* Right column: Interactive showcase card */}
        <div className="lg:col-span-5 flex justify-center">
          <div className="relative group">
            {/* Background radial glow */}
            <div className="absolute -inset-1.5 bg-gradient-to-r from-orange-600 to-yellow-500 rounded-[28px] blur-xl opacity-40 group-hover:opacity-75 transition duration-1000 group-hover:duration-200 animate-tilt" />
            <CharacterCard dog={showcaseDog} showActions={false} />
          </div>
        </div>

      </div>

      {/* Roster Section (Saved Cards) */}
      {savedDogs.length > 0 && (
        <div className="flex flex-col gap-6 text-left border-t border-gray-900 pt-16 light:border-slate-100">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
            <div>
              <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-white light:text-slate-900">
                Your Pack Roster
              </h2>
              <p className="text-gray-500 text-sm mt-0.5">
                Browse, share, download, or deploy your generated heroes.
              </p>
            </div>
            {savedDogs.length >= 2 && (
              <button
                onClick={onBattleClick}
                className="flex items-center gap-1.5 px-4 py-2.5 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 hover:text-white hover:bg-indigo-600 text-xs font-semibold rounded-xl transition-all duration-200 cursor-pointer active:scale-95"
                id="roster-battle-btn"
              >
                <Swords size={14} />
                <span>Battle Roster</span>
              </button>
            )}
          </div>

          {/* Filter Controls Panel */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 p-4 bg-gray-950/45 border border-gray-900 rounded-2xl light:bg-slate-50 light:border-slate-200">
            {/* Search */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="roster-search" className="text-[10px] font-bold text-gray-400 tracking-wider light:text-slate-600">
                SEARCH
              </label>
              <input
                id="roster-search"
                type="text"
                placeholder="Search by name or breed..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="p-2.5 bg-gray-900 border border-gray-800 text-white text-xs rounded-xl outline-none transition-all focus:border-indigo-500 light:bg-white light:border-slate-200 light:text-slate-800"
              />
            </div>

            {/* Filter Class */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="roster-class" className="text-[10px] font-bold text-gray-400 tracking-wider light:text-slate-600">
                CLASS
              </label>
              <select
                id="roster-class"
                value={classFilter}
                onChange={(e) => setClassFilter(e.target.value)}
                className="p-2.5 bg-gray-900 border border-gray-800 text-white text-xs rounded-xl outline-none transition-all focus:border-indigo-500 light:bg-white light:border-slate-200 light:text-slate-800"
              >
                <option value="all">All Classes</option>
                <option value="Bark Mage">Bark Mage</option>
                <option value="Treat Paladin">Treat Paladin</option>
                <option value="Nap Rogue">Nap Rogue</option>
                <option value="Chaos Ranger">Chaos Ranger</option>
              </select>
            </div>

            {/* Filter Rarity */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="roster-rarity" className="text-[10px] font-bold text-gray-400 tracking-wider light:text-slate-600">
                RARITY
              </label>
              <select
                id="roster-rarity"
                value={rarityFilter}
                onChange={(e) => setRarityFilter(e.target.value)}
                className="p-2.5 bg-gray-900 border border-gray-800 text-white text-xs rounded-xl outline-none transition-all focus:border-indigo-500 light:bg-white light:border-slate-200 light:text-slate-800"
              >
                <option value="all">All Rarities</option>
                <option value="common">Common</option>
                <option value="uncommon">Uncommon</option>
                <option value="rare">Rare</option>
                <option value="epic">Epic</option>
                <option value="legendary">Legendary</option>
              </select>
            </div>

            {/* Sort By */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="roster-sort" className="text-[10px] font-bold text-gray-400 tracking-wider light:text-slate-600">
                SORT BY
              </label>
              <select
                id="roster-sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="p-2.5 bg-gray-900 border border-gray-800 text-white text-xs rounded-xl outline-none transition-all focus:border-indigo-500 light:bg-white light:border-slate-200 light:text-slate-800"
              >
                <option value="date_newest">Newest First</option>
                <option value="date_oldest">Oldest First</option>
                <option value="strongest">Strongest Stats</option>
                <option value="alpha">Alphabetical (A-Z)</option>
              </select>
            </div>
          </div>

          {/* Roster grid */}
          {(() => {
            const processedDogs = savedDogs
              .filter((dog) => {
                const matchSearch =
                  dog.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                  dog.breed.toLowerCase().includes(searchQuery.toLowerCase());
                const matchClass = classFilter === 'all' || dog.class.toLowerCase() === classFilter.toLowerCase();
                const matchRarity = rarityFilter === 'all' || dog.rarity.toLowerCase() === rarityFilter.toLowerCase();
                return matchSearch && matchClass && matchRarity;
              })
              .sort((a, b) => {
                if (sortBy === 'date_newest') {
                  return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
                }
                if (sortBy === 'date_oldest') {
                  return new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime();
                }
                if (sortBy === 'strongest') {
                  const statsA = a.stats.hp + a.stats.attack + a.stats.defense + a.stats.speed;
                  const statsB = b.stats.hp + b.stats.attack + b.stats.defense + b.stats.speed;
                  return statsB - statsA;
                }
                if (sortBy === 'alpha') {
                  return a.name.localeCompare(b.name);
                }
                return 0;
              });

            if (processedDogs.length === 0) {
              return (
                <div className="flex flex-col items-center justify-center p-12 border border-gray-900 rounded-2xl text-center light:border-slate-200">
                  <p className="text-gray-500 text-sm font-semibold mb-2">No characters found</p>
                  <p className="text-gray-600 text-xs max-w-xs">
                    Try adjusting your search query, or change the class/rarity filters.
                  </p>
                </div>
              );
            }

            return (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                {processedDogs.map((dog) => (
                  <div key={dog.id} className="relative group/roster flex flex-col gap-3">
                    <CharacterCard dog={dog} onBattle={savedDogs.length >= 2 ? onBattleClick : undefined} />
                    <button
                      onClick={(e) => handleDelete(dog.id, e)}
                      className="absolute top-4 right-4 p-2 bg-gray-950/80 border border-gray-800 text-gray-500 hover:text-red-400 rounded-full transition-all opacity-0 group-hover/roster:opacity-100 hover:bg-gray-900 cursor-pointer z-20 shadow-md shadow-black/20"
                      aria-label="Delete card"
                      title="Delete card"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            );
          })()}
        </div>
      )}
    </div>
  );
}
