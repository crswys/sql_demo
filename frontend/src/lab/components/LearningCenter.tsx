import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BookOpen, CheckCircle2, HelpCircle } from 'lucide-react';
import { CHAPTERS } from '../data/chapters';
import type { LabLessonProgressDTO } from '../types';
import { SPRING_SNAPPY, TRANSITION_FAST } from '../../utils/motion';
import { ChapterDiagram } from './SvgDiagrams';

interface LearningCenterProps {
  lessonProgress: LabLessonProgressDTO[];
  onSaveChapterProgress: (
    chapterId: string,
    completed: boolean,
    quizScore: number
  ) => Promise<void>;
}

export function LearningCenter({
  lessonProgress,
  onSaveChapterProgress,
}: LearningCenterProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<
    Record<string, number>
  >({});
  const [quizSubmitted, setQuizSubmitted] = useState<Record<string, boolean>>(
    {}
  );
  const [saving, setSaving] = useState(false);

  const chapter = CHAPTERS[activeIndex];
  const progressMap = new Map(
    lessonProgress
      .filter((l) => l.lessonType === 'CHAPTER')
      .map((l) => [l.lessonId, l])
  );
  const currentProgress = progressMap.get(chapter.id);

  const computeQuizScore = () => {
    let correct = 0;
    for (const q of chapter.quiz) {
      if (selectedAnswers[q.id] === q.correctIndex) {
        correct++;
      }
    }
    return Math.round((correct / chapter.quiz.length) * 100);
  };

  const handleGradeQuiz = async () => {
    setQuizSubmitted((prev) => ({ ...prev, [chapter.id]: true }));
    const score = computeQuizScore();
    setSaving(true);
    try {
      await onSaveChapterProgress(
        chapter.id,
        currentProgress?.completed ?? score >= 50,
        score
      );
    } finally {
      setSaving(false);
    }
  };

  const handleMarkCompleted = async () => {
    setSaving(true);
    try {
      const score = quizSubmitted[chapter.id]
        ? computeQuizScore()
        : (currentProgress?.quizScore ?? 100);
      await onSaveChapterProgress(chapter.id, true, Math.max(score, 60));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <div className="lg:col-span-4 space-y-2.5">
        <div className="cyber-surface border border-slate-800/90 rounded-2xl p-4">
          <h2 className="text-sm font-bold text-white flex items-center gap-2 mb-3">
            <BookOpen className="w-4 h-4 text-cyan-400" />
            <span>SQLi Learning Center (5 Chương)</span>
          </h2>
          <div className="space-y-2">
            {CHAPTERS.map((ch, idx) => {
              const p = progressMap.get(ch.id);
              const isActive = idx === activeIndex;
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className={`relative w-full text-left p-3 rounded-xl border transition-colors ${
                    isActive
                      ? 'border-cyan-400/50 text-white'
                      : 'bg-[#050810] border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="learning-chapter-pill"
                      transition={SPRING_SNAPPY}
                      className="absolute inset-0 rounded-xl bg-blue-600/20 border border-blue-500/40"
                    />
                  )}
                  <div className="relative z-10 flex items-center justify-between gap-2">
                    <span className="text-[11px] font-mono text-cyan-400 tabular-nums">
                      Chương {ch.number} · {ch.readTime}
                    </span>
                    {p?.completed && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    )}
                  </div>
                  <p className="relative z-10 text-xs font-semibold mt-1">
                    {ch.title}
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
            key={chapter.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={TRANSITION_FAST}
            className="space-y-6"
          >
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-slate-800">
              <div>
                <span className="text-xs font-mono text-cyan-400 tabular-nums">
                  CHƯƠNG {chapter.number} / {CHAPTERS.length}
                </span>
                <h3 className="text-xl font-bold text-white mt-1 tracking-tight">
                  {chapter.title}
                </h3>
                <p className="text-xs sm:text-sm text-slate-400 mt-1">
                  {chapter.subtitle}
                </p>
              </div>
              <button
                type="button"
                disabled={saving}
                onClick={() => void handleMarkCompleted()}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border shrink-0 whitespace-nowrap transition-all active:scale-[0.98] ${
                  currentProgress?.completed
                    ? 'bg-emerald-500/15 border-emerald-500/50 text-emerald-300'
                    : 'bg-blue-600 hover:bg-blue-500 border-blue-500 text-white'
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>
                  {currentProgress?.completed
                    ? 'Đã hoàn thành chương'
                    : 'Đánh dấu hoàn thành'}
                </span>
              </button>
            </div>

            {/* SVG Diagram */}
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Sơ đồ Minh họa Trực quan
              </p>
              <ChapterDiagram chapterId={chapter.id} />
            </div>

            {/* Educational Content */}
            <div className="space-y-5">
              {chapter.sections.map((sec) => (
                <div key={sec.heading} className="space-y-2">
                  <h4 className="text-sm font-semibold text-cyan-300">
                    {sec.heading}
                  </h4>
                  {sec.body.map((para, i) => (
                    <p
                      key={i}
                      className="text-xs sm:text-sm text-slate-300 leading-relaxed"
                    >
                      {para}
                    </p>
                  ))}
                  {sec.highlight && (
                    <div className="rounded-xl bg-blue-500/10 border border-blue-500/30 px-4 py-3 text-xs text-blue-200 leading-relaxed">
                      {sec.highlight}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Before & After Comparison */}
            <div className="rounded-xl bg-[#050810] border border-slate-800 p-4 space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Ví dụ Giả lập Trước &amp; Sau
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="rounded-xl bg-cyber-900 border border-rose-500/35 p-3">
                  <p className="text-[11px] font-semibold text-rose-300 mb-1.5">
                    {chapter.beforeAfter.beforeTitle}
                  </p>
                  <pre className="text-xs font-mono text-rose-200 whitespace-pre-wrap break-all">
                    {chapter.beforeAfter.beforeCode}
                  </pre>
                </div>
                <div className="rounded-xl bg-cyber-900 border border-emerald-500/35 p-3">
                  <p className="text-[11px] font-semibold text-emerald-300 mb-1.5">
                    {chapter.beforeAfter.afterTitle}
                  </p>
                  <pre className="text-xs font-mono text-emerald-200 whitespace-pre-wrap break-all">
                    {chapter.beforeAfter.afterCode}
                  </pre>
                </div>
              </div>
              <p className="text-xs text-slate-400">{chapter.beforeAfter.takeaway}</p>
            </div>

            {/* Chapter Quiz */}
            <div className="rounded-xl bg-[#050810] border border-slate-800 p-4 space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-semibold text-white flex items-center gap-2">
                  <HelpCircle className="w-4 h-4 text-amber-400" />
                  <span>Câu hỏi Kiểm tra Nhanh (Quiz)</span>
                </h4>
                {currentProgress && currentProgress.quizScore > 0 && (
                  <span className="text-xs font-mono text-emerald-300 tabular-nums">
                    Điểm cao nhất: {currentProgress.quizScore}/100
                  </span>
                )}
              </div>

              <div className="space-y-4">
                {chapter.quiz.map((q, qIdx) => {
                  const chosen = selectedAnswers[q.id];
                  const isSubmitted = Boolean(quizSubmitted[chapter.id]);
                  return (
                    <div key={q.id} className="space-y-2">
                      <p className="text-xs sm:text-sm font-medium text-slate-200">
                        Câu {qIdx + 1}: {q.question}
                      </p>
                      <div className="space-y-1.5">
                        {q.options.map((opt, optIdx) => {
                          const selected = chosen === optIdx;
                          const isCorrect = optIdx === q.correctIndex;
                          let cls =
                            'bg-cyber-900 border-slate-800 text-slate-300 hover:border-slate-700';
                          if (isSubmitted) {
                            if (isCorrect) {
                              cls =
                                'bg-emerald-500/15 border-emerald-500/60 text-emerald-200';
                            } else if (selected && !isCorrect) {
                              cls =
                                'bg-rose-500/15 border-rose-500/60 text-rose-200';
                            }
                          } else if (selected) {
                            cls =
                              'bg-blue-500/20 border-blue-500 text-blue-100';
                          }

                          return (
                            <button
                              key={optIdx}
                              type="button"
                              onClick={() =>
                                setSelectedAnswers((prev) => ({
                                  ...prev,
                                  [q.id]: optIdx,
                                }))
                              }
                              className={`w-full text-left px-3 py-2 rounded-lg border text-xs transition-colors ${cls}`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                      {isSubmitted && (
                        <p className="text-[11px] text-cyan-300 pl-1">
                          Giải thích: {q.explanation}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void handleGradeQuiz()}
                  className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold transition-colors active:scale-[0.98]"
                >
                  Chấm điểm Quiz Chương {chapter.number}
                </button>
                {quizSubmitted[chapter.id] && (
                  <span className="text-xs font-semibold text-emerald-300 tabular-nums">
                    Kết quả lượt này: {computeQuizScore()}/100 điểm
                  </span>
                )}
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
