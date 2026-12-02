import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import {
  createUserWithEmailAndPassword,
  OAuthProvider,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import { auth, db, googleProvider } from './config';
import { handleFirestoreError, OperationType } from './errors';
import {
  DEFAULT_PLATFORM_SETTINGS,
  OWNER_ADMIN_EMAIL,
  SEED_COURSES,
  SEED_LESSONS,
} from '../data/curriculumSeed';
import type {
  CEFRLevel,
  Certificate,
  Course,
  Lesson,
  MistakeEntry,
  PlatformSettings,
  UserProfile,
  UserProgress,
  VocabNote,
} from '../types/lingora';

function cleanId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 120) || `id-${Date.now()}`;
}

export async function signInWithGoogle(): Promise<User> {
  const res = await signInWithPopup(auth, googleProvider);
  return res.user;
}

export async function signInWithApple(): Promise<User> {
  const provider = new OAuthProvider('apple.com');
  provider.addScope('email');
  provider.addScope('name');
  const res = await signInWithPopup(auth, provider);
  return res.user;
}

export async function signInWithEmail(email: string, password: string): Promise<User> {
  const res = await signInWithEmailAndPassword(auth, email.trim(), password);
  return res.user;
}

export async function signUpWithEmail(
  email: string,
  password: string,
  displayName: string
): Promise<User> {
  const res = await createUserWithEmailAndPassword(auth, email.trim(), password);
  if (displayName.trim()) {
    await updateProfile(res.user, { displayName: displayName.trim().slice(0, 120) });
  }
  try {
    await sendEmailVerification(res.user);
  } catch {
    // Verification email optional if suppressed in sandbox
  }
  return res.user;
}

export async function resetUserPassword(email: string): Promise<void> {
  await sendPasswordResetEmail(auth, email.trim());
}

export async function signOutUser(): Promise<void> {
  await signOut(auth);
}

export async function ensureUserProfile(
  user: User,
  defaults?: Partial<UserProfile>
): Promise<UserProfile> {
  const userPath = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  try {
    const snap = await getDoc(ref);
    const isOwner = user.email?.toLowerCase() === OWNER_ADMIN_EMAIL.toLowerCase() && user.emailVerified;

    if (snap.exists()) {
      const existing = snap.data() as UserProfile;
      return {
        ...existing,
        role: isOwner ? 'admin' : existing.role,
      };
    }

    const today = new Date().toISOString().slice(0, 10);
    const payload = {
      uid: user.uid,
      email: user.email || '',
      displayName: (user.displayName || defaults?.displayName || 'LINGORA Learner').slice(0, 120),
      photoURL: (user.photoURL || defaults?.photoURL || '').slice(0, 1024),
      role: isOwner ? 'admin' : 'student',
      cefrLevel: defaults?.cefrLevel || 'B1',
      placementScore: defaults?.placementScore ?? 55,
      xp: defaults?.xp ?? 120,
      streakDays: defaults?.streakDays ?? 1,
      longestStreak: defaults?.longestStreak ?? 1,
      lastActiveDate: today,
      dailyGoalMinutes: defaults?.dailyGoalMinutes ?? 20,
      weeklyGoalLessons: defaults?.weeklyGoalLessons ?? 5,
      notificationsEnabled: defaults?.notificationsEnabled ?? false,
      preferredTheme: defaults?.preferredTheme ?? 'light',
      membershipTier: 'free',
      subscriptionCycle: 'none',
      subscriptionStatus: 'none',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    if (user.emailVerified) {
      await setDoc(ref, payload);
    }
    return {
      ...payload,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    } as UserProfile;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, userPath);
  }
}

export async function updateUserProfileFields(
  uid: string,
  fields: Partial<
    Pick<
      UserProfile,
      | 'displayName'
      | 'photoURL'
      | 'cefrLevel'
      | 'placementScore'
      | 'xp'
      | 'streakDays'
      | 'longestStreak'
      | 'lastActiveDate'
      | 'dailyGoalMinutes'
      | 'weeklyGoalLessons'
      | 'notificationsEnabled'
      | 'preferredTheme'
    >
  >
): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      ...fields,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function activateSubscriptionInCloud(
  uid: string,
  plan: 'monthly' | 'annual',
  status: 'trialing' | 'active' | 'cancelled',
  priceUsd: number,
  providerRef: string,
  trialDays: number
): Promise<void> {
  const userPath = `users/${uid}`;
  const subId = cleanId(`sub-${plan}-${Date.now()}`);
  const subRef = doc(db, 'users', uid, 'subscriptions', subId);
  const userRef = doc(db, 'users', uid);

  const trialEndsAt =
    status === 'trialing'
      ? new Date(Date.now() + trialDays * 86400000).toISOString()
      : '';

  try {
    const batch = writeBatch(db);
    batch.set(subRef, {
      userId: uid,
      plan,
      status,
      priceUsd,
      providerRef: providerRef.slice(0, 128),
      startedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    batch.update(userRef, {
      membershipTier: status === 'cancelled' ? 'free' : 'pro',
      subscriptionCycle: status === 'cancelled' ? 'none' : plan,
      subscriptionStatus: status,
      trialEndsAt,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath);
  }
}

export async function saveLessonProgressToCloud(
  uid: string,
  progress: Omit<UserProgress, 'userId' | 'updatedAt'>
): Promise<void> {
  const lessonId = cleanId(progress.lessonId);
  const path = `users/${uid}/progress/${lessonId}`;
  try {
    const ref = doc(db, 'users', uid, 'progress', lessonId);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      await updateDoc(ref, {
        completed: progress.completed,
        score: progress.score,
        attempts: progress.attempts,
        timeSpentMinutes: progress.timeSpentMinutes ?? 10,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        userId: uid,
        lessonId,
        courseId: cleanId(progress.courseId),
        completed: progress.completed,
        score: progress.score,
        attempts: progress.attempts,
        timeSpentMinutes: progress.timeSpentMinutes ?? 10,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveVocabNoteToCloud(
  uid: string,
  note: Omit<VocabNote, 'userId' | 'createdAt' | 'updatedAt'>
): Promise<void> {
  const wordId = cleanId(note.id);
  const path = `users/${uid}/vocabulary/${wordId}`;
  try {
    const ref = doc(db, 'users', uid, 'vocabulary', wordId);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      await updateDoc(ref, {
        word: note.word.slice(0, 100),
        phonetic: (note.phonetic || '').slice(0, 100),
        partOfSpeech: (note.partOfSpeech || '').slice(0, 40),
        definition: note.definition.slice(0, 500),
        example: (note.example || '').slice(0, 500),
        cefrLevel: note.cefrLevel,
        mastered: note.mastered,
        reviewCount: note.reviewCount,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        userId: uid,
        word: note.word.slice(0, 100),
        phonetic: (note.phonetic || '').slice(0, 100),
        partOfSpeech: (note.partOfSpeech || '').slice(0, 40),
        definition: note.definition.slice(0, 500),
        example: (note.example || '').slice(0, 500),
        cefrLevel: note.cefrLevel,
        mastered: note.mastered,
        reviewCount: note.reviewCount,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteVocabNoteFromCloud(uid: string, wordId: string): Promise<void> {
  const clean = cleanId(wordId);
  const path = `users/${uid}/vocabulary/${clean}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'vocabulary', clean));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function logMistakeToCloud(
  uid: string,
  mistake: Omit<MistakeEntry, 'userId' | 'createdAt' | 'updatedAt'>
): Promise<void> {
  const id = cleanId(mistake.id);
  const path = `users/${uid}/mistakes/${id}`;
  try {
    await setDoc(doc(db, 'users', uid, 'mistakes', id), {
      userId: uid,
      source: mistake.source,
      prompt: mistake.prompt.slice(0, 400),
      userAnswer: (mistake.userAnswer || '').slice(0, 400),
      correctAnswer: mistake.correctAnswer.slice(0, 400),
      explanation: (mistake.explanation || '').slice(0, 800),
      resolved: mistake.resolved,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function resolveMistakeInCloud(
  uid: string,
  mistakeId: string,
  resolved: boolean
): Promise<void> {
  const id = cleanId(mistakeId);
  const path = `users/${uid}/mistakes/${id}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'mistakes', id), {
      resolved,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function issueCertificateInCloud(
  uid: string,
  cert: Omit<Certificate, 'userId' | 'issuedAt'>
): Promise<void> {
  const id = cleanId(cert.id);
  const path = `users/${uid}/certificates/${id}`;
  try {
    await setDoc(doc(db, 'users', uid, 'certificates', id), {
      userId: uid,
      recipientName: cert.recipientName.slice(0, 120),
      cefrLevel: cert.cefrLevel,
      courseTitle: cert.courseTitle.slice(0, 160),
      score: Math.max(70, Math.min(100, cert.score)),
      verificationCode: cert.verificationCode.slice(0, 64),
      paidStatus: cert.paidStatus,
      issuedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export function subscribePublicCatalog(
  isAdmin: boolean,
  onCourses: (courses: Course[]) => void,
  onLessons: (lessons: Lesson[]) => void,
  onSettings: (settings: PlatformSettings) => void
): Unsubscribe {
  const coursesQuery = isAdmin
    ? collection(db, 'courses')
    : query(collection(db, 'courses'), where('isPublished', '==', true));

  const lessonsQuery = isAdmin
    ? collection(db, 'lessons')
    : query(collection(db, 'lessons'), where('isPublished', '==', true));

  const unsubCourses = onSnapshot(
    coursesQuery,
    (snap) => {
      const items = snap.docs.map((d) => d.data() as Course);
      if (items.length > 0) onCourses(items);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, 'courses')
  );

  const unsubLessons = onSnapshot(
    lessonsQuery,
    (snap) => {
      const items = snap.docs.map((d) => d.data() as Lesson);
      if (items.length > 0) onLessons(items);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, 'lessons')
  );

  const unsubSettings = onSnapshot(
    doc(db, 'platform', 'settings'),
    (snap) => {
      if (snap.exists()) {
        onSettings(snap.data() as PlatformSettings);
      }
    },
    (error) => handleFirestoreError(error, OperationType.GET, 'platform/settings')
  );

  return () => {
    unsubCourses();
    unsubLessons();
    unsubSettings();
  };
}

export function subscribeUserCollections(
  uid: string,
  onProgress: (items: UserProgress[]) => void,
  onVocab: (items: VocabNote[]) => void,
  onMistakes: (items: MistakeEntry[]) => void,
  onCertificates: (items: Certificate[]) => void
): Unsubscribe {
  const unsubProgress = onSnapshot(
    collection(db, 'users', uid, 'progress'),
    (snap) => onProgress(snap.docs.map((d) => d.data() as UserProgress)),
    (error) => handleFirestoreError(error, OperationType.LIST, `users/${uid}/progress`)
  );

  const unsubVocab = onSnapshot(
    collection(db, 'users', uid, 'vocabulary'),
    (snap) =>
      onVocab(
        snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<VocabNote, 'id'>),
        }))
      ),
    (error) => handleFirestoreError(error, OperationType.LIST, `users/${uid}/vocabulary`)
  );

  const unsubMistakes = onSnapshot(
    collection(db, 'users', uid, 'mistakes'),
    (snap) =>
      onMistakes(
        snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<MistakeEntry, 'id'>),
        }))
      ),
    (error) => handleFirestoreError(error, OperationType.LIST, `users/${uid}/mistakes`)
  );

  const unsubCerts = onSnapshot(
    collection(db, 'users', uid, 'certificates'),
    (snap) =>
      onCertificates(
        snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<Certificate, 'id'>),
        }))
      ),
    (error) => handleFirestoreError(error, OperationType.LIST, `users/${uid}/certificates`)
  );

  return () => {
    unsubProgress();
    unsubVocab();
    unsubMistakes();
    unsubCerts();
  };
}

// ---- Owner Admin Operations ----
export async function seedCloudCurriculumIfEmpty(adminUid: string): Promise<void> {
  try {
    const existingCourses = await getDocs(collection(db, 'courses'));
    if (!existingCourses.empty) return;

    const batch = writeBatch(db);
    for (const c of SEED_COURSES) {
      batch.set(doc(db, 'courses', c.id), {
        ...c,
        authorId: cleanId(adminUid),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    for (const l of SEED_LESSONS) {
      batch.set(doc(db, 'lessons', l.id), {
        ...l,
        authorId: cleanId(adminUid),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    batch.set(doc(db, 'platform', 'settings'), {
      ...DEFAULT_PLATFORM_SETTINGS,
      updatedBy: cleanId(adminUid),
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'courses');
  }
}

export async function adminSaveCourse(course: Course, adminUid: string): Promise<void> {
  const id = cleanId(course.id);
  const path = `courses/${id}`;
  try {
    const ref = doc(db, 'courses', id);
    const snap = await getDoc(ref);
    const payload = {
      id,
      title: course.title.slice(0, 160),
      description: course.description.slice(0, 1000),
      cefrLevel: course.cefrLevel,
      category: course.category.slice(0, 80),
      isPro: course.isPro,
      isPublished: course.isPublished,
      scheduledAt: (course.scheduledAt || '').slice(0, 64),
      priceUsd: course.priceUsd ?? 0,
      authorId: snap.exists() ? (snap.data().authorId as string) : cleanId(adminUid),
      createdAt: snap.exists() ? snap.data().createdAt : serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(ref, payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function adminSaveLesson(lesson: Lesson, adminUid: string): Promise<void> {
  const id = cleanId(lesson.id);
  const path = `lessons/${id}`;
  try {
    const ref = doc(db, 'lessons', id);
    const snap = await getDoc(ref);
    const payload = {
      id,
      courseId: cleanId(lesson.courseId),
      title: lesson.title.slice(0, 180),
      summary: lesson.summary.slice(0, 1000),
      cefrLevel: lesson.cefrLevel,
      category: lesson.category.slice(0, 80),
      isPro: lesson.isPro,
      isPublished: lesson.isPublished,
      isExam: lesson.isExam,
      passingScore: lesson.passingScore ?? 75,
      scheduledAt: (lesson.scheduledAt || '').slice(0, 64),
      durationMinutes: Math.max(1, Math.min(300, lesson.durationMinutes)),
      grammarExplanation: (lesson.grammarExplanation || '').slice(0, 6000),
      readingPassage: (lesson.readingPassage || '').slice(0, 6000),
      audioUrl: (lesson.audioUrl || '').slice(0, 1024),
      videoUrl: (lesson.videoUrl || '').slice(0, 1024),
      pdfUrl: (lesson.pdfUrl || '').slice(0, 1024),
      imageUrl: (lesson.imageUrl || '').slice(0, 1024),
      vocabulary: (lesson.vocabulary || []).slice(0, 30),
      quizQuestions: (lesson.quizQuestions || []).slice(0, 30),
      authorId: snap.exists() ? (snap.data().authorId as string) : cleanId(adminUid),
      createdAt: snap.exists() ? snap.data().createdAt : serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(ref, payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function adminDeleteLesson(lessonId: string): Promise<void> {
  const id = cleanId(lessonId);
  const path = `lessons/${id}`;
  try {
    await deleteDoc(doc(db, 'lessons', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function adminUpdatePlatformSettings(
  settings: PlatformSettings,
  adminUid: string
): Promise<void> {
  const path = 'platform/settings';
  try {
    await setDoc(doc(db, 'platform', 'settings'), {
      monthlyProPriceUsd: settings.monthlyProPriceUsd,
      annualProPriceUsd: settings.annualProPriceUsd,
      certificatePriceUsd: settings.certificatePriceUsd,
      trialDays: settings.trialDays,
      featuredAnnouncement: (settings.featuredAnnouncement || '').slice(0, 300),
      updatedBy: cleanId(adminUid),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function adminFetchUsers(): Promise<UserProfile[]> {
  try {
    const snap = await getDocs(collection(db, 'users'));
    return snap.docs.map((d) => d.data() as UserProfile);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'users');
  }
}

export async function adminUpdateUserMembership(
  targetUid: string,
  membershipTier: 'free' | 'pro',
  cefrLevel?: CEFRLevel
): Promise<void> {
  const path = `users/${targetUid}`;
  try {
    await updateDoc(doc(db, 'users', targetUid), {
      membershipTier,
      subscriptionStatus: membershipTier === 'pro' ? 'active' : 'none',
      ...(cefrLevel ? { cefrLevel } : {}),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}
