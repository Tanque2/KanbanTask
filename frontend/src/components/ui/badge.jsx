import { cn } from '@/lib/utils';

const variants = {
  default: 'bg-accent text-foreground',

  ALTA: 'bg-red-100 text-red-800',
  MEDIA: 'bg-amber-100 text-amber-800',
  BAJA: 'bg-emerald-100 text-emerald-800',
  outline: 'border border-border text-muted-foreground',
};

export function Badge({ className, variant = 'default', ...props }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium',
        variants[variant] ?? variants.default,
        className,
      )}
      {...props}
    />
  );
}

export const PRIORITY_LABEL = { ALTA: 'Alta', MEDIA: 'Media', BAJA: 'Baja' };
