import React, { useState } from 'react';
import { Award, CheckCircle2, Flame, ShieldCheck, Target, Trophy } from 'lucide-react';
import {
  CEFR_LEVELS,
  type CEFRLevel,
  type Certificate,
  type Lesson,
  type PlatformSettings,
  type UserProfile,
  type UserProgress,
} from '../types/lingora';
import { checkCertificateEligibility } from '../utils/lingoraLogic';

interface ProgressViewProps {
  profile: UserProfile;
  lessons: Lesson[];
  progressList: UserProgress[];
  certificates: Certificate[];
  settings: PlatformSettings;
  onUpdateGoals: (dailyMinutes: number, weeklyLessons: number) => void;
  onClaimCertificate: (level: CEFRLevel, avgScore: number, paidStatus: Certificate['paidStatus']) => Promise<void>;
  onOpenProModal: () => void;
}

export const ProgressView: React.FC<ProgressViewProps> = ({
  profile,
  lessons,
  progressList,
  certificates,
  settings,
  onUpdateGoals,
  onClaimCertificate,
  onOpenProModal,
}) => {
  const [dailyGoal, setDailyGoal] = useState(profile.dailyGoalMinutes);
  const [weeklyGoal, setWeeklyGoal] = useState(profile.weeklyGoalLessons);
  const [goalSavedMsg, setGoalSavedMsg] = useState('');
  const [certTargetLevel, setCertTargetLevel] = useState<CEFRLevel>(profile.cefrLevel);
  const [certMsg, setCertMsg] = useState('');
  const [activeCert, setActiveCert] = useState<Certificate | null>(null);

  const completedCount = progressList.filter((p) => p.completed).length;
  const averageScore =
    progressList.length > 0
      ? Math.round(progressList.reduce((acc, p) => acc + p.score, 0) / progressList.length)
      : 0;

  const weeklyReport = [
    { day: 'Mon', mins: 18 },
    { day: 'Tue', mins: 24 },
    { day: 'Wed', mins: 15 },
    { day: 'Thu', mins: 30 },
    { day: 'Fri', mins: 22 },
    { day: 'Sat', mins: 14 },
    { day: 'Sun', mins: Math.min(45, Math.max(12, completedCount * 10)) },
  ];
  const maxWeeklyMins = Math.max(...weeklyReport.map((d) => d.mins), profile.dailyGoalMinutes, 30);

  const badges = [
    {
      id: 'b-streak',
      title: 'Consistent Speaker',
      desc: 'Maintain an active daily learning streak.',
      unlocked: profile.streakDays >= 1,
    },
    {
      id: 'b-lessons',
      title: 'First Milestone',
      desc: 'Complete 2 or more CEFR lessons.',
      unlocked: completedCount >= 2,
    },
    {
      id: 'b-score',
      title: 'Precision Scholar',
      desc: 'Achieve an 80%+ average assessment score.',
      unlocked: averageScore >= 80 && completedCount > 0,
    },
    {
      id: 'b-pro',
      title: 'LINGORA Pro Track',
      desc: 'Activate LINGORA Pro membership.',
      unlocked: profile.membershipTier === 'pro',
    },
  ];

  const certEligibility = checkCertificateEligibility(lessons, progressList, certTargetLevel);
  const alreadyIssued = certificates.find((c) => c.cefrLevel === certTargetLevel);

  const handleSaveGoals = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateGoals(dailyGoal, weeklyGoal);
    setGoalSavedMsg('Personal learning goals updated.');
    setTimeout(() => setGoalSavedMsg(''), 3000);
  };

  const handleIssueCert = async () => {
    if (!certEligibility.eligible) return;
    const paidStatus: Certificate['paidStatus'] =
      profile.membershipTier === 'pro' || settings.certificatePriceUsd === 0
        ? 'included_pro'
        : 'paid';
    await onClaimCertificate(certTargetLevel, certEligibility.averageScore, paidStatus);
    setCertMsg(`Official ${certTargetLevel} Certificate issued and verified!`);
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-bold">Progress &amp; Certification</h1>
        <p className="text-sm text-[#29394B] dark:text-[#C8D3DF] mt-1">
          Track CEFR progression, weekly study cadence, personal goals, badges, and verified certificates.
        </p>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-white dark:bg-[#182940] border border-[#101E32]/10 dark:border-[#F8F7F0]/10">
          <p className="text-xs text-[#29394B] dark:text-[#B6C2CF]">Current CEFR</p>
          <p className="font-display text-2xl font-bold mt-1">{profile.cefrLevel}</p>
        </div>
        <div className="p-5 rounded-2xl bg-white dark:bg-[#182940] border border-[#101E32]/10 dark:border-[#F8F7F0]/10">
          <p className="text-xs text-[#29394B] dark:text-[#B6C2CF]">Learning Streak</p>
          <p className="font-display text-2xl font-bold tabular-nums mt-1 flex items-center gap-1.5">
            <Flame className="w-5 h-5 text-[#39B9A7]" aria-hidden="true" />
            {profile.streakDays} days
          </p>
        </div>
        <div className="p-5 rounded-2xl bg-white dark:bg-[#182940] border border-[#101E32]/10 dark:border-[#F8F7F0]/10">
          <p className="text-xs text-[#29394B] dark:text-[#B6C2CF]">Lessons Completed</p>
          <p className="font-mono text-2xl font-bold tabular-nums mt-1">{completedCount}</p>
        </div>
        <div className="p-5 rounded-2xl bg-white dark:bg-[#182940] border border-[#101E32]/10 dark:border-[#F8F7F0]/10">
          <p className="text-xs text-[#29394B] dark:text-[#B6C2CF]">Average Score</p>
          <p className="font-mono text-2xl font-bold tabular-nums mt-1">{averageScore}%</p>
        </div>
      </div>

      {/* Weekly Report & Personal Goals */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white dark:bg-[#182940] border border-[#101E32]/10 dark:border-[#F8F7F0]/10 rounded-2xl p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-xl font-bold">Weekly Learning Report</h2>
              <p className="text-xs text-[#29394B] dark:text-[#B6C2CF]">
                Active study minutes compared to your {profile.dailyGoalMinutes}-minute daily target
              </p>
            </div>
            <span className="font-mono text-xs font-semibold text-[#39B9A7] tabular-nums">
              {weeklyReport.reduce((s, d) => s + d.mins, 0)} min total
            </span>
          </div>

          <div className="grid grid-cols-7 gap-3 items-end h-44 pt-4">
            {weeklyReport.map((item) => {
              const heightPct = Math.round((item.mins / maxWeeklyMins) * 100);
              const metGoal = item.mins >= profile.dailyGoalMinutes;
              return (
                <div key={item.day} className="flex flex-col items-center gap-2 h-full justify-end">
                  <span className="font-mono text-[11px] tabular-nums text-[#29394B] dark:text-[#B6C2CF]">
                    {item.mins}m
                  </span>
                  <div className="w-full max-w-[36px] bg-[#F8F7F0] dark:bg-[#101E32] rounded-lg h-28 flex items-end overflow-hidden border border-[#101E32]/10 dark:border-[#F8F7F0]/10">
                    <div
                      className={`w-full rounded-t-md transition-all ${
                        metGoal ? 'bg-[#B8F36A]' : 'bg-[#39B9A7]'
                      }`}
                      style={{ height: `${heightPct}%` }}
                    />
                  </div>
                  <span className="text-xs font-medium">{item.day}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Personal Learning Goals */}
        <div className="lg:col-span-5 bg-white dark:bg-[#182940] border border-[#101E32]/10 dark:border-[#F8F7F0]/10 rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Target className="w-5 h-5 text-[#39B9A7]" aria-hidden="true" />
            <h2 className="font-display text-xl font-bold">Personal Learning Goals</h2>
          </div>

          <form onSubmit={handleSaveGoals} className="space-y-4">
            <div>
              <label htmlFor="goal-minutes" className="block text-xs font-medium mb-1">
                Daily Study Target: <span className="font-mono font-semibold tabular-nums">{dailyGoal} min/day</span>
              </label>
              <input
                id="goal-minutes"
                type="range"
                min={5}
                max={90}
                step={5}
                value={dailyGoal}
                onChange={(e) => setDailyGoal(Number(e.target.value))}
                className="w-full accent-[#39B9A7]"
              />
            </div>

            <div>
              <label htmlFor="goal-lessons" className="block text-xs font-medium mb-1">
                Weekly Lessons Target: <span className="font-mono font-semibold tabular-nums">{weeklyGoal} lessons/wk</span>
              </label>
              <input
                id="goal-lessons"
                type="range"
                min={1}
                max={20}
                step={1}
                value={weeklyGoal}
                onChange={(e) => setWeeklyGoal(Number(e.target.value))}
                className="w-full accent-[#39B9A7]"
              />
            </div>

            <button
              type="submit"
              className="px-4 py-2.5 rounded-xl bg-[#101E32] text-[#F8F7F0] dark:bg-[#B8F36A] dark:text-[#101E32] text-xs font-semibold"
            >
              Save Learning Goals
            </button>
            {goalSavedMsg && <p className="text-xs text-[#39B9A7] font-medium">{goalSavedMsg}</p>}
          </form>
        </div>
      </div>

      {/* Achievement Badges */}
      <section className="space-y-3">
        <h2 className="font-display text-xl font-bold">Achievement Badges</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {badges.map((b) => (
            <div
              key={b.id}
              className={`p-5 rounded-2xl border ${
                b.unlocked
                  ? 'bg-white dark:bg-[#182940] border-[#39B9A7]/50'
                  : 'bg-[#F8F7F0]/60 dark:bg-[#182940]/40 border-[#101E32]/10 dark:border-[#F8F7F0]/10 opacity-70'
              } space-y-2`}
            >
              <div className="flex items-center justify-between">
                <Trophy
                  className={`w-5 h-5 ${b.unlocked ? 'text-[#39B9A7]' : 'text-[#29394B]/40'}`}
                  aria-hidden="true"
                />
                <span className="text-xs font-semibold">
                  {b.unlocked ? 'Unlocked' : 'Locked'}
                </span>
              </div>
              <h3 className="font-display text-base font-bold">{b.title}</h3>
              <p className="text-xs text-[#29394B] dark:text-[#C8D3DF]">{b.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Assessment Certificates */}
      <section className="bg-white dark:bg-[#182940] border border-[#101E32]/10 dark:border-[#F8F7F0]/10 rounded-2xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-bold">Verified CEFR Certificates</h2>
            <p className="text-xs text-[#29394B] dark:text-[#C8D3DF]">
              Certificates are issued strictly after meeting level lessons and passing the CEFR assessment (≥75%).
            </p>
          </div>
          <select
            aria-label="Select CEFR level for certificate check"
            value={certTargetLevel}
            onChange={(e) => setCertTargetLevel(e.target.value as CEFRLevel)}
            className="px-3 py-2 rounded-xl border border-[#101E32]/15 dark:border-[#F8F7F0]/15 bg-[#F8F7F0] dark:bg-[#101E32] text-xs font-semibold"
          >
            {CEFR_LEVELS.map((l) => (
              <option key={l.code} value={l.code}>
                {l.code} · {l.name}
              </option>
            ))}
          </select>
        </div>

        <div className="p-4 rounded-xl bg-[#F8F7F0] dark:bg-[#101E32] border border-[#101E32]/10 dark:border-[#F8F7F0]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-sm font-semibold">
              {certTargetLevel} Assessment Status:{' '}
              {certEligibility.eligible ? 'Criteria Met' : 'In Progress'}
            </p>
            <p className="text-xs text-[#29394B] dark:text-[#B6C2CF] tabular-nums">
              Completed: {certEligibility.completedCount}/{certEligibility.requiredCount} lessons · Average Score: {certEligibility.averageScore}%
            </p>
            {certEligibility.reason && (
              <p className="text-xs text-amber-600 dark:text-amber-300">{certEligibility.reason}</p>
            )}
          </div>

          {alreadyIssued ? (
            <button
              type="button"
              onClick={() => setActiveCert(alreadyIssued)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#39B9A7] text-[#101E32] text-xs font-semibold shrink-0"
            >
              <CheckCircle2 className="w-4 h-4" />
              View Issued Certificate
            </button>
          ) : certEligibility.eligible ? (
            profile.membershipTier === 'pro' ? (
              <button
                type="button"
                onClick={handleIssueCert}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#B8F36A] text-[#101E32] text-xs font-semibold shrink-0"
              >
                <Award className="w-4 h-4" />
                Claim Included Pro Certificate
              </button>
            ) : (
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleIssueCert}
                  className="px-4 py-2.5 rounded-xl bg-[#B8F36A] text-[#101E32] text-xs font-semibold"
                >
                  Issue Certificate (${settings.certificatePriceUsd})
                </button>
                <button
                  type="button"
                  onClick={onOpenProModal}
                  className="px-3 py-2.5 rounded-xl border border-[#101E32]/20 dark:border-[#F8F7F0]/20 text-xs font-semibold"
                >
                  Included with Pro
                </button>
              </div>
            )
          ) : null}
        </div>

        {certMsg && (
          <p className="text-xs font-medium text-[#39B9A7]">{certMsg}</p>
        )}

        {activeCert && (
          <div className="p-6 rounded-2xl bg-[#101E32] text-[#F8F7F0] border-2 border-[#B8F36A] space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono text-[#B8F36A]">
                VERIFICATION CODE: {activeCert.verificationCode}
              </span>
              <ShieldCheck className="w-5 h-5 text-[#B8F36A]" />
            </div>
            <p className="text-xs text-[#B6C2CF]">LINGORA OFFICIAL CERTIFICATE OF PROFICIENCY</p>
            <h3 className="font-display text-2xl font-bold">{activeCert.recipientName}</h3>
            <p className="text-sm text-[#C8D3DF]">
              Successfully satisfied CEFR Level <strong>{activeCert.cefrLevel}</strong> assessment criteria with a verified score of{' '}
              <strong className="tabular-nums">{activeCert.score}%</strong>.
            </p>
          </div>
        )}
      </section>
    </div>
  );
};
