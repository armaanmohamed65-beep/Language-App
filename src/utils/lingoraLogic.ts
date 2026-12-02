import type { CEFRLevel, Lesson, UserProgress } from '../types/lingora';

export interface PlacementQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  weight: number;
}

export function computePlacementLevel(
  answers: Record<string, number>,
  questions: PlacementQuestion[]
): { level: CEFRLevel; score: number; earnedWeight: number; totalWeight: number } {
  let earnedWeight = 0;
  let totalWeight = 0;

  for (const q of questions) {
    totalWeight += q.weight;
    if (answers[q.id] === q.correctIndex) {
      earnedWeight += q.weight;
    }
  }

  const ratio = totalWeight > 0 ? earnedWeight / totalWeight : 0;
  const score = Math.round(ratio * 100);

  let level: CEFRLevel = 'A1';
  if (score >= 92) level = 'C2';
  else if (score >= 78) level = 'C1';
  else if (score >= 62) level = 'B2';
  else if (score >= 44) level = 'B1';
  else if (score >= 25) level = 'A2';

  return { level, score, earnedWeight, totalWeight };
}

export function computeNextStreak(
  lastActiveDate: string | undefined,
  currentStreak: number,
  longestStreak: number,
  todayDateStr: string
): { streakDays: number; longestStreak: number; lastActiveDate: string } {
  if (!lastActiveDate) {
    const next = Math.max(1, currentStreak);
    return {
      streakDays: next,
      longestStreak: Math.max(longestStreak, next),
      lastActiveDate: todayDateStr,
    };
  }

  if (lastActiveDate === todayDateStr) {
    const safeCurrent = Math.max(1, currentStreak);
    return {
      streakDays: safeCurrent,
      longestStreak: Math.max(longestStreak, safeCurrent),
      lastActiveDate: todayDateStr,
    };
  }

  const last = new Date(`${lastActiveDate}T00:00:00Z`).getTime();
  const today = new Date(`${todayDateStr}T00:00:00Z`).getTime();
  const diffDays = Math.round((today - last) / (1000 * 60 * 60 * 24));

  if (diffDays === 1) {
    const next = currentStreak + 1;
    return {
      streakDays: next,
      longestStreak: Math.max(longestStreak, next),
      lastActiveDate: todayDateStr,
    };
  }

  return {
    streakDays: 1,
    longestStreak: Math.max(longestStreak, 1),
    lastActiveDate: todayDateStr,
  };
}

export function calculateLessonXp(score: number, isExam: boolean, streakDays: number): number {
  const clampedScore = Math.max(0, Math.min(100, Math.round(score)));
  const baseXp = isExam ? 120 : 50;
  const scoreBonus = Math.round(clampedScore * (isExam ? 0.8 : 0.4));
  const streakMultiplier = 1 + Math.min(streakDays, 10) * 0.05;
  return Math.round((baseXp + scoreBonus) * streakMultiplier);
}

export function canAccessLesson(
  lesson: Pick<Lesson, 'isPro' | 'isPublished' | 'scheduledAt'>,
  membershipTier: 'free' | 'pro',
  isAdmin: boolean,
  nowIso: string = new Date().toISOString()
): { allowed: boolean; reason?: 'unpublished' | 'scheduled' | 'pro_required' } {
  if (isAdmin) {
    return { allowed: true };
  }
  if (!lesson.isPublished) {
    return { allowed: false, reason: 'unpublished' };
  }
  if (lesson.scheduledAt && lesson.scheduledAt > nowIso) {
    return { allowed: false, reason: 'scheduled' };
  }
  if (lesson.isPro && membershipTier !== 'pro') {
    return { allowed: false, reason: 'pro_required' };
  }
  return { allowed: true };
}

export function computeAnnualSavings(monthlyPrice: number, annualPrice: number): {
  yearlyAtMonthly: number;
  savingsUsd: number;
  savingsPercent: number;
} {
  const yearlyAtMonthly = Number((monthlyPrice * 12).toFixed(2));
  const savingsUsd = Math.max(0, Number((yearlyAtMonthly - annualPrice).toFixed(2)));
  const savingsPercent =
    yearlyAtMonthly > 0 ? Math.max(0, Math.round((savingsUsd / yearlyAtMonthly) * 100)) : 0;
  return { yearlyAtMonthly, savingsUsd, savingsPercent };
}

export function evaluateSentenceOrder(
  selectedWords: string[],
  targetSentence: string
): { isCorrect: boolean; normalizedUser: string; normalizedTarget: string } {
  const normalize = (s: string) => s.trim().replace(/\s+/g, ' ');
  const normalizedUser = normalize(selectedWords.join(' '));
  const normalizedTarget = normalize(targetSentence);
  return {
    isCorrect: normalizedUser.toLowerCase() === normalizedTarget.toLowerCase(),
    normalizedUser,
    normalizedTarget,
  };
}

export function checkCertificateEligibility(
  levelLessons: Lesson[],
  progressList: UserProgress[],
  targetLevel: CEFRLevel
): {
  eligible: boolean;
  completedCount: number;
  requiredCount: number;
  averageScore: number;
  examPassed: boolean;
  reason?: string;
} {
  const publishedForLevel = levelLessons.filter(
    (l) => l.cefrLevel === targetLevel && l.isPublished
  );
  const progressByLesson = new Map(progressList.map((p) => [p.lessonId, p]));

  const completed = publishedForLevel.filter((l) => progressByLesson.get(l.id)?.completed);
  const exams = publishedForLevel.filter((l) => l.isExam);

  const avgScore =
    completed.length > 0
      ? Math.round(
          completed.reduce((sum, l) => sum + (progressByLesson.get(l.id)?.score ?? 0), 0) /
            completed.length
        )
      : 0;

  const examPassed =
    exams.length === 0
      ? completed.length >= 2 && avgScore >= 75
      : exams.some((exam) => {
          const p = progressByLesson.get(exam.id);
          return Boolean(p?.completed && p.score >= (exam.passingScore ?? 75));
        });

  const requiredCount = Math.min(2, publishedForLevel.length || 2);
  const enoughLessons = completed.length >= requiredCount;

  if (!enoughLessons) {
    return {
      eligible: false,
      completedCount: completed.length,
      requiredCount,
      averageScore: avgScore,
      examPassed,
      reason: `Complete at least ${requiredCount} published ${targetLevel} lessons to unlock certification.`,
    };
  }
  if (!examPassed) {
    return {
      eligible: false,
      completedCount: completed.length,
      requiredCount,
      averageScore: avgScore,
      examPassed,
      reason: `Pass the ${targetLevel} assessment exam with at least 75% to earn your certificate.`,
    };
  }
  if (avgScore < 75) {
    return {
      eligible: false,
      completedCount: completed.length,
      requiredCount,
      averageScore: avgScore,
      examPassed,
      reason: `Maintain a minimum 75% average score in ${targetLevel} (current: ${avgScore}%).`,
    };
  }

  return {
    eligible: true,
    completedCount: completed.length,
    requiredCount,
    averageScore: avgScore,
    examPassed: true,
  };
}
