import { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Coffee,
  Layers,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export function LoginPage() {
  const { login, register } = useAuth();
  const { toast } = useToast();
  const demoAccessEnabled = import.meta.env.DEV;
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [title, setTitle] = useState('');
  const [email, setEmail] = useState(demoAccessEnabled ? 'demo@flowboard.dev' : '');
  const [password, setPassword] = useState(demoAccessEnabled ? 'Demo1234!' : '');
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
      toast('Signed in with Java Spring Boot demo workspace!');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Demo login failed', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2">
      {/* Left: Aurora Hero */}
      <div className="hidden lg:flex flex-col justify-between p-12 relative overflow-hidden bg-[#07090f] text-white border-r border-white/10">
        <div className="absolute -top-24 -right-24 w-[28rem] h-[28rem] bg-violet-600/30 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-10 -left-20 w-[26rem] h-[26rem] bg-cyan-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-1/2 left-1/3 w-72 h-72 bg-emerald-500/12 rounded-full blur-3xl pointer-events-none" />

        <div className="relative flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-violet-600 via-indigo-500 to-cyan-400 flex items-center justify-center shadow-lg shadow-violet-600/40 ring-1 ring-white/25">
            <Zap className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="font-extrabold text-xl tracking-tight">
              FlowBoard <span className="text-gradient-aurora">Pro</span>
            </div>
            <div className="text-xs text-slate-400">Aurora Agile Platform · v2.0</div>
          </div>
        </div>

        <div className="relative space-y-6 max-w-lg">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/8 border border-violet-400/25 text-xs font-semibold text-violet-200 backdrop-blur-md">
            <Sparkles className="w-3.5 h-3.5 text-cyan-300" />
            Java 21 · Spring Boot 3 · React 18 · Aurora UI
          </div>
          <h1 className="text-5xl font-extrabold leading-[1.08] tracking-tight">
            Build faster with <span className="text-gradient-aurora">stunning clarity.</span>
          </h1>
          <p className="text-slate-300 text-sm leading-relaxed">
            Enterprise-grade Agile workspace powered by a clean Java Spring Boot REST API and a
            fluid, high-contrast Aurora React frontend designed for WebStorm &amp; IntelliJ teams.
          </p>

          <div className="grid grid-cols-1 gap-3 pt-2">
            {[
              {
                icon: Coffee,
                title: 'Java 21 + Spring Boot 3.2',
                desc: 'Clean JPA persistence with H2 database & JUnit MockMvc tests',
                color: 'text-amber-300 bg-amber-500/15',
              },
              {
                icon: Layers,
                title: 'Kanban, Sprints & Velocity',
                desc: 'Drag-and-drop boards, WIP limits, subtasks & gradient charts',
                color: 'text-cyan-300 bg-cyan-500/15',
              },
              {
                icon: ShieldCheck,
                title: 'PBKDF2 & HMAC-SHA256 JWT',
                desc: 'Stateless Bearer security with salted password hashing',
                color: 'text-emerald-300 bg-emerald-500/15',
              },
            ].map((item) => (
              <div
                key={item.title}
                className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-white/[0.04] border border-white/10 backdrop-blur-md"
              >
                <div className={`p-2.5 rounded-xl ${item.color} shrink-0`}>
                  <item.icon className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-sm font-semibold text-white">{item.title}</div>
                  <div className="text-xs text-slate-400">{item.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="relative flex items-center gap-2 text-xs text-slate-400">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
          Separate <code className="text-violet-300">FlowBoardFrontend/</code> &amp;{' '}
          <code className="text-cyan-300">FlowBoardBackend/</code> (Java) architecture
        </div>
      </div>

      {/* Right: Auth Card */}
      <div className="flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md aurora-card rounded-3xl p-8 space-y-6">
          <div className="lg:hidden flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-600 to-cyan-400 flex items-center justify-center">
              <Zap className="w-4 h-4 text-white" />
            </div>
            <span className="font-extrabold text-lg text-ink-primary">
              FlowBoard <span className="text-gradient-aurora">Pro</span>
            </span>
          </div>

          <div>
            <h2 className="text-2xl font-extrabold text-ink-primary tracking-tight">
              {mode === 'login' ? 'Welcome back' : 'Create your account'}
            </h2>
            <p className="text-sm text-ink-muted mt-1">
              {mode === 'login'
                ? 'Sign in to access your projects, sprints, and boards.'
                : 'Start collaborating with your team in seconds.'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-ink-secondary mb-1.5">
                    Full Name
                  </label>
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Azizbek Toshpulatov"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-surface-elevated border border-border-subtle text-sm text-ink-primary focus:outline-none focus:border-violet-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-ink-secondary mb-1.5">
                    Job Title
                  </label>
                  <input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Java Developer"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-surface-elevated border border-border-subtle text-sm text-ink-primary focus:outline-none focus:border-violet-500"
                  />
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-semibold text-ink-secondary mb-1.5">Email</label>
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                className="w-full px-3.5 py-2.5 rounded-xl bg-surface-elevated border border-border-subtle text-sm text-ink-primary focus:outline-none focus:border-violet-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink-secondary mb-1.5">
                Password
              </label>
              <input
                required
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 rounded-xl bg-surface-elevated border border-border-subtle text-sm text-ink-primary focus:outline-none focus:border-violet-500"
              />
            </div>

            <Button type="submit" size="lg" className="w-full" disabled={submitting}>
              {submitting ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
              <ArrowRight className="w-4 h-4" />
            </Button>
          </form>

          {mode === 'login' && demoAccessEnabled && (
            <div className="p-4 rounded-2xl bg-gradient-to-r from-violet-500/12 via-indigo-500/10 to-cyan-500/12 border border-violet-500/25 flex items-center justify-between gap-3">
              <div className="text-xs">
                <div className="font-bold text-violet-600 dark:text-violet-300">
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
                  setEmail(demoAccessEnabled ? 'demo@flowboard.dev' : '');
                  setPassword(demoAccessEnabled ? 'Demo1234!' : '');
                }
              }}
              className="font-bold text-violet-500 hover:text-cyan-400 transition-colors"
            >
              {mode === 'login' ? 'Create one' : 'Sign in'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
