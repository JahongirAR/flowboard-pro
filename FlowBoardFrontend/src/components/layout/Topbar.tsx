import { Menu, Plus, Search } from 'lucide-react';
import { Button } from '../ui/Button';

interface TopbarProps {
  title: string;
  subtitle?: string;
  onOpenMobileMenu: () => void;
  onOpenSearch: () => void;
  onNewTask: () => void;
  actions?: React.ReactNode;
}

export function Topbar({
  title,
  subtitle,
  onOpenMobileMenu,
  onOpenSearch,
  onNewTask,
  actions,
}: TopbarProps) {
  return (
    <header className="h-16 px-4 lg:px-6 border-b border-border-subtle bg-surface/75 backdrop-blur-xl flex items-center justify-between gap-4 shrink-0">
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={onOpenMobileMenu}
          className="lg:hidden p-2 rounded-xl text-ink-secondary hover:bg-surface-elevated"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="min-w-0">
          <h1 className="text-base font-extrabold text-ink-primary truncate tracking-tight">
            {title}
          </h1>
          {subtitle && <p className="text-xs text-ink-muted truncate">{subtitle}</p>}
        </div>
      </div>

      <div className="flex items-center gap-2.5 shrink-0">
        <button
          onClick={onOpenSearch}
          className="hidden sm:flex items-center gap-2 px-3.5 py-2 rounded-xl bg-surface-elevated/90 border border-border-subtle hover:border-violet-500/40 text-xs text-ink-muted transition-all w-48 lg:w-64"
        >
          <Search className="w-3.5 h-3.5 text-violet-400" />
          <span className="flex-1 text-left">Search anything...</span>
          <kbd className="text-[10px] font-mono px-1.5 py-0.5 rounded-md bg-surface border border-border-subtle text-ink-secondary">
            Ctrl+K
          </kbd>
        </button>

        <button
          onClick={onOpenSearch}
          className="sm:hidden p-2 rounded-xl text-ink-secondary hover:bg-surface-elevated"
          aria-label="Search"
        >
          <Search className="w-4 h-4" />
        </button>

        {actions}

        <Button onClick={onNewTask} size="sm">
          <Plus className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">New Task</span>
        </Button>
      </div>
    </header>
  );
}
