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
    <header className="h-16 px-4 lg:px-6 border-b border-border-subtle bg-surface/80 backdrop-blur-md flex items-center justify-between gap-4 shrink-0">
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={onOpenMobileMenu}
          className="lg:hidden p-2 rounded-lg text-ink-secondary hover:bg-surface-elevated"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="min-w-0">
          <h1 className="text-base font-bold text-ink-primary truncate">{title}</h1>
          {subtitle && <p className="text-xs text-ink-muted truncate">{subtitle}</p>}
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <button
          onClick={onOpenSearch}
          className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-surface-elevated border border-border-subtle hover:border-border-strong text-xs text-ink-muted transition-colors w-48 lg:w-64"
        >
          <Search className="w-3.5 h-3.5" />
          <span className="flex-1 text-left">Search tasks...</span>
          <kbd className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-surface border border-border-subtle">
            Ctrl+K
          </kbd>
        </button>

        <button
          onClick={onOpenSearch}
          className="sm:hidden p-2 rounded-lg text-ink-secondary hover:bg-surface-elevated"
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
