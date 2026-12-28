import { cn, getInitials } from '../../utils/format';

interface AvatarProps {
  name: string;
  color?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES = {
  xs: 'w-5 h-5 text-[9px]',
  sm: 'w-6 h-6 text-[10px]',
  md: 'w-8 h-8 text-xs',
  lg: 'w-11 h-11 text-sm',
};

export function Avatar({ name, color = '#6366f1', size = 'sm', className }: AvatarProps) {
  return (
    <span
      title={name}
      style={{ backgroundColor: color }}
      className={cn(
        'inline-flex items-center justify-center rounded-full font-semibold text-white shrink-0 select-none ring-2 ring-surface',
        SIZE_CLASSES[size],
        className,
      )}
    >
      {getInitials(name)}
    </span>
  );
}
