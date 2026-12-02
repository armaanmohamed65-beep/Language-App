import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, Compass, Globe2, Mic, Sparkles } from 'lucide-react';
import { CEFR_LEVELS, type CEFRLevel } from '../types/lingora';
import { PLACEMENT_QUESTIONS } from '../data/curriculumSeed';
import { computePlacementLevel } from '../utils/lingoraLogic';
import { LingoraLogo } from './LingoraLogo';

interface OnboardingViewProps {
  onComplete: (level: CEFRLevel, score: number) => void;
  onOpenAuth: () => void;
  isDark: boolean;
  onToggleTheme: () => void;
}

export const OnboardingView: React.FC<OnboardingViewProps> = ({
  onComplete,
  onOpenAuth,
  isDark,
  onToggleTheme,
}) => {
  const [step, setStep] = useState<'welcome' | 'test' | 'result'>('welcome');
  const [questionIdx, setQuestionIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [imgError, setImgError] = useState(false);

  const currentQuestion = PLACEMENT_QUESTIONS[questionIdx];
  const placementResult = computePlacementLevel(answers, PLACEMENT_QUESTIONS);
  const levelMeta = CEFR_LEVELS.find((l) => l.code === placementResult.level);

  const handleSelectOption = (optionIdx: number) => {
    const updated = { ...answers, [currentQuestion.id]: optionIdx };
    setAnswers(updated);
    if (questionIdx < PLACEMENT_QUESTIONS.length - 1) {
      setQuestionIdx(questionIdx + 1);
    } else {
      setStep('result');
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F7F0] text-[#101E32] dark:bg-[#101E32] dark:text-[#F8F7F0] flex flex-col">
      <header className="max-w-7xl w-full mx-auto px-6 py-5 flex items-center justify-between gap-8 border-b border-[#101E32]/10 dark:border-[#F8F7F0]/10">
        <LingoraLogo />
        <nav aria-label="Onboarding navigation" className="hidden md:flex items-center gap-6 text-sm font-medium text-[#29394B] dark:text-[#C8D3DF]">
          <span>CEFR A1–C2</span>
          <span>Speaking &amp; Listening</span>
          <span>Owner CMS</span>
          <span>Cloud Sync</span>
        </nav>
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenAuth}
            className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#101E32] text-[#F8F7F0] dark:bg-[#B8F36A] dark:text-[#101E32] hover:opacity-90 transition whitespace-nowrap shrink-0"
          >
            Sign In
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-10 lg:py-14 flex items-center">
        {step === 'welcome' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch w-full">
            <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
              <p className="text-sm font-medium text-[#39B9A7] tracking-wide">
                Learn. Speak. Rise.
              </p>
              <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight leading-[1.1] text-balance">
                Structured English mastery from A1 foundations to C2 confidence.
              </h1>
              <p className="text-base sm:text-lg text-[#29394B] dark:text-[#C8D3DF] leading-relaxed max-w-xl">
                LINGORA unifies CEFR-graded lessons, live speaking and listening clinics, personal vocabulary tracking, and AI conversation coaching in one synchronized workspace.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => setStep('test')}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#B8F36A] text-[#101E32] font-semibold text-sm hover:brightness-95 transition whitespace-nowrap shrink-0"
                >
                  Start 2-Minute Placement Test
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onComplete('B1', 60)}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-[#101E32]/20 dark:border-[#F8F7F0]/20 text-sm font-semibold hover:bg-[#101E32]/5 dark:hover:bg-[#F8F7F0]/10 transition whitespace-nowrap shrink-0"
                >
                  Enter Workspace Directly
                </button>
              </div>

              <div className="grid grid-cols-3 gap-6 pt-6 border-t border-[#101E32]/10 dark:border-[#F8F7F0]/10">
                <div>
                  <p className="font-display text-2xl font-bold tabular-nums">A1–C2</p>
                  <p className="text-xs text-[#29394B] dark:text-[#B6C2CF]">Complete CEFR ladder</p>
                </div>
                <div>
                  <p className="font-display text-2xl font-bold tabular-nums">15</p>
                  <p className="text-xs text-[#29394B] dark:text-[#B6C2CF]">Skill categories</p>
                </div>
                <div>
                  <p className="font-display text-2xl font-bold tabular-nums">24/7</p>
                  <p className="text-xs text-[#29394B] dark:text-[#B6C2CF]">Cloud progress sync</p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 flex">
              <div className="w-full rounded-2xl overflow-hidden border border-[#101E32]/10 dark:border-[#F8F7F0]/10 bg-[#101E32] relative min-h-[340px]">
                {!imgError ? (
                  <img
                    src="/src/assets/images/hero_lingora_studio_1796222455570.jpg"
                    alt="LINGORA modern architectural language atelier with flowing acoustic ribbons"
                    referrerPolicy="no-referrer"
                    onError={() => setImgError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-10 text-[#F8F7F0] bg-gradient-to-br from-[#101E32] to-[#29394B]">
                    <Globe2 className="w-12 h-12 text-[#39B9A7] mb-3" aria-hidden="true" />
                    <p className="font-display text-xl font-semibold">LINGORA Language Atelier</p>
                  </div>
                )}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#101E32]/90 via-[#101E32]/50 to-transparent p-6 text-[#F8F7F0]">
                  <p className="text-xs text-[#B8F36A] font-medium">Adaptive Curriculum</p>
                  <p className="font-display text-lg font-semibold mt-1">
                    Listening · Speaking · Grammar Mastery · Executive English
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {step === 'test' && currentQuestion && (
          <div className="max-w-2xl w-full mx-auto bg-white dark:bg-[#182940] border border-[#101E32]/10 dark:border-[#F8F7F0]/10 rounded-2xl p-8 space-y-6">
            <div className="flex items-center justify-between text-xs font-medium text-[#29394B] dark:text-[#B6C2CF]">
              <span>CEFR Placement Assessment</span>
              <span className="tabular-nums">
                Question {questionIdx + 1} of {PLACEMENT_QUESTIONS.length}
              </span>
            </div>

            <div className="w-full h-2 rounded-full bg-[#101E32]/10 dark:bg-[#F8F7F0]/10 overflow-hidden">
              <div
                className="h-full bg-[#39B9A7] transition-all duration-200"
                style={{ width: `${((questionIdx + 1) / PLACEMENT_QUESTIONS.length) * 100}%` }}
              />
            </div>

            <h2 className="font-display text-2xl font-bold leading-snug">
              {currentQuestion.prompt}
            </h2>

            <div className="space-y-3">
              {currentQuestion.options.map((opt, idx) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => handleSelectOption(idx)}
                  className="w-full text-left px-5 py-4 rounded-xl border border-[#101E32]/15 dark:border-[#F8F7F0]/15 hover:border-[#39B9A7] hover:bg-[#39B9A7]/10 transition font-medium text-sm flex items-center justify-between"
                >
                  <span>{opt}</span>
                  <ArrowRight className="w-4 h-4 opacity-50" aria-hidden="true" />
                </button>
              ))}
            </div>

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={() => setStep('welcome')}
                className="text-xs font-medium text-[#29394B] dark:text-[#B6C2CF] hover:underline"
              >
                Back to overview
              </button>
              <button
                type="button"
                onClick={() => onComplete('A2', 40)}
                className="text-xs font-medium text-[#39B9A7] hover:underline"
              >
                Skip placement &amp; start at A2
              </button>
            </div>
          </div>
        )}

        {step === 'result' && (
          <div className="max-w-2xl w-full mx-auto bg-white dark:bg-[#182940] border border-[#101E32]/10 dark:border-[#F8F7F0]/10 rounded-2xl p-8 space-y-6">
            <div className="flex items-center gap-3 text-[#39B9A7]">
              <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
              <span className="text-sm font-semibold">Placement Assessment Complete</span>
            </div>

            <div className="space-y-2">
              <h2 className="font-display text-3xl font-bold">
                Your starting level: {placementResult.level} ({levelMeta?.name})
              </h2>
              <p className="text-sm text-[#29394B] dark:text-[#C8D3DF]">
                Weighted score: <span className="font-mono font-semibold tabular-nums">{placementResult.score}%</span> · {levelMeta?.summary}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              <div className="p-4 rounded-xl bg-[#F8F7F0] dark:bg-[#101E32] border border-[#101E32]/10 dark:border-[#F8F7F0]/10">
                <Compass className="w-4 h-4 text-[#39B9A7] mb-2" aria-hidden="true" />
                <p className="text-xs font-semibold">Tailored Path</p>
                <p className="text-xs text-[#29394B] dark:text-[#B6C2CF] mt-1">
                  Recommended {placementResult.level} lessons ready on Home.
                </p>
              </div>
              <div className="p-4 rounded-xl bg-[#F8F7F0] dark:bg-[#101E32] border border-[#101E32]/10 dark:border-[#F8F7F0]/10">
                <Mic className="w-4 h-4 text-[#39B9A7] mb-2" aria-hidden="true" />
                <p className="text-xs font-semibold">Active Practice</p>
                <p className="text-xs text-[#29394B] dark:text-[#B6C2CF] mt-1">
                  Speaking, listening, and sentence building unlocked.
                </p>
              </div>
              <div className="p-4 rounded-xl bg-[#F8F7F0] dark:bg-[#101E32] border border-[#101E32]/10 dark:border-[#F8F7F0]/10">
                <Sparkles className="w-4 h-4 text-[#39B9A7] mb-2" aria-hidden="true" />
                <p className="text-xs font-semibold">Cloud Sync</p>
                <p className="text-xs text-[#29394B] dark:text-[#B6C2CF] mt-1">
                  Sign in anytime to synchronize across devices.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={() => onComplete(placementResult.level, placementResult.score)}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#B8F36A] text-[#101E32] font-semibold text-sm hover:brightness-95 transition"
              >
                Open My Learning Dashboard
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setAnswers({});
                  setQuestionIdx(0);
                  setStep('test');
                }}
                className="px-4 py-3 text-sm font-medium text-[#29394B] dark:text-[#C8D3DF] hover:underline"
              >
                Retake Assessment
              </button>
            </div>
          </div>
        )}
      </main>

      <footer className="max-w-7xl w-full mx-auto px-6 py-5 border-t border-[#101E32]/10 dark:border-[#F8F7F0]/10 flex items-center justify-between text-xs text-[#29394B] dark:text-[#B6C2CF]">
        <span>LINGORA · Learn. Speak. Rise.</span>
        <button type="button" onClick={onToggleTheme} className="hover:underline font-medium">
          {isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        </button>
      </footer>
    </div>
  );
};
