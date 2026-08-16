import { useState, useEffect } from 'react';
import { Bone, ArrowLeft, ArrowRight, Award } from 'lucide-react';
import LandingPage from './components/LandingPage';
import ImageUploader from './components/ImageUploader';
import QuestionCard from './components/QuestionCard';
import GenerationScreen from './components/GenerationScreen';
import CharacterCard from './components/CharacterCard';
import BattleArena from './components/BattleArena';
import ThemeToggle from './components/ThemeToggle';
import { generateCharacterCard, isGeminiConfigured } from './services/gemini';
import { saveCharacter } from './utils/storage';
import type { DogCharacter } from './types/character';
import type { QuestionOption } from './types/questions';

type PageType = 'landing' | 'create_details' | 'create_questions' | 'generating' | 'result' | 'battle' | 'shared';

export default function App() {
  const [page, setPage] = useState<PageType>('landing');
  
  // Creation state
  const [dogName, setDogName] = useState('');
  const [dogBreed, setDogBreed] = useState('');
  const [imageBase64, setImageBase64] = useState('');
  const [imageBlobUrl, setImageBlobUrl] = useState('');
  
  // Results
  const [generatedDog, setGeneratedDog] = useState<DogCharacter | null>(null);
  const [sharedDog, setSharedDog] = useState<DogCharacter | null>(null);

  // Status flags
  const [apiActive, setApiActive] = useState(false);

  const getDefaultClassImage = (className: string): string => {
    const norm = (className || '').toLowerCase();
    if (norm.includes('mage')) return 'https://images.unsplash.com/photo-1518020382113-a7e8fc38eac9?auto=format&fit=crop&q=80&w=400';
    if (norm.includes('paladin')) return 'https://images.unsplash.com/photo-1537151608828-ea2b117b6281?auto=format&fit=crop&q=80&w=400';
    if (norm.includes('rogue')) return 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&q=80&w=400';
    return 'https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?auto=format&fit=crop&q=80&w=400';
  };

  useEffect(() => {
    // Check for shared card parameter
    const params = new URLSearchParams(window.location.search);
    const cardParam = params.get('card');
    if (cardParam) {
      try {
        let base64 = cardParam.replace(/-/g, '+').replace(/_/g, '/');
        while (base64.length % 4) {
          base64 += '=';
        }
        const jsonStr = decodeURIComponent(
          atob(base64)
            .split('')
            .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
            .join('')
        );
        const data = JSON.parse(jsonStr);
        if (data.n && data.c) {
          const dog: DogCharacter = {
            id: `shared_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
            name: data.n,
            breed: data.b || 'Unknown',
            class: data.c,
            rarity: data.r || 'common',
            stats: data.s || { hp: 50, attack: 50, defense: 50, speed: 50 },
            abilities: data.a || [],
            weakness: data.w || 'The Unknown',
            backstory: data.y || 'A mysterious traveller.',
            imageUrl: getDefaultClassImage(data.c),
            createdAt: new Date().toISOString(),
          };
          setSharedDog(dog);
          setPage('shared');
          // Clear query parameter without page reload
          window.history.replaceState({}, document.title, window.location.pathname);
        }
      } catch (err) {
        console.error('Failed to parse shared card:', err);
      }
    }
  }, []);

  useEffect(() => {
    setApiActive(isGeminiConfigured());
  }, [page]);

  const handleImageSelected = (base64: string, blobUrl: string) => {
    setImageBase64(base64);
    setImageBlobUrl(blobUrl);
  };

  const handleDetailsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dogName.trim()) return;
    if (!imageBase64) return;
    setPage('create_questions');
  };

  const handleQuestionsComplete = async (selectedAnswers: QuestionOption[]) => {
    setPage('generating');

    try {
      // Small artificial delay so user sees the funny stage animations
      const [character] = await Promise.all([
        generateCharacterCard(dogName, dogBreed, selectedAnswers, imageBase64, imageBlobUrl),
        new Promise((resolve) => setTimeout(resolve, 4000))
      ]);

      setGeneratedDog(character);
      saveCharacter(character);
      setPage('result');
    } catch (err) {
      console.error('Error generating card:', err);
      setPage('create_details');
    }
  };

  const resetCreationState = () => {
    setDogName('');
    setDogBreed('');
    setImageBase64('');
    setImageBlobUrl('');
    setGeneratedDog(null);
  };

  return (
    <div className="flex flex-col min-h-screen">
      {/* Global Header */}
      <header className="border-b border-gray-900 bg-gray-950/80 backdrop-blur-md sticky top-0 z-50 py-4 px-6 light:bg-white/80 light:border-slate-100 shadow-sm shrink-0">
        <div className="max-w-5xl mx-auto flex justify-between items-center">
          <div 
            onClick={() => {
              resetCreationState();
              setPage('landing');
            }}
            className="flex items-center gap-2 cursor-pointer group"
            id="brand-logo"
          >
            <div className="p-2 bg-indigo-500 rounded-xl text-white group-hover:scale-105 active:scale-95 transition-all duration-200 shadow-md shadow-indigo-500/25">
              <Bone size={20} className="rotate-45" />
            </div>
            <span className="font-display font-extrabold text-xl text-white tracking-tight light:text-slate-900">
              Paw<span className="text-indigo-400">Print</span>
            </span>
          </div>

          <div className="flex items-center gap-4">
            {/* Demo badge if API key is not configured */}
            {!apiActive && (
              <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 bg-yellow-500/10 border border-yellow-500/20 text-yellow-500 text-[10px] font-bold rounded-lg uppercase tracking-wider">
                Demo Mode
              </span>
            )}
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-6 py-10 flex flex-col items-center justify-center">
        {page === 'landing' && (
          <LandingPage
            onCreateClick={() => {
              resetCreationState();
              setPage('create_details');
            }}
            onBattleClick={() => setPage('battle')}
          />
        )}

        {page === 'create_details' && (
          <div className="w-full max-w-xl mx-auto flex flex-col gap-6 text-left">
            <button
              onClick={() => setPage('landing')}
              className="flex items-center gap-1.5 text-sm font-semibold text-gray-400 hover:text-white transition-all cursor-pointer light:text-slate-500 light:hover:text-slate-800 self-start"
              id="details-back-btn"
            >
              <ArrowLeft size={16} />
              <span>Back</span>
            </button>

            <div className="flex flex-col gap-1">
              <h1 className="font-display font-extrabold text-3xl text-white leading-none light:text-slate-900">
                Tell us about your dog
              </h1>
              <p className="text-gray-400 text-sm light:text-slate-500">
                Every hero needs a name and a likeness. Let's start there.
              </p>
            </div>

            <form onSubmit={handleDetailsSubmit} className="glass-panel p-6 sm:p-8 rounded-3xl shadow-xl flex flex-col gap-6 w-full">
              {/* Dog Name */}
              <div className="flex flex-col gap-2">
                <label htmlFor="dog-name-input" className="text-xs font-bold text-gray-300 tracking-wider light:text-slate-700">
                  DOG'S NAME *
                </label>
                <input
                  id="dog-name-input"
                  type="text"
                  required
                  placeholder="e.g. Max, Luna, Sir Barks"
                  value={dogName}
                  onChange={(e) => setDogName(e.target.value)}
                  className="w-full p-4 bg-gray-900/60 border border-gray-800 text-white rounded-2xl outline-none font-semibold text-sm transition-all focus:border-indigo-500 focus:bg-gray-900 light:bg-slate-50 light:border-slate-200 light:text-slate-900 light:focus:bg-white"
                />
              </div>

              {/* Dog Breed (Optional suggestion) */}
              <div className="flex flex-col gap-2">
                <label htmlFor="dog-breed-input" className="text-xs font-bold text-gray-300 tracking-wider light:text-slate-700">
                  BREED (OPTIONAL)
                </label>
                <input
                  id="dog-breed-input"
                  type="text"
                  placeholder="e.g. Golden Retriever, Mixed Breed"
                  value={dogBreed}
                  onChange={(e) => setDogBreed(e.target.value)}
                  className="w-full p-4 bg-gray-900/60 border border-gray-800 text-white rounded-2xl outline-none font-semibold text-sm transition-all focus:border-indigo-500 focus:bg-gray-900 light:bg-slate-50 light:border-slate-200 light:text-slate-900 light:focus:bg-white"
                />
                <span className="text-[10px] text-gray-500">
                  If left blank, our AI model will detect the breed from the photo.
                </span>
              </div>

              {/* Image Uploader */}
              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold text-gray-300 tracking-wider light:text-slate-700">
                  PHOTO *
                </label>
                <ImageUploader onImageSelected={handleImageSelected} />
              </div>

              {/* Continue button */}
              <button
                type="submit"
                disabled={!dogName.trim() || !imageBase64}
                className={`w-full flex items-center justify-center gap-2 py-4 rounded-2xl font-bold text-base transition-all duration-200 cursor-pointer shadow-md active:scale-99 ${
                  dogName.trim() && imageBase64
                    ? 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white hover:from-indigo-600 hover:to-purple-700 hover:shadow-indigo-500/15'
                    : 'bg-gray-800 text-gray-500 cursor-not-allowed light:bg-slate-200 light:text-slate-400'
                }`}
                id="details-submit-btn"
              >
                <span>Continue to Quiz</span>
                <ArrowRight size={18} />
              </button>
            </form>
          </div>
        )}

        {page === 'create_questions' && (
          <div className="w-full max-w-2xl mx-auto flex flex-col gap-6">
            <button
              onClick={() => setPage('create_details')}
              className="flex items-center gap-1.5 text-sm font-semibold text-gray-400 hover:text-white transition-all cursor-pointer light:text-slate-500 light:hover:text-slate-800 self-start"
              id="questions-back-btn"
            >
              <ArrowLeft size={16} />
              <span>Back to Details</span>
            </button>
            <QuestionCard
              onComplete={handleQuestionsComplete}
              onBack={() => setPage('create_details')}
            />
          </div>
        )}

        {page === 'generating' && <GenerationScreen />}

        {page === 'result' && generatedDog && (
          <div className="w-full max-w-sm mx-auto flex flex-col gap-6 text-center">
            <div className="flex flex-col items-center gap-2">
              <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-full animate-bounce">
                <Award size={24} />
              </div>
              <h2 className="font-display font-extrabold text-3xl text-white tracking-tight light:text-slate-900">
                Card Successfully Forged!
              </h2>
              <p className="text-gray-400 text-xs light:text-slate-500">
                Your character has been generated and saved to your pack roster.
              </p>
            </div>

            <CharacterCard
              dog={generatedDog}
              onRecreate={() => {
                resetCreationState();
                setPage('create_details');
              }}
              onBattle={() => setPage('battle')}
            />
          </div>
        )}

        {page === 'battle' && (
          <BattleArena
            onBack={() => setPage('landing')}
          />
        )}

        {page === 'shared' && sharedDog && (
          <div className="w-full max-w-sm mx-auto flex flex-col gap-6 text-center">
            <div className="flex flex-col items-center gap-2">
              <div className="p-3 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 rounded-full animate-pulse">
                <ArrowRight size={24} className="rotate-90" />
              </div>
              <h2 className="font-display font-extrabold text-3xl text-white tracking-tight light:text-slate-900">
                Shared Hero Card
              </h2>
              <p className="text-gray-400 text-xs light:text-slate-500">
                You have received a legendary character card from another player.
              </p>
            </div>

            <CharacterCard dog={sharedDog} showActions={false} />

            <div className="flex flex-col gap-3">
              <button
                onClick={() => {
                  saveCharacter(sharedDog);
                  alert(`${sharedDog.name} has been added to your roster!`);
                  setPage('landing');
                }}
                className="w-full py-4 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-bold text-base rounded-2xl cursor-pointer shadow-md hover:shadow-indigo-500/15 active:scale-95 transition-all duration-200"
              >
                Add to My Roster
              </button>
              <button
                onClick={() => {
                  resetCreationState();
                  setPage('landing');
                }}
                className="w-full py-3 bg-gray-900 hover:bg-gray-800 border border-gray-850 text-gray-300 font-semibold text-sm rounded-xl cursor-pointer active:scale-95 transition-all duration-200 light:bg-white light:border-slate-200 light:text-slate-800"
              >
                Go to Landing Page
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Global Footer */}
      <footer className="border-t border-gray-900 py-6 px-6 bg-gray-950/40 text-center text-xs text-gray-500 light:bg-slate-50 light:border-slate-100 shrink-0">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4">
          <p>© {new Date().getFullYear()} PawPrint. Turn your companion into an RPG legend.</p>
          <div className="flex items-center gap-1">
            <span>Made with</span>
            <span className="text-red-500">❤️</span>
            <span>for dog lovers everywhere.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
