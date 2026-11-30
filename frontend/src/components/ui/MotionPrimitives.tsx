import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  animate,
  motion,
  useReducedMotion,
  type HTMLMotionProps,
} from 'framer-motion';
import {
  pageTransitionVariants,
  staggerContainerVariants,
  staggerItemVariants,
  TRANSITION_STANDARD,
} from '../../utils/motion';

export function PageTransition({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      variants={pageTransitionVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function FadeInStagger({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      variants={staggerContainerVariants}
      initial="hidden"
      animate="visible"
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <motion.div variants={staggerItemVariants} className={className}>
      {children}
    </motion.div>
  );
}

interface SmoothCardProps extends HTMLMotionProps<'div'> {
  children: ReactNode;
  interactive?: boolean;
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

const PADDING_MAP = {
  none: '',
  sm: 'p-4',
  md: 'p-5 sm:p-6',
  lg: 'p-6 sm:p-8',
};

export function SmoothCard({
  children,
  interactive = false,
  padding = 'md',
  className = '',
  ...props
}: SmoothCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={TRANSITION_STANDARD}
      whileHover={interactive ? { y: -2 } : undefined}
      className={`fintech-surface rounded-2xl border border-slate-200/80 transition-[border-color,box-shadow] duration-200 ${
        interactive ? 'hover:border-brand-600/40 hover:shadow-fintech-lg' : ''
      } ${PADDING_MAP[padding]} ${className}`}
      {...props}
    >
      {children}
    </motion.div>
  );
}

interface AnimatedCounterProps {
  value: number;
  formatter?: (val: number) => string;
  duration?: number;
  className?: string;
}

export function AnimatedCounter({
  value,
  formatter = (v) => String(Math.round(v)),
  duration = 0.65,
  className = '',
}: AnimatedCounterProps) {
  const prefersReducedMotion = useReducedMotion();
  const initialVal = prefersReducedMotion ? value : 0;
  const [displayValue, setDisplayValue] = useState(initialVal);
  const currentValRef = useRef(initialVal);

  useEffect(() => {
    if (prefersReducedMotion) {
      currentValRef.current = value;
      setDisplayValue(value);
      return;
    }

    const from = currentValRef.current;
    const controls = animate(from, value, {
      duration,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => {
        currentValRef.current = latest;
        setDisplayValue(latest);
      },
      onComplete: () => {
        currentValRef.current = value;
        setDisplayValue(value);
      },
    });

    return () => {
      controls.stop();
    };
  }, [value, duration, prefersReducedMotion]);

  return (
    <span className={`tabular-nums ${className}`}>
      {formatter(Math.round(displayValue))}
    </span>
  );
}

export function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`skeleton-shimmer rounded-xl ${className}`} />;
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-6" aria-label="Đang tải bảng điều khiển">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-2">
          <Skeleton className="h-7 w-60" />
          <Skeleton className="h-4 w-44" />
        </div>
        <div className="flex gap-2.5">
          <Skeleton className="h-10 w-36" />
          <Skeleton className="h-10 w-40" />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 space-y-4">
          <Skeleton className="h-60 w-full rounded-2xl" />
          <div className="grid grid-cols-2 gap-3">
            <Skeleton className="h-16 rounded-2xl" />
            <Skeleton className="h-16 rounded-2xl" />
          </div>
        </div>
        <div className="lg:col-span-7 flex flex-col gap-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Skeleton className="h-20 rounded-2xl" />
            <Skeleton className="h-20 rounded-2xl" />
            <Skeleton className="h-20 rounded-2xl" />
          </div>
          <Skeleton className="h-80 rounded-2xl" />
        </div>
      </div>

      <Skeleton className="h-72 rounded-2xl" />
    </div>
  );
}

export function AccountSkeleton() {
  return (
    <div className="space-y-6" aria-label="Đang tải thông tin tài khoản">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-2">
          <Skeleton className="h-7 w-64" />
          <Skeleton className="h-4 w-72" />
        </div>
        <Skeleton className="h-10 w-40" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5">
          <Skeleton className="h-60 rounded-2xl" />
        </div>
        <div className="lg:col-span-7 space-y-6">
          <Skeleton className="h-64 rounded-2xl" />
          <Skeleton className="h-36 rounded-2xl" />
        </div>
      </div>
    </div>
  );
}

export function TableSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <div className="space-y-3 py-2" aria-label="Đang tải bảng dữ liệu">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-1">
            <Skeleton className="w-9 h-9 rounded-xl shrink-0" />
            <div className="space-y-1.5 flex-1">
              <Skeleton className="h-4 w-48 max-w-full" />
              <Skeleton className="h-3 w-24" />
            </div>
          </div>
          <Skeleton className="h-4 w-28 hidden sm:block" />
          <Skeleton className="h-6 w-20 rounded-full hidden md:block" />
          <Skeleton className="h-4 w-24" />
        </div>
      ))}
    </div>
  );
}
