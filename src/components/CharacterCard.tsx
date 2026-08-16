import { useRef, useState } from 'react';
import { toPng } from 'html-to-image';
import { Download, Share2, Shield, Heart, Zap, Flame, Sparkles, RefreshCw, Trophy, ClipboardCheck } from 'lucide-react';
import type { DogCharacter } from '../types/character';

interface CharacterCardProps {
  dog: DogCharacter;
  onRecreate?: () => void;
  onBattle?: () => void;
  showActions?: boolean;
}

export default function CharacterCard({
  dog,
  onRecreate,
  onBattle,
  showActions = true,
}: CharacterCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [downloading, setDownloading] = useState(false);
  const [copied, setCopied] = useState(false);

  const getRarityStyles = (rarity: string) => {
    switch (rarity.toLowerCase()) {
      case 'legendary':
        return {
          border: 'border-orange-500 shadow-[0_0_25px_rgba(234,88,12,0.6)] holo-effect',
          badge: 'bg-gradient-to-r from-orange-500 to-yellow-500 text-white animate-pulse',
          glow: 'from-orange-500/25 to-yellow-500/25',
          text: 'text-orange-400 font-extrabold tracking-wide uppercase',
        };
      case 'epic':
        return {
          border: 'border-purple-500 shadow-[0_0_20px_rgba(124,58,237,0.4)]',
          badge: 'bg-purple-600 text-white',
          glow: 'from-purple-500/20 to-indigo-500/20',
          text: 'text-purple-400 font-bold uppercase',
        };
      case 'rare':
        return {
          border: 'border-sky-500 shadow-[0_0_15px_rgba(2,132,199,0.3)]',
          badge: 'bg-sky-600 text-white',
          glow: 'from-sky-500/15 to-blue-500/15',
          text: 'text-sky-400 font-semibold uppercase',
        };
      case 'uncommon':
        return {
          border: 'border-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.2)]',
          badge: 'bg-emerald-600 text-white',
          glow: 'from-emerald-500/10 to-teal-500/10',
          text: 'text-emerald-400 font-medium uppercase',
        };
      default:
        return {
          border: 'border-gray-700 shadow-md',
          badge: 'bg-gray-600 text-white',
          glow: 'from-gray-700/5 to-gray-600/5',
          text: 'text-gray-400 uppercase',
        };
    }
  };

  const styles = getRarityStyles(dog.rarity);

  const handleDownload = async () => {
    if (!cardRef.current) return;
    setDownloading(true);
    try {
      // Small delay to ensure images are loaded
      await new Promise((resolve) => setTimeout(resolve, 300));
      
      const dataUrl = await toPng(cardRef.current, {
        cacheBust: true,
        pixelRatio: 2,
        style: {
          transform: 'scale(1)',
          borderRadius: '24px',
        },
      });

      const link = document.createElement('a');
      link.download = `${dog.name.replace(/\s+/g, '_')}_rpg_card.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error('Failed to export image:', err);
    } finally {
      setDownloading(false);
    }
  };

  const handleShare = async () => {
    // Serialize card text fields (omit image to keep URL under length limit)
    const cardData = {
      n: dog.name,
      b: dog.breed,
      c: dog.class,
      r: dog.rarity,
      s: dog.stats,
      a: dog.abilities,
      w: dog.weakness,
      y: dog.backstory,
    };

    let safeEncoded = '';
    try {
      const jsonStr = JSON.stringify(cardData);
      const encoded = btoa(encodeURIComponent(jsonStr).replace(/%([0-9A-F]{2})/g, (_, p1) => {
        return String.fromCharCode(parseInt(p1, 16));
      }));
      safeEncoded = encoded.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    } catch (err) {
      console.error('Failed to encode card details:', err);
      return;
    }

    const shareUrl = `${window.location.origin}${window.location.pathname}?card=${safeEncoded}`;
    const shareText = `Check out my dog ${dog.name}, the ${dog.rarity.toUpperCase()} ${dog.class} RPG Character in PawPrint!`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: `PawPrint RPG - ${dog.name}`,
          text: shareText,
          url: shareUrl,
        });
      } catch (err) {
        console.log('Share dismissed:', err);
      }
    } else {
      try {
        await navigator.clipboard.writeText(`${shareText}\n${shareUrl}`);
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
      } catch (err) {
        console.error('Failed to copy share link:', err);
      }
    }
  };

  return (
    <div className="flex flex-col items-center gap-6 w-full max-w-sm mx-auto">
      {/* RPG CARD CONTAINER */}
      <div
        ref={cardRef}
        className={`w-full aspect-[2.75/4] rounded-[24px] border-4 overflow-hidden relative flex flex-col bg-gray-950 p-4 transition-all duration-300 holo-card text-left select-none ${styles.border}`}
        id={`card-${dog.id}`}
      >
        {/* Holographic Overlay for legendary cards */}
        {dog.rarity.toLowerCase() === 'legendary' && <div className="holo-overlay" />}

        {/* Card Header (Name and Rarity) */}
        <div className="flex justify-between items-start mb-3 z-10">
          <div>
            <h3 className="font-display font-extrabold text-2xl text-white tracking-tight flex items-center gap-1.5 leading-none">
              {dog.name}
              {dog.rarity.toLowerCase() === 'legendary' && (
                <Sparkles size={18} className="text-yellow-400 shrink-0 animate-bounce" />
              )}
            </h3>
            <span className="text-xs font-semibold text-gray-400 tracking-wider">
              {dog.breed} • {dog.class}
            </span>
          </div>
          <span className={`text-[10px] px-2.5 py-1 rounded-full font-bold uppercase tracking-wider ${styles.badge}`}>
            {dog.rarity}
          </span>
        </div>

        {/* Dog Image Section */}
        <div className="relative w-full aspect-video rounded-xl overflow-hidden mb-3 border border-gray-800/80 bg-gray-900 z-10 shrink-0">
          <img
            src={dog.imageUrl}
            alt={dog.name}
            className="w-full h-full object-cover"
            crossOrigin="anonymous"
          />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-gray-950 to-transparent h-10" />
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-3 mb-3.5 z-10 bg-gray-900/60 backdrop-blur-sm p-3 rounded-xl border border-gray-800/50 shrink-0">
          {/* HP */}
          <div className="flex items-center gap-2">
            <Heart size={16} className="text-red-500 shrink-0" />
            <div className="w-full">
              <div className="flex justify-between text-[10px] font-semibold text-gray-400 mb-0.5">
                <span>HP</span>
                <span>{dog.stats.hp}</span>
              </div>
              <div className="w-full h-1.5 bg-gray-950 rounded-full overflow-hidden">
                <div className="h-full bg-red-500 rounded-full" style={{ width: `${dog.stats.hp}%` }} />
              </div>
            </div>
          </div>
          {/* Attack */}
          <div className="flex items-center gap-2">
            <Flame size={16} className="text-orange-500 shrink-0" />
            <div className="w-full">
              <div className="flex justify-between text-[10px] font-semibold text-gray-400 mb-0.5">
                <span>ATK</span>
                <span>{dog.stats.attack}</span>
              </div>
              <div className="w-full h-1.5 bg-gray-950 rounded-full overflow-hidden">
                <div className="h-full bg-orange-500 rounded-full" style={{ width: `${dog.stats.attack}%` }} />
              </div>
            </div>
          </div>
          {/* Defense */}
          <div className="flex items-center gap-2">
            <Shield size={16} className="text-blue-500 shrink-0" />
            <div className="w-full">
              <div className="flex justify-between text-[10px] font-semibold text-gray-400 mb-0.5">
                <span>DEF</span>
                <span>{dog.stats.defense}</span>
              </div>
              <div className="w-full h-1.5 bg-gray-950 rounded-full overflow-hidden">
                <div className="h-full bg-blue-500 rounded-full" style={{ width: `${dog.stats.defense}%` }} />
              </div>
            </div>
          </div>
          {/* Speed */}
          <div className="flex items-center gap-2">
            <Zap size={16} className="text-yellow-500 shrink-0" />
            <div className="w-full">
              <div className="flex justify-between text-[10px] font-semibold text-gray-400 mb-0.5">
                <span>SPD</span>
                <span>{dog.stats.speed}</span>
              </div>
              <div className="w-full h-1.5 bg-gray-950 rounded-full overflow-hidden">
                <div className="h-full bg-yellow-500 rounded-full" style={{ width: `${dog.stats.speed}%` }} />
              </div>
            </div>
          </div>
        </div>

        {/* Abilities Area */}
        <div className="flex-1 flex flex-col gap-2 z-10 overflow-y-auto pr-1">
          {dog.abilities.map((ability, idx) => (
            <div key={idx} className="bg-gray-950/45 p-2 rounded-lg border border-gray-900 flex flex-col gap-0.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-gray-200 flex items-center gap-1">
                  {ability.name}
                </span>
                <span className="text-[8px] px-1.5 py-0.5 bg-indigo-950 text-indigo-300 border border-indigo-900 rounded font-semibold uppercase tracking-wider">
                  {ability.type}
                </span>
              </div>
              <p className="text-[10px] text-gray-400 leading-tight">
                {ability.description}
              </p>
            </div>
          ))}

          {/* Weakness & Backstory */}
          <div className="mt-auto border-t border-gray-900 pt-2 flex flex-col gap-1.5 shrink-0">
            <div className="text-[10px] text-red-400 font-semibold flex items-center gap-1">
              <span className="text-red-500">WEAKNESS:</span> {dog.weakness}
            </div>
            <p className="text-[9px] text-gray-500 italic leading-snug line-clamp-2">
              "{dog.backstory}"
            </p>
          </div>
        </div>

        {/* Brand watermark */}
        <div className="mt-2 text-right z-10 shrink-0">
          <span className="text-[8px] font-display font-extrabold tracking-widest text-gray-600">
            PAWPRINT RPG
          </span>
        </div>
      </div>

      {/* CARD ACTION BUTTONS */}
      {showActions && (
        <div className="flex flex-col gap-2.5 w-full">
          {copied && (
            <div className="flex items-center justify-center gap-1.5 p-2 bg-emerald-950/50 border border-emerald-500/20 text-emerald-300 text-xs rounded-xl animate-fade-in">
              <ClipboardCheck size={14} />
              <span>Details copied to clipboard!</span>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2.5">
            <button
              onClick={handleDownload}
              disabled={downloading}
              className="flex items-center justify-center gap-2 py-3 bg-gray-900 hover:bg-gray-800 text-white font-semibold text-sm border border-gray-850 rounded-xl transition-all duration-200 cursor-pointer active:scale-95 disabled:opacity-55 light:bg-white light:border-slate-200 light:text-slate-800 light:hover:bg-slate-50"
              id="download-card-btn"
            >
              <Download size={16} className={downloading ? 'animate-bounce' : ''} />
              <span>{downloading ? 'Exporting...' : 'Save PNG'}</span>
            </button>

            <button
              onClick={handleShare}
              className="flex items-center justify-center gap-2 py-3 bg-gray-900 hover:bg-gray-800 text-white font-semibold text-sm border border-gray-850 rounded-xl transition-all duration-200 cursor-pointer active:scale-95 light:bg-white light:border-slate-200 light:text-slate-800 light:hover:bg-slate-50"
              id="share-card-btn"
            >
              <Share2 size={16} />
              <span>Share</span>
            </button>
          </div>

          <div className="flex flex-col gap-2">
            {onBattle && (
              <button
                onClick={onBattle}
                className="w-full flex items-center justify-center gap-2 py-3.5 bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700 text-white font-bold text-sm rounded-xl transition-all duration-200 cursor-pointer shadow-lg hover:shadow-orange-500/20 hover:-translate-y-0.5 active:scale-99"
                id="card-go-battle-btn"
              >
                <Trophy size={16} className="animate-pulse" />
                <span>Go to Battle Arena</span>
              </button>
            )}

            {onRecreate && (
              <button
                onClick={onRecreate}
                className="w-full flex items-center justify-center gap-1.5 py-2.5 bg-transparent hover:bg-gray-900/40 text-gray-400 hover:text-white font-medium text-xs rounded-xl transition-all duration-200 cursor-pointer light:hover:bg-slate-100 light:text-slate-500 light:hover:text-slate-800"
                id="recreate-card-btn"
              >
                <RefreshCw size={12} />
                <span>Create Another Dog</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
