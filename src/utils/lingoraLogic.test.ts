import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateLessonXp,
  canAccessLesson,
  checkCertificateEligibility,
  computeAnnualSavings,
  computeNextStreak,
  computePlacementLevel,
  evaluateSentenceOrder,
  type PlacementQuestion,
} from './lingoraLogic';
import type { Lesson, UserProgress } from '../types/lingora';

const sampleQuestions: PlacementQuestion[] = [
  { id: 'q1', prompt: 'A1', options: ['a', 'b'], correctIndex: 0, weight: 10 },
  { id: 'q2', prompt: 'A2', options: ['a', 'b'], correctIndex: 1, weight: 15 },
  { id: 'q3', prompt: 'B1', options: ['a', 'b'], correctIndex: 0, weight: 20 },
  { id: 'q4', prompt: 'B2', options: ['a', 'b'], correctIndex: 1, weight: 25 },
  { id: 'q5', prompt: 'C1', options: ['a', 'b'], correctIndex: 0, weight: 30 },
];

test('computePlacementLevel maps weighted scores across CEFR levels', () => {
  const low = computePlacementLevel({ q1: 0 }, sampleQuestions);
  assert.equal(low.level, 'A1');
  assert.equal(low.score, 10);

  const mid = computePlacementLevel({ q1: 0, q2: 1, q3: 0, q4: 1 }, sampleQuestions);
  assert.equal(mid.level, 'B2');
  assert.equal(mid.score, 70);

  const high = computePlacementLevel({ q1: 0, q2: 1, q3: 0, q4: 1, q5: 0 }, sampleQuestions);
  assert.equal(high.level, 'C2');
  assert.equal(high.score, 100);
});

test('computeNextStreak increments consecutive days and resets after gaps', () => {
  const first = computeNextStreak(undefined, 0, 0, '2026-12-02');
  assert.equal(first.streakDays, 1);

  const sameDay = computeNextStreak('2026-12-02', 4, 4, '2026-12-02');
  assert.equal(sameDay.streakDays, 4);

  const nextDay = computeNextStreak('2026-12-01', 4, 4, '2026-12-02');
  assert.equal(nextDay.streakDays, 5);
  assert.equal(nextDay.longestStreak, 5);

  const gapped = computeNextStreak('2026-11-28', 6, 8, '2026-12-02');
  assert.equal(gapped.streakDays, 1);
  assert.equal(gapped.longestStreak, 8);
});

test('calculateLessonXp awards higher XP for exams and active streaks', () => {
  const regular = calculateLessonXp(80, false, 0);
  const examWithStreak = calculateLessonXp(90, true, 4);
  assert.equal(regular, 82);
  assert.ok(examWithStreak > regular);
});

test('canAccessLesson enforces published, schedule, and Pro membership gating', () => {
  assert.deepEqual(
    canAccessLesson({ isPro: true, isPublished: false }, 'pro', false),
    { allowed: false, reason: 'unpublished' }
  );
  assert.deepEqual(
    canAccessLesson({ isPro: false, isPublished: true, scheduledAt: '2027-01-01T00:00:00Z' }, 'free', false, '2026-12-02T00:00:00Z'),
    { allowed: false, reason: 'scheduled' }
  );
  assert.deepEqual(
    canAccessLesson({ isPro: true, isPublished: true }, 'free', false),
    { allowed: false, reason: 'pro_required' }
  );
  assert.deepEqual(
    canAccessLesson({ isPro: true, isPublished: true }, 'pro', false),
    { allowed: true }
  );
  assert.deepEqual(
    canAccessLesson({ isPro: true, isPublished: false }, 'free', true),
    { allowed: true }
  );
});

test('computeAnnualSavings accurately computes discount', () => {
  const s = computeAnnualSavings(14.99, 107.88);
  assert.equal(s.yearlyAtMonthly, 179.88);
  assert.equal(s.savingsUsd, 72);
  assert.equal(s.savingsPercent, 40);
});

test('evaluateSentenceOrder normalizes spacing and case', () => {
  const ok = evaluateSentenceOrder(['Had', 'we', 'known', 'earlier,', 'we', 'would', 'have', 'acted.'], 'Had we known earlier, we would have acted.');
  assert.equal(ok.isCorrect, true);

  const bad = evaluateSentenceOrder(['We', 'had', 'known'], 'Had we known earlier, we would have acted.');
  assert.equal(bad.isCorrect, false);
});

test('checkCertificateEligibility blocks unearned certificates and passes when exam + threshold met', () => {
  const lessons: Lesson[] = [
    {
      id: 'l1',
      courseId: 'c1',
      title: 'B1 Core Grammar',
      summary: 'Summary',
      cefrLevel: 'B1',
      category: 'Grammar',
      isPro: false,
      isPublished: true,
      isExam: false,
      durationMinutes: 10,
      authorId: 'owner',
    },
    {
      id: 'l2',
      courseId: 'c1',
      title: 'B1 Final Exam',
      summary: 'Exam',
      cefrLevel: 'B1',
      category: 'English Exams',
      isPro: false,
      isPublished: true,
      isExam: true,
      passingScore: 75,
      durationMinutes: 20,
      authorId: 'owner',
    },
  ];

  const partial: UserProgress[] = [
    { userId: 'u1', lessonId: 'l1', courseId: 'c1', completed: true, score: 90, attempts: 1 },
  ];
  assert.equal(checkCertificateEligibility(lessons, partial, 'B1').eligible, false);

  const passing: UserProgress[] = [
    { userId: 'u1', lessonId: 'l1', courseId: 'c1', completed: true, score: 90, attempts: 1 },
    { userId: 'u1', lessonId: 'l2', courseId: 'c1', completed: true, score: 85, attempts: 1 },
  ];
  const res = checkCertificateEligibility(lessons, passing, 'B1');
  assert.equal(res.eligible, true);
  assert.equal(res.averageScore, 88);
});
