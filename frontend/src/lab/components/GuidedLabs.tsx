import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  FlaskConical,
  HelpCircle,
  Terminal,
} from 'lucide-react';
import type { ExecutionMode, ScenarioId } from '../engine/mockSqlEngine';
import { GUIDED_LABS } from '../data/guidedLabs';
import type { LabLessonProgressDTO } from '../types';
import { SPRING_SNAPPY, TRANSITION_FAST } from '../../utils/motion';

interface GuidedLabsProps {
  lessonProgress: LabLessonProgressDTO[];
  onOpenScenarioInSimulator: (scenario: ScenarioId, mode: ExecutionMode) => void;
  onSaveGuidedLabProgress: (
    labId: string,
    completed: boolean,
    quizScore: number
  ) => Promise<void>;
}

export function GuidedLabs({
  lessonProgress,
  onOpenScenarioInSimulator,
  onSaveGuidedLabProgress,
}: GuidedLabsProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<
    Record<string, number>
  >({});
  const [checkedMap, setCheckedMap] = useState<Record<string, boolean>>({});
  const [saving, setSaving] = useState(false);

  const lab = GUIDED_LABS[activeIndex];
  const progressMap = new Map(
    lessonProgress
      .filter((l) => l.lessonType === 'GUIDED_LAB')
      .map((l) => [l.lessonId, l])
  );
  const currentProgress = progressMap.get(lab.id);

  const chosenOption = selectedAnswers[lab.id];
  const isChecked = Boolean(checkedMap[lab.id]);
  const isAnswerCorrect = chosenOption === lab.checkQuestion.correctIndex;

  const handleCheckAnswer = async () => {
    setCheckedMap((prev) => ({ ...prev, [lab.id]: true }));
    const score = isAnswerCorrect ? 100 : 0;
    setSaving(true);
    try {
      await onSaveGuidedLabProgress(lab.id, isAnswerCorrect, score);
    } finally {
      setSaving(false);
    }
  };

  const handleNextLesson = async () => {
    setSaving(true);
    try {
      await onSaveGuidedLabProgress(
        lab.id,
        true,
        currentProgress?.quizScore ? currentProgress.quizScore : isAnswerCorrect ? 100 : 80
      );
      if (activeIndex < GUIDED_LABS.length - 1) {
        setActiveIndex((prev) => prev + 1);
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <div className="lg:col-span-4 space-y-2.5">
        <div className="cyber-surface border border-slate-800/90 rounded-2xl p-4">
          <h2 className="text-sm font-bold text-white flex items-center gap-2 mb-3">
            <FlaskConical className="w-4 h-4 text-emerald-400" />
            <span>Guided Practice Labs (6 Bài Tuần tự)</span>
          </h2>
          <div className="space-y-2">
            {GUIDED_LABS.map((item, idx) => {
              const p = progressMap.get(item.id);
              const isActive = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className={`relative w-full text-left p-3 rounded-xl border transition-colors ${
                    isActive
                      ? 'border-emerald-400/50 text-white'
                      : 'bg-[#050810] border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="guided-lab-pill"
                      transition={SPRING_SNAPPY}
                      className="absolute inset-0 rounded-xl bg-emerald-500/15 border border-emerald-500/40"
                    />
                  )}
                  <div className="relative z-10 flex items-center justify-between gap-2">
                    <span className="text-[11px] font-mono text-emerald-400 tabular-nums">
                      Bài {item.number} / {GUIDED_LABS.length}
                    </span>
                    {p?.completed && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    )}
                  </div>
                  <p className="relative z-10 text-xs font-semibold mt-1">
                    {item.title}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="lg:col-span-8 cyber-surface border border-slate-800/90 rounded-2xl p-5 sm:p-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={lab.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={TRANSITION_FAST}
            className="space-y-5"
          >
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-slate-800">
              <div>
                <span className="text-xs font-mono text-emerald-400 tabular-nums">
                  THỰC HÀNH TUẦN TỰ — BÀI {lab.number}
                </span>
                <h3 className="text-xl font-bold text-white mt-1 tracking-tight">
                  {lab.title}
                </h3>
                <p className="text-xs sm:text-sm text-slate-300 mt-1.5">
                  <strong>Mục tiêu:</strong> {lab.objective}
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  onOpenScenarioInSimulator(lab.targetScenario, lab.targetMode)
                }
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shrink-0 whitespace-nowrap shadow-[0_0_16px_-4px_rgba(37,99,235,0.6)] transition-all active:scale-[0.98]"
              >
                <Terminal className="w-4 h-4" />
                <span>Mở kịch bản trong Simulator</span>
              </button>
            </div>

            <div className="rounded-xl bg-[#050810] border border-slate-800 p-4 space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
                Cơ sở Lý thuyết
              </p>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                {lab.theory}
              </p>
            </div>

            <div className="rounded-xl bg-[#050810] border border-slate-800 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-amber-300">
                  Các bước Thực hiện Thủ công (Không tự động điền)
                </p>
                <span className="text-[11px] font-mono text-slate-400">
                  {lab.targetScenario} · {lab.targetMode}
                </span>
              </div>
              <ol className="space-y-2 list-decimal list-inside text-xs sm:text-sm text-slate-200">
                {lab.manualInstructions.map((step) => (
                  <li key={step} className="leading-relaxed">
                    {step}
                  </li>
                ))}
              </ol>
              <div className="rounded-lg bg-cyber-900 border border-slate-800 px-3 py-2 text-xs font-mono text-amber-200">
                {lab.suggestedManualExercise}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-xl bg-[#050810] border border-emerald-500/30 p-4 space-y-1.5">
                <p className="text-xs font-semibold text-emerald-300">
                  Kết quả Mong đợi
                </p>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {lab.expectedOutcome}
                </p>
              </div>
              <div className="rounded-xl bg-[#050810] border border-cyan-500/30 p-4 space-y-1.5">
                <p className="text-xs font-semibold text-cyan-300">
                  Giải thích Nguyên nhân
                </p>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {lab.causeExplanation}
                </p>
              </div>
            </div>

            {/* Check question */}
            <div className="rounded-xl bg-[#050810] border border-slate-800 p-4 space-y-3">
              <p className="text-xs sm:text-sm font-semibold text-white flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-amber-400" />
                <span>Câu hỏi kiểm tra: {lab.checkQuestion.question}</span>
              </p>
              <div className="space-y-1.5">
                {lab.checkQuestion.options.map((opt, idx) => {
                  const selected = chosenOption === idx;
                  const isCorrect = idx === lab.checkQuestion.correctIndex;
                  let cls =
                    'bg-cyber-900 border-slate-800 text-slate-300 hover:border-slate-700';
                  if (isChecked) {
                    if (isCorrect) {
                      cls =
                        'bg-emerald-500/15 border-emerald-500/60 text-emerald-200';
                    } else if (selected) {
                      cls = 'bg-rose-500/15 border-rose-500/60 text-rose-200';
                    }
                  } else if (selected) {
                    cls = 'bg-blue-500/20 border-blue-500 text-blue-100';
                  }
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() =>
                        setSelectedAnswers((prev) => ({ ...prev, [lab.id]: idx }))
                      }
                      className={`w-full text-left px-3 py-2 rounded-lg border text-xs transition-colors ${cls}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>

              {isChecked && (
                <p
                  className={`text-xs font-medium ${
                    isAnswerCorrect ? 'text-emerald-300' : 'text-rose-300'
                  }`}
                >
                  {isAnswerCorrect ? 'Chính xác! ' : 'Chưa đúng. '}
                  {lab.checkQuestion.explanation}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  disabled={chosenOption === undefined || saving}
                  onClick={() => void handleCheckAnswer()}
                  className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-slate-950 text-xs font-bold transition-colors active:scale-[0.98]"
                >
                  Kiểm tra đáp án
                </button>

                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void handleNextLesson()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-semibold transition-colors active:scale-[0.98]"
                >
                  <span>
                    {activeIndex < GUIDED_LABS.length - 1
                      ? 'Hoàn thành & Next Lesson'
                      : 'Hoàn thành Bài cuối'}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
