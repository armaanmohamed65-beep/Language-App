import React, { useState } from 'react';
import { Award, Check, RefreshCw, ShieldCheck, X } from 'lucide-react';
import type { PlatformSettings, UserProfile } from '../types/lingora';
import { computeAnnualSavings } from '../utils/lingoraLogic';

interface ProModalProps {
  open: boolean;
  profile: UserProfile;
  settings: PlatformSettings;
  onClose: () => void;
  onSelectSubscription: (plan: 'monthly' | 'annual', action: 'trial' | 'upgrade' | 'cancel') => Promise<void>;
  onRestorePurchases: () => Promise<string>;
}

export const ProModal: React.FC<ProModalProps> = ({
  open,
  profile,
  settings,
  onClose,
  onSelectSubscription,
  onRestorePurchases,
}) => {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>('annual');
  const [busy, setBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  if (!open) return null;

  const savings = computeAnnualSavings(settings.monthlyProPriceUsd, settings.annualProPriceUsd);
  const activePrice =
    billingCycle === 'annual' ? settings.annualProPriceUsd : settings.monthlyProPriceUsd;

  const handleAction = async (action: 'trial' | 'upgrade' | 'cancel') => {
    setBusy(true);
    setStatusMsg('');
    try {
      await onSelectSubscription(billingCycle, action);
      setStatusMsg(
        action === 'cancel'
          ? 'Your Pro subscription has been cancelled and reverted to Free membership.'
          : action === 'trial'
          ? `Your ${settings.trialDays}-day LINGORA Pro trial is now active!`
          : `Welcome to LINGORA Pro (${billingCycle})! All CEFR courses and certificates are unlocked.`
      );
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Subscription update failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleRestore = async () => {
    setBusy(true);
    try {
      const msg = await onRestorePurchases();
      setStatusMsg(msg);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pro-modal-title"
      className="fixed inset-0 z-50 bg-[#101E32]/75 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
    >
      <div className="max-w-3xl w-full bg-white dark:bg-[#182940] text-[#101E32] dark:text-[#F8F7F0] rounded-2xl border border-[#101E32]/15 dark:border-[#F8F7F0]/15 p-6 sm:p-8 space-y-6 my-8 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#39B9A7]">LINGORA Membership Plans</p>
            <h2 id="pro-modal-title" className="font-display text-2xl sm:text-3xl font-bold mt-1">
              Free Membership vs. LINGORA Pro
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close membership dialog"
            className="p-2 rounded-lg hover:bg-[#101E32]/5 dark:hover:bg-[#F8F7F0]/10 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Billing Cycle Segmented Control */}
        <div className="flex flex-wrap items-center justify-between gap-4 p-2 rounded-xl bg-[#F8F7F0] dark:bg-[#101E32] border border-[#101E32]/10 dark:border-[#F8F7F0]/10">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setBillingCycle('monthly')}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition ${
                billingCycle === 'monthly'
                  ? 'bg-[#101E32] text-[#F8F7F0] dark:bg-[#B8F36A] dark:text-[#101E32]'
                  : 'text-[#29394B] dark:text-[#C8D3DF]'
              }`}
            >
              Monthly (${settings.monthlyProPriceUsd}/mo)
            </button>
            <button
              type="button"
              onClick={() => setBillingCycle('annual')}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition ${
                billingCycle === 'annual'
                  ? 'bg-[#101E32] text-[#F8F7F0] dark:bg-[#B8F36A] dark:text-[#101E32]'
                  : 'text-[#29394B] dark:text-[#C8D3DF]'
              }`}
            >
              Annual (${settings.annualProPriceUsd}/yr)
            </button>
          </div>
          <span className="text-xs font-semibold text-[#39B9A7] px-2 tabular-nums">
            Save {savings.savingsPercent}% (${savings.savingsUsd}/yr) on Annual
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Free Tier */}
          <div className="p-6 rounded-2xl border border-[#101E32]/15 dark:border-[#F8F7F0]/15 space-y-4">
            <div>
              <p className="text-xs text-[#29394B] dark:text-[#B6C2CF]">For casual learners</p>
              <h3 className="font-display text-xl font-bold mt-0.5">Free Membership</h3>
              <p className="font-mono text-2xl font-bold tabular-nums mt-2">$0</p>
            </div>
            <ul className="space-y-2.5 text-xs text-[#29394B] dark:text-[#C8D3DF]">
              <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#39B9A7]" /> Selected A1–B1 lessons</li>
              <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#39B9A7]" /> Basic grammar guides</li>
              <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#39B9A7]" /> Daily vocabulary &amp; challenge</li>
              <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#39B9A7]" /> Basic progress tracking</li>
            </ul>
          </div>

          {/* Pro Tier */}
          <div className="p-6 rounded-2xl bg-[#101E32] text-[#F8F7F0] border border-[#39B9A7]/50 space-y-4">
            <div>
              <p className="text-xs text-[#B8F36A]">For fluent speakers &amp; exam candidates</p>
              <h3 className="font-display text-xl font-bold mt-0.5">LINGORA Pro</h3>
              <p className="font-mono text-2xl font-bold tabular-nums mt-2">
                ${activePrice} <span className="text-xs font-sans font-normal text-[#B6C2CF]">/{billingCycle === 'annual' ? 'year' : 'month'}</span>
              </p>
            </div>
            <ul className="space-y-2.5 text-xs text-[#C8D3DF]">
              <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#B8F36A]" /> Complete A1–C2 CEFR curriculum</li>
              <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#B8F36A]" /> Full listening &amp; speaking clinics</li>
              <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#B8F36A]" /> Downloadable PDFs &amp; advanced exams</li>
              <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#B8F36A]" /> Verified CEFR certificates included</li>
            </ul>
          </div>
        </div>

        {statusMsg && (
          <div className="p-3.5 rounded-xl bg-[#39B9A7]/15 border border-[#39B9A7]/40 text-xs font-medium flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#39B9A7] shrink-0" />
            <span>{statusMsg}</span>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#101E32]/10 dark:border-[#F8F7F0]/10">
          <button
            type="button"
            disabled={busy}
            onClick={handleRestore}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#29394B] dark:text-[#C8D3DF] hover:underline"
          >
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            Restore Purchases
          </button>

          <div className="flex flex-wrap items-center gap-3">
            {profile.membershipTier === 'pro' ? (
              <button
                type="button"
                disabled={busy}
                onClick={() => handleAction('cancel')}
                className="px-4 py-2.5 rounded-xl border border-red-500/40 text-red-600 dark:text-red-300 text-xs font-semibold hover:bg-red-500/10 transition"
              >
                Cancel Pro Plan
              </button>
            ) : (
              <>
                {settings.trialDays > 0 && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleAction('trial')}
                    className="px-4 py-2.5 rounded-xl border border-[#101E32]/20 dark:border-[#F8F7F0]/20 text-xs font-semibold hover:bg-[#101E32]/5 dark:hover:bg-[#F8F7F0]/10 transition"
                  >
                    Start {settings.trialDays}-Day Free Trial
                  </button>
                )}
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleAction('upgrade')}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#B8F36A] text-[#101E32] text-xs font-semibold hover:brightness-95 transition"
                >
                  <Award className="w-4 h-4" aria-hidden="true" />
                  Upgrade to Pro (${activePrice})
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
