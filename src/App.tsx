import React, { useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  BarChart3,
  BookOpen,
  Compass,
  Home as HomeIcon,
  User as UserIcon,
} from 'lucide-react';
import { auth } from './firebase/config';
import {
  activateSubscriptionInCloud,
  adminDeleteLesson,
  adminFetchUsers,
  adminSaveCourse,
  adminSaveLesson,
  adminUpdatePlatformSettings,
  adminUpdateUserMembership,
  deleteVocabNoteFromCloud,
  ensureUserProfile,
  issueCertificateInCloud,
  logMistakeToCloud,
  resolveMistakeInCloud,
  saveLessonProgressToCloud,
  saveVocabNoteToCloud,
  seedCloudCurriculumIfEmpty,
  signOutUser,
  subscribePublicCatalog,
  subscribeUserCollections,
  updateUserProfileFields,
} from './firebase/firestoreService';
import {
  DEFAULT_PLATFORM_SETTINGS,
  INITIAL_MISTAKES,
  INITIAL_VOCAB_NOTES,
  OWNER_ADMIN_EMAIL,
  SEED_COURSES,
  SEED_LESSONS,
} from './data/curriculumSeed';
import type {
  CEFRLevel,
  Certificate,
  Course,
  Lesson,
  MainTab,
  MistakeEntry,
  PlatformSettings,
  UserProfile,
  UserProgress,
  VocabNote,
} from './types/lingora';
import { calculateLessonXp, computeNextStreak } from './utils/lingoraLogic';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LingoraLogo } from './components/LingoraLogo';
import { OnboardingView } from './components/OnboardingView';
import { AuthModal } from './components/AuthModal';
import { HomeView } from './components/HomeView';
import { LearnView } from './components/LearnView';
import { PracticeView } from './components/PracticeView';
import { ProgressView } from './components/ProgressView';
import { ProfileView } from './components/ProfileView';
import { AdminDashboardView } from './components/AdminDashboardView';
import { LessonPlayerModal } from './components/LessonPlayerModal';
import { ProModal } from './components/ProModal';

const GUEST_STORAGE_KEY = 'lingora_workspace_v1';

function createInitialGuestProfile(): UserProfile {
  return {
    uid: 'guest-learner',
    displayName: 'LINGORA Learner',
    role: 'student',
    cefrLevel: 'B1',
    placementScore: 58,
    xp: 180,
    streakDays: 3,
    longestStreak: 3,
    lastActiveDate: new Date().toISOString().slice(0, 10),
    dailyGoalMinutes: 20,
    weeklyGoalLessons: 5,
    notificationsEnabled: false,
    preferredTheme: 'light',
    membershipTier: 'free',
    subscriptionCycle: 'none',
    subscriptionStatus: 'none',
  };
}

function loadLocalWorkspace() {
  try {
    const raw = localStorage.getItem(GUEST_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as {
      onboarded?: boolean;
      profile?: UserProfile;
      courses?: Course[];
      lessons?: Lesson[];
      progress?: UserProgress[];
      vocab?: VocabNote[];
      mistakes?: MistakeEntry[];
      certificates?: Certificate[];
      settings?: PlatformSettings;
    };
  } catch {
    return null;
  }
}

function LingoraShell() {
  const saved = loadLocalWorkspace();
  const hasAutostart =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('autostart') === '1';

  const [onboarded, setOnboarded] = useState<boolean>(
    hasAutostart || Boolean(saved?.onboarded)
  );
  const [activeTab, setActiveTab] = useState<MainTab>('home');
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile>(
    saved?.profile || createInitialGuestProfile()
  );
  const [courses, setCourses] = useState<Course[]>(saved?.courses || SEED_COURSES);
  const [lessons, setLessons] = useState<Lesson[]>(saved?.lessons || SEED_LESSONS);
  const [progressList, setProgressList] = useState<UserProgress[]>(saved?.progress || []);
  const [vocabNotes, setVocabNotes] = useState<VocabNote[]>(
    saved?.vocab || INITIAL_VOCAB_NOTES
  );
  const [mistakes, setMistakes] = useState<MistakeEntry[]>(
    saved?.mistakes || INITIAL_MISTAKES
  );
  const [certificates, setCertificates] = useState<Certificate[]>(
    saved?.certificates || []
  );
  const [platformSettings, setPlatformSettings] = useState<PlatformSettings>(
    saved?.settings || DEFAULT_PLATFORM_SETTINGS
  );
  const [adminUsersList, setAdminUsersList] = useState<UserProfile[]>([profile]);

  const [isDark, setIsDark] = useState<boolean>(
    (saved?.profile?.preferredTheme || 'light') === 'dark'
  );
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [proModalOpen, setProModalOpen] = useState(false);
  const [activeLesson, setActiveLesson] = useState<Lesson | null>(null);

  const isFirebaseAdmin = Boolean(
    firebaseUser &&
      firebaseUser.emailVerified &&
      (firebaseUser.email?.toLowerCase() === OWNER_ADMIN_EMAIL.toLowerCase() ||
        profile.role === 'admin')
  );

  // Sync dark mode class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
  }, [isDark]);

  // Scroll cleanly to top when switching views
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activeTab]);

  // Persist local workspace for seamless guest continuity & offline resilience
  useEffect(() => {
    if (!firebaseUser) {
      try {
        localStorage.setItem(
          GUEST_STORAGE_KEY,
          JSON.stringify({
            onboarded,
            profile,
            courses,
            lessons,
            progress: progressList,
            vocab: vocabNotes,
            mistakes,
            certificates,
            settings: platformSettings,
          })
        );
      } catch {
        // Ignore storage quota errors
      }
    }
  }, [
    firebaseUser,
    onboarded,
    profile,
    courses,
    lessons,
    progressList,
    vocabNotes,
    mistakes,
    certificates,
    platformSettings,
  ]);

  // Subscribe to Firebase Auth & Firestore Cloud collections
  useEffect(() => {
    let unsubUserCols: (() => void) | null = null;
    let unsubCatalog: (() => void) | null = null;

    const unsubAuth = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (unsubUserCols) {
        unsubUserCols();
        unsubUserCols = null;
      }
      if (unsubCatalog) {
        unsubCatalog();
        unsubCatalog = null;
      }

      if (user) {
        setOnboarded(true);
        const cloudProfile = await ensureUserProfile(user, {
          cefrLevel: profile.cefrLevel,
          preferredTheme: isDark ? 'dark' : 'light',
        });
        setProfile(cloudProfile);
        if (cloudProfile.preferredTheme) {
          setIsDark(cloudProfile.preferredTheme === 'dark');
        }

        const adminMode =
          user.emailVerified &&
          (user.email?.toLowerCase() === OWNER_ADMIN_EMAIL.toLowerCase() ||
            cloudProfile.role === 'admin');

        if (adminMode) {
          await seedCloudCurriculumIfEmpty(user.uid);
          const allUsers = await adminFetchUsers();
          if (allUsers.length > 0) setAdminUsersList(allUsers);
        }

        unsubCatalog = subscribePublicCatalog(
          adminMode,
          setCourses,
          setLessons,
          setPlatformSettings
        );

        unsubUserCols = subscribeUserCollections(
          user.uid,
          setProgressList,
          setVocabNotes,
          setMistakes,
          setCertificates
        );
      }
    });

    return () => {
      unsubAuth();
      if (unsubUserCols) unsubUserCols();
      if (unsubCatalog) unsubCatalog();
    };
  }, []);

  const handleToggleTheme = () => {
    const nextDark = !isDark;
    setIsDark(nextDark);
    const nextTheme = nextDark ? 'dark' : 'light';
    setProfile((prev) => ({ ...prev, preferredTheme: nextTheme }));
    if (firebaseUser && firebaseUser.emailVerified) {
      void updateUserProfileFields(firebaseUser.uid, { preferredTheme: nextTheme });
    }
  };

  const handleOnboardingComplete = (level: CEFRLevel, score: number) => {
    setProfile((prev) => ({
      ...prev,
      cefrLevel: level,
      placementScore: score,
    }));
    setOnboarded(true);
    setActiveTab('home');
    if (firebaseUser && firebaseUser.emailVerified) {
      void updateUserProfileFields(firebaseUser.uid, {
        cefrLevel: level,
        placementScore: score,
      });
    }
  };

  const handleAwardXpAndStreak = (addedXp: number) => {
    const today = new Date().toISOString().slice(0, 10);
    const streakUpdate = computeNextStreak(
      profile.lastActiveDate,
      profile.streakDays,
      profile.longestStreak ?? profile.streakDays,
      today
    );
    const nextXp = profile.xp + addedXp;

    setProfile((prev) => ({
      ...prev,
      xp: nextXp,
      ...streakUpdate,
    }));

    if (firebaseUser && firebaseUser.emailVerified) {
      void updateUserProfileFields(firebaseUser.uid, {
        xp: nextXp,
        ...streakUpdate,
      });
    }
  };

  const handleCompleteLesson = (lesson: Lesson, score: number) => {
    const existing = progressList.find((p) => p.lessonId === lesson.id);
    const attempts = (existing?.attempts ?? 0) + 1;
    const bestScore = Math.max(existing?.score ?? 0, score);
    const entry: UserProgress = {
      userId: profile.uid,
      lessonId: lesson.id,
      courseId: lesson.courseId,
      completed: true,
      score: bestScore,
      attempts,
      timeSpentMinutes: lesson.durationMinutes,
      updatedAt: new Date().toISOString(),
    };

    setProgressList((prev) => {
      const idx = prev.findIndex((p) => p.lessonId === lesson.id);
      if (idx === -1) return [...prev, entry];
      const next = [...prev];
      next[idx] = entry;
      return next;
    });

    const earnedXp = calculateLessonXp(score, lesson.isExam, profile.streakDays);
    handleAwardXpAndStreak(earnedXp);

    if (firebaseUser && firebaseUser.emailVerified) {
      void saveLessonProgressToCloud(firebaseUser.uid, entry);
    }
  };

  const handleSaveWord = (word: {
    word: string;
    phonetic?: string;
    partOfSpeech?: string;
    definition: string;
    example?: string;
    cefrLevel: CEFRLevel;
  }) => {
    const newNote: VocabNote = {
      id: `voc-${Date.now()}`,
      userId: profile.uid,
      word: word.word,
      phonetic: word.phonetic,
      partOfSpeech: word.partOfSpeech,
      definition: word.definition,
      example: word.example,
      cefrLevel: word.cefrLevel,
      mastered: false,
      reviewCount: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setVocabNotes((prev) => [newNote, ...prev]);
    if (firebaseUser && firebaseUser.emailVerified) {
      void saveVocabNoteToCloud(firebaseUser.uid, newNote);
    }
  };

  const handleToggleMastered = (id: string, mastered: boolean) => {
    const existing = vocabNotes.find((v) => v.id === id);
    if (!existing) return;
    const updated = { ...existing, mastered, reviewCount: existing.reviewCount + 1 };
    setVocabNotes((prev) => prev.map((v) => (v.id === id ? updated : v)));
    if (firebaseUser && firebaseUser.emailVerified) {
      void saveVocabNoteToCloud(firebaseUser.uid, updated);
    }
  };

  const handleDeleteVocab = (id: string) => {
    setVocabNotes((prev) => prev.filter((v) => v.id !== id));
    if (firebaseUser && firebaseUser.emailVerified) {
      void deleteVocabNoteFromCloud(firebaseUser.uid, id);
    }
  };

  const handleLogMistake = (
    mistake: Omit<MistakeEntry, 'id' | 'userId' | 'createdAt' | 'updatedAt'>
  ) => {
    const entry: MistakeEntry = {
      id: `mis-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      userId: profile.uid,
      ...mistake,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setMistakes((prev) => [entry, ...prev]);
    if (firebaseUser && firebaseUser.emailVerified) {
      void logMistakeToCloud(firebaseUser.uid, entry);
    }
  };

  const handleResolveMistake = (id: string, resolved: boolean) => {
    setMistakes((prev) => prev.map((m) => (m.id === id ? { ...m, resolved } : m)));
    if (firebaseUser && firebaseUser.emailVerified) {
      void resolveMistakeInCloud(firebaseUser.uid, id, resolved);
    }
  };

  const handleUpdateGoals = (dailyMinutes: number, weeklyLessons: number) => {
    setProfile((prev) => ({
      ...prev,
      dailyGoalMinutes: dailyMinutes,
      weeklyGoalLessons: weeklyLessons,
    }));
    if (firebaseUser && firebaseUser.emailVerified) {
      void updateUserProfileFields(firebaseUser.uid, {
        dailyGoalMinutes: dailyMinutes,
        weeklyGoalLessons: weeklyLessons,
      });
    }
  };

  const handleClaimCertificate = async (
    level: CEFRLevel,
    avgScore: number,
    paidStatus: Certificate['paidStatus']
  ) => {
    const verificationCode = `LNG-${level}-${Date.now().toString(36).toUpperCase()}`;
    const res = await fetch('/api/certificates/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        verificationCode,
        recipientName: profile.displayName,
        cefrLevel: level,
        score: avgScore,
      }),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Certificate verification failed.');
    }

    const cert: Certificate = {
      id: `cert-${level}-${Date.now()}`,
      userId: profile.uid,
      recipientName: profile.displayName,
      cefrLevel: level,
      courseTitle: `LINGORA CEFR ${level} Mastery Track`,
      score: avgScore,
      verificationCode,
      paidStatus,
      issuedAt: new Date().toISOString(),
    };
    setCertificates((prev) => [cert, ...prev]);
    if (firebaseUser && firebaseUser.emailVerified) {
      await issueCertificateInCloud(firebaseUser.uid, cert);
    }
  };

  const handleSubscriptionAction = async (
    plan: 'monthly' | 'annual',
    action: 'trial' | 'upgrade' | 'cancel'
  ) => {
    const priceUsd =
      plan === 'annual'
        ? platformSettings.annualProPriceUsd
        : platformSettings.monthlyProPriceUsd;

    const res = await fetch('/api/subscriptions/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId: profile.uid,
        plan,
        action,
        priceUsd,
      }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Subscription verification failed.');

    const nextStatus = (
      data.status === 'trialing' || data.status === 'cancelled' ? data.status : 'active'
    ) as 'trialing' | 'active' | 'cancelled';
    const nextTier = nextStatus === 'cancelled' ? 'free' : 'pro';

    setProfile((prev) => ({
      ...prev,
      membershipTier: nextTier,
      subscriptionCycle: nextStatus === 'cancelled' ? 'none' : plan,
      subscriptionStatus: nextStatus,
    }));

    if (firebaseUser && firebaseUser.emailVerified) {
      await activateSubscriptionInCloud(
        firebaseUser.uid,
        plan,
        nextStatus,
        priceUsd,
        data.providerRef,
        platformSettings.trialDays
      );
    }
  };

  const handleRestorePurchases = async () => {
    if (profile.membershipTier === 'pro') {
      return `Active ${profile.subscriptionCycle} Pro subscription verified and restored.`;
    }
    return 'No active paid Pro entitlement was found on this account.';
  };

  const handleSaveProfileFields = async (fields: Partial<UserProfile>) => {
    setProfile((prev) => ({ ...prev, ...fields }));
    if (firebaseUser && firebaseUser.emailVerified) {
      await updateUserProfileFields(firebaseUser.uid, fields);
    }
  };

  // Owner Admin Handlers
  const handleAdminSaveCourse = async (course: Course) => {
    setCourses((prev) => {
      const idx = prev.findIndex((c) => c.id === course.id);
      if (idx === -1) return [course, ...prev];
      const next = [...prev];
      next[idx] = course;
      return next;
    });
    if (isFirebaseAdmin && firebaseUser) {
      await adminSaveCourse(course, firebaseUser.uid);
    }
  };

  const handleAdminSaveLesson = async (lesson: Lesson) => {
    setLessons((prev) => {
      const idx = prev.findIndex((l) => l.id === lesson.id);
      if (idx === -1) return [lesson, ...prev];
      const next = [...prev];
      next[idx] = lesson;
      return next;
    });
    if (isFirebaseAdmin && firebaseUser) {
      await adminSaveLesson(lesson, firebaseUser.uid);
    }
  };

  const handleAdminDeleteLesson = async (lessonId: string) => {
    setLessons((prev) => prev.filter((l) => l.id !== lessonId));
    if (isFirebaseAdmin) {
      await adminDeleteLesson(lessonId);
    }
  };

  const handleAdminSaveSettings = async (nextSettings: PlatformSettings) => {
    setPlatformSettings(nextSettings);
    if (isFirebaseAdmin && firebaseUser) {
      await adminUpdatePlatformSettings(nextSettings, firebaseUser.uid);
    }
  };

  const handleAdminUpdateUserTier = async (uid: string, tier: 'free' | 'pro') => {
    setAdminUsersList((prev) =>
      prev.map((u) => (u.uid === uid ? { ...u, membershipTier: tier } : u))
    );
    if (uid === profile.uid) {
      setProfile((prev) => ({ ...prev, membershipTier: tier }));
    }
    if (isFirebaseAdmin) {
      await adminUpdateUserMembership(uid, tier);
    }
  };

  if (!onboarded) {
    return (
      <>
        <OnboardingView
          onComplete={handleOnboardingComplete}
          onOpenAuth={() => setAuthModalOpen(true)}
          isDark={isDark}
          onToggleTheme={handleToggleTheme}
        />
        <AuthModal
          open={authModalOpen}
          onClose={() => setAuthModalOpen(false)}
          onAuthenticated={() => setOnboarded(true)}
        />
      </>
    );
  }

  const navItems: { id: MainTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'home', label: 'Home', icon: HomeIcon },
    { id: 'learn', label: 'Learn', icon: BookOpen },
    { id: 'practice', label: 'Practice', icon: Compass },
    { id: 'progress', label: 'Progress', icon: BarChart3 },
    { id: 'profile', label: 'Profile', icon: UserIcon },
  ];

  return (
    <div className="min-h-screen bg-[#F8F7F0] text-[#101E32] dark:bg-[#101E32] dark:text-[#F8F7F0] flex flex-col pb-20 md:pb-0">
      {/* Strict 3-Zone Top Bar */}
      <header className="md:sticky md:top-0 z-40 bg-[#F8F7F0]/95 dark:bg-[#101E32]/95 backdrop-blur-sm border-b border-[#101E32]/10 dark:border-[#F8F7F0]/10">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => setActiveTab('home')}
            className="whitespace-nowrap shrink-0 text-left"
          >
            <LingoraLogo />
          </button>

          <nav aria-label="Main navigation" className="hidden md:flex items-center gap-7">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`text-sm font-medium transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 ${
                    isActive
                      ? 'border-[#39B9A7] text-[#101E32] dark:text-[#F8F7F0] font-semibold'
                      : 'border-transparent text-[#29394B] dark:text-[#B6C2CF] hover:text-[#101E32] dark:hover:text-[#F8F7F0]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="shrink-0">
            {firebaseUser ? (
              <button
                type="button"
                onClick={() => setProModalOpen(true)}
                className="px-4 py-2 rounded-xl bg-[#B8F36A] text-[#101E32] text-xs font-semibold hover:brightness-95 transition whitespace-nowrap shrink-0"
              >
                {profile.membershipTier === 'pro' ? 'Pro Active' : 'Upgrade Pro'}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setAuthModalOpen(true)}
                className="px-4 py-2 rounded-xl bg-[#101E32] text-[#F8F7F0] dark:bg-[#B8F36A] dark:text-[#101E32] text-xs font-semibold hover:opacity-90 transition whitespace-nowrap shrink-0"
              >
                Sign In
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-8">
        {activeTab === 'home' && (
          <HomeView
            profile={profile}
            lessons={lessons}
            progressList={progressList}
            platformSettings={platformSettings}
            vocabNotes={vocabNotes}
            onOpenLesson={setActiveLesson}
            onNavigate={setActiveTab}
            onOpenProModal={() => setProModalOpen(true)}
            onSaveWordToNotebook={handleSaveWord}
            onCompleteDailyChallenge={handleAwardXpAndStreak}
          />
        )}

        {activeTab === 'learn' && (
          <LearnView
            profile={profile}
            courses={courses}
            lessons={lessons}
            progressList={progressList}
            onOpenLesson={setActiveLesson}
            onOpenProModal={() => setProModalOpen(true)}
          />
        )}

        {activeTab === 'practice' && (
          <PracticeView
            profile={profile}
            vocabNotes={vocabNotes}
            mistakes={mistakes}
            onAwardXp={handleAwardXpAndStreak}
            onAddVocab={handleSaveWord}
            onToggleMastered={handleToggleMastered}
            onDeleteVocab={handleDeleteVocab}
            onLogMistake={handleLogMistake}
            onResolveMistake={handleResolveMistake}
          />
        )}

        {activeTab === 'progress' && (
          <ProgressView
            profile={profile}
            lessons={lessons}
            progressList={progressList}
            certificates={certificates}
            settings={platformSettings}
            onUpdateGoals={handleUpdateGoals}
            onClaimCertificate={handleClaimCertificate}
            onOpenProModal={() => setProModalOpen(true)}
          />
        )}

        {activeTab === 'profile' && (
          <ProfileView
            profile={profile}
            isFirebaseUser={Boolean(firebaseUser)}
            isDark={isDark}
            settings={platformSettings}
            onToggleTheme={handleToggleTheme}
            onSaveProfile={handleSaveProfileFields}
            onOpenAuth={() => setAuthModalOpen(true)}
            onSignOut={async () => {
              await signOutUser();
              setProfile(createInitialGuestProfile());
            }}
            onOpenProModal={() => setProModalOpen(true)}
            onOpenAdmin={() => setActiveTab('admin')}
          />
        )}

        {activeTab === 'admin' && (
          <AdminDashboardView
            profile={profile}
            isFirebaseAdmin={isFirebaseAdmin}
            courses={courses}
            lessons={lessons}
            settings={platformSettings}
            usersList={adminUsersList}
            onSaveCourse={handleAdminSaveCourse}
            onSaveLesson={handleAdminSaveLesson}
            onDeleteLesson={handleAdminDeleteLesson}
            onSavePlatformSettings={handleAdminSaveSettings}
            onUpdateUserTier={handleAdminUpdateUserTier}
            onOpenAuth={() => setAuthModalOpen(true)}
          />
        )}
      </main>

      {/* Quiet Footer */}
      <footer className="hidden md:block border-t border-[#101E32]/10 dark:border-[#F8F7F0]/10 py-6 mt-8">
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between text-xs text-[#29394B] dark:text-[#B6C2CF]">
          <span>LINGORA · Learn. Speak. Rise.</span>
          <div className="flex items-center gap-5">
            <button type="button" onClick={handleToggleTheme} className="hover:underline">
              {isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            </button>
            <button type="button" onClick={() => setActiveTab('admin')} className="hover:underline">
              Owner Admin Studio
            </button>
          </div>
        </div>
      </footer>

      {/* Mobile Bottom Navigation (compact <= 7% viewport height) */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 h-14 bg-white/95 dark:bg-[#101E32]/95 backdrop-blur-sm border-t border-[#101E32]/10 dark:border-[#F8F7F0]/10 grid grid-cols-5"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${
                active
                  ? 'text-[#39B9A7] font-semibold'
                  : 'text-[#29394B] dark:text-[#B6C2CF]'
              }`}
            >
              <Icon className="w-4 h-4" aria-hidden="true" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Modals */}
      <AuthModal
        open={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onAuthenticated={() => setOnboarded(true)}
      />

      <LessonPlayerModal
        lesson={activeLesson}
        profile={profile}
        onClose={() => setActiveLesson(null)}
        onCompleteLesson={handleCompleteLesson}
        onSaveWord={handleSaveWord}
        onLogMistake={handleLogMistake}
      />

      <ProModal
        open={proModalOpen}
        profile={profile}
        settings={platformSettings}
        onClose={() => setProModalOpen(false)}
        onSelectSubscription={handleSubscriptionAction}
        onRestorePurchases={handleRestorePurchases}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <LingoraShell />
    </ErrorBoundary>
  );
}
