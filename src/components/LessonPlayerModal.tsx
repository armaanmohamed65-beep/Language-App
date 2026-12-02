import React, { useState } from 'react';
import {
  Award,
  BookmarkPlus,
  CheckCircle2,
  FileDown,
  Play,
  Volume2,
  X,
  AlertCircle,
} from 'lucide-react';
import type { Lesson, MistakeEntry, UserProfile } from '../types/lingora';
import { speakEnglishText } from './LingoraLogo';

interface LessonPlayerModalProps {
  lesson: Lesson | null;
  profile: UserProfile;
  onClose: () => void;
  onCompleteLesson: (lesson: Lesson, score: number) => void;
  onSaveWord: (word: {
    word: string;
    phonetic?: string;
    partOfSpeech?: string;
    definition: string;
    example?: string;
    cefrLevel: UserProfile['cefrLevel'];
  }) => void;
  onLogMistake: (mistake: Omit<MistakeEntry, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) => void;
}

export const LessonPlayerModal: React.FC<LessonPlayerModalProps> = ({
  lesson,
  onClose,
  onCompleteLesson,
  onSaveWord,
  onLogMistake,
}) => {
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [savedWords, setSavedWords] = useState<Record<string, boolean>>({});

  if (!lesson) return null;

  const questions = lesson.quizQuestions ?? [];

  const handleSubmitQuiz = () => {
    let correct = 0;
    for (const q of questions) {
      const chosen = selectedAnswers[q.id];
      if (chosen === q.correctIndex) {
        correct += 1;
      } else {
        onLogMistake({
          source: 'quiz',
          prompt: q.prompt,
          userAnswer: chosen !== undefined ? q.options[chosen] : 'No answer selected',
          correctAnswer: q.options[q.correctIndex],
          explanation: q.explanation,
          resolved: false,
        });
      }
    }
    const score = questions.length > 0 ? Math.round((correct / questions.length) * 100) : 100;
    setSubmitted(true);
    onCompleteLesson(lesson, score);
  };

  const finalScore = (() => {
    if (questions.length === 0) return 100;
    const correct = questions.filter((q) => selectedAnswers[q.id] === q.correctIndex).length;
    return Math.round((correct / questions.length) * 100);
  })();

  const passedExam = !lesson.isExam || finalScore >= (lesson.passingScore ?? 75);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="lesson-player-title"
      className="fixed inset-0 z-50 bg-[#101E32]/75 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
    >
      <div className="max-w-3xl w-full bg-white dark:bg-[#182940] text-[#101E32] dark:text-[#F8F7F0] rounded-2xl border border-[#101E32]/15 dark:border-[#F8F7F0]/15 p-6 sm:p-8 space-y-6 my-8 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-4 border-b border-[#101E32]/10 dark:border-[#F8F7F0]/10 pb-4">
          <div>
            <p className="text-xs font-medium text-[#39B9A7]">
              {lesson.cefrLevel} · {lesson.category} · {lesson.durationMinutes} min
              {lesson.isExam ? ' · Assessment Exam' : ''}
            </p>
            <h2 id="lesson-player-title" className="font-display text-2xl font-bold mt-1">
              {lesson.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close lesson player"
            className="p-2 rounded-lg hover:bg-[#101E32]/5 dark:hover:bg-[#F8F7F0]/10 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Media Attachments (Audio / Video / PDF / Image) */}
        {(lesson.audioUrl || lesson.videoUrl || lesson.pdfUrl) && (
          <div className="space-y-3 p-4 rounded-xl bg-[#F8F7F0] dark:bg-[#101E32] border border-[#101E32]/10 dark:border-[#F8F7F0]/10">
            <p className="text-xs font-semibold">Lesson Media &amp; Materials</p>
            {lesson.audioUrl && (
              <audio controls src={lesson.audioUrl} className="w-full" />
            )}
            {lesson.videoUrl && (
              <video controls src={lesson.videoUrl} className="w-full rounded-xl max-h-64" />
            )}
            {lesson.pdfUrl && (
              <a
                href={lesson.pdfUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#101E32] text-[#F8F7F0] dark:bg-[#B8F36A] dark:text-[#101E32] text-xs font-semibold"
              >
                <FileDown className="w-4 h-4" aria-hidden="true" />
                Download Lesson PDF Study Sheet
              </a>
            )}
          </div>
        )}

        {/* Grammar Explanation */}
        {lesson.grammarExplanation && (
          <section className="space-y-2">
            <h3 className="font-display text-lg font-semibold">Grammar &amp; Concept Guide</h3>
            <p className="text-sm text-[#29394B] dark:text-[#C8D3DF] leading-relaxed">
              {lesson.grammarExplanation}
            </p>
          </section>
        )}

        {/* Reading & Audio Script */}
        {lesson.readingPassage && (
          <section className="p-5 rounded-xl bg-[#F8F7F0] dark:bg-[#101E32] border border-[#101E32]/10 dark:border-[#F8F7F0]/10 space-y-3">
            <div className="flex items-center justify-between gap-4">
              <h3 className="font-display text-base font-semibold">Dialogue &amp; Reading Passage</h3>
              <button
                type="button"
                onClick={() => speakEnglishText(lesson.readingPassage || '')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-[#182940] border border-[#101E32]/15 dark:border-[#F8F7F0]/15 text-xs font-semibold hover:border-[#39B9A7] transition"
              >
                <Volume2 className="w-3.5 h-3.5 text-[#39B9A7]" aria-hidden="true" />
                Listen Aloud
              </button>
            </div>
            <p className="text-sm leading-relaxed whitespace-pre-line text-[#101E32] dark:text-[#F8F7F0]">
              {lesson.readingPassage}
            </p>
          </section>
        )}

        {/* Vocabulary Deck */}
        {lesson.vocabulary && lesson.vocabulary.length > 0 && (
          <section className="space-y-3">
            <h3 className="font-display text-lg font-semibold">Key Vocabulary</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {lesson.vocabulary.map((v) => (
                <div
                  key={v.word}
                  className="p-4 rounded-xl border border-[#101E32]/10 dark:border-[#F8F7F0]/10 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="font-semibold text-sm">{v.word}</p>
                      <p className="font-mono text-xs text-[#29394B] dark:text-[#B6C2CF]">
                        {v.phonetic} · {v.partOfSpeech}
                      </p>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => speakEnglishText(`${v.word}. ${v.example}`)}
                        aria-label={`Pronounce ${v.word}`}
                        className="p-1.5 rounded-lg hover:bg-[#101E32]/5 dark:hover:bg-[#F8F7F0]/10"
                      >
                        <Play className="w-3.5 h-3.5 text-[#39B9A7]" />
                      </button>
                      <button
                        type="button"
                        disabled={savedWords[v.word]}
                        onClick={() => {
                          setSavedWords((prev) => ({ ...prev, [v.word]: true }));
                          onSaveWord({
                            word: v.word,
                            phonetic: v.phonetic,
                            partOfSpeech: v.partOfSpeech,
                            definition: v.definition,
                            example: v.example,
                            cefrLevel: lesson.cefrLevel,
                          });
                        }}
                        aria-label={`Save ${v.word} to notebook`}
                        className="p-1.5 rounded-lg hover:bg-[#101E32]/5 dark:hover:bg-[#F8F7F0]/10 disabled:opacity-50"
                      >
                        <BookmarkPlus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <p className="text-xs text-[#29394B] dark:text-[#C8D3DF]">{v.definition}</p>
                  <p className="text-xs italic text-[#29394B]/80 dark:text-[#B6C2CF]">“{v.example}”</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Interactive Quiz / Exam */}
        <section className="space-y-4 pt-2 border-t border-[#101E32]/10 dark:border-[#F8F7F0]/10">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-semibold">
              {lesson.isExam ? 'Certification Assessment' : 'Comprehension Check'}
            </h3>
            {lesson.isExam && (
              <span className="text-xs font-medium text-[#29394B] dark:text-[#B6C2CF] tabular-nums">
                Passing threshold: {lesson.passingScore ?? 75}%
              </span>
            )}
          </div>

          {questions.length === 0 ? (
            <button
              type="button"
              onClick={handleSubmitQuiz}
              className="px-5 py-3 rounded-xl bg-[#B8F36A] text-[#101E32] font-semibold text-sm hover:brightness-95 transition"
            >
              Mark Lesson Complete
            </button>
          ) : (
            <div className="space-y-5">
              {questions.map((q, qIdx) => (
                <div key={q.id} className="space-y-2.5">
                  <p className="text-sm font-semibold">
                    {qIdx + 1}. {q.prompt}
                  </p>
                  <div className="space-y-2">
                    {q.options.map((opt, optIdx) => {
                      const selected = selectedAnswers[q.id] === optIdx;
                      const isRight = optIdx === q.correctIndex;
                      let cls =
                        'border-[#101E32]/15 dark:border-[#F8F7F0]/15 hover:border-[#39B9A7]';
                      if (submitted && isRight) {
                        cls = 'border-[#39B9A7] bg-[#39B9A7]/15';
                      } else if (submitted && selected && !isRight) {
                        cls = 'border-red-500 bg-red-500/10';
                      } else if (selected) {
                        cls = 'border-[#101E32] dark:border-[#B8F36A] bg-[#101E32]/5 dark:bg-[#B8F36A]/10';
                      }

                      return (
                        <button
                          key={opt}
                          type="button"
                          disabled={submitted}
                          onClick={() =>
                            setSelectedAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                          }
                          className={`w-full text-left px-4 py-2.5 rounded-xl border text-sm transition ${cls}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {submitted && (
                    <p className="text-xs text-[#29394B] dark:text-[#B6C2CF]">
                      Explanation: {q.explanation}
                    </p>
                  )}
                </div>
              ))}

              {!submitted ? (
                <button
                  type="button"
                  onClick={handleSubmitQuiz}
                  className="px-6 py-3 rounded-xl bg-[#B8F36A] text-[#101E32] font-semibold text-sm hover:brightness-95 transition"
                >
                  {lesson.isExam ? 'Submit Assessment' : 'Complete Lesson & Check Answers'}
                </button>
              ) : (
                <div className="p-4 rounded-xl bg-[#F8F7F0] dark:bg-[#101E32] border border-[#101E32]/10 dark:border-[#F8F7F0]/10 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    {passedExam ? (
                      <CheckCircle2 className="w-6 h-6 text-[#39B9A7]" aria-hidden="true" />
                    ) : (
                      <AlertCircle className="w-6 h-6 text-amber-500" aria-hidden="true" />
                    )}
                    <div>
                      <p className="font-display font-bold text-base tabular-nums">
                        Score: {finalScore}% {passedExam ? '— Passed' : '— Review Mistakes'}
                      </p>
                      <p className="text-xs text-[#29394B] dark:text-[#B6C2CF]">
                        {lesson.isExam && passedExam
                          ? 'Progress synced! Check Progress tab for certificate eligibility.'
                          : 'Missed items were added to your Mistake Tracker for revision.'}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={onClose}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#101E32] text-[#F8F7F0] dark:bg-[#B8F36A] dark:text-[#101E32] text-xs font-semibold"
                  >
                    <Award className="w-4 h-4" aria-hidden="true" />
                    Done
                  </button>
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
