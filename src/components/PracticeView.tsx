import React, { useState } from 'react';
import {
  AlertCircle,
  BookMarked,
  CheckCircle2,
  Headphones,
  MessageSquare,
  Mic,
  Plus,
  RotateCcw,
  Send,
  Sparkles,
  Trash2,
  Volume2,
} from 'lucide-react';
import {
  LISTENING_CHALLENGES,
  SENTENCE_BUILDER_CHALLENGES,
  SPEAKING_PROMPTS,
} from '../data/curriculumSeed';
import type { CEFRLevel, MistakeEntry, UserProfile, VocabNote } from '../types/lingora';
import { evaluateSentenceOrder } from '../utils/lingoraLogic';
import { speakEnglishText } from './LingoraLogo';

interface PracticeViewProps {
  profile: UserProfile;
  vocabNotes: VocabNote[];
  mistakes: MistakeEntry[];
  onAwardXp: (xp: number) => void;
  onAddVocab: (note: {
    word: string;
    phonetic?: string;
    partOfSpeech?: string;
    definition: string;
    example?: string;
    cefrLevel: CEFRLevel;
  }) => void;
  onToggleMastered: (id: string, mastered: boolean) => void;
  onDeleteVocab: (id: string) => void;
  onLogMistake: (mistake: Omit<MistakeEntry, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) => void;
  onResolveMistake: (id: string, resolved: boolean) => void;
}

type PracticeTab =
  | 'sentence'
  | 'listening'
  | 'speaking'
  | 'notebook'
  | 'revision'
  | 'tutor';

interface ChatMessage {
  role: 'user' | 'tutor';
  text: string;
}

export const PracticeView: React.FC<PracticeViewProps> = ({
  profile,
  vocabNotes,
  mistakes,
  onAwardXp,
  onAddVocab,
  onToggleMastered,
  onDeleteVocab,
  onLogMistake,
  onResolveMistake,
}) => {
  const [activeTab, setActiveTab] = useState<PracticeTab>('sentence');

  // Sentence Builder state
  const [sbIdx, setSbIdx] = useState(0);
  const [selectedWords, setSelectedWords] = useState<string[]>([]);
  const [sbResult, setSbResult] = useState<'idle' | 'correct' | 'wrong'>('idle');

  // Listening Challenge state
  const [listenIdx, setListenIdx] = useState(0);
  const [listenChoice, setListenChoice] = useState<number | null>(null);

  // Speaking Practice state
  const [speakIdx, setSpeakIdx] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [spokenTranscript, setSpokenTranscript] = useState('');
  const [speakFeedback, setSpeakFeedback] = useState('');

  // Vocabulary Notebook state
  const [newWord, setNewWord] = useState('');
  const [newDef, setNewDef] = useState('');
  const [newExample, setNewExample] = useState('');
  const [newLevel, setNewLevel] = useState<CEFRLevel>(profile.cefrLevel);
  const [vocabFilter, setVocabFilter] = useState<'all' | 'learning' | 'mastered'>('all');
  const [notebookImgErr, setNotebookImgErr] = useState(false);

  // AI Tutor state
  const [tutorMode, setTutorMode] = useState<'chat' | 'correct' | 'vocab'>('chat');
  const [tutorTopic, setTutorTopic] = useState('Job Interview & Career Growth');
  const [tutorInput, setTutorInput] = useState('');
  const [tutorMessages, setTutorMessages] = useState<ChatMessage[]>([
    {
      role: 'tutor',
      text: `Hello ${profile.displayName}! I am your LINGORA AI English Coach. Ask a question, practice a dialogue at ${profile.cefrLevel} level, or switch to Grammar Check for instant line-by-line corrections.`,
    },
  ]);
  const [tutorBusy, setTutorBusy] = useState(false);
  const [tutorError, setTutorError] = useState('');
  const [correctionResult, setCorrectionResult] = useState<{
    isNatural: boolean;
    correctedSentence: string;
    explanation: string;
    upgradedVersion: string;
  } | null>(null);
  const [vocabAiResult, setVocabAiResult] = useState<{
    word: string;
    phonetic: string;
    partOfSpeech: string;
    definition: string;
    collocations: string[];
    example: string;
  } | null>(null);

  const currentSb = SENTENCE_BUILDER_CHALLENGES[sbIdx];
  const remainingTiles = (() => {
    const used = [...selectedWords];
    return currentSb.tiles.filter((tile) => {
      const idx = used.indexOf(tile);
      if (idx !== -1) {
        used.splice(idx, 1);
        return false;
      }
      return true;
    });
  })();

  const handleCheckSentence = () => {
    const res = evaluateSentenceOrder(selectedWords, currentSb.target);
    if (res.isCorrect) {
      setSbResult('correct');
      onAwardXp(25);
    } else {
      setSbResult('wrong');
      onLogMistake({
        source: 'sentence_builder',
        prompt: currentSb.hint,
        userAnswer: res.normalizedUser || '(empty)',
        correctAnswer: currentSb.target,
        explanation: `Expected exact order: "${currentSb.target}"`,
        resolved: false,
      });
    }
  };

  const currentListening = LISTENING_CHALLENGES[listenIdx];
  const currentSpeaking = SPEAKING_PROMPTS[speakIdx];

  const handleStartSpeechRecognition = () => {
    setSpeakFeedback('');
    const w = window as unknown as {
      SpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        onerror: () => void;
        onend: () => void;
        start: () => void;
      };
      webkitSpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        onerror: () => void;
        onend: () => void;
        start: () => void;
      };
    };

    const Recognition = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Recognition) {
      setSpeakFeedback(
        'Browser microphone speech-to-text is unavailable in this browser. Type your spoken response below to score it.'
      );
      return;
    }

    const rec = new Recognition();
    rec.lang = 'en-US';
    rec.interimResults = false;
    setIsRecording(true);
    rec.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript || '';
      setSpokenTranscript(transcript);
    };
    rec.onerror = () => {
      setIsRecording(false);
      setSpeakFeedback('Could not capture microphone audio. You can also type your sentence below.');
    };
    rec.onend = () => {
      setIsRecording(false);
    };
    rec.start();
  };

  const handleEvaluateSpeaking = () => {
    const clean = (s: string) => s.toLowerCase().replace(/[^a-z0-9\s]/g, '').split(/\s+/).filter(Boolean);
    const targetWords = clean(currentSpeaking.targetPhrase);
    const userWords = new Set(clean(spokenTranscript));
    if (userWords.size === 0) {
      setSpeakFeedback('Speak or enter your response first before checking.');
      return;
    }
    const matched = targetWords.filter((w) => userWords.has(w)).length;
    const accuracy = Math.round((matched / targetWords.length) * 100);
    if (accuracy >= 70) {
      setSpeakFeedback(`Strong clarity (${accuracy}% keyword match)! +30 XP awarded.`);
      onAwardXp(30);
    } else {
      setSpeakFeedback(`Match score ${accuracy}%. Listen to the model cadence again and focus on stressed words.`);
    }
  };

  const handleAddVocabSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWord.trim() || !newDef.trim()) return;
    onAddVocab({
      word: newWord.trim(),
      definition: newDef.trim(),
      example: newExample.trim(),
      cefrLevel: newLevel,
    });
    setNewWord('');
    setNewDef('');
    setNewExample('');
  };

  const handleTutorSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tutorInput.trim() || tutorBusy) return;
    setTutorError('');
    setTutorBusy(true);

    try {
      if (tutorMode === 'chat') {
        const userText = tutorInput.trim();
        const nextHistory = [...tutorMessages, { role: 'user' as const, text: userText }];
        setTutorMessages(nextHistory);
        setTutorInput('');

        const res = await fetch('/api/tutor/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: userText,
            cefrLevel: profile.cefrLevel,
            topic: tutorTopic,
            history: nextHistory,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'AI Tutor request failed.');
        setTutorMessages([...nextHistory, { role: 'tutor', text: data.reply }]);
      } else if (tutorMode === 'correct') {
        const res = await fetch('/api/tutor/correct', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sentence: tutorInput.trim(), cefrLevel: profile.cefrLevel }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Correction failed.');
        setCorrectionResult(data);
      } else {
        const res = await fetch('/api/tutor/vocab', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ word: tutorInput.trim(), cefrLevel: profile.cefrLevel }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Vocabulary lookup failed.');
        setVocabAiResult(data);
      }
    } catch (err) {
      setTutorError(err instanceof Error ? err.message : 'Unable to reach AI Tutor.');
    } finally {
      setTutorBusy(false);
    }
  };

  const filteredVocab = vocabNotes.filter((v) => {
    if (vocabFilter === 'mastered') return v.mastered;
    if (vocabFilter === 'learning') return !v.mastered;
    return true;
  });

  const unresolvedMistakes = mistakes.filter((m) => !m.resolved);

  const tabs: { id: PracticeTab; label: string }[] = [
    { id: 'sentence', label: 'Sentence Builder' },
    { id: 'listening', label: 'Listening' },
    { id: 'speaking', label: 'Speaking' },
    { id: 'notebook', label: `Vocabulary (${vocabNotes.length})` },
    { id: 'revision', label: `Mistake Tracker (${unresolvedMistakes.length})` },
    { id: 'tutor', label: 'AI English Tutor' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold">Practice Studio</h1>
        <p className="text-sm text-[#29394B] dark:text-[#C8D3DF] mt-1">
          Build sentence accuracy, train listening &amp; speaking fluency, and review tracked mistakes.
        </p>
      </div>

      {/* Practice Mode Tabs */}
      <div className="flex flex-wrap items-center gap-2 p-1.5 rounded-xl bg-white dark:bg-[#182940] border border-[#101E32]/10 dark:border-[#F8F7F0]/10">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition whitespace-nowrap ${
              activeTab === tab.id
                ? 'bg-[#101E32] text-[#F8F7F0] dark:bg-[#B8F36A] dark:text-[#101E32]'
                : 'text-[#29394B] dark:text-[#C8D3DF] hover:bg-[#101E32]/5 dark:hover:bg-[#F8F7F0]/10'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* 1. Sentence Builder */}
      {activeTab === 'sentence' && (
        <div className="bg-white dark:bg-[#182940] border border-[#101E32]/10 dark:border-[#F8F7F0]/10 rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-[#39B9A7]">
                Sentence Builder · {currentSb.level}
              </p>
              <h2 className="font-display text-xl font-bold mt-0.5">{currentSb.hint}</h2>
            </div>
            <div className="flex items-center gap-2">
              {SENTENCE_BUILDER_CHALLENGES.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setSbIdx(idx);
                    setSelectedWords([]);
                    setSbResult('idle');
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold tabular-nums ${
                    sbIdx === idx
                      ? 'bg-[#39B9A7] text-[#101E32]'
                      : 'border border-[#101E32]/15 dark:border-[#F8F7F0]/15'
                  }`}
                >
                  #{idx + 1}
                </button>
              ))}
            </div>
          </div>

          <div
            data-testid="sentence-dropzone"
            className="min-h-[76px] p-4 rounded-xl bg-[#F8F7F0] dark:bg-[#101E32] border border-[#101E32]/15 dark:border-[#F8F7F0]/15 flex flex-wrap gap-2 items-center"
          >
            {selectedWords.length === 0 ? (
              <span className="text-xs text-[#29394B]/70 dark:text-[#B6C2CF]/70">
                Click word tiles below in grammatical order...
              </span>
            ) : (
              selectedWords.map((word, idx) => (
                <button
                  key={`${word}-${idx}`}
                  type="button"
                  onClick={() => {
                    setSelectedWords((prev) => prev.filter((_, i) => i !== idx));
                    setSbResult('idle');
                  }}
                  className="px-3.5 py-2 rounded-lg bg-[#101E32] text-[#F8F7F0] dark:bg-[#B8F36A] dark:text-[#101E32] text-sm font-medium"
                >
                  {word}
                </button>
              ))
            )}
          </div>

          <div data-testid="sentence-bank" className="flex flex-wrap gap-2">
            {remainingTiles.map((word, idx) => (
              <button
                key={`${word}-${idx}`}
                type="button"
                onClick={() => {
                  setSelectedWords((prev) => [...prev, word]);
                  setSbResult('idle');
                }}
                className="px-3.5 py-2 rounded-lg border border-[#101E32]/20 dark:border-[#F8F7F0]/20 bg-white dark:bg-[#182940] text-sm font-medium hover:border-[#39B9A7] transition"
              >
                {word}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={handleCheckSentence}
              className="px-5 py-2.5 rounded-xl bg-[#B8F36A] text-[#101E32] font-semibold text-sm hover:brightness-95 transition"
            >
              Check Sentence
            </button>
            <button
              type="button"
              onClick={() => {
                setSelectedWords([]);
                setSbResult('idle');
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#101E32]/15 dark:border-[#F8F7F0]/15 text-xs font-semibold"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              Reset
            </button>
            <button
              type="button"
              onClick={() => speakEnglishText(currentSb.target)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#101E32]/15 dark:border-[#F8F7F0]/15 text-xs font-semibold"
            >
              <Volume2 className="w-3.5 h-3.5 text-[#39B9A7]" aria-hidden="true" />
              Hear Target
            </button>
          </div>

          {sbResult === 'correct' && (
            <div className="p-4 rounded-xl bg-[#39B9A7]/15 border border-[#39B9A7]/40 text-sm flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-[#39B9A7]" />
              <span>Spot on! +25 XP added to your profile.</span>
            </div>
          )}
          {sbResult === 'wrong' && (
            <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-sm flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-red-500" />
              <span>Not quite — logged to your Mistake Tracker. Target: “{currentSb.target}”</span>
            </div>
          )}
        </div>
      )}

      {/* 2. Listening Challenge */}
      {activeTab === 'listening' && (
        <div className="bg-white dark:bg-[#182940] border border-[#101E32]/10 dark:border-[#F8F7F0]/10 rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-[#39B9A7]">
                Listening Challenge · {currentListening.level}
              </p>
              <h2 className="font-display text-xl font-bold mt-0.5">{currentListening.title}</h2>
            </div>
            <div className="flex items-center gap-2">
              {LISTENING_CHALLENGES.map((c, idx) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    setListenIdx(idx);
                    setListenChoice(null);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                    listenIdx === idx
                      ? 'bg-[#39B9A7] text-[#101E32]'
                      : 'border border-[#101E32]/15 dark:border-[#F8F7F0]/15'
                  }`}
                >
                  Clip {idx + 1}
                </button>
              ))}
            </div>
          </div>

          <div className="p-5 rounded-xl bg-[#F8F7F0] dark:bg-[#101E32] border border-[#101E32]/10 dark:border-[#F8F7F0]/10 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Headphones className="w-6 h-6 text-[#39B9A7]" aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold">Spoken Audio Briefing</p>
                <p className="text-xs text-[#29394B] dark:text-[#B6C2CF]">
                  Listen at natural speed (1.0x) or slower study pace (0.8x).
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => speakEnglishText(currentListening.transcript, 1.0)}
                className="px-4 py-2 rounded-xl bg-[#101E32] text-[#F8F7F0] dark:bg-[#B8F36A] dark:text-[#101E32] text-xs font-semibold"
              >
                Play Audio (1.0x)
              </button>
              <button
                type="button"
                onClick={() => speakEnglishText(currentListening.transcript, 0.8)}
                className="px-3 py-2 rounded-xl border border-[#101E32]/15 dark:border-[#F8F7F0]/15 text-xs font-semibold"
              >
                Slow (0.8x)
              </button>
            </div>
          </div>

          <div className="space-y-3">
            <p className="font-semibold text-sm">{currentListening.question}</p>
            {currentListening.options.map((opt, idx) => {
              const chosen = listenChoice === idx;
              const correct = idx === currentListening.correctIndex;
              let cls = 'border-[#101E32]/15 dark:border-[#F8F7F0]/15 hover:border-[#39B9A7]';
              if (listenChoice !== null && correct) cls = 'border-[#39B9A7] bg-[#39B9A7]/15';
              else if (listenChoice !== null && chosen && !correct) cls = 'border-red-500 bg-red-500/10';

              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => {
                    setListenChoice(idx);
                    if (idx === currentListening.correctIndex) {
                      onAwardXp(25);
                    } else {
                      onLogMistake({
                        source: 'listening',
                        prompt: currentListening.question,
                        userAnswer: opt,
                        correctAnswer: currentListening.options[currentListening.correctIndex],
                        explanation: currentListening.explanation,
                        resolved: false,
                      });
                    }
                  }}
                  className={`w-full text-left px-4 py-3 rounded-xl border text-sm transition ${cls}`}
                >
                  {opt}
                </button>
              );
            })}
          </div>

          {listenChoice !== null && (
            <div className="p-4 rounded-xl bg-[#F8F7F0] dark:bg-[#101E32] text-xs space-y-1">
              <p className="font-semibold">Transcript &amp; Explanation</p>
              <p className="text-[#29394B] dark:text-[#C8D3DF]">{currentListening.transcript}</p>
              <p className="text-[#39B9A7] font-medium pt-1">{currentListening.explanation}</p>
            </div>
          )}
        </div>
      )}

      {/* 3. Speaking & Pronunciation */}
      {activeTab === 'speaking' && (
        <div className="bg-white dark:bg-[#182940] border border-[#101E32]/10 dark:border-[#F8F7F0]/10 rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-[#39B9A7]">
                Speaking &amp; Pronunciation Clinic · {currentSpeaking.level}
              </p>
              <h2 className="font-display text-xl font-bold mt-0.5">{currentSpeaking.title}</h2>
            </div>
            <div className="flex items-center gap-2">
              {SPEAKING_PROMPTS.map((p, idx) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setSpeakIdx(idx);
                    setSpokenTranscript('');
                    setSpeakFeedback('');
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                    speakIdx === idx
                      ? 'bg-[#39B9A7] text-[#101E32]'
                      : 'border border-[#101E32]/15 dark:border-[#F8F7F0]/15'
                  }`}
                >
                  Prompt {idx + 1}
                </button>
              ))}
            </div>
          </div>

          <div className="p-5 rounded-xl bg-[#F8F7F0] dark:bg-[#101E32] border border-[#101E32]/10 dark:border-[#F8F7F0]/10 space-y-2">
            <p className="font-display text-lg font-semibold">“{currentSpeaking.targetPhrase}”</p>
            <p className="text-xs text-[#29394B] dark:text-[#B6C2CF]">
              Phonetic cue: {currentSpeaking.phoneticTip}
            </p>
            <button
              type="button"
              onClick={() => speakEnglishText(currentSpeaking.targetPhrase, 0.92)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-[#182940] border border-[#101E32]/15 dark:border-[#F8F7F0]/15 text-xs font-semibold mt-2"
            >
              <Volume2 className="w-3.5 h-3.5 text-[#39B9A7]" aria-hidden="true" />
              Listen to Model Voice
            </button>
          </div>

          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleStartSpeechRecognition}
                className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold transition ${
                  isRecording
                    ? 'bg-red-500 text-white'
                    : 'bg-[#B8F36A] text-[#101E32] hover:brightness-95'
                }`}
              >
                <Mic className="w-4 h-4" aria-hidden="true" />
                {isRecording ? 'Listening...' : 'Record Voice Answer'}
              </button>
              <button
                type="button"
                onClick={handleEvaluateSpeaking}
                className="px-4 py-2.5 rounded-xl border border-[#101E32]/20 dark:border-[#F8F7F0]/20 text-xs font-semibold"
              >
                Check Pronunciation Match
              </button>
            </div>

            <div>
              <label htmlFor="spoken-transcript" className="block text-xs font-medium mb-1">
                Captured Transcript (or type what you spoke)
              </label>
              <textarea
                id="spoken-transcript"
                rows={2}
                value={spokenTranscript}
                onChange={(e) => setSpokenTranscript(e.target.value)}
                placeholder="Your spoken phrase will appear here..."
                className="w-full p-3 rounded-xl border border-[#101E32]/15 dark:border-[#F8F7F0]/15 bg-[#F8F7F0] dark:bg-[#101E32] text-sm"
              />
            </div>

            {speakFeedback && (
              <p className="text-xs font-medium text-[#39B9A7]">{speakFeedback}</p>
            )}
          </div>
        </div>
      )}

      {/* 4. Vocabulary Notebook */}
      {activeTab === 'notebook' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-4 bg-white dark:bg-[#182940] border border-[#101E32]/10 dark:border-[#F8F7F0]/10 rounded-2xl p-6 space-y-4">
            <div className="rounded-xl overflow-hidden h-36 border border-[#101E32]/10 dark:border-[#F8F7F0]/10">
              {!notebookImgErr ? (
                <img
                  src="/src/assets/images/vocabulary_atelier_still_life_1796222458326.jpg"
                  alt="Open linen vocabulary notebook and fountain pen"
                  referrerPolicy="no-referrer"
                  onError={() => setNotebookImgErr(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-[#F8F7F0] dark:bg-[#101E32] flex items-center justify-center">
                  <BookMarked className="w-8 h-8 text-[#39B9A7]" />
                </div>
              )}
            </div>

            <h2 className="font-display text-lg font-bold">Add to Vocabulary Notebook</h2>
            <form onSubmit={handleAddVocabSubmit} className="space-y-3">
              <div>
                <label htmlFor="vocab-word" className="block text-xs font-medium mb-1">Word or Idiom</label>
                <input
                  id="vocab-word"
                  type="text"
                  required
                  value={newWord}
                  onChange={(e) => setNewWord(e.target.value)}
                  placeholder="e.g. eloquent"
                  className="w-full px-3 py-2 rounded-xl border border-[#101E32]/15 dark:border-[#F8F7F0]/15 bg-[#F8F7F0] dark:bg-[#101E32] text-sm"
                />
              </div>
              <div>
                <label htmlFor="vocab-def" className="block text-xs font-medium mb-1">Definition</label>
                <input
                  id="vocab-def"
                  type="text"
                  required
                  value={newDef}
                  onChange={(e) => setNewDef(e.target.value)}
                  placeholder="Fluent or persuasive in speaking or writing"
                  className="w-full px-3 py-2 rounded-xl border border-[#101E32]/15 dark:border-[#F8F7F0]/15 bg-[#F8F7F0] dark:bg-[#101E32] text-sm"
                />
              </div>
              <div>
                <label htmlFor="vocab-ex" className="block text-xs font-medium mb-1">Example Sentence</label>
                <input
                  id="vocab-ex"
                  type="text"
                  value={newExample}
                  onChange={(e) => setNewExample(e.target.value)}
                  placeholder="Optional context sentence"
                  className="w-full px-3 py-2 rounded-xl border border-[#101E32]/15 dark:border-[#F8F7F0]/15 bg-[#F8F7F0] dark:bg-[#101E32] text-sm"
                />
              </div>
              <div>
                <label htmlFor="vocab-lvl" className="block text-xs font-medium mb-1">CEFR Level</label>
                <select
                  id="vocab-lvl"
                  value={newLevel}
                  onChange={(e) => setNewLevel(e.target.value as CEFRLevel)}
                  className="w-full px-3 py-2 rounded-xl border border-[#101E32]/15 dark:border-[#F8F7F0]/15 bg-[#F8F7F0] dark:bg-[#101E32] text-sm"
                >
                  {(['A1', 'A2', 'B1', 'B2', 'C1', 'C2'] as CEFRLevel[]).map((l) => (
                    <option key={l} value={l}>{l}</option>
                  ))}
                </select>
              </div>
              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-[#B8F36A] text-[#101E32] font-semibold text-xs hover:brightness-95 transition"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                Save Entry
              </button>
            </form>
          </div>

          <div className="lg:col-span-8 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {(['all', 'learning', 'mastered'] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setVocabFilter(f)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize ${
                      vocabFilter === f
                        ? 'bg-[#101E32] text-[#F8F7F0] dark:bg-[#B8F36A] dark:text-[#101E32]'
                        : 'bg-white dark:bg-[#182940] border border-[#101E32]/10 dark:border-[#F8F7F0]/10'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
              <span className="text-xs text-[#29394B] dark:text-[#B6C2CF] tabular-nums">
                {filteredVocab.length} words
              </span>
            </div>

            <div className="space-y-3">
              {filteredVocab.map((item) => (
                <div
                  key={item.id}
                  className="p-5 rounded-2xl bg-white dark:bg-[#182940] border border-[#101E32]/10 dark:border-[#F8F7F0]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <p className="text-xs text-[#39B9A7] font-medium">
                      {item.cefrLevel} {item.phonetic ? `· ${item.phonetic}` : ''} {item.mastered ? '· Mastered' : '· Reviewing'}
                    </p>
                    <h3 className="font-display text-lg font-bold">{item.word}</h3>
                    <p className="text-xs text-[#29394B] dark:text-[#C8D3DF]">{item.definition}</p>
                    {item.example && (
                      <p className="text-xs italic text-[#29394B]/80 dark:text-[#B6C2CF]">“{item.example}”</p>
                    )}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => speakEnglishText(`${item.word}. ${item.example || item.definition}`)}
                      aria-label={`Pronounce ${item.word}`}
                      className="p-2 rounded-lg border border-[#101E32]/15 dark:border-[#F8F7F0]/15 hover:border-[#39B9A7]"
                    >
                      <Volume2 className="w-4 h-4 text-[#39B9A7]" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleMastered(item.id, !item.mastered)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                        item.mastered
                          ? 'bg-[#39B9A7]/20 text-[#39B9A7]'
                          : 'border border-[#101E32]/15 dark:border-[#F8F7F0]/15'
                      }`}
                    >
                      {item.mastered ? 'Mastered' : 'Mark Mastered'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteVocab(item.id)}
                      aria-label={`Delete ${item.word}`}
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

      {/* 5. Revision Center & Mistake Tracker */}
      {activeTab === 'revision' && (
        <div className="bg-white dark:bg-[#182940] border border-[#101E32]/10 dark:border-[#F8F7F0]/10 rounded-2xl p-6 sm:p-8 space-y-5">
          <div>
            <p className="text-xs font-medium text-[#39B9A7]">Revision Center</p>
            <h2 className="font-display text-xl font-bold mt-0.5">Mistake Tracker</h2>
            <p className="text-xs text-[#29394B] dark:text-[#C8D3DF] mt-1">
              Every missed quiz, listening, or sentence item appears here until you review and resolve it.
            </p>
          </div>

          {mistakes.length === 0 ? (
            <p className="text-sm text-[#29394B] dark:text-[#B6C2CF] py-6">
              Zero logged mistakes right now. Complete lessons and sentence drills to track targeted improvements.
            </p>
          ) : (
            <div className="space-y-3">
              {mistakes.map((m) => (
                <div
                  key={m.id}
                  className="p-4 rounded-xl bg-[#F8F7F0] dark:bg-[#101E32] border border-[#101E32]/10 dark:border-[#F8F7F0]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <p className="text-xs font-medium text-[#39B9A7]">
                      {m.source.replace('_', ' ')} · {m.resolved ? 'Resolved' : 'Needs Review'}
                    </p>
                    <p className="text-sm font-semibold">{m.prompt}</p>
                    <p className="text-xs text-red-600 dark:text-red-300">
                      Your answer: {m.userAnswer || '—'}
                    </p>
                    <p className="text-xs text-[#39B9A7] font-medium">
                      Correct answer: {m.correctAnswer}
                    </p>
                    {m.explanation && (
                      <p className="text-xs text-[#29394B] dark:text-[#B6C2CF]">{m.explanation}</p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => onResolveMistake(m.id, !m.resolved)}
                    className="px-4 py-2 rounded-xl bg-[#101E32] text-[#F8F7F0] dark:bg-[#B8F36A] dark:text-[#101E32] text-xs font-semibold shrink-0"
                  >
                    {m.resolved ? 'Reopen' : 'Mark Resolved'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 6. AI English Tutor */}
      {activeTab === 'tutor' && (
        <div className="bg-white dark:bg-[#182940] border border-[#101E32]/10 dark:border-[#F8F7F0]/10 rounded-2xl p-6 sm:p-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-[#39B9A7] inline-flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                Optional AI Language Coach
              </p>
              <h2 className="font-display text-xl font-bold mt-0.5">LINGORA AI English Tutor</h2>
            </div>
            <div className="flex items-center gap-1 p-1 rounded-xl bg-[#F8F7F0] dark:bg-[#101E32] border border-[#101E32]/10 dark:border-[#F8F7F0]/10">
              {([
                { id: 'chat', label: 'Conversation' },
                { id: 'correct', label: 'Grammar Check' },
                { id: 'vocab', label: 'Word Deep-Dive' },
              ] as const).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    setTutorMode(m.id);
                    setTutorError('');
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                    tutorMode === m.id
                      ? 'bg-[#101E32] text-[#F8F7F0] dark:bg-[#B8F36A] dark:text-[#101E32]'
                      : 'text-[#29394B] dark:text-[#C8D3DF]'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {tutorMode === 'chat' && (
            <>
              <div className="flex items-center gap-3">
                <label htmlFor="tutor-topic" className="text-xs font-medium whitespace-nowrap">
                  Scenario:
                </label>
                <select
                  id="tutor-topic"
                  value={tutorTopic}
                  onChange={(e) => setTutorTopic(e.target.value)}
                  className="px-3 py-1.5 rounded-lg border border-[#101E32]/15 dark:border-[#F8F7F0]/15 bg-[#F8F7F0] dark:bg-[#101E32] text-xs"
                >
                  <option>Job Interview &amp; Career Growth</option>
                  <option>Travel &amp; Hotel Check-in</option>
                  <option>Academic Debate &amp; Opinions</option>
                  <option>Daily Small Talk</option>
                </select>
              </div>

              <div className="space-y-3 max-h-80 overflow-y-auto p-4 rounded-xl bg-[#F8F7F0] dark:bg-[#101E32] border border-[#101E32]/10 dark:border-[#F8F7F0]/10">
                {tutorMessages.map((m, idx) => (
                  <div
                    key={idx}
                    className={`p-3.5 rounded-xl text-sm leading-relaxed max-w-2xl ${
                      m.role === 'user'
                        ? 'ml-auto bg-[#101E32] text-[#F8F7F0] dark:bg-[#39B9A7] dark:text-[#101E32]'
                        : 'bg-white dark:bg-[#182940] border border-[#101E32]/10 dark:border-[#F8F7F0]/10'
                    }`}
                  >
                    <p className="text-[11px] font-semibold opacity-70 mb-1">
                      {m.role === 'user' ? 'You' : 'LINGORA AI Tutor'}
                    </p>
                    <p className="whitespace-pre-line">{m.text}</p>
                  </div>
                ))}
              </div>
            </>
          )}

          {tutorMode === 'correct' && correctionResult && (
            <div className="p-5 rounded-xl bg-[#F8F7F0] dark:bg-[#101E32] border border-[#101E32]/10 dark:border-[#F8F7F0]/10 space-y-2 text-sm">
              <p className="font-semibold text-[#39B9A7]">
                {correctionResult.isNatural ? 'Natural phrasing!' : 'Suggested refinement:'}
              </p>
              <p className="font-medium">Corrected: “{correctionResult.correctedSentence}”</p>
              <p className="text-xs text-[#29394B] dark:text-[#C8D3DF]">{correctionResult.explanation}</p>
              <p className="text-xs font-semibold pt-1">
                Elevated C1 phrasing: “{correctionResult.upgradedVersion}”
              </p>
            </div>
          )}

          {tutorMode === 'vocab' && vocabAiResult && (
            <div className="p-5 rounded-xl bg-[#F8F7F0] dark:bg-[#101E32] border border-[#101E32]/10 dark:border-[#F8F7F0]/10 space-y-2 text-sm">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-display text-lg font-bold">{vocabAiResult.word}</h3>
                  <p className="font-mono text-xs text-[#29394B] dark:text-[#B6C2CF]">
                    {vocabAiResult.phonetic} · {vocabAiResult.partOfSpeech}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onAddVocab({
                      word: vocabAiResult.word,
                      phonetic: vocabAiResult.phonetic,
                      partOfSpeech: vocabAiResult.partOfSpeech,
                      definition: vocabAiResult.definition,
                      example: vocabAiResult.example,
                      cefrLevel: profile.cefrLevel,
                    })
                  }
                  className="px-3 py-1.5 rounded-lg bg-[#B8F36A] text-[#101E32] text-xs font-semibold"
                >
                  Save to Notebook
                </button>
              </div>
              <p className="text-xs text-[#29394B] dark:text-[#C8D3DF]">{vocabAiResult.definition}</p>
              <p className="text-xs">Collocations: {vocabAiResult.collocations.join(', ')}</p>
              <p className="text-xs italic">“{vocabAiResult.example}”</p>
            </div>
          )}

          {tutorError && (
            <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-700 dark:text-red-300 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{tutorError}</span>
            </div>
          )}

          <form onSubmit={handleTutorSubmit} className="flex items-center gap-3">
            <input
              type="text"
              aria-label="Message AI English Tutor"
              value={tutorInput}
              onChange={(e) => setTutorInput(e.target.value)}
              placeholder={
                tutorMode === 'chat'
                  ? 'Write a reply in English...'
                  : tutorMode === 'correct'
                  ? 'Paste a sentence to check grammar and tone...'
                  : 'Enter any English word or idiom to unpack...'
              }
              className="flex-1 px-4 py-3 rounded-xl border border-[#101E32]/15 dark:border-[#F8F7F0]/15 bg-[#F8F7F0] dark:bg-[#101E32] text-sm"
            />
            <button
              type="submit"
              disabled={tutorBusy}
              className="inline-flex items-center gap-1.5 px-5 py-3 rounded-xl bg-[#B8F36A] text-[#101E32] font-semibold text-sm hover:brightness-95 transition disabled:opacity-60 whitespace-nowrap"
            >
              <Send className="w-4 h-4" aria-hidden="true" />
              {tutorBusy ? 'Thinking...' : tutorMode === 'chat' ? 'Send' : 'Analyze'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
