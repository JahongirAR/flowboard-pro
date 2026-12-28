import React from 'react';
import { cn } from '../../utils/format';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
}

export function Button({
  variant = 'primary',
  size = 'md',
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-indigo-500/50',
        variant === 'primary' &&
          'bg-indigo-600 hover:bg-indigo-500 text-white shadow-sm shadow-indigo-600/25',
        variant === 'secondary' &&
          'bg-surface-elevated hover:bg-surface-muted text-ink-primary border border-border-subtle',
        variant === 'ghost' && 'hover:bg-surface-elevated text-ink-secondary hover:text-ink-primary',
        variant === 'danger' &&
          'bg-rose-600/15 hover:bg-rose-600/25 text-rose-500 border border-rose-500/25',
        size === 'sm' && 'px-2.5 py-1.5 text-xs',
        size === 'md' && 'px-3.5 py-2 text-sm',
        size === 'lg' && 'px-5 py-2.5 text-sm',
        className,
      )}
    >
      {children}
    </button>
  );
}
