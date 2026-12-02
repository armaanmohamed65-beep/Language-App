import React, { useState } from 'react';
import {
  CheckCircle2,
  Edit3,
  Plus,
  Shield,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  CEFR_LEVELS,
  LEARNING_CATEGORIES,
  type CEFRLevel,
  type Course,
  type LearningCategory,
  type Lesson,
  type PlatformSettings,
  type UserProfile,
} from '../types/lingora';
import { OWNER_ADMIN_EMAIL } from '../data/curriculumSeed';

interface AdminDashboardViewProps {
  profile: UserProfile;
  isFirebaseAdmin: boolean;
  courses: Course[];
  lessons: Lesson[];
  settings: PlatformSettings;
  usersList: UserProfile[];
  onSaveCourse: (course: Course) => Promise<void>;
  onSaveLesson: (lesson: Lesson) => Promise<void>;
  onDeleteLesson: (lessonId: string) => Promise<void>;
  onSavePlatformSettings: (settings: PlatformSettings) => Promise<void>;
  onUpdateUserTier: (uid: string, tier: 'free' | 'pro') => Promise<void>;
  onOpenAuth: () => void;
}

export const AdminDashboardView: React.FC<AdminDashboardViewProps> = ({
  profile,
  isFirebaseAdmin,
  courses,
  lessons,
  settings,
  usersList,
  onSaveCourse,
  onSaveLesson,
  onDeleteLesson,
  onSavePlatformSettings,
  onUpdateUserTier,
  onOpenAuth,
}) => {
  const [adminTab, setAdminTab] = useState<'lessons' | 'courses' | 'pricing' | 'users'>('lessons');
  const [statusMsg, setStatusMsg] = useState('');

  // Course Form state
  const [courseTitle, setCourseTitle] = useState('');
  const [courseDesc, setCourseDesc] = useState('');
  const [courseLevel, setCourseLevel] = useState<CEFRLevel>('B1');
  const [courseCat, setCourseCat] = useState<LearningCategory>('Business English');
  const [coursePro, setCoursePro] = useState(false);

  // Lesson Form state
  const [editingLessonId, setEditingLessonId] = useState<string | null>(null);
  const [lessonCourseId, setLessonCourseId] = useState(courses[0]?.id || 'course-b1-clarity');
  const [lessonTitle, setLessonTitle] = useState('');
  const [lessonSummary, setLessonSummary] = useState('');
  const [lessonLevel, setLessonLevel] = useState<CEFRLevel>('B1');
  const [lessonCategory, setLessonCategory] = useState<LearningCategory>('Grammar');
  const [lessonIsPro, setLessonIsPro] = useState(false);
  const [lessonIsPublished, setLessonIsPublished] = useState(true);
  const [lessonIsExam, setLessonIsExam] = useState(false);
  const [lessonScheduledAt, setLessonScheduledAt] = useState('');
  const [lessonDuration, setLessonDuration] = useState(10);
  const [lessonGrammar, setLessonGrammar] = useState('');
  const [lessonReading, setLessonReading] = useState('');
  const [lessonPdfUrl, setLessonPdfUrl] = useState('');
  const [lessonAudioUrl, setLessonAudioUrl] = useState('');
  const [lessonVideoUrl, setLessonVideoUrl] = useState('');
  const [lessonImageUrl, setLessonImageUrl] = useState('');
  const [quizPrompt, setQuizPrompt] = useState('');
  const [quizOptA, setQuizOptA] = useState('');
  const [quizOptB, setQuizOptB] = useState('');
  const [quizCorrect, setQuizCorrect] = useState(0);

  // Pricing Form state
  const [monthlyPrice, setMonthlyPrice] = useState(settings.monthlyProPriceUsd);
  const [annualPrice, setAnnualPrice] = useState(settings.annualProPriceUsd);
  const [certPrice, setCertPrice] = useState(settings.certificatePriceUsd);
  const [trialDays, setTrialDays] = useState(settings.trialDays);
  const [announcement, setAnnouncement] = useState(settings.featuredAnnouncement || '');

  const handleFileUpload = async (
    file: File | undefined,
    target: 'pdf' | 'audio' | 'video' | 'image'
  ) => {
    if (!file) return;
    const form = new FormData();
    form.append('file', file);
    try {
      const res = await fetch('/api/upload', { method: 'POST', body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Upload failed.');
      if (target === 'pdf') setLessonPdfUrl(data.url);
      if (target === 'audio') setLessonAudioUrl(data.url);
      if (target === 'video') setLessonVideoUrl(data.url);
      if (target === 'image') setLessonImageUrl(data.url);
      setStatusMsg(`Uploaded ${file.name} -> ${data.url}`);
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Upload failed.');
    }
  };

  const resetLessonForm = () => {
    setEditingLessonId(null);
    setLessonTitle('');
    setLessonSummary('');
    setLessonGrammar('');
    setLessonReading('');
    setLessonPdfUrl('');
    setLessonAudioUrl('');
    setLessonVideoUrl('');
    setLessonImageUrl('');
    setLessonScheduledAt('');
    setQuizPrompt('');
    setQuizOptA('');
    setQuizOptB('');
  };

  const handleLessonSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lessonTitle.trim() || !lessonSummary.trim()) return;

    const id = editingLessonId || `lesson-${Date.now()}`;
    const quizQuestions =
      quizPrompt.trim() && quizOptA.trim() && quizOptB.trim()
        ? [
            {
              id: `q-${Date.now()}`,
              prompt: quizPrompt.trim(),
              options: [quizOptA.trim(), quizOptB.trim()],
              correctIndex: quizCorrect,
              explanation: 'Created via LINGORA Owner Admin Studio.',
            },
          ]
        : [];

    await onSaveLesson({
      id,
      courseId: lessonCourseId,
      title: lessonTitle.trim(),
      summary: lessonSummary.trim(),
      cefrLevel: lessonLevel,
      category: lessonCategory,
      isPro: lessonIsPro,
      isPublished: lessonIsPublished,
      isExam: lessonIsExam,
      passingScore: 75,
      scheduledAt: lessonScheduledAt.trim(),
      durationMinutes: Number(lessonDuration) || 10,
      grammarExplanation: lessonGrammar.trim(),
      readingPassage: lessonReading.trim(),
      pdfUrl: lessonPdfUrl.trim(),
      audioUrl: lessonAudioUrl.trim(),
      videoUrl: lessonVideoUrl.trim(),
      imageUrl: lessonImageUrl.trim(),
      quizQuestions,
      authorId: profile.uid,
    });

    setStatusMsg(
      editingLessonId
        ? `Updated lesson "${lessonTitle.trim()}".`
        : `Published new lesson "${lessonTitle.trim()}" live to Learn catalog.`
    );
    resetLessonForm();
  };

  const handleLoadLessonForEdit = (lesson: Lesson) => {
    setEditingLessonId(lesson.id);
    setLessonCourseId(lesson.courseId);
    setLessonTitle(lesson.title);
    setLessonSummary(lesson.summary);
    setLessonLevel(lesson.cefrLevel);
    setLessonCategory(lesson.category);
    setLessonIsPro(lesson.isPro);
    setLessonIsPublished(lesson.isPublished);
    setLessonIsExam(lesson.isExam);
    setLessonScheduledAt(lesson.scheduledAt || '');
    setLessonDuration(lesson.durationMinutes);
    setLessonGrammar(lesson.grammarExplanation || '');
    setLessonReading(lesson.readingPassage || '');
    setLessonPdfUrl(lesson.pdfUrl || '');
    setLessonAudioUrl(lesson.audioUrl || '');
    setLessonVideoUrl(lesson.videoUrl || '');
    setLessonImageUrl(lesson.imageUrl || '');
  };

  const handleCreateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseTitle.trim() || !courseDesc.trim()) return;
    await onSaveCourse({
      id: `course-${Date.now()}`,
      title: courseTitle.trim(),
      description: courseDesc.trim(),
      cefrLevel: courseLevel,
      category: courseCat,
      isPro: coursePro,
      isPublished: true,
      priceUsd: coursePro ? 49 : 0,
      authorId: profile.uid,
    });
    setStatusMsg(`Course "${courseTitle.trim()}" created.`);
    setCourseTitle('');
    setCourseDesc('');
  };

  const handleSavePricing = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSavePlatformSettings({
      monthlyProPriceUsd: Number(monthlyPrice),
      annualProPriceUsd: Number(annualPrice),
      certificatePriceUsd: Number(certPrice),
      trialDays: Number(trialDays),
      featuredAnnouncement: announcement.trim(),
      updatedBy: profile.uid,
    });
    setStatusMsg('Platform pricing & announcement updated.');
  };

  const publishedCount = lessons.filter((l) => l.isPublished).length;
  const proLessonCount = lessons.filter((l) => l.isPro).length;
  const proUsersCount = usersList.filter((u) => u.membershipTier === 'pro').length;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#39B9A7] inline-flex items-center gap-1.5">
            <Shield className="w-3.5 h-3.5" aria-hidden="true" />
            Owner Content Management &amp; Business Controls
          </p>
          <h1 className="font-display text-3xl font-bold mt-1">LINGORA Owner Admin Studio</h1>
        </div>

        {!isFirebaseAdmin && (
          <div className="flex items-center gap-3 p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs">
            <span>
              Local Admin Preview active. Sign in with owner account (<strong>{OWNER_ADMIN_EMAIL}</strong>) for live cloud Firestore publishing.
            </span>
            <button
              type="button"
              onClick={onOpenAuth}
              className="px-3 py-1.5 rounded-lg bg-[#101E32] text-[#F8F7F0] font-semibold whitespace-nowrap"
            >
              Sign In as Owner
            </button>
          </div>
        )}
      </div>

      {/* Platform Analytics KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-white dark:bg-[#182940] border border-[#101E32]/10 dark:border-[#F8F7F0]/10">
          <p className="text-xs text-[#29394B] dark:text-[#B6C2CF]">Published Lessons</p>
          <p className="font-mono text-2xl font-bold tabular-nums mt-1">
            {publishedCount}/{lessons.length}
          </p>
        </div>
        <div className="p-5 rounded-2xl bg-white dark:bg-[#182940] border border-[#101E32]/10 dark:border-[#F8F7F0]/10">
          <p className="text-xs text-[#29394B] dark:text-[#B6C2CF]">Active Courses</p>
          <p className="font-mono text-2xl font-bold tabular-nums mt-1">{courses.length}</p>
        </div>
        <div className="p-5 rounded-2xl bg-white dark:bg-[#182940] border border-[#101E32]/10 dark:border-[#F8F7F0]/10">
          <p className="text-xs text-[#29394B] dark:text-[#B6C2CF]">Pro Lessons</p>
          <p className="font-mono text-2xl font-bold tabular-nums mt-1">{proLessonCount}</p>
        </div>
        <div className="p-5 rounded-2xl bg-white dark:bg-[#182940] border border-[#101E32]/10 dark:border-[#F8F7F0]/10">
          <p className="text-xs text-[#29394B] dark:text-[#B6C2CF]">Tracked Learners / Pro</p>
          <p className="font-mono text-2xl font-bold tabular-nums mt-1">
            {usersList.length} / {proUsersCount}
          </p>
        </div>
      </div>

      {statusMsg && (
        <div className="p-3.5 rounded-xl bg-[#39B9A7]/15 border border-[#39B9A7]/40 text-xs font-medium flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#39B9A7] shrink-0" />
          <span>{statusMsg}</span>
        </div>
      )}

      {/* Admin Workspace Tabs */}
      <div className="flex flex-wrap items-center gap-2 p-1.5 rounded-xl bg-white dark:bg-[#182940] border border-[#101E32]/10 dark:border-[#F8F7F0]/10">
        {([
          { id: 'lessons', label: 'Lessons & Media CMS' },
          { id: 'courses', label: 'Courses' },
          { id: 'pricing', label: 'Subscriptions & Pricing' },
          { id: 'users', label: 'Students & Progress' },
        ] as const).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setAdminTab(t.id)}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition ${
              adminTab === t.id
                ? 'bg-[#101E32] text-[#F8F7F0] dark:bg-[#B8F36A] dark:text-[#101E32]'
                : 'text-[#29394B] dark:text-[#C8D3DF]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* 1. Lessons & Media CMS */}
      {adminTab === 'lessons' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleLessonSubmit}
            className="lg:col-span-6 bg-white dark:bg-[#182940] border border-[#101E32]/10 dark:border-[#F8F7F0]/10 rounded-2xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold">
                {editingLessonId ? 'Edit Lesson' : 'Create & Publish Lesson'}
              </h2>
              {editingLessonId && (
                <button type="button" onClick={resetLessonForm} className="text-xs text-[#39B9A7] hover:underline">
                  New Lesson
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="adm-course" className="block text-xs font-medium mb-1">Course</label>
                <select
                  id="adm-course"
                  value={lessonCourseId}
                  onChange={(e) => setLessonCourseId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#101E32]/15 dark:border-[#F8F7F0]/15 bg-[#F8F7F0] dark:bg-[#101E32] text-xs"
                >
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>{c.title}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="adm-level" className="block text-xs font-medium mb-1">CEFR Level</label>
                <select
                  id="adm-level"
                  value={lessonLevel}
                  onChange={(e) => setLessonLevel(e.target.value as CEFRLevel)}
                  className="w-full px-3 py-2 rounded-xl border border-[#101E32]/15 dark:border-[#F8F7F0]/15 bg-[#F8F7F0] dark:bg-[#101E32] text-xs"
                >
                  {CEFR_LEVELS.map((l) => (
                    <option key={l.code} value={l.code}>{l.code} · {l.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="adm-cat" className="block text-xs font-medium mb-1">Category</label>
                <select
                  id="adm-cat"
                  value={lessonCategory}
                  onChange={(e) => setLessonCategory(e.target.value as LearningCategory)}
                  className="w-full px-3 py-2 rounded-xl border border-[#101E32]/15 dark:border-[#F8F7F0]/15 bg-[#F8F7F0] dark:bg-[#101E32] text-xs"
                >
                  {LEARNING_CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="adm-dur" className="block text-xs font-medium mb-1">Duration (minutes)</label>
                <input
                  id="adm-dur"
                  type="number"
                  min={1}
                  max={180}
                  value={lessonDuration}
                  onChange={(e) => setLessonDuration(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-[#101E32]/15 dark:border-[#F8F7F0]/15 bg-[#F8F7F0] dark:bg-[#101E32] text-xs"
                />
              </div>
            </div>

            <div>
              <label htmlFor="adm-title" className="block text-xs font-medium mb-1">Lesson Title</label>
              <input
                id="adm-title"
                type="text"
                required
                value={lessonTitle}
                onChange={(e) => setLessonTitle(e.target.value)}
                placeholder="e.g. Executive Phrasal Verbs for Negotiations"
                className="w-full px-3 py-2 rounded-xl border border-[#101E32]/15 dark:border-[#F8F7F0]/15 bg-[#F8F7F0] dark:bg-[#101E32] text-sm"
              />
            </div>

            <div>
              <label htmlFor="adm-summary" className="block text-xs font-medium mb-1">Summary</label>
              <input
                id="adm-summary"
                type="text"
                required
                value={lessonSummary}
                onChange={(e) => setLessonSummary(e.target.value)}
                placeholder="Short overview shown on lesson cards"
                className="w-full px-3 py-2 rounded-xl border border-[#101E32]/15 dark:border-[#F8F7F0]/15 bg-[#F8F7F0] dark:bg-[#101E32] text-sm"
              />
            </div>

            <div>
              <label htmlFor="adm-grammar" className="block text-xs font-medium mb-1">Grammar Explanation</label>
              <textarea
                id="adm-grammar"
                rows={2}
                value={lessonGrammar}
                onChange={(e) => setLessonGrammar(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#101E32]/15 dark:border-[#F8F7F0]/15 bg-[#F8F7F0] dark:bg-[#101E32] text-xs"
              />
            </div>

            <div>
              <label htmlFor="adm-reading" className="block text-xs font-medium mb-1">Reading / Audio Script</label>
              <textarea
                id="adm-reading"
                rows={2}
                value={lessonReading}
                onChange={(e) => setLessonReading(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#101E32]/15 dark:border-[#F8F7F0]/15 bg-[#F8F7F0] dark:bg-[#101E32] text-xs"
              />
            </div>

            {/* Real File Uploads (PDF, Audio, Video, Image) */}
            <div className="grid grid-cols-2 gap-3 pt-1">
              <label className="flex items-center gap-2 px-3 py-2 rounded-xl border border-dashed border-[#101E32]/25 dark:border-[#F8F7F0]/25 text-xs cursor-pointer hover:border-[#39B9A7]">
                <Upload className="w-3.5 h-3.5 text-[#39B9A7]" />
                <span>{lessonPdfUrl ? 'PDF Attached' : 'Upload PDF'}</span>
                <input
                  type="file"
                  accept="application/pdf"
                  className="hidden"
                  onChange={(e) => void handleFileUpload(e.target.files?.[0], 'pdf')}
                />
              </label>
              <label className="flex items-center gap-2 px-3 py-2 rounded-xl border border-dashed border-[#101E32]/25 dark:border-[#F8F7F0]/25 text-xs cursor-pointer hover:border-[#39B9A7]">
                <Upload className="w-3.5 h-3.5 text-[#39B9A7]" />
                <span>{lessonAudioUrl ? 'Audio Attached' : 'Upload Audio'}</span>
                <input
                  type="file"
                  accept="audio/*"
                  className="hidden"
                  onChange={(e) => void handleFileUpload(e.target.files?.[0], 'audio')}
                />
              </label>
              <label className="flex items-center gap-2 px-3 py-2 rounded-xl border border-dashed border-[#101E32]/25 dark:border-[#F8F7F0]/25 text-xs cursor-pointer hover:border-[#39B9A7]">
                <Upload className="w-3.5 h-3.5 text-[#39B9A7]" />
                <span>{lessonVideoUrl ? 'Video Attached' : 'Upload Video'}</span>
                <input
                  type="file"
                  accept="video/*"
                  className="hidden"
                  onChange={(e) => void handleFileUpload(e.target.files?.[0], 'video')}
                />
              </label>
              <label className="flex items-center gap-2 px-3 py-2 rounded-xl border border-dashed border-[#101E32]/25 dark:border-[#F8F7F0]/25 text-xs cursor-pointer hover:border-[#39B9A7]">
                <Upload className="w-3.5 h-3.5 text-[#39B9A7]" />
                <span>{lessonImageUrl ? 'Image Attached' : 'Upload Image'}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => void handleFileUpload(e.target.files?.[0], 'image')}
                />
              </label>
            </div>

            {/* Optional Quick Quiz Question */}
            <div className="pt-4 border-t border-[#101E32]/10 dark:border-[#F8F7F0]/10 space-y-2.5">
              <p className="text-xs font-semibold">Quiz Check (optional)</p>
              <input
                type="text"
                value={quizPrompt}
                onChange={(e) => setQuizPrompt(e.target.value)}
                placeholder="Question prompt..."
                className="w-full px-3 py-1.5 rounded-lg border border-[#101E32]/15 dark:border-[#F8F7F0]/15 bg-[#F8F7F0] dark:bg-[#101E32] text-xs"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={quizOptA}
                  onChange={(e) => setQuizOptA(e.target.value)}
                  placeholder="Option A"
                  className="px-3 py-1.5 rounded-lg border border-[#101E32]/15 dark:border-[#F8F7F0]/15 bg-[#F8F7F0] dark:bg-[#101E32] text-xs"
                />
                <input
                  type="text"
                  value={quizOptB}
                  onChange={(e) => setQuizOptB(e.target.value)}
                  placeholder="Option B"
                  className="px-3 py-1.5 rounded-lg border border-[#101E32]/15 dark:border-[#F8F7F0]/15 bg-[#F8F7F0] dark:bg-[#101E32] text-xs"
                />
              </div>
              <select
                aria-label="Correct quiz option"
                value={quizCorrect}
                onChange={(e) => setQuizCorrect(Number(e.target.value))}
                className="px-3 py-1.5 rounded-lg border border-[#101E32]/15 dark:border-[#F8F7F0]/15 bg-[#F8F7F0] dark:bg-[#101E32] text-xs"
              >
                <option value={0}>Correct Answer: Option A</option>
                <option value={1}>Correct Answer: Option B</option>
              </select>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs">
              <label className="inline-flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={lessonIsPro}
                  onChange={(e) => setLessonIsPro(e.target.checked)}
                />
                Pro Only
              </label>
              <label className="inline-flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={lessonIsPublished}
                  onChange={(e) => setLessonIsPublished(e.target.checked)}
                />
                Published Live
              </label>
              <label className="inline-flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={lessonIsExam}
                  onChange={(e) => setLessonIsExam(e.target.checked)}
                />
                Certification Exam
              </label>
            </div>

            <div>
              <label htmlFor="adm-sched" className="block text-xs font-medium mb-1">
                Schedule Publication (optional ISO date)
              </label>
              <input
                id="adm-sched"
                type="datetime-local"
                value={lessonScheduledAt}
                onChange={(e) => setLessonScheduledAt(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#101E32]/15 dark:border-[#F8F7F0]/15 bg-[#F8F7F0] dark:bg-[#101E32] text-xs"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#B8F36A] text-[#101E32] font-semibold text-xs hover:brightness-95 transition"
            >
              {editingLessonId ? 'Save Lesson Updates' : 'Publish Lesson'}
            </button>
          </form>

          {/* Existing Lessons List */}
          <div className="lg:col-span-6 space-y-3">
            <h2 className="font-display text-xl font-bold">Manage Lessons ({lessons.length})</h2>
            <div className="space-y-2.5 max-h-[720px] overflow-y-auto pr-1">
              {lessons.map((lesson) => (
                <div
                  key={lesson.id}
                  className="p-4 rounded-xl bg-white dark:bg-[#182940] border border-[#101E32]/10 dark:border-[#F8F7F0]/10 flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-xs text-[#39B9A7] font-medium">
                      {lesson.cefrLevel} · {lesson.category} · {lesson.isPro ? 'Pro' : 'Free'} ·{' '}
                      {lesson.isPublished ? 'Published' : 'Draft'}
                    </p>
                    <p className="text-sm font-bold">{lesson.title}</p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        void onSaveLesson({ ...lesson, isPublished: !lesson.isPublished })
                      }
                      className="px-2.5 py-1.5 rounded-lg border border-[#101E32]/15 dark:border-[#F8F7F0]/15 text-xs font-medium"
                    >
                      {lesson.isPublished ? 'Unpublish' : 'Publish'}
                    </button>
                    <button
                      type="button"
                      aria-label={`Edit ${lesson.title}`}
                      onClick={() => handleLoadLessonForEdit(lesson)}
                      className="p-2 rounded-lg hover:bg-[#101E32]/5 dark:hover:bg-[#F8F7F0]/10"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete ${lesson.title}`}
                      onClick={() => void onDeleteLesson(lesson.id)}
                      className="p-2 rounded-lg text-red-500 hover:bg-red-500/10"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 2. Courses Tab */}
      {adminTab === 'courses' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleCreateCourse}
            className="lg:col-span-5 bg-white dark:bg-[#182940] border border-[#101E32]/10 dark:border-[#F8F7F0]/10 rounded-2xl p-6 space-y-4"
          >
            <h2 className="font-display text-xl font-bold">Create New Course</h2>
            <div>
              <label htmlFor="crs-title" className="block text-xs font-medium mb-1">Course Title</label>
              <input
                id="crs-title"
                type="text"
                required
                value={courseTitle}
                onChange={(e) => setCourseTitle(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#101E32]/15 dark:border-[#F8F7F0]/15 bg-[#F8F7F0] dark:bg-[#101E32] text-sm"
              />
            </div>
            <div>
              <label htmlFor="crs-desc" className="block text-xs font-medium mb-1">Description</label>
              <textarea
                id="crs-desc"
                rows={3}
                required
                value={courseDesc}
                onChange={(e) => setCourseDesc(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#101E32]/15 dark:border-[#F8F7F0]/15 bg-[#F8F7F0] dark:bg-[#101E32] text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <select
                aria-label="Course CEFR level"
                value={courseLevel}
                onChange={(e) => setCourseLevel(e.target.value as CEFRLevel)}
                className="px-3 py-2 rounded-xl border border-[#101E32]/15 dark:border-[#F8F7F0]/15 bg-[#F8F7F0] dark:bg-[#101E32] text-xs"
              >
                {CEFR_LEVELS.map((l) => (
                  <option key={l.code} value={l.code}>{l.code}</option>
                ))}
              </select>
              <select
                aria-label="Course category"
                value={courseCat}
                onChange={(e) => setCourseCat(e.target.value as LearningCategory)}
                className="px-3 py-2 rounded-xl border border-[#101E32]/15 dark:border-[#F8F7F0]/15 bg-[#F8F7F0] dark:bg-[#101E32] text-xs"
              >
                {LEARNING_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <label className="inline-flex items-center gap-2 text-xs">
              <input
                type="checkbox"
                checked={coursePro}
                onChange={(e) => setCoursePro(e.target.checked)}
              />
              Pro Membership Course
            </label>
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-[#B8F36A] text-[#101E32] font-semibold text-xs"
            >
              <Plus className="w-4 h-4" />
              Create Course
            </button>
          </form>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {courses.map((c) => (
              <div
                key={c.id}
                className="p-5 rounded-2xl bg-white dark:bg-[#182940] border border-[#101E32]/10 dark:border-[#F8F7F0]/10 space-y-2"
              >
                <p className="text-xs text-[#39B9A7] font-medium">
                  {c.cefrLevel} · {c.category} · {c.isPro ? 'Pro' : 'Free'}
                </p>
                <h3 className="font-display text-base font-bold">{c.title}</h3>
                <p className="text-xs text-[#29394B] dark:text-[#C8D3DF]">{c.description}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. Pricing & Business Model */}
      {adminTab === 'pricing' && (
        <form
          onSubmit={handleSavePricing}
          className="max-w-2xl bg-white dark:bg-[#182940] border border-[#101E32]/10 dark:border-[#F8F7F0]/10 rounded-2xl p-6 space-y-4"
        >
          <h2 className="font-display text-xl font-bold">Subscription Pricing &amp; Business Rules</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="p-monthly" className="block text-xs font-medium mb-1">Monthly Pro Price ($ USD)</label>
              <input
                id="p-monthly"
                type="number"
                step="0.01"
                value={monthlyPrice}
                onChange={(e) => setMonthlyPrice(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border border-[#101E32]/15 dark:border-[#F8F7F0]/15 bg-[#F8F7F0] dark:bg-[#101E32] text-sm font-mono tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="p-annual" className="block text-xs font-medium mb-1">Annual Pro Price ($ USD)</label>
              <input
                id="p-annual"
                type="number"
                step="0.01"
                value={annualPrice}
                onChange={(e) => setAnnualPrice(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border border-[#101E32]/15 dark:border-[#F8F7F0]/15 bg-[#F8F7F0] dark:bg-[#101E32] text-sm font-mono tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="p-cert" className="block text-xs font-medium mb-1">Certificate Fee ($ USD, Free users)</label>
              <input
                id="p-cert"
                type="number"
                step="0.01"
                value={certPrice}
                onChange={(e) => setCertPrice(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border border-[#101E32]/15 dark:border-[#F8F7F0]/15 bg-[#F8F7F0] dark:bg-[#101E32] text-sm font-mono tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="p-trial" className="block text-xs font-medium mb-1">Free Trial Length (days)</label>
              <input
                id="p-trial"
                type="number"
                min={0}
                max={90}
                value={trialDays}
                onChange={(e) => setTrialDays(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border border-[#101E32]/15 dark:border-[#F8F7F0]/15 bg-[#F8F7F0] dark:bg-[#101E32] text-sm font-mono tabular-nums"
              />
            </div>
          </div>

          <div>
            <label htmlFor="p-ann" className="block text-xs font-medium mb-1">Platform Banner Announcement</label>
            <input
              id="p-ann"
              type="text"
              value={announcement}
              onChange={(e) => setAnnouncement(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-[#101E32]/15 dark:border-[#F8F7F0]/15 bg-[#F8F7F0] dark:bg-[#101E32] text-sm"
            />
          </div>

          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-[#B8F36A] text-[#101E32] font-semibold text-xs"
          >
            Update Business Settings
          </button>
        </form>
      )}

      {/* 4. Students & Subscriptions Monitor */}
      {adminTab === 'users' && (
        <div className="bg-white dark:bg-[#182940] border border-[#101E32]/10 dark:border-[#F8F7F0]/10 rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F8F7F0] dark:bg-[#101E32] border-b border-[#101E32]/10 dark:border-[#F8F7F0]/10">
                <tr>
                  <th className="py-3 px-4 font-semibold">Learner</th>
                  <th className="py-3 px-4 font-semibold">CEFR</th>
                  <th className="py-3 px-4 font-semibold text-right">XP</th>
                  <th className="py-3 px-4 font-semibold text-right">Streak</th>
                  <th className="py-3 px-4 font-semibold">Plan</th>
                  <th className="py-3 px-4 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#101E32]/10 dark:divide-[#F8F7F0]/10">
                {usersList.map((u) => (
                  <tr key={u.uid}>
                    <td className="py-3 px-4">
                      <p className="font-semibold">{u.displayName}</p>
                      <p className="text-[#29394B] dark:text-[#B6C2CF]">{u.email || u.uid}</p>
                    </td>
                    <td className="py-3 px-4 font-mono">{u.cefrLevel}</td>
                    <td className="py-3 px-4 font-mono text-right tabular-nums">{u.xp}</td>
                    <td className="py-3 px-4 font-mono text-right tabular-nums">{u.streakDays}d</td>
                    <td className="py-3 px-4 capitalize">{u.membershipTier}</td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() =>
                          void onUpdateUserTier(
                            u.uid,
                            u.membershipTier === 'pro' ? 'free' : 'pro'
                          )
                        }
                        className="px-3 py-1.5 rounded-lg border border-[#101E32]/15 dark:border-[#F8F7F0]/15 font-semibold hover:border-[#39B9A7]"
                      >
                        Set {u.membershipTier === 'pro' ? 'Free' : 'Pro'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
