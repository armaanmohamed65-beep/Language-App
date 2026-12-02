import React, { useState } from 'react';
import {
  ArrowRight,
  Award,
  BookmarkPlus,
  CheckCircle2,
  Flame,
  Lock,
  Sparkles,
  Volume2,
} from 'lucide-react';
import {
  CEFR_LEVELS,
  type Lesson,
  type MainTab,
  type PlatformSettings,
  type UserProfile,
  type UserProgress,
  type VocabNote,
} from '../types/lingora';
import { DAILY_CHALLENGE, DAILY_WORD_OF_THE_DAY } from '../data/curriculumSeed';
import { speakEnglishText } from './LingoraLogo';
import { canAccessLesson } from '../utils/lingoraLogic';

interface HomeViewProps {
  profile: UserProfile;
  lessons: Lesson[];
  progressList: UserProgress[];
  platformSettings: PlatformSettings;
  vocabNotes: VocabNote[];
  onOpenLesson: (lesson: Lesson) => void;
  onNavigate: (tab: MainTab) => void;
  onOpenProModal: () => void;
  onSaveWordToNotebook: (word: {
    word: string;
    phonetic?: string;
    partOfSpeech?: string;
    definition: string;
    example?: string;
    cefrLevel: UserProfile['cefrLevel'];
  }) => void;
  onCompleteDailyChallenge: (xp: number) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  profile,
  lessons,
  progressList,
  platformSettings,
  vocabNotes,
  onOpenLesson,
  onNavigate,
  onOpenProModal,
  onSaveWordToNotebook,
  onCompleteDailyChallenge,
}) => {
  const [selectedDailyOpt, setSelectedDailyOpt] = useState<number | null>(null);
  const [dailySubmitted, setDailySubmitted] = useState(false);
  const [proImgError, setProImgError] = useState(false);

  const completedIds = new Set(progressList.filter((p) => p.completed).map((p) => p.lessonId));
  const publishedLessons = lessons.filter((l) => l.isPublished);

  const levelLessons = publishedLessons.filter((l) => l.cefrLevel === profile.cefrLevel);
  const continueLesson =
    levelLessons.find((l) => !completedIds.has(l.id)) ||
    publishedLessons.find((l) => !completedIds.has(l.id)) ||
    publishedLessons[0];

  const recommendedLessons = publishedLessons
    .filter((l) => l.id !== continueLesson?.id)
    .sort((a, b) => {
      const aMatch = a.cefrLevel === profile.cefrLevel ? 0 : 1;
      const bMatch = b.cefrLevel === profile.cefrLevel ? 0 : 1;
      return aMatch - bMatch;
    })
    .slice(0, 3);

  const levelInfo = CEFR_LEVELS.find((l) => l.code === profile.cefrLevel);
  const wordSaved = vocabNotes.some(
    (v) => v.word.toLowerCase() === DAILY_WORD_OF_THE_DAY.word.toLowerCase()
  );

  const handleDailyCheck = (idx: number) => {
    setSelectedDailyOpt(idx);
    if (!dailySubmitted) {
      setDailySubmitted(true);
      if (idx === DAILY_CHALLENGE.correctIndex) {
        onCompleteDailyChallenge(DAILY_CHALLENGE.xpReward);
      }
    }
  };

  return (
    <div className="space-y-8">
      {platformSettings.featuredAnnouncement && (
        <div className="px-4 py-3 rounded-xl bg-[#101E32] text-[#F8F7F0] dark:bg-[#182940] border border-[#39B9A7]/30 flex flex-wrap items-center justify-between gap-3 text-xs">
          <span className="font-medium">
            <strong className="text-[#B8F36A]">Notice:</strong> {platformSettings.featuredAnnouncement}
          </span>
          <button
            type="button"
            onClick={() => onNavigate('learn')}
            className="text-[#B8F36A] font-semibold hover:underline whitespace-nowrap"
          >
            Browse Curriculum
          </button>
        </div>
      )}

      {/* Hero Welcome & Primary Continue Learning Anchor */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-8 bg-white dark:bg-[#182940] border border-[#101E32]/10 dark:border-[#F8F7F0]/10 rounded-2xl p-7 flex flex-col justify-between space-y-6">
          <div className="space-y-3">
            <p className="text-xs font-medium text-[#29394B] dark:text-[#B6C2CF]">
              Welcome back, {profile.displayName} · {profile.cefrLevel} {levelInfo?.name}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-balance">
              {continueLesson
                ? `Continue with ${continueLesson.title}`
                : 'Ready to sharpen your English today?'}
            </h1>
            <p className="text-sm text-[#29394B] dark:text-[#C8D3DF] max-w-2xl leading-relaxed">
              {continueLesson
                ? `${continueLesson.summary} (${continueLesson.cefrLevel} · ${continueLesson.category} · ${continueLesson.durationMinutes} min)`
                : levelInfo?.summary}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            {continueLesson && (
              <button
                type="button"
                onClick={() => onOpenLesson(continueLesson)}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#B8F36A] text-[#101E32] font-semibold text-sm hover:brightness-95 transition whitespace-nowrap shrink-0"
              >
                Continue Learning
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigate('practice')}
              className="px-4 py-3 rounded-xl border border-[#101E32]/15 dark:border-[#F8F7F0]/20 text-sm font-semibold hover:bg-[#101E32]/5 dark:hover:bg-[#F8F7F0]/10 transition whitespace-nowrap shrink-0"
            >
              Open Practice Studio
            </button>
          </div>
        </div>

        {/* Streak & Level Snapshot */}
        <div className="lg:col-span-4 bg-[#101E32] text-[#F8F7F0] dark:bg-[#182940] rounded-2xl p-7 border border-[#29394B] flex flex-col justify-between space-y-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs text-[#B6C2CF]">Current Streak</p>
              <p className="font-display text-4xl font-bold tabular-nums mt-1 flex items-center gap-2">
                {profile.streakDays} <span className="text-lg font-medium text-[#B8F36A]">days</span>
              </p>
            </div>
            <div className="p-2.5 rounded-xl bg-[#29394B] text-[#B8F36A]">
              <Flame className="w-5 h-5" aria-hidden="true" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 py-4 border-y border-[#F8F7F0]/10">
            <div>
              <p className="text-xs text-[#B6C2CF]">Total XP</p>
              <p className="font-mono text-xl font-semibold tabular-nums mt-0.5">{profile.xp}</p>
            </div>
            <div>
              <p className="text-xs text-[#B6C2CF]">Completed</p>
              <p className="font-mono text-xl font-semibold tabular-nums mt-0.5">
                {completedIds.size}/{publishedLessons.length}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs">
            <span className="text-[#B6C2CF]">
              Daily goal: <strong className="text-[#F8F7F0] tabular-nums">{profile.dailyGoalMinutes} min</strong>
            </span>
            <button
              type="button"
              onClick={() => onNavigate('progress')}
              className="text-[#39B9A7] font-semibold hover:underline"
            >
              View Report
            </button>
          </div>
        </div>
      </section>

      {/* Daily English Challenge & Word of the Day */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white dark:bg-[#182940] border border-[#101E32]/10 dark:border-[#F8F7F0]/10 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-[#39B9A7]">Daily English Challenge</p>
              <h2 className="font-display text-xl font-bold mt-0.5">{DAILY_CHALLENGE.title}</h2>
            </div>
            <span className="font-mono text-xs font-semibold text-[#29394B] dark:text-[#B8F36A] tabular-nums">
              +{DAILY_CHALLENGE.xpReward} XP
            </span>
          </div>

          <p className="text-sm text-[#29394B] dark:text-[#C8D3DF] leading-relaxed">
            {DAILY_CHALLENGE.prompt}
          </p>

          <div className="space-y-2">
            {DAILY_CHALLENGE.options.map((opt, idx) => {
              const isSelected = selectedDailyOpt === idx;
              const isCorrect = idx === DAILY_CHALLENGE.correctIndex;
              let stateStyle =
                'border-[#101E32]/15 dark:border-[#F8F7F0]/15 hover:border-[#39B9A7]';
              if (dailySubmitted && isCorrect) {
                stateStyle = 'border-[#39B9A7] bg-[#39B9A7]/15';
              } else if (dailySubmitted && isSelected && !isCorrect) {
                stateStyle = 'border-red-500 bg-red-500/10';
              }

              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => handleDailyCheck(idx)}
                  className={`w-full text-left px-4 py-3 rounded-xl border text-sm transition flex items-center justify-between gap-3 ${stateStyle}`}
                >
                  <span>{opt}</span>
                  {dailySubmitted && isCorrect && (
                    <CheckCircle2 className="w-4 h-4 text-[#39B9A7] shrink-0" aria-hidden="true" />
                  )}
                </button>
              );
            })}
          </div>

          {dailySubmitted && (
            <p className="text-xs text-[#29394B] dark:text-[#C8D3DF] pt-1">
              {selectedDailyOpt === DAILY_CHALLENGE.correctIndex ? 'Correct — ' : 'Coach note — '}
              {DAILY_CHALLENGE.explanation}
            </p>
          )}
        </div>

        {/* Word of the Day */}
        <div className="lg:col-span-5 bg-white dark:bg-[#182940] border border-[#101E32]/10 dark:border-[#F8F7F0]/10 rounded-2xl p-6 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-[#39B9A7]">
                Word of the Day · {DAILY_WORD_OF_THE_DAY.cefrLevel}
              </p>
              <button
                type="button"
                onClick={() => speakEnglishText(`${DAILY_WORD_OF_THE_DAY.word}. ${DAILY_WORD_OF_THE_DAY.example}`)}
                aria-label={`Listen to pronunciation of ${DAILY_WORD_OF_THE_DAY.word}`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F8F7F0] dark:bg-[#101E32] border border-[#101E32]/10 dark:border-[#F8F7F0]/15 text-xs font-semibold hover:border-[#39B9A7] transition"
              >
                <Volume2 className="w-3.5 h-3.5 text-[#39B9A7]" aria-hidden="true" />
                Listen
              </button>
            </div>

            <div>
              <h2 className="font-display text-2xl font-bold">{DAILY_WORD_OF_THE_DAY.word}</h2>
              <p className="font-mono text-xs text-[#29394B] dark:text-[#B6C2CF] mt-0.5">
                {DAILY_WORD_OF_THE_DAY.phonetic} · {DAILY_WORD_OF_THE_DAY.partOfSpeech}
              </p>
            </div>

            <p className="text-sm text-[#29394B] dark:text-[#C8D3DF] leading-relaxed">
              {DAILY_WORD_OF_THE_DAY.definition}
            </p>

            <p className="text-xs italic text-[#29394B]/90 dark:text-[#B6C2CF] pt-2 border-t border-[#101E32]/10 dark:border-[#F8F7F0]/10">
              “{DAILY_WORD_OF_THE_DAY.example}”
            </p>
          </div>

          <div className="flex items-center justify-between pt-2">
            <span className="text-xs text-[#29394B] dark:text-[#B6C2CF]">
              Synonyms: {DAILY_WORD_OF_THE_DAY.synonyms.join(', ')}
            </span>
            <button
              type="button"
              disabled={wordSaved}
              onClick={() =>
                onSaveWordToNotebook({
                  word: DAILY_WORD_OF_THE_DAY.word,
                  phonetic: DAILY_WORD_OF_THE_DAY.phonetic,
                  partOfSpeech: DAILY_WORD_OF_THE_DAY.partOfSpeech,
                  definition: DAILY_WORD_OF_THE_DAY.definition,
                  example: DAILY_WORD_OF_THE_DAY.example,
                  cefrLevel: DAILY_WORD_OF_THE_DAY.cefrLevel,
                })
              }
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#101E32] text-[#F8F7F0] dark:bg-[#B8F36A] dark:text-[#101E32] text-xs font-semibold hover:opacity-90 transition disabled:opacity-60 whitespace-nowrap shrink-0"
            >
              <BookmarkPlus className="w-3.5 h-3.5" aria-hidden="true" />
              {wordSaved ? 'Saved in Notebook' : 'Save Word'}
            </button>
          </div>
        </div>
      </section>

      {/* Recommended Lessons */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold">Recommended for {profile.cefrLevel}</h2>
            <p className="text-xs text-[#29394B] dark:text-[#B6C2CF]">
              Curated modules matching your current CEFR track
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('learn')}
            className="text-sm font-semibold text-[#39B9A7] hover:underline"
          >
            All A1–C2 Lessons
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {recommendedLessons.map((lesson) => {
            const access = canAccessLesson(
              lesson,
              profile.membershipTier,
              profile.role === 'admin'
            );
            const done = completedIds.has(lesson.id);

            return (
              <div
                key={lesson.id}
                className="bg-white dark:bg-[#182940] border border-[#101E32]/10 dark:border-[#F8F7F0]/10 rounded-2xl p-6 flex flex-col justify-between space-y-5"
              >
                <div className="space-y-2">
                  <p className="text-xs text-[#29394B] dark:text-[#B6C2CF]">
                    {lesson.cefrLevel} · {lesson.category} · {lesson.durationMinutes} min
                    {lesson.isPro ? ' · Pro' : ' · Free'}
                  </p>
                  <h3 className="font-display text-lg font-bold leading-snug">{lesson.title}</h3>
                  <p className="text-xs text-[#29394B] dark:text-[#C8D3DF] leading-relaxed">
                    {lesson.summary}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-[#101E32]/10 dark:border-[#F8F7F0]/10">
                  <span className="text-xs font-medium text-[#39B9A7]">
                    {done ? 'Completed' : lesson.isExam ? 'Certification Exam' : 'Interactive Lesson'}
                  </span>
                  <button
                    type="button"
                    onClick={() => (access.allowed ? onOpenLesson(lesson) : onOpenProModal())}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F8F7F0] dark:bg-[#101E32] border border-[#101E32]/15 dark:border-[#F8F7F0]/15 text-xs font-semibold hover:border-[#39B9A7] transition whitespace-nowrap"
                  >
                    {!access.allowed && <Lock className="w-3.5 h-3.5" aria-hidden="true" />}
                    {access.allowed ? (done ? 'Review' : 'Start Lesson') : 'Unlock Pro'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* LINGORA Pro Membership Promotion */}
      {profile.membershipTier !== 'pro' && (
        <section className="rounded-2xl overflow-hidden bg-[#101E32] text-[#F8F7F0] border border-[#29394B] grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 p-8 flex flex-col justify-center space-y-4">
            <p className="text-xs font-medium text-[#B8F36A] inline-flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              LINGORA Pro Membership
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-balance">
              Unlock every B2–C2 executive track, full listening library, and verified certificates.
            </h2>
            <p className="text-sm text-[#C8D3DF] leading-relaxed max-w-xl">
              Start with a {platformSettings.trialDays}-day free trial, or choose Monthly (${platformSettings.monthlyProPriceUsd}/mo) or Annual (${platformSettings.annualProPriceUsd}/yr) access synced across web and mobile.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={onOpenProModal}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#B8F36A] text-[#101E32] font-semibold text-sm hover:brightness-95 transition whitespace-nowrap"
              >
                <Award className="w-4 h-4" aria-hidden="true" />
                Explore LINGORA Pro
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 min-h-[220px] relative">
            {!proImgError ? (
              <img
                src="/src/assets/images/pro_mastery_ascent_1796222456548.jpg"
                alt="Ascending architectural terraces representing LINGORA Pro CEFR progression"
                referrerPolicy="no-referrer"
                onError={() => setProImgError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-[#29394B] to-[#101E32] flex items-center justify-center p-8">
                <Award className="w-12 h-12 text-[#B8F36A]" aria-hidden="true" />
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
};
