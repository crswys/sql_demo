import {
  Activity,
  Award,
  BookOpenCheck,
  Clock,
  FlaskConical,
  RefreshCw,
  ShieldCheck,
  Trophy,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatDateTime } from '../../utils/format';
import {
  AnimatedCounter,
  FadeInStagger,
  StaggerItem,
} from '../../components/ui/MotionPrimitives';
import type { LabOverviewData } from '../services/labApi';
import { ArchitectureFlowDiagram } from './SvgDiagrams';

interface LabDashboardProps {
  overview: LabOverviewData;
  isAuthenticated: boolean;
  onNavigateTab: (tab: string) => void;
  onResetSandbox: () => Promise<void>;
  resetting: boolean;
}

function LabProgressTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ value?: number }>;
  label?: string;
}) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div className="rounded-xl bg-cyber-950/95 border border-cyan-500/30 shadow-cyber-panel px-3 py-2 text-xs">
      <p className="font-semibold text-white">{label}</p>
      <p className="text-cyan-300 font-mono tabular-nums mt-0.5">
        Hoàn thành: {payload[0]?.value ?? 0}%
      </p>
    </div>
  );
}

export function LabDashboard({
  overview,
  isAuthenticated,
  onNavigateTab,
  onResetSandbox,
  resetting,
}: LabDashboardProps) {
  const { stats, recentLogs } = overview;

  const chartData = [
    {
      name: 'Chương lý thuyết',
      percent: Math.round((stats.completedChapters / stats.totalChapters) * 100),
      done: stats.completedChapters,
      total: stats.totalChapters,
    },
    {
      name: 'Bài thực hành',
      percent: Math.round(
        (stats.completedGuidedLabs / stats.totalGuidedLabs) * 100
      ),
      done: stats.completedGuidedLabs,
      total: stats.totalGuidedLabs,
    },
    {
      name: 'Thử thách SQLi',
      percent: Math.round(
        (stats.passedChallenges / stats.totalChallenges) * 100
      ),
      done: stats.passedChallenges,
      total: stats.totalChallenges,
    },
  ];

  const completedLessonsCount =
    stats.completedChapters + stats.completedGuidedLabs;
  const totalLessonsCount = stats.totalChapters + stats.totalGuidedLabs;

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-cyber-950 via-cyber-900 to-[#0E2448] border border-slate-800/90 p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-cyber-panel">
        <div className="absolute -right-14 -top-14 w-56 h-56 rounded-full bg-cyan-500/10 blur-2xl pointer-events-none" />
        <div className="space-y-2 max-w-2xl relative">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/35 text-[11px] font-semibold text-emerald-300">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>PHÒNG THỰC HÀNH AN NINH PHÒNG THỦ — CHẠY CỤC BỘ 100%</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            Tổng quan Cybersecurity Lab &amp; Giới thiệu SQL Injection
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Phân khu này tách biệt hoàn toàn với dữ liệu ngân hàng thật. Mọi thao tác
            mô phỏng chỉ chạy trên <code className="text-cyan-300">mockSqlEngine.ts</code>{' '}
            và dữ liệu Sandbox. Lưu ý: việc ẩn menu bằng phím tắt{' '}
            <kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-[11px] font-mono">
              Shift + CapsLock
            </kbd>{' '}
            chỉ là bố trí UX, <strong>không phải</strong> biện pháp bảo mật.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5 shrink-0 relative">
          <button
            type="button"
            onClick={() => onNavigateTab('simulator')}
            className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-[0_0_16px_-4px_rgba(37,99,235,0.65)] transition-all active:scale-[0.98]"
          >
            Mở Manual Simulator
          </button>
          <button
            type="button"
            disabled={resetting}
            onClick={() => void onResetSandbox()}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-800/90 hover:bg-slate-700 disabled:opacity-50 text-slate-100 text-xs font-semibold border border-slate-700 transition-colors active:scale-[0.98]"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${resetting ? 'animate-spin' : ''}`} />
            <span>Reset Demo Lab Data</span>
          </button>
        </div>
      </div>

      {!isAuthenticated && (
        <div className="rounded-xl bg-amber-500/10 border border-amber-500/35 px-4 py-3 text-xs text-amber-200">
          Bạn đang mở Lab khi chưa đăng nhập NovaTrust Bank. Bạn vẫn có thể học và mô phỏng
          đầy đủ, nhưng tiến độ và nhật ký chỉ được lưu bền vững vào SQLite sau khi đăng nhập.
        </div>
      )}

      {/* 6 KPI Cards */}
      <FadeInStagger className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <StaggerItem>
          <div className="cyber-surface rounded-2xl border border-slate-800/90 p-4 flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-blue-500/15 border border-blue-500/30 text-blue-400 flex items-center justify-center shrink-0">
              <Activity className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-slate-400">Total Lab Sessions</p>
              <p className="text-xl font-bold text-white">
                <AnimatedCounter value={stats.totalLabSessions} />
              </p>
            </div>
          </div>
        </StaggerItem>

        <StaggerItem>
          <div className="cyber-surface rounded-2xl border border-slate-800/90 p-4 flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center shrink-0">
              <BookOpenCheck className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-slate-400">Completed Lessons</p>
              <p className="text-xl font-bold text-white tabular-nums">
                <AnimatedCounter value={completedLessonsCount} /> / {totalLessonsCount}
              </p>
            </div>
          </div>
        </StaggerItem>

        <StaggerItem>
          <div className="cyber-surface rounded-2xl border border-slate-800/90 p-4 flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-purple-500/15 border border-purple-500/30 text-purple-400 flex items-center justify-center shrink-0">
              <Trophy className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-slate-400">SQLi Challenges</p>
              <p className="text-xl font-bold text-white tabular-nums">
                <AnimatedCounter value={stats.passedChallenges} /> / {stats.totalChallenges}
              </p>
            </div>
          </div>
        </StaggerItem>

        <StaggerItem>
          <div className="cyber-surface rounded-2xl border border-slate-800/90 p-4 flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-400 flex items-center justify-center shrink-0">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-slate-400">Security Score</p>
              <p className="text-xl font-bold text-amber-300 tabular-nums">
                <AnimatedCounter value={stats.securityScore} /> pts
              </p>
            </div>
          </div>
        </StaggerItem>

        <StaggerItem>
          <div className="cyber-surface rounded-2xl border border-slate-800/90 p-4 flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-cyan-500/15 border border-cyan-500/30 text-cyan-400 flex items-center justify-center shrink-0">
              <FlaskConical className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-slate-400">Current Learning Progress</p>
              <p className="text-xl font-bold text-white tabular-nums">
                <AnimatedCounter value={stats.currentLearningProgress} />%
              </p>
            </div>
          </div>
        </StaggerItem>

        <StaggerItem>
          <div className="cyber-surface rounded-2xl border border-slate-800/90 p-4 flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-slate-800 border border-slate-700 text-slate-300 flex items-center justify-center shrink-0">
              <Clock className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-xs text-slate-400">Last Activity</p>
              <p className="text-sm font-semibold text-white truncate tabular-nums">
                {stats.lastActivityAt
                  ? formatDateTime(stats.lastActivityAt)
                  : 'Chưa phát sinh'}
              </p>
            </div>
          </div>
        </StaggerItem>
      </FadeInStagger>

      {/* Intro SVG Flow Diagram */}
      <div className="cyber-surface border border-slate-800/90 rounded-2xl p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-white">
            Sơ đồ Giới thiệu Luồng Xử lý Truy vấn An toàn (Client → App → Query → DB)
          </h3>
          <button
            type="button"
            onClick={() => onNavigateTab('learning')}
            className="text-xs text-cyan-400 hover:text-cyan-300 font-medium transition-colors"
          >
            Học 5 chương lý thuyết →
          </button>
        </div>
        <ArchitectureFlowDiagram />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-6 cyber-surface border border-slate-800/90 rounded-2xl p-5 space-y-3">
          <h3 className="text-sm font-semibold text-white">
            Biểu đồ Tiến độ Học tập (% Hoàn thành)
          </h3>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                margin={{ top: 10, right: 12, left: -10, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="labProgressGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#22D3EE" stopOpacity={0.95} />
                    <stop offset="100%" stopColor="#2563EB" stopOpacity={0.9} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#1E293B"
                  vertical={false}
                />
                <XAxis
                  dataKey="name"
                  tick={{ fill: '#94A3B8', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, 100]}
                  tick={{ fill: '#94A3B8', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  unit="%"
                />
                <Tooltip
                  cursor={{ fill: 'rgba(56, 189, 248, 0.08)' }}
                  content={<LabProgressTooltip />}
                />
                <Bar
                  dataKey="percent"
                  fill="url(#labProgressGrad)"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={48}
                  animationDuration={650}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-6 cyber-surface border border-slate-800/90 rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-white">
              Nhật ký Thực hành Gần đây
            </h3>
            <button
              type="button"
              onClick={() => onNavigateTab('logs')}
              className="text-xs text-cyan-400 hover:text-cyan-300 font-medium transition-colors"
            >
              Xem tất cả →
            </button>
          </div>
          {recentLogs.length === 0 ? (
            <div className="h-52 flex items-center justify-center text-xs text-slate-500 border border-dashed border-slate-800 rounded-xl">
              Chưa có hoạt động Lab nào được ghi nhận. Hãy mở Simulator hoặc Bài học để bắt đầu.
            </div>
          ) : (
            <div className="space-y-2 max-h-60 overflow-y-auto cyber-scroll pr-1">
              {recentLogs.slice(0, 6).map((log) => (
                <div
                  key={log.id}
                  className="rounded-xl bg-[#050810] border border-slate-800/90 px-3.5 py-2.5 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="min-w-0">
                    <p className="font-mono font-semibold text-cyan-300 truncate">
                      {log.action}
                    </p>
                    <p className="text-slate-400 truncate mt-0.5">
                      {JSON.stringify(log.details)}
                    </p>
                  </div>
                  <span className="text-[11px] text-slate-500 shrink-0 tabular-nums">
                    {formatDateTime(log.createdAt)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
