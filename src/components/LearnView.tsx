import React, { useMemo, useState } from 'react';
import { BookOpen, CheckCircle2, Lock, Search } from 'lucide-react';
import {
  CEFR_LEVELS,
  LEARNING_CATEGORIES,
  type CEFRLevel,
  type Course,
  type LearningCategory,
  type Lesson,
  type UserProfile,
  type UserProgress,
} from '../types/lingora';
import { canAccessLesson } from '../utils/lingoraLogic';

interface LearnViewProps {
  profile: UserProfile;
  courses: Course[];
  lessons: Lesson[];
  progressList: UserProgress[];
  onOpenLesson: (lesson: Lesson) => void;
  onOpenProModal: () => void;
}

export const LearnView: React.FC<LearnViewProps> = ({
  profile,
  courses,
  lessons,
  progressList,
  onOpenLesson,
  onOpenProModal,
}) => {
  const [selectedLevel, setSelectedLevel] = useState<'ALL' | CEFRLevel>('ALL');
  const [selectedCategory, setSelectedCategory] = useState<'ALL' | LearningCategory>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const completedMap = useMemo(
    () => new Map(progressList.map((p) => [p.lessonId, p])),
    [progressList]
  );

  const visibleLessons = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return lessons.filter((lesson) => {
      if (!lesson.isPublished && profile.role !== 'admin') return false;
      if (selectedLevel !== 'ALL' && lesson.cefrLevel !== selectedLevel) return false;
      if (selectedCategory !== 'ALL' && lesson.category !== selectedCategory) return false;
      if (
        q &&
        !lesson.title.toLowerCase().includes(q) &&
        !lesson.summary.toLowerCase().includes(q) &&
        !lesson.category.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [lessons, profile.role, searchQuery, selectedCategory, selectedLevel]);

  const visibleCourses = useMemo(() => {
    return courses.filter((c) => {
      if (!c.isPublished && profile.role !== 'admin') return false;
      if (selectedLevel !== 'ALL' && c.cefrLevel !== selectedLevel) return false;
      return true;
    });
  }, [courses, profile.role, selectedLevel]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold">CEFR Curriculum &amp; Courses</h1>
          <p className="text-sm text-[#29394B] dark:text-[#C8D3DF] mt-1">
            Structured courses from Beginner A1 to Proficiency C2 across all 15 English disciplines.
          </p>
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 absolute left-3.5 top-3 text-[#29394B]/60 dark:text-[#B6C2CF]/60" />
          <input
            type="search"
            aria-label="Search courses and lessons"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search lessons or topics..."
            className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-[#101E32]/15 dark:border-[#F8F7F0]/15 bg-white dark:bg-[#182940] text-sm"
          />
        </div>
      </div>

      {/* CEFR A1-C2 Segmented Filter */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedLevel('ALL')}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition whitespace-nowrap ${
              selectedLevel === 'ALL'
                ? 'bg-[#101E32] text-[#F8F7F0] dark:bg-[#B8F36A] dark:text-[#101E32]'
                : 'bg-white dark:bg-[#182940] border border-[#101E32]/10 dark:border-[#F8F7F0]/10 hover:border-[#39B9A7]'
            }`}
          >
            All Levels
          </button>
          {CEFR_LEVELS.map((lvl) => (
            <button
              key={lvl.code}
              type="button"
              onClick={() => setSelectedLevel(lvl.code)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition whitespace-nowrap ${
                selectedLevel === lvl.code
                  ? 'bg-[#101E32] text-[#F8F7F0] dark:bg-[#B8F36A] dark:text-[#101E32]'
                  : 'bg-white dark:bg-[#182940] border border-[#101E32]/10 dark:border-[#F8F7F0]/10 hover:border-[#39B9A7]'
              }`}
            >
              {lvl.code} · {lvl.name}
            </button>
          ))}
        </div>

        {/* 15 Learning Categories Filter */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedCategory('ALL')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition whitespace-nowrap ${
              selectedCategory === 'ALL'
                ? 'bg-[#39B9A7] text-[#101E32] font-semibold'
                : 'text-[#29394B] dark:text-[#C8D3DF] hover:bg-[#101E32]/5 dark:hover:bg-[#F8F7F0]/10'
            }`}
          >
            All 15 Categories
          </button>
          {LEARNING_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition whitespace-nowrap ${
                selectedCategory === cat
                  ? 'bg-[#39B9A7] text-[#101E32] font-semibold'
                  : 'text-[#29394B] dark:text-[#C8D3DF] hover:bg-[#101E32]/5 dark:hover:bg-[#F8F7F0]/10'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Course Overview Strip */}
      {visibleCourses.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-display text-xl font-bold">Structured Tracks</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {visibleCourses.map((course) => (
              <button
                key={course.id}
                type="button"
                onClick={() => setSelectedLevel(course.cefrLevel)}
                className="text-left p-5 rounded-2xl bg-white dark:bg-[#182940] border border-[#101E32]/10 dark:border-[#F8F7F0]/10 hover:border-[#39B9A7] transition space-y-2"
              >
                <p className="text-xs font-medium text-[#39B9A7]">
                  {course.cefrLevel} · {course.category} · {course.isPro ? 'Pro Course' : 'Free Track'}
                </p>
                <h3 className="font-display text-base font-bold">{course.title}</h3>
                <p className="text-xs text-[#29394B] dark:text-[#C8D3DF] leading-relaxed">
                  {course.description}
                </p>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Lessons Library */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold">
            Lessons &amp; Assessments ({visibleLessons.length})
          </h2>
          {(selectedLevel !== 'ALL' || selectedCategory !== 'ALL' || searchQuery) && (
            <button
              type="button"
              onClick={() => {
                setSelectedLevel('ALL');
                setSelectedCategory('ALL');
                setSearchQuery('');
              }}
              className="text-xs font-semibold text-[#39B9A7] hover:underline"
            >
              Clear filters
            </button>
          )}
        </div>

        {visibleLessons.length === 0 ? (
          <div className="p-10 rounded-2xl bg-white dark:bg-[#182940] border border-[#101E32]/10 dark:border-[#F8F7F0]/10 text-center space-y-3">
            <BookOpen className="w-8 h-8 text-[#39B9A7] mx-auto" aria-hidden="true" />
            <p className="font-display text-lg font-semibold">No lessons match this filter</p>
            <p className="text-xs text-[#29394B] dark:text-[#C8D3DF]">
              Try selecting another CEFR level or clear the category filter.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {visibleLessons.map((lesson) => {
              const access = canAccessLesson(
                lesson,
                profile.membershipTier,
                profile.role === 'admin'
              );
              const prog = completedMap.get(lesson.id);

              return (
                <div
                  key={lesson.id}
                  className="bg-white dark:bg-[#182940] border border-[#101E32]/10 dark:border-[#F8F7F0]/10 rounded-2xl p-6 flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-2">
                    <p className="text-xs text-[#29394B] dark:text-[#B6C2CF]">
                      {lesson.cefrLevel} · {lesson.category} · {lesson.durationMinutes} min
                      {lesson.isPro ? ' · Pro' : ' · Free'}
                      {lesson.isExam ? ' · Exam' : ''}
                    </p>
                    <h3 className="font-display text-lg font-bold leading-snug">{lesson.title}</h3>
                    <p className="text-xs text-[#29394B] dark:text-[#C8D3DF] leading-relaxed">
                      {lesson.summary}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-[#101E32]/10 dark:border-[#F8F7F0]/10">
                    {prog?.completed ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#39B9A7] tabular-nums">
                        <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                        Score {prog.score}%
                      </span>
                    ) : (
                      <span className="text-xs text-[#29394B] dark:text-[#B6C2CF]">
                        {lesson.quizQuestions?.length || 0} checks
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={() => (access.allowed ? onOpenLesson(lesson) : onOpenProModal())}
                      className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition whitespace-nowrap ${
                        access.allowed
                          ? 'bg-[#B8F36A] text-[#101E32] hover:brightness-95'
                          : 'bg-[#101E32] text-[#F8F7F0] dark:bg-[#29394B]'
                      }`}
                    >
                      {!access.allowed && <Lock className="w-3.5 h-3.5" aria-hidden="true" />}
                      {access.allowed ? (prog?.completed ? 'Review' : 'Open Lesson') : 'Pro Required'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
