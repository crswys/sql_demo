import { useState, type MouseEvent } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'framer-motion';
import { Check, Copy, Wifi } from 'lucide-react';
import { formatAccountSpaced, formatVnd } from '../../utils/format';
import { TRANSITION_FAST } from '../../utils/motion';
import { AnimatedCounter } from '../ui/MotionPrimitives';

interface VirtualCardProps {
  holderName: string;
  accountNumber: string;
  balance: number;
  maskedNumber?: string;
  expiry?: string;
}

export function VirtualCard({
  holderName,
  accountNumber,
  balance,
  maskedNumber,
  expiry = '11/29',
}: VirtualCardProps) {
  const [copied, setCopied] = useState(false);
  const prefersReducedMotion = useReducedMotion();
  const displayCard =
    maskedNumber ?? `9704 •••• •••• ${accountNumber.slice(-4)}`;

  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const rotateX = useSpring(rawRotateX, { stiffness: 260, damping: 24 });
  const rotateY = useSpring(rawRotateY, { stiffness: 260, damping: 24 });

  const handleMouseMove = (event: MouseEvent<HTMLDivElement>) => {
    if (prefersReducedMotion) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width - 0.5;
    const py = (event.clientY - rect.top) / rect.height - 0.5;
    rawRotateX.set(-py * 7);
    rawRotateY.set(px * 8);
  };

  const handleMouseLeave = () => {
    rawRotateX.set(0);
    rawRotateY.set(0);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(accountNumber);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard fallback ignored cleanly
    }
  };

  return (
    <div style={{ perspective: 1000 }}>
      <motion.div
        style={prefersReducedMotion ? undefined : { rotateX, rotateY }}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-navy-950 via-[#0E2954] to-brand-700 text-white p-6 shadow-[0_18px_38px_-12px_rgba(11,31,58,0.5)] ring-1 ring-inset ring-white/15 will-change-transform"
      >
        {/* Subtle geometric mesh grid */}
        <svg
          className="absolute inset-0 w-full h-full opacity-[0.08] pointer-events-none"
          aria-hidden="true"
        >
          <defs>
            <pattern
              id="nt-card-grid"
              width="24"
              height="24"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 24 0 L 0 0 0 24"
                fill="none"
                stroke="white"
                strokeWidth="0.75"
              />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#nt-card-grid)" />
        </svg>

        {/* Ambient radial accents */}
        <div className="absolute -right-14 -top-14 w-52 h-52 rounded-full bg-blue-400/20 blur-2xl pointer-events-none" />
        <div className="absolute -left-12 -bottom-16 w-48 h-48 rounded-full bg-indigo-500/20 blur-2xl pointer-events-none" />

        {/* Subtle sheen sweep on hover */}
        <div className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-out bg-gradient-to-r from-transparent via-white/10 to-transparent skew-x-[-18deg]" />

        <div className="relative flex items-start justify-between mb-6">
          <div>
            <p className="text-[11px] uppercase tracking-[0.18em] text-blue-200/90 font-semibold">
              NovaTrust Platinum Demo
            </p>
            <p className="text-xs text-slate-300/90 mt-0.5">
              Tài khoản thanh toán VND
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <Wifi className="w-5 h-5 text-blue-200/80 rotate-90" />
            <div className="w-10 h-7 rounded-md bg-gradient-to-br from-amber-200 via-amber-300 to-amber-500/90 shadow-inner flex items-center justify-center ring-1 ring-amber-100/50">
              <div className="w-6 h-4 border border-amber-800/35 rounded-[3px] grid grid-cols-2 gap-px p-[1px]">
                <span className="border-r border-amber-800/25" />
              </div>
            </div>
          </div>
        </div>

        <div className="relative mb-6">
          <p className="text-xs text-blue-100/80 mb-1">Số dư khả dụng</p>
          <p className="text-2xl sm:text-3xl font-bold tracking-tight tabular-nums">
            <AnimatedCounter value={balance} formatter={formatVnd} />
          </p>
        </div>

        <div className="relative flex flex-wrap items-end justify-between gap-4 pt-4 border-t border-white/15">
          <div>
            <p className="text-[10px] uppercase tracking-wider text-blue-200/75">
              Số thẻ ảo
            </p>
            <p className="font-mono text-sm tracking-wider mt-0.5 tabular-nums">
              {displayCard}
            </p>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-wider text-blue-200/75">
              Chủ tài khoản
            </p>
            <p className="text-xs font-semibold tracking-wide mt-0.5 uppercase">
              {holderName}
            </p>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-wider text-blue-200/75">
              Hiệu lực
            </p>
            <p className="font-mono text-xs mt-0.5 tabular-nums">{expiry}</p>
          </div>
        </div>

        <div className="relative mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-xs gap-2">
          <span className="text-blue-100/85 font-mono tabular-nums">
            STK: {formatAccountSpaced(accountNumber)}
          </span>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 active:scale-[0.97] text-white border border-white/10 transition-all duration-150"
          >
            <AnimatePresence mode="wait" initial={false}>
              {copied ? (
                <motion.span
                  key="copied"
                  initial={{ opacity: 0, y: 2 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -2 }}
                  transition={TRANSITION_FAST}
                  className="inline-flex items-center gap-1.5 text-emerald-300 font-medium"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Đã sao chép</span>
                </motion.span>
              ) : (
                <motion.span
                  key="copy"
                  initial={{ opacity: 0, y: 2 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -2 }}
                  transition={TRANSITION_FAST}
                  className="inline-flex items-center gap-1.5"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>Sao chép STK</span>
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        </div>
      </motion.div>
    </div>
  );
}
