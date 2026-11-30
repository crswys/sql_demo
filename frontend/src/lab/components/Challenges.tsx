import { useState } from 'react';
import { Award, CheckCircle2, Send, Trophy, XCircle } from 'lucide-react';
import {
  AnimatedCounter,
  FadeInStagger,
  StaggerItem,
} from '../../components/ui/MotionPrimitives';
import { CHALLENGES } from '../data/challenges';
import type { ChallengeSummaryItem } from '../services/labApi';

interface ChallengesProps {
  challengeSummary: ChallengeSummaryItem[];
  securityScore: number;
  onSubmitChallenge: (
    challengeId: 'chal-1' | 'chal-2' | 'chal-3' | 'chal-4' | 'chal-5',
    submittedInput: string
  ) => Promise<{
    passed: boolean;
    pointsEarned: number;
    maxPoints: number;
    feedback: string;
  }>;
}

export function Challenges({
  challengeSummary,
  securityScore,
  onSubmitChallenge,
}: ChallengesProps) {
  const [inputs, setInputs] = useState<Record<string, string>>({});
  const [feedbackMap, setFeedbackMap] = useState<
    Record<
      string,
      { passed: boolean; pointsEarned: number; maxPoints: number; feedback: string }
    >
  >({});
  const [submittingId, setSubmittingId] = useState<string | null>(null);

  const summaryMap = new Map(challengeSummary.map((c) => [c.challengeId, c]));

  const handleSubmit = async (
    challengeId: 'chal-1' | 'chal-2' | 'chal-3' | 'chal-4' | 'chal-5'
  ) => {
    const value = (inputs[challengeId] ?? '').trim();
    if (!value) return;
    setSubmittingId(challengeId);
    try {
      const result = await onSubmitChallenge(challengeId, value);
      setFeedbackMap((prev) => ({ ...prev, [challengeId]: result }));
    } finally {
      setSubmittingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="cyber-surface border border-slate-800/90 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2 tracking-tight">
            <Trophy className="w-5 h-5 text-amber-400" />
            <span>Interactive Challenges (5 Thử thách Chấm điểm Tự động)</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Từ Dễ đến Khó: nhận diện lỗi nối chuỗi, dự đoán logic Boolean, phân tích thoát
            ngữ cảnh và viết lại câu lệnh Parameterized Query để vá lỗ hổng.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-amber-500/15 border border-amber-500/40 text-amber-300 text-xs font-bold shrink-0 tabular-nums">
          <Award className="w-4 h-4" />
          <span>
            Security Score: <AnimatedCounter value={securityScore} /> pts
          </span>
        </div>
      </div>

      <FadeInStagger className="space-y-5">
        {CHALLENGES.map((ch) => {
          const stat = summaryMap.get(ch.id);
          const result = feedbackMap[ch.id];
          const currentInput = inputs[ch.id] ?? '';

          return (
            <StaggerItem key={ch.id}>
              <div className="cyber-surface border border-slate-800/90 rounded-2xl p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="text-base font-semibold text-white">
                      {ch.title}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-slate-800 border border-slate-700 text-cyan-300">
                      {ch.difficulty}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-mono text-amber-300 font-semibold tabular-nums">
                      {ch.points} pts
                    </span>
                    {stat?.passed && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 font-semibold tabular-nums">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Đạt ({stat.bestPoints} pts)
                      </span>
                    )}
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  {ch.prompt}
                </p>

                {ch.codeSnippet && (
                  <pre className="text-xs font-mono text-amber-200 bg-[#050810] border border-slate-800 rounded-xl p-3.5 overflow-x-auto cyber-scroll">
                    {ch.codeSnippet}
                  </pre>
                )}

                {ch.kind === 'MULTIPLE_CHOICE' && ch.options ? (
                  <div className="space-y-2">
                    {ch.options.map((opt) => {
                      const selected = currentInput === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() =>
                            setInputs((prev) => ({ ...prev, [ch.id]: opt.value }))
                          }
                          className={`w-full text-left p-3 rounded-xl border transition-colors ${
                            selected
                              ? 'bg-blue-500/20 border-blue-500 text-white'
                              : 'bg-[#050810] border-slate-800 text-slate-300 hover:border-slate-700'
                          }`}
                        >
                          <p className="text-xs font-semibold">{opt.label}</p>
                          {opt.code && (
                            <code className="block mt-1 text-xs font-mono text-cyan-300 break-all">
                              {opt.code}
                            </code>
                          )}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <textarea
                    rows={3}
                    value={currentInput}
                    onChange={(e) =>
                      setInputs((prev) => ({ ...prev, [ch.id]: e.target.value }))
                    }
                    placeholder={ch.placeholder}
                    className="w-full rounded-xl bg-[#050810] border border-slate-700 text-emerald-200 font-mono text-xs sm:text-sm p-3 focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-500/20 transition-all"
                  />
                )}

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-[11px] text-slate-400">
                    <strong>Gợi ý:</strong> {ch.hint}
                  </p>
                  <button
                    type="button"
                    disabled={!currentInput.trim() || submittingId === ch.id}
                    onClick={() => void handleSubmit(ch.id)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-40 text-white text-xs font-semibold transition-all active:scale-[0.98]"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>
                      {submittingId === ch.id
                        ? 'Đang chấm...'
                        : 'Nộp bài & Chấm điểm'}
                    </span>
                  </button>
                </div>

                {result && (
                  <div
                    className={`rounded-xl border px-4 py-3 text-xs flex items-start gap-2.5 ${
                      result.passed
                        ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-200'
                        : 'bg-rose-500/15 border-rose-500/40 text-rose-200'
                    }`}
                  >
                    {result.passed ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                    )}
                    <div>
                      <p className="font-semibold">
                        {result.passed
                          ? `Đạt thử thách (+${result.pointsEarned} điểm)`
                          : 'Chưa đạt yêu cầu'}
                      </p>
                      <p className="mt-0.5 opacity-90">{result.feedback}</p>
                    </div>
                  </div>
                )}
              </div>
            </StaggerItem>
          );
        })}
      </FadeInStagger>
    </div>
  );
}
