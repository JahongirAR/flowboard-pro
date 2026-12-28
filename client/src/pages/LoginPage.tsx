import { useState } from 'react';
import { ArrowRight, CheckCircle2, Layers, ShieldCheck, Sparkles, Zap } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Button } from '../components/ui/Button';

export function LoginPage() {
  const { login, register } = useAuth();
  const { toast } = useToast();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [title, setTitle] = useState('');
  const [email, setEmail] = useState('demo@flowboard.dev');
  const [password, setPassword] = useState('Demo1234!');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login(email, password);
        toast('Welcome back to FlowBoard Pro!');
      } else {
        await register({ name, email, password, title: title || undefined });
        toast('Account created successfully!');
      }
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Authentication failed', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = async () => {
    setSubmitting(true);
    try {
      await login('demo@flowboard.dev', 'Demo1234!');
      toast('Signed in with demo workspace!');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Demo login failed', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-surface">
      {/* Left: Brand Hero */}
      <div className="hidden lg:flex flex-col justify-between p-12 relative overflow-hidden bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-950 text-white">
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 -left-20 w-80 h-80 bg-cyan-500/15 rounded-full blur-3xl pointer-events-none" />

        <div className="relative flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-400 flex items-center justify-center shadow-lg shadow-indigo-500/30">
            <Zap className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="font-bold text-lg tracking-tight">FlowBoard Pro</div>
            <div className="text-xs text-indigo-200/70">Agile Engineering Platform</div>
          </div>
        </div>

        <div className="relative space-y-6 max-w-md">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-medium text-indigo-200">
            <Sparkles className="w-3.5 h-3.5" />
            Full-Stack TypeScript · SQLite · React
          </div>
          <h1 className="text-4xl font-extrabold leading-tight tracking-tight">
            Ship software faster with crystal-clear workflows.
          </h1>
          <p className="text-slate-300 text-sm leading-relaxed">
            Plan sprints, drag tasks across Kanban boards, monitor velocity charts, and collaborate
            with your engineering team from a single unified workspace.
          </p>

          <div className="space-y-3 pt-2">
            {[
              { icon: Layers, text: 'Multi-project Kanban boards & Sprint lifecycle management' },
              { icon: CheckCircle2, text: 'Subtask checklists, comments & Ctrl+K instant search' },
              { icon: ShieldCheck, text: 'Salted scrypt auth, HMAC JWT tokens & persistent SQLite' },
            ].map((item) => (
              <div key={item.text} className="flex items-center gap-3 text-sm text-slate-200">
                <item.icon className="w-4 h-4 text-cyan-400 shrink-0" />
                <span>{item.text}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="relative text-xs text-slate-400">
          Built for WebStorm &amp; modern engineering teams · FlowBoard Pro v1.0
        </div>
      </div>

      {/* Right: Form */}
      <div className="flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md space-y-7">
          <div className="lg:hidden flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-500 flex items-center justify-center">
              <Zap className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-lg text-ink-primary">FlowBoard Pro</span>
          </div>

          <div>
            <h2 className="text-2xl font-bold text-ink-primary tracking-tight">
              {mode === 'login' ? 'Sign in to your workspace' : 'Create your account'}
            </h2>
            <p className="text-sm text-ink-muted mt-1">
              {mode === 'login'
                ? 'Use the demo account below or sign in with your credentials.'
                : 'Join the workspace and start collaborating immediately.'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <>
                <div>
                  <label className="block text-xs font-medium text-ink-secondary mb-1.5">
                    Full Name
                  </label>
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Azizbek Toshpulatov"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-surface-elevated border border-border-subtle text-sm text-ink-primary focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-ink-secondary mb-1.5">
                    Job Title
                  </label>
                  <input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Frontend Developer"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-surface-elevated border border-border-subtle text-sm text-ink-primary focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-medium text-ink-secondary mb-1.5">Email</label>
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                className="w-full px-3.5 py-2.5 rounded-xl bg-surface-elevated border border-border-subtle text-sm text-ink-primary focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-ink-secondary mb-1.5">Password</label>
              <input
                required
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 rounded-xl bg-surface-elevated border border-border-subtle text-sm text-ink-primary focus:outline-none focus:border-indigo-500"
              />
            </div>

            <Button type="submit" size="lg" className="w-full" disabled={submitting}>
              {submitting ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
              <ArrowRight className="w-4 h-4" />
            </Button>
          </form>

          {mode === 'login' && (
            <div className="p-4 rounded-xl bg-indigo-500/8 border border-indigo-500/20 flex items-center justify-between gap-3">
              <div className="text-xs">
                <div className="font-semibold text-indigo-500 dark:text-indigo-300">
                  Instant Demo Access
                </div>
                <div className="text-ink-muted font-mono text-[11px]">
                  demo@flowboard.dev / Demo1234!
                </div>
              </div>
              <Button variant="secondary" size="sm" onClick={handleDemoLogin} disabled={submitting}>
                Try Demo
              </Button>
            </div>
          )}

          <div className="text-center text-xs text-ink-muted">
            {mode === 'login' ? "Don't have an account?" : 'Already have an account?'}{' '}
            <button
              type="button"
              onClick={() => {
                setMode(mode === 'login' ? 'register' : 'login');
                if (mode === 'login') {
                  setEmail('');
                  setPassword('');
                } else {
                  setEmail('demo@flowboard.dev');
                  setPassword('Demo1234!');
                }
              }}
              className="font-semibold text-indigo-500 hover:text-indigo-400"
            >
              {mode === 'login' ? 'Create one' : 'Sign in'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
