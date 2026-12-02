export type CEFRLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';

export type LearningCategory =
  | 'Grammar'
  | 'Vocabulary'
  | 'Speaking'
  | 'Listening'
  | 'Reading'
  | 'Writing'
  | 'Pronunciation'
  | 'Spelling'
  | 'English Conversations'
  | 'Phrasal Verbs'
  | 'Idioms'
  | 'Daily English'
  | 'Business English'
  | 'Academic English'
  | 'English Exams';

export const CEFR_LEVELS: { code: CEFRLevel; name: string; summary: string }[] = [
  { code: 'A1', name: 'Beginner', summary: 'Everyday expressions, introductions, and foundational sentences.' },
  { code: 'A2', name: 'Elementary', summary: 'Routine exchanges, past experiences, and practical descriptions.' },
  { code: 'B1', name: 'Intermediate', summary: 'Clear travel, work, and opinion communication with connected text.' },
  { code: 'B2', name: 'Upper Intermediate', summary: 'Fluent spontaneous interaction, nuance, and structured arguments.' },
  { code: 'C1', name: 'Advanced', summary: 'Complex academic, executive, and idiomatic precision.' },
  { code: 'C2', name: 'Proficiency', summary: 'Effortless mastery across subtle register, rhetoric, and synthesis.' },
];

export const LEARNING_CATEGORIES: LearningCategory[] = [
  'Grammar',
  'Vocabulary',
  'Speaking',
  'Listening',
  'Reading',
  'Writing',
  'Pronunciation',
  'Spelling',
  'English Conversations',
  'Phrasal Verbs',
  'Idioms',
  'Daily English',
  'Business English',
  'Academic English',
  'English Exams',
];

export interface LessonVocabItem {
  word: string;
  phonetic: string;
  partOfSpeech: string;
  definition: string;
  example: string;
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface Course {
  id: string;
  title: string;
  description: string;
  cefrLevel: CEFRLevel;
  category: LearningCategory;
  isPro: boolean;
  isPublished: boolean;
  scheduledAt?: string;
  priceUsd?: number;
  authorId: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Lesson {
  id: string;
  courseId: string;
  title: string;
  summary: string;
  cefrLevel: CEFRLevel;
  category: LearningCategory;
  isPro: boolean;
  isPublished: boolean;
  isExam: boolean;
  passingScore?: number;
  scheduledAt?: string;
  durationMinutes: number;
  grammarExplanation?: string;
  readingPassage?: string;
  audioUrl?: string;
  videoUrl?: string;
  pdfUrl?: string;
  imageUrl?: string;
  vocabulary?: LessonVocabItem[];
  quizQuestions?: QuizQuestion[];
  authorId: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface UserProgress {
  userId: string;
  lessonId: string;
  courseId: string;
  completed: boolean;
  score: number;
  attempts: number;
  timeSpentMinutes?: number;
  updatedAt?: string;
}

export interface VocabNote {
  id: string;
  userId: string;
  word: string;
  phonetic?: string;
  partOfSpeech?: string;
  definition: string;
  example?: string;
  cefrLevel: CEFRLevel;
  mastered: boolean;
  reviewCount: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface MistakeEntry {
  id: string;
  userId: string;
  source: 'quiz' | 'sentence_builder' | 'grammar' | 'speaking' | 'listening';
  prompt: string;
  userAnswer?: string;
  correctAnswer: string;
  explanation?: string;
  resolved: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface Certificate {
  id: string;
  userId: string;
  recipientName: string;
  cefrLevel: CEFRLevel;
  courseTitle: string;
  score: number;
  verificationCode: string;
  paidStatus: 'included_pro' | 'paid' | 'pending';
  issuedAt: string;
}

export interface PlatformSettings {
  monthlyProPriceUsd: number;
  annualProPriceUsd: number;
  certificatePriceUsd: number;
  trialDays: number;
  featuredAnnouncement?: string;
  updatedBy: string;
  updatedAt?: string;
}

export interface UserProfile {
  uid: string;
  email?: string;
  displayName: string;
  photoURL?: string;
  role: 'student' | 'admin';
  cefrLevel: CEFRLevel;
  placementScore?: number;
  xp: number;
  streakDays: number;
  longestStreak?: number;
  lastActiveDate?: string;
  dailyGoalMinutes: number;
  weeklyGoalLessons: number;
  notificationsEnabled: boolean;
  preferredTheme: 'light' | 'dark';
  membershipTier: 'free' | 'pro';
  subscriptionCycle: 'none' | 'monthly' | 'annual';
  subscriptionStatus: 'none' | 'trialing' | 'active' | 'cancelled';
  trialEndsAt?: string;
  createdAt?: string;
  updatedAt?: string;
}

export type MainTab = 'home' | 'learn' | 'practice' | 'progress' | 'profile' | 'admin';
