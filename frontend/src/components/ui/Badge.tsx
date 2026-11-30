import type { ReactNode } from 'react';

type BadgeVariant = 'neutral' | 'success' | 'warning' | 'danger' | 'brand';

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  neutral: 'bg-slate-100/90 text-slate-700 border-slate-200/90',
  success: 'bg-emerald-50/90 text-emerald-700 border-emerald-200/90',
  warning: 'bg-amber-50/90 text-amber-700 border-amber-200/90',
  danger: 'bg-rose-50/90 text-rose-700 border-rose-200/90',
  brand: 'bg-brand-50 text-brand-700 border-brand-200/80',
};

export function Badge({
  children,
  variant = 'neutral',
  className = '',
}: {
  children: ReactNode;
  variant?: BadgeVariant;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border shadow-[0_1px_1px_rgba(15,23,42,0.03)] ${VARIANT_CLASSES[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
