import { useState } from 'react';
import { Download, KeyRound, Moon, Sun, User as UserIcon } from 'lucide-react';
import { api } from '../api/client';
import { Avatar } from '../components/ui/Avatar';
import { Button } from '../components/ui/Button';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { PROJECT_COLORS } from '../utils/constants';
import { cn } from '../utils/format';

export function SettingsPage() {
  const { user, setUser } = useAuth();
  const { theme, setTheme } = useTheme();
  const { toast } = useToast();

  const [name, setName] = useState(user?.name ?? '');
  const [title, setTitle] = useState(user?.title ?? '');
  const [avatarColor, setAvatarColor] = useState(user?.avatarColor ?? '#6366f1');
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [savingPwd, setSavingPwd] = useState(false);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await api.updateProfile({ name, title, avatarColor });
      setUser(res.user);
      toast('Profile updated');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Failed to update profile', 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingPwd(true);
    try {
      await api.changePassword(currentPassword, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      toast('Password changed successfully');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Failed to change password', 'error');
    } finally {
      setSavingPwd(false);
    }
  };

  const handleExport = async () => {
    try {
      await api.downloadExport();
      toast('Workspace JSON export downloaded');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Export failed', 'error');
    }
  };

  return (
    <div className="p-4 lg:p-6 max-w-3xl mx-auto space-y-6">
      {/* Profile */}
      <form
        onSubmit={handleSaveProfile}
        className="glass-panel border border-border-subtle rounded-2xl p-6 space-y-5"
      >
        <div className="flex items-center gap-3">
          <UserIcon className="w-4 h-4 text-indigo-400" />
          <h3 className="text-sm font-semibold text-ink-primary">Profile Settings</h3>
        </div>

        <div className="flex items-center gap-4">
          <Avatar name={name || 'User'} color={avatarColor} size="lg" />
          <div className="flex flex-wrap gap-2">
            {PROJECT_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setAvatarColor(c)}
                style={{ backgroundColor: c }}
                className={cn(
                  'w-6 h-6 rounded-full',
                  avatarColor === c && 'ring-2 ring-white ring-offset-2 ring-offset-surface',
                )}
              />
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-ink-secondary mb-1">Full Name</label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-surface-elevated border border-border-subtle text-sm text-ink-primary"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-ink-secondary mb-1">Job Title</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-surface-elevated border border-border-subtle text-sm text-ink-primary"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <Button type="submit" size="sm" disabled={savingProfile}>
            {savingProfile ? 'Saving...' : 'Save Profile'}
          </Button>
        </div>
      </form>

      {/* Appearance */}
      <div className="glass-panel border border-border-subtle rounded-2xl p-6 space-y-4">
        <h3 className="text-sm font-semibold text-ink-primary">Appearance</h3>
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => setTheme('dark')}
            className={cn(
              'flex items-center gap-3 p-4 rounded-xl border text-sm font-medium transition-all',
              theme === 'dark'
                ? 'border-indigo-500 bg-indigo-500/10 text-indigo-300'
                : 'border-border-subtle bg-surface-elevated text-ink-secondary',
            )}
          >
            <Moon className="w-4 h-4" />
            Dark Mode
          </button>
          <button
            onClick={() => setTheme('light')}
            className={cn(
              'flex items-center gap-3 p-4 rounded-xl border text-sm font-medium transition-all',
              theme === 'light'
                ? 'border-indigo-500 bg-indigo-500/10 text-indigo-600'
                : 'border-border-subtle bg-surface-elevated text-ink-secondary',
            )}
          >
            <Sun className="w-4 h-4" />
            Light Mode
          </button>
        </div>
      </div>

      {/* Password */}
      <form
        onSubmit={handleChangePassword}
        className="glass-panel border border-border-subtle rounded-2xl p-6 space-y-4"
      >
        <div className="flex items-center gap-2">
          <KeyRound className="w-4 h-4 text-amber-400" />
          <h3 className="text-sm font-semibold text-ink-primary">Security &amp; Password</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input
            required
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            placeholder="Current password"
            className="w-full px-3 py-2 rounded-lg bg-surface-elevated border border-border-subtle text-sm text-ink-primary"
          />
          <input
            required
            minLength={6}
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="New password (min 6 chars)"
            className="w-full px-3 py-2 rounded-lg bg-surface-elevated border border-border-subtle text-sm text-ink-primary"
          />
        </div>
        <div className="flex justify-end">
          <Button type="submit" variant="secondary" size="sm" disabled={savingPwd}>
            {savingPwd ? 'Updating...' : 'Update Password'}
          </Button>
        </div>
      </form>

      {/* Export */}
      <div className="glass-panel border border-border-subtle rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-semibold text-ink-primary">Export Workspace Data</h3>
          <p className="text-xs text-ink-muted mt-0.5">
            Download all projects, sprints, tasks, and users as a structured JSON backup.
          </p>
        </div>
        <Button variant="secondary" size="sm" onClick={handleExport}>
          <Download className="w-3.5 h-3.5" />
          Export JSON
        </Button>
      </div>
    </div>
  );
}
