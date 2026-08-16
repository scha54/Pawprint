import { useState, useEffect } from 'react';
import { Loader2, Sparkles, Award } from 'lucide-react';

const LOADING_STEPS = [
  'Detecting puppy level of goodness...',
  'Scanning dog ears for aerodynamic capability...',
  'Evaluating bark frequency resonance...',
  'Calculating optimal treat snatching speed...',
  'Analyzing sofa occupation coefficients...',
  'Consulting the Council of Goodest Boys...',
  'Engraving custom card borders...',
  'Applying holographic shine...',
];

export default function GenerationScreen() {
  const [stepIndex, setStepIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setStepIndex((prev) => (prev < LOADING_STEPS.length - 1 ? prev + 1 : prev));
    }, 1500);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="w-full max-w-md mx-auto flex flex-col items-center justify-center p-8 text-center min-h-[400px]">
      <div className="relative mb-8">
        {/* Decorative background glows */}
        <div className="absolute -inset-4 bg-indigo-500/20 rounded-full blur-xl animate-pulse" />
        <div className="absolute -inset-10 bg-purple-500/10 rounded-full blur-2xl animate-pulse-slow" />
        
        {/* Main Spinner */}
        <div className="relative p-6 bg-gray-900/60 border border-gray-800 rounded-3xl backdrop-blur-md shadow-2xl flex items-center justify-center light:bg-white/60 light:border-slate-200">
          <Loader2 className="w-16 h-16 text-indigo-500 animate-spin" />
          <Sparkles className="w-6 h-6 text-purple-400 absolute top-4 right-4 animate-bounce" />
          <Award className="w-6 h-6 text-yellow-500 absolute bottom-4 left-4 animate-pulse" />
        </div>
      </div>

      <h2 className="font-display font-bold text-2xl text-white mb-3 tracking-tight light:text-slate-900">
        Forging Character Card
      </h2>
      
      {/* Loading Steps cycle */}
      <div className="h-6 overflow-hidden relative w-full">
        <p 
          key={stepIndex} 
          className="text-gray-400 text-sm font-medium animate-[fade-in-up_0.3s_ease-out] light:text-slate-500"
        >
          {LOADING_STEPS[stepIndex]}
        </p>
      </div>

      {/* Mini loading progress bar */}
      <div className="w-48 h-1 bg-gray-900 rounded-full overflow-hidden mt-6 light:bg-slate-200">
        <div 
          className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-500" 
          style={{ width: `${((stepIndex + 1) / LOADING_STEPS.length) * 100}%` }}
        />
      </div>
    </div>
  );
}
