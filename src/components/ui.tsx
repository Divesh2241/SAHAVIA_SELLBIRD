import React from 'react';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'success';
  size?: 'sm' | 'md' | 'lg' | 'icon';
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', type = 'button', ...props }, ref) => {
    const variants: Record<NonNullable<ButtonProps['variant']>, string> = {
      primary: 'bg-copper text-white hover:bg-copper-600',
      secondary: 'bg-ink text-stonebg-50 hover:bg-ink-700',
      success: 'bg-verdigris text-white hover:bg-[#18543A]',
      outline: 'border border-stonebg-400 bg-surface text-foreground hover:bg-surface-muted hover:border-ink/40',
      ghost: 'text-foreground/75 hover:bg-surface-muted hover:text-foreground',
      danger: 'bg-oxide text-white hover:bg-[#8E2823]',
    };
    const sizes: Record<NonNullable<ButtonProps['size']>, string> = {
      sm: 'h-8 px-3.5 text-[12.5px] gap-1.5 rounded-[3px]',
      md: 'h-9 px-4 text-[13px] gap-2 rounded-[3px]',
      lg: 'h-11 px-6 text-[13.5px] gap-2.5 rounded-[3px]',
      icon: 'h-9 w-9 p-0 rounded-[3px]',
    };
    return (
      <button
        ref={ref}
        type={type}
        className={cn(
          'inline-flex items-center justify-center font-medium tracking-[-0.005em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 disabled:opacity-50 disabled:pointer-events-none whitespace-nowrap',
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      />
    );
  }
);
Button.displayName = 'Button';

export const Card: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ className, ...props }) => (
  <div
    className={cn('rounded-[4px] border border-border bg-surface text-foreground min-w-0 max-w-full', className)}
    {...props}
  />
);

export const CardHeader: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ className, ...props }) => (
  <div
    className={cn(
      'px-4 sm:px-5 py-3.5 sm:py-4 border-b border-border flex flex-wrap items-center justify-between gap-2.5 sm:gap-3 min-w-0',
      className
    )}
    {...props}
  />
);

export const CardTitle: React.FC<React.HTMLAttributes<HTMLHeadingElement>> = ({ className, ...props }) => (
  <h3 className={cn('text-[14.5px] font-semibold tracking-[-0.02em] text-foreground font-display min-w-0', className)} {...props} />
);

export const CardContent: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ className, ...props }) => (
  <div className={cn('p-4 sm:p-5 min-w-0', className)} {...props} />
);

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: 'neutral' | 'ink' | 'copper' | 'success' | 'warning' | 'danger';
}

export const Badge: React.FC<BadgeProps> = ({ className, tone = 'neutral', ...props }) => {
  const tones: Record<NonNullable<BadgeProps['tone']>, string> = {
    neutral: 'bg-surface-muted text-foreground/75 border-border',
    ink: 'bg-ink-50 text-ink border-ink-200',
    copper: 'bg-copper-50 text-copper-700 border-copper-200',
    success: 'bg-verdigris-50 text-verdigris border-[#C4DDD0]',
    warning: 'bg-[#FBF3E6] text-[#9A5D12] border-[#E7CEAA]',
    danger: 'bg-oxide-50 text-oxide border-[#E4BFBC]',
  };
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium rounded-[2px] border whitespace-nowrap tracking-[0.01em]',
        tones[tone],
        className
      )}
      {...props}
    />
  );
};

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        'flex h-9 w-full rounded-[3px] border border-input bg-surface px-3 py-1.5 text-[13.5px] text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-copper focus-visible:border-copper disabled:opacity-50 transition-colors',
        className
      )}
      {...props}
    />
  )
);
Input.displayName = 'Input';

export const Select = React.forwardRef<HTMLSelectElement, React.SelectHTMLAttributes<HTMLSelectElement>>(
  ({ className, ...props }, ref) => (
    <select
      ref={ref}
      className={cn(
        'flex h-9 w-full rounded-[3px] border border-input bg-surface px-3 py-1.5 text-[13.5px] text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-copper focus-visible:border-copper disabled:opacity-50 transition-colors',
        className
      )}
      {...props}
    />
  )
);
Select.displayName = 'Select';

export const Textarea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(
  ({ className, ...props }, ref) => (
    <textarea
      ref={ref}
      className={cn(
        'flex min-h-[88px] w-full rounded-[3px] border border-input bg-surface px-3 py-2 text-[13.5px] text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-copper focus-visible:border-copper disabled:opacity-50 transition-colors',
        className
      )}
      {...props}
    />
  )
);
Textarea.displayName = 'Textarea';

export const Label: React.FC<React.LabelHTMLAttributes<HTMLLabelElement>> = ({ className, ...props }) => (
  <label className={cn('text-[12px] font-medium text-foreground/85 block mb-1.5', className)} {...props} />
);

export const Modal: React.FC<{
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  maxWidth?: string;
  footer?: React.ReactNode;
}> = ({ open, onClose, title, subtitle, children, maxWidth = 'max-w-xl', footer }) => {
  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-ink-950/60 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div
        className={cn(
          'w-full rounded-[4px] border border-border bg-surface shadow-elevated flex flex-col max-h-[90vh] overflow-hidden',
          maxWidth
        )}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-4 sm:px-6 py-3.5 sm:py-4 border-b border-border flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-[16px] sm:text-[17px] font-semibold text-foreground font-display leading-tight tracking-[-0.025em]">
              {title}
            </h2>
            {subtitle && <p className="text-[12px] sm:text-[12.5px] text-muted-foreground mt-0.5">{subtitle}</p>}
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-[3px] text-muted-foreground hover:bg-surface-muted hover:text-foreground transition-colors shrink-0"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 min-w-0">{children}</div>
        {footer && (
          <div className="px-4 sm:px-6 py-3 border-t border-border bg-surface-muted/45 flex flex-wrap items-center justify-end gap-2">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};

export const Tabs: React.FC<{
  tabs: { key: string; label: string; count?: number }[];
  active: string;
  onChange: (key: string) => void;
  className?: string;
}> = ({ tabs, active, onChange, className }) => (
  <div
    className={cn(
      'inline-flex items-center gap-0.5 p-1 rounded-[3px] bg-surface-muted border border-border overflow-x-auto max-w-full w-fit',
      className
    )}
  >
    {tabs.map((tab) => {
      const isActive = tab.key === active;
      return (
        <button
          key={tab.key}
          type="button"
          onClick={() => onChange(tab.key)}
          className={cn(
            'px-3.5 py-1.5 text-[12.5px] font-medium rounded-[2px] transition-colors whitespace-nowrap inline-flex items-center gap-1.5',
            isActive ? 'bg-ink text-white' : 'text-muted-foreground hover:text-foreground hover:bg-surface/60'
          )}
        >
          <span>{tab.label}</span>
          {typeof tab.count === 'number' && (
            <span
              className={cn(
                'px-1.5 py-0.2 text-[10.5px] rounded-[2px] tabular-nums',
                isActive ? 'bg-white/20 text-white' : 'bg-background text-muted-foreground'
              )}
            >
              {tab.count}
            </span>
          )}
        </button>
      );
    })}
  </div>
);

export const LedgerTooltip: React.FC<{
  active?: boolean;
  payload?: { name?: string; value?: number; color?: string }[];
  label?: string;
  format?: 'inr' | 'pct' | 'count';
}> = ({ active, payload, label, format = 'count' }) => {
  if (!active || !payload?.length) return null;
  const fmt = (v: number) => {
    if (format === 'inr') return `₹${v}k`;
    if (format === 'pct') return `${v}%`;
    return String(v);
  };
  return (
    <div
      className="rounded-[3px] border border-stonebg-400 px-3.5 py-2.5 shadow-elevated text-xs bg-white"
      style={{ opacity: 1 }}
    >
      {label && (
        <div className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-muted-foreground mb-1.5 pb-1 border-b border-border">
          {label}
        </div>
      )}
      <div className="space-y-1.5">
        {payload.map((entry, idx) => (
          <div key={idx} className="flex items-center justify-between gap-5">
            <span className="flex items-center gap-2 text-foreground/80 font-medium">
              <span className="h-2 w-2 shrink-0" style={{ backgroundColor: entry.color || '#181817' }} />
              {entry.name}
            </span>
            <span className="font-semibold text-foreground tabular-nums">{fmt(Number(entry.value ?? 0))}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
