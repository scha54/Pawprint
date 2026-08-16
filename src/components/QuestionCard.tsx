import { useState } from 'react';
import { ArrowLeft, ArrowRight, Sparkles } from 'lucide-react';
import { PERSONALITY_QUESTIONS } from '../types/questions';
import type { QuestionOption } from '../types/questions';

interface QuestionCardProps {
  onComplete: (answers: QuestionOption[]) => void;
  onBack: () => void;
}

export default function QuestionCard({ onComplete, onBack }: QuestionCardProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, QuestionOption>>({});

  const currentQuestion = PERSONALITY_QUESTIONS[currentStep];

  const handleSelectOption = (option: QuestionOption) => {
    setSelectedAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: option,
    }));
  };

  const handleNext = () => {
    if (!selectedAnswers[currentQuestion.id]) return;

    if (currentStep < PERSONALITY_QUESTIONS.length - 1) {
      setCurrentStep((prev) => prev + 1);
    } else {
      // Finished all questions
      const orderedAnswers = PERSONALITY_QUESTIONS.map((q) => selectedAnswers[q.id]);
      onComplete(orderedAnswers);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep((prev) => prev - 1);
    } else {
      onBack();
    }
  };

  const isCurrentAnswered = !!selectedAnswers[currentQuestion.id];
  const progressPercent = ((currentStep + 1) / PERSONALITY_QUESTIONS.length) * 100;

  return (
    <div className="w-full max-w-2xl mx-auto glass-panel p-6 sm:p-8 rounded-3xl shadow-xl transition-all duration-300">
      {/* Progress Bar & Header */}
      <div className="mb-8">
        <div className="flex justify-between items-center mb-2">
          <span className="text-xs font-semibold tracking-wider text-indigo-400 uppercase">
            Question {currentStep + 1} of {PERSONALITY_QUESTIONS.length}
          </span>
          <span className="text-xs font-medium text-gray-400">
            {Math.round(progressPercent)}% Complete
          </span>
        </div>
        <div className="w-full h-2 bg-gray-900 rounded-full overflow-hidden light:bg-slate-200">
          <div
            className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 transition-all duration-300 ease-out"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Question Text */}
      <h2 className="font-display font-bold text-xl sm:text-2xl text-white mb-6 text-left leading-snug light:text-slate-900">
        {currentQuestion.question}
      </h2>

      {/* Options List */}
      <div className="grid grid-cols-1 gap-4 mb-8">
        {currentQuestion.options.map((option) => {
          const isSelected = selectedAnswers[currentQuestion.id]?.id === option.id;
          return (
            <button
              key={option.id}
              onClick={() => handleSelectOption(option)}
              className={`w-full text-left p-4 sm:p-5 rounded-2xl border transition-all duration-200 cursor-pointer flex items-center justify-between group hover:scale-[1.01] active:scale-99 ${
                isSelected
                  ? 'border-indigo-500 bg-indigo-500/10 text-white shadow-[0_0_15px_rgba(99,102,241,0.15)] light:bg-indigo-50/50 light:text-indigo-950'
                  : 'border-gray-800 bg-gray-900/30 text-gray-300 hover:border-gray-700 hover:bg-gray-800/40 light:border-slate-200 light:bg-white light:text-slate-700 light:hover:border-slate-300 light:hover:bg-slate-50'
              }`}
              id={`option-${option.id}`}
            >
              <span className="font-medium text-sm sm:text-base leading-relaxed pr-4">
                {option.text}
              </span>
              <div
                className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 transition-all duration-200 ${
                  isSelected
                    ? 'border-indigo-500 bg-indigo-500'
                    : 'border-gray-700 bg-transparent group-hover:border-gray-500 light:border-slate-300'
                }`}
              >
                {isSelected && <div className="w-2.5 h-2.5 bg-white rounded-full" />}
              </div>
            </button>
          );
        })}
      </div>

      {/* Navigation Buttons */}
      <div className="flex justify-between items-center gap-4 border-t border-gray-800/50 pt-6 mt-2 light:border-slate-100">
        <button
          onClick={handlePrevious}
          className="flex items-center gap-2 px-5 py-3 rounded-xl border border-gray-800 bg-gray-900/40 text-gray-400 hover:text-white hover:bg-gray-800/60 transition-all duration-200 cursor-pointer text-sm font-semibold active:scale-95 light:border-slate-200 light:bg-slate-50 light:text-slate-600 light:hover:bg-slate-100 light:hover:text-slate-900"
          id="prev-btn"
        >
          <ArrowLeft size={16} />
          <span>Back</span>
        </button>

        <button
          onClick={handleNext}
          disabled={!isCurrentAnswered}
          className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm transition-all duration-200 cursor-pointer shadow-md active:scale-95 ${
            isCurrentAnswered
              ? 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white hover:from-indigo-600 hover:to-purple-700 hover:shadow-[0_0_20px_rgba(99,102,241,0.3)] hover:-translate-y-0.5'
              : 'bg-gray-800 text-gray-500 cursor-not-allowed light:bg-slate-200 light:text-slate-400'
          }`}
          id="next-btn"
        >
          {currentStep === PERSONALITY_QUESTIONS.length - 1 ? (
            <>
              <span>Generate Card</span>
              <Sparkles size={16} className="animate-pulse" />
            </>
          ) : (
            <>
              <span>Next</span>
              <ArrowRight size={16} />
            </>
          )}
        </button>
      </div>
    </div>
  );
}
