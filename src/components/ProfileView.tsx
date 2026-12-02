import React, { useState } from 'react';
import {
  Award,
  Bell,
  LogIn,
  LogOut,
  Moon,
  Shield,
  Sun,
  User as UserIcon,
} from 'lucide-react';
import type { PlatformSettings, UserProfile } from '../types/lingora';

interface ProfileViewProps {
  profile: UserProfile;
  isFirebaseUser: boolean;
  isDark: boolean;
  settings: PlatformSettings;
  onToggleTheme: () => void;
  onSaveProfile: (fields: Partial<UserProfile>) => Promise<void>;
  onOpenAuth: () => void;
  onSignOut: () => Promise<void>;
  onOpenProModal: () => void;
  onOpenAdmin: () => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  profile,
  isFirebaseUser,
  isDark,
  onToggleTheme,
  onSaveProfile,
  onOpenAuth,
  onSignOut,
  onOpenProModal,
  onOpenAdmin,
}) => {
  const [displayName, setDisplayName] = useState(profile.displayName);
  const [photoURL, setPhotoURL] = useState(profile.photoURL || '');
  const [savedNotice, setSavedNotice] = useState('');
  const [notifStatus, setNotifStatus] = useState('');

  const handleSaveDetails = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim()) return;
    await onSaveProfile({
      displayName: displayName.trim(),
      photoURL: photoURL.trim(),
    });
    setSavedNotice('Profile saved.');
    setTimeout(() => setSavedNotice(''), 2500);
  };

  const handleToggleNotifications = async () => {
    const next = !profile.notificationsEnabled;
    if (next && typeof window !== 'undefined' && 'Notification' in window) {
      try {
        const perm = await Notification.requestPermission();
        if (perm === 'granted') {
          new Notification('LINGORA Daily Reminder Enabled', {
            body: 'We will remind you to protect your daily English streak.',
          });
        }
      } catch {
        // Ignore restricted notification context
      }
    }
    await onSaveProfile({ notificationsEnabled: next });
    setNotifStatus(next ? 'Daily study reminders enabled.' : 'Daily reminders paused.');
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold">Profile &amp; Account</h1>
          <p className="text-sm text-[#29394B] dark:text-[#C8D3DF] mt-1">
            Manage cloud account sync, appearance, daily notifications, and subscription access.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenAdmin}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#101E32] text-[#F8F7F0] dark:bg-[#B8F36A] dark:text-[#101E32] text-xs font-semibold hover:opacity-90 transition"
        >
          <Shield className="w-4 h-4" aria-hidden="true" />
          Owner Admin Studio
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Account & Profile Editor */}
        <div className="lg:col-span-7 bg-white dark:bg-[#182940] border border-[#101E32]/10 dark:border-[#F8F7F0]/10 rounded-2xl p-6 space-y-5">
          <div className="flex items-center gap-4">
            {profile.photoURL ? (
              <img
                src={profile.photoURL}
                alt={profile.displayName}
                referrerPolicy="no-referrer"
                className="w-16 h-16 rounded-2xl object-cover border border-[#101E32]/15"
              />
            ) : (
              <div className="w-16 h-16 rounded-2xl bg-[#101E32] text-[#B8F36A] flex items-center justify-center font-display text-2xl font-bold">
                {profile.displayName.charAt(0).toUpperCase()}
              </div>
            )}
            <div>
              <h2 className="font-display text-xl font-bold">{profile.displayName}</h2>
              <p className="text-xs text-[#29394B] dark:text-[#B6C2CF]">
                {profile.email || 'Local Workspace Session'} · {profile.role === 'admin' ? 'Owner Admin' : 'Student'} · {profile.cefrLevel}
              </p>
            </div>
          </div>

          <form onSubmit={handleSaveDetails} className="space-y-4 pt-2 border-t border-[#101E32]/10 dark:border-[#F8F7F0]/10">
            <div>
              <label htmlFor="profile-name" className="block text-xs font-medium mb-1">
                Display Name
              </label>
              <input
                id="profile-name"
                type="text"
                required
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#101E32]/15 dark:border-[#F8F7F0]/15 bg-[#F8F7F0] dark:bg-[#101E32] text-sm"
              />
            </div>

            <div>
              <label htmlFor="profile-avatar" className="block text-xs font-medium mb-1">
                Profile Picture URL (optional)
              </label>
              <input
                id="profile-avatar"
                type="url"
                value={photoURL}
                onChange={(e) => setPhotoURL(e.target.value)}
                placeholder="https://..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#101E32]/15 dark:border-[#F8F7F0]/15 bg-[#F8F7F0] dark:bg-[#101E32] text-sm"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-[#B8F36A] text-[#101E32] text-xs font-semibold hover:brightness-95 transition"
              >
                Save Profile
              </button>
              {isFirebaseUser ? (
                <button
                  type="button"
                  onClick={onSignOut}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#101E32]/15 dark:border-[#F8F7F0]/15 text-xs font-semibold"
                >
                  <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                  Sign Out
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onOpenAuth}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#101E32]/15 dark:border-[#F8F7F0]/15 text-xs font-semibold"
                >
                  <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
                  Sign In to Sync Cloud
                </button>
              )}
            </div>
            {savedNotice && <p className="text-xs text-[#39B9A7] font-medium">{savedNotice}</p>}
          </form>
        </div>

        {/* Settings & Membership */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-white dark:bg-[#182940] border border-[#101E32]/10 dark:border-[#F8F7F0]/10 rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-lg font-bold">Preferences</h2>

            <div className="flex items-center justify-between py-2 border-b border-[#101E32]/10 dark:border-[#F8F7F0]/10">
              <div className="flex items-center gap-3">
                {isDark ? <Moon className="w-4 h-4 text-[#B8F36A]" /> : <Sun className="w-4 h-4 text-[#39B9A7]" />}
                <div>
                  <p className="text-sm font-medium">Theme Appearance</p>
                  <p className="text-xs text-[#29394B] dark:text-[#B6C2CF]">
                    {isDark ? 'Midnight Navy Dark Mode' : 'Soft Ivory Light Mode'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onToggleTheme}
                className="px-3.5 py-2 rounded-xl border border-[#101E32]/15 dark:border-[#F8F7F0]/15 text-xs font-semibold"
              >
                Switch to {isDark ? 'Light' : 'Dark'}
              </button>
            </div>

            <div className="flex items-center justify-between py-2">
              <div className="flex items-center gap-3">
                <Bell className="w-4 h-4 text-[#39B9A7]" />
                <div>
                  <p className="text-sm font-medium">Daily Study Notifications</p>
                  <p className="text-xs text-[#29394B] dark:text-[#B6C2CF]">
                    {profile.notificationsEnabled ? 'Active daily reminders' : 'Disabled'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleToggleNotifications}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold ${
                  profile.notificationsEnabled
                    ? 'bg-[#39B9A7] text-[#101E32]'
                    : 'border border-[#101E32]/15 dark:border-[#F8F7F0]/15'
                }`}
              >
                {profile.notificationsEnabled ? 'Enabled' : 'Enable'}
              </button>
            </div>
            {notifStatus && <p className="text-xs text-[#39B9A7]">{notifStatus}</p>}
          </div>

          <div className="bg-[#101E32] text-[#F8F7F0] border border-[#29394B] rounded-2xl p-6 space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-[#B8F36A]">Membership Plan</p>
              <UserIcon className="w-4 h-4 text-[#39B9A7]" aria-hidden="true" />
            </div>
            <h3 className="font-display text-xl font-bold">
              {profile.membershipTier === 'pro' ? 'LINGORA Pro Active' : 'Free Membership'}
            </h3>
            <p className="text-xs text-[#C8D3DF]">
              {profile.membershipTier === 'pro'
                ? `Billing: ${profile.subscriptionCycle} (${profile.subscriptionStatus}). Full A1–C2 & certificate access enabled.`
                : 'Upgrade to Pro for B2–C2 tracks, downloadable materials, and verified certificates.'}
            </p>
            <button
              type="button"
              onClick={onOpenProModal}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#B8F36A] text-[#101E32] text-xs font-semibold hover:brightness-95 transition"
            >
              <Award className="w-4 h-4" aria-hidden="true" />
              {profile.membershipTier === 'pro' ? 'Manage Subscription' : 'Upgrade to Pro'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
