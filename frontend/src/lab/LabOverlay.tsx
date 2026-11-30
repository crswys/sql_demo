import { useCallback, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  ArrowLeftRight,
  BookOpen,
  Check,
  Copy,
  Database,
  FlaskConical,
  History,
  LayoutDashboard,
  RefreshCw,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Terminal,
  Trophy,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLabShortcut } from '../context/LabShortcutContext';
import { apiRequest } from '../services/api';
import { useToast } from '../components/ui/Toast';
import {
  drawerRightVariants,
  overlayBackdropVariants,
  SPRING_SNAPPY,
  TRANSITION_FAST,
} from '../utils/motion';
import { ActivityLogs } from './components/ActivityLogs';
import { Challenges } from './components/Challenges';
import { DatabaseExplorer } from './components/DatabaseExplorer';
import { GuidedLabs } from './components/GuidedLabs';
import { LabDashboard } from './components/LabDashboard';
import { LearningCenter } from './components/LearningCenter';
import { QueryVisualizationView } from './components/QueryVisualizationView';
import { Simulator } from './components/Simulator';
import { VulnerabilityAnalysis } from './components/VulnerabilityAnalysis';
import { cloneDefaultLabDataset } from './data/mockDataset';
import { SQLI_CHEATSHEET, type PagePayloadGroup } from './data/sqliCheatsheet';
import {
  type ExecutionMode,
  type ScenarioId,
  type SimulationResult,
} from './engine/mockSqlEngine';
import {
  labApi,
  type ChallengeSummaryItem,
  type LabLogItem,
  type LabOverviewData,
} from './services/labApi';
import type { LabLessonProgressDTO, SandboxDataset } from './types';

interface LabStatusData {
  mode: 'VULNERABLE' | 'SECURE';
  lastQuery: {
    endpoint: string;
    mode: 'VULNERABLE' | 'SECURE';
    sql: string;
    rowCount: number;
    error?: string;
    timestamp: string;
  } | null;
}

type LabTabId =
  | 'quick'
  | 'dashboard'
  | 'learning'
  | 'erd'
  | 'vuln'
  | 'simulator'
  | 'visualizer'
  | 'guided'
  | 'challenges'
  | 'logs';

const LAB_FULL_TABS: Array<{
  id: Exclude<LabTabId, 'quick'>;
  label: string;
  icon: typeof Terminal;
}> = [
  { id: 'dashboard', label: 'Tổng quan & Luồng SVG', icon: LayoutDashboard },
  { id: 'learning', label: '5 Chương & Sơ đồ', icon: BookOpen },
  { id: 'erd', label: 'Database & ERD', icon: Database },
  { id: 'vuln', label: 'Source → Sink & OWASP', icon: ShieldCheck },
  { id: 'simulator', label: 'Manual Simulator', icon: Terminal },
  { id: 'visualizer', label: 'Token Visualizer', icon: ArrowLeftRight },
  { id: 'guided', label: 'Guided Labs (6)', icon: FlaskConical },
  { id: 'challenges', label: 'Challenges (5)', icon: Trophy },
  { id: 'logs', label: 'Nhật ký Lab', icon: History },
];

function resolveRouteFromPath(pathname: string): PagePayloadGroup['route'] {
  if (pathname === '/login') return '/login';
  if (pathname === '/transactions') return '/transactions';
  if (pathname === '/account') return '/account';
  if (pathname === '/settings') return '/settings';
  return '/';
}

function buildLocalOverview(
  lessonProgress: LabLessonProgressDTO[],
  challengeSummary: ChallengeSummaryItem[],
  recentLogs: LabLogItem[],
  sessionsCount: number
): LabOverviewData {
  const completedChapters = lessonProgress.filter(
    (l) => l.lessonType === 'CHAPTER' && l.completed
  ).length;
  const completedGuidedLabs = lessonProgress.filter(
    (l) => l.lessonType === 'GUIDED_LAB' && l.completed
  ).length;
  const passedChallenges = challengeSummary.filter((c) => c.passed).length;
  const challengeScore = challengeSummary.reduce(
    (acc, c) => acc + c.bestPoints,
    0
  );
  const quizBonus = lessonProgress.reduce(
    (acc, l) => acc + Math.round(l.quizScore * 0.2),
    0
  );
  const totalItems = 5 + 6 + 5;
  const doneItems = completedChapters + completedGuidedLabs + passedChallenges;

  return {
    stats: {
      totalLabSessions: sessionsCount,
      completedChapters,
      totalChapters: 5,
      completedGuidedLabs,
      totalGuidedLabs: 6,
      passedChallenges,
      totalChallenges: 5,
      securityScore: challengeScore + quizBonus,
      challengeScore,
      quizBonus,
      lastActivityAt: recentLogs[0]?.createdAt ?? null,
      currentLearningProgress: Math.round((doneItems / totalItems) * 100),
    },
    lessonProgress,
    challengeSummary,
    recentLogs,
  };
}

function evaluateChallengeGuest(
  challengeId: string,
  rawInput: string
): {
  passed: boolean;
  pointsEarned: number;
  maxPoints: number;
  feedback: string;
} {
  const trimmed = rawInput.trim();
  const normalized = trimmed.replace(/\s+/g, ' ');

  switch (challengeId) {
    case 'chal-1': {
      const passed = trimmed.toUpperCase() === 'OPTION_B';
      return {
        passed,
        pointsEarned: passed ? 60 : 0,
        maxPoints: 60,
        feedback: passed
          ? 'Chính xác! OPTION_B nối trực tiếp `${username}` vào chuỗi SQL nên cho phép thay đổi cấu trúc WHERE.'
          : 'Chưa chính xác. Tìm đoạn mã ghép biến `${username}` trực tiếp vào chuỗi SQL thay vì `?`.',
      };
    }
    case 'chal-2': {
      const passed = trimmed.toUpperCase() === 'ALL_ACTIVE_OR_ALL_ROWS';
      return {
        passed,
        pointsEarned: passed ? 80 : 0,
        maxPoints: 80,
        feedback: passed
          ? "Chính xác! `'a'='a'` luôn đúng và `--` vô hiệu hóa nhánh `AND status = 'ACTIVE'`."
          : "Chưa đúng. Chú ý toán tử `OR 'a'='a'` và dấu chú thích `--` phía trước `AND status = 'ACTIVE'`.",
      };
    }
    case 'chal-3': {
      const passed =
        /'/.test(trimmed) &&
        /\bOR\b/i.test(normalized) &&
        /('[^']*'\s*=\s*'[^']*')|(\b1\s*=\s*1\b)|(\btrue\b)/i.test(normalized);
      return {
        passed,
        pointsEarned: passed ? 100 : 0,
        maxPoints: 100,
        feedback: passed
          ? 'Đạt yêu cầu! Chuỗi mẫu minh họa đủ 3 thành phần: nháy đơn, OR và biểu thức tautology.'
          : 'Chưa đạt. Cần chứa nháy đơn, toán tử OR và biểu thức luôn đúng (vd 1=1).',
      };
    }
    case 'chal-4': {
      const noInterp = !/\$\{[^}]+\}/.test(
        normalized.split('.all(')[0] ?? normalized
      );
      const hasPrepared =
        /db\.prepare\s*\(\s*['"`]SELECT\s+\*\s+FROM\s+mock_transactions\s+WHERE\s+note\s+LIKE\s+\?\s*['"`]\s*\)/i.test(
          normalized
        );
      const hasBound =
        /\.all\s*\(\s*`%?\$\{keyword\}%?`\s*\)|\.all\s*\(\s*['"]%['"]\s*\+\s*keyword\s*\+\s*['"]%['"]\s*\)/i.test(
          normalized
        );
      const passed = noInterp && hasPrepared && hasBound;
      return {
        passed,
        pointsEarned: passed ? 120 : 0,
        maxPoints: 120,
        feedback: passed
          ? 'Xuất sắc! Bạn đã dùng Prepared Statement (`WHERE note LIKE ?`) và bind wildcard an toàn.'
          : 'Hãy dùng `db.prepare("SELECT * FROM mock_transactions WHERE note LIKE ?").all(\`%\${keyword}%\`)`.',
      };
    }
    default: {
      const hasUpdate =
        /UPDATE\s+mock_accounts\s+SET\s+balance\s*=\s*balance\s*-\s*\?\s+WHERE\s+account_code\s*=\s*\?\s+AND\s+balance\s*>=\s*\?/i.test(
          normalized
        );
      const hasPrepare = /db\.prepare\s*\(/i.test(normalized);
      const hasRun =
        /\.run\s*\(\s*amount\s*,\s*accountCode\s*,\s*amount\s*\)/i.test(
          normalized
        );
      const noInterp = !/\$\{/.test(normalized);
      const passed = hasUpdate && hasPrepare && hasRun && noInterp;
      return {
        passed,
        pointsEarned: passed ? 140 : 0,
        maxPoints: 140,
        feedback: passed
          ? 'Hoàn hảo! Câu lệnh vừa dùng Prepared Statement (`?`), vừa kiểm tra số dư nguyên tử.'
          : 'Cần `db.prepare("UPDATE mock_accounts SET balance = balance - ? WHERE account_code = ? AND balance >= ?").run(amount, accountCode, amount)`.',
      };
    }
  }
}

export default function LabOverlay({ open = true }: { open?: boolean }) {
  const { isAuthenticated } = useAuth();
  const { closeLab } = useLabShortcut();
  const { showToast } = useToast();
  const location = useLocation();

  // Workspace view mode: Quick Copy Drawer vs Full Cyber-Edu & Pixel SVG Lab
  const [activeTab, setActiveTab] = useState<LabTabId>('quick');

  // Quick SQLi Web state
  const currentRoute = resolveRouteFromPath(location.pathname);
  const [selectedRoute, setSelectedRoute] =
    useState<PagePayloadGroup['route']>(currentRoute);
  const [status, setStatus] = useState<LabStatusData>({
    mode: 'VULNERABLE',
    lastQuery: null,
  });
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [switchingMode, setSwitchingMode] = useState(false);
  const [resettingDemo, setResettingDemo] = useState(false);

  // Full Cybersecurity Lab + Pixel SVG state
  const [sandbox, setSandbox] = useState<SandboxDataset>(() =>
    cloneDefaultLabDataset()
  );
  const [selectedScenario, setSelectedScenario] =
    useState<ScenarioId>('LOGIN_CHECK');
  const [simMode, setSimMode] = useState<ExecutionMode>('VULNERABLE');
  const [manualInput, setManualInput] = useState('');
  const [lastResult, setLastResult] = useState<SimulationResult | null>(null);

  const [lessonProgress, setLessonProgress] = useState<LabLessonProgressDTO[]>(
    []
  );
  const [challengeSummary, setChallengeSummary] = useState<
    ChallengeSummaryItem[]
  >([]);
  const [localLogs, setLocalLogs] = useState<LabLogItem[]>([]);
  const [remoteOverview, setRemoteOverview] = useState<LabOverviewData | null>(
    null
  );
  const [logsPage, setLogsPage] = useState(1);
  const [logsData, setLogsData] = useState<{
    items: LabLogItem[];
    total: number;
    totalPages: number;
  }>({ items: [], total: 0, totalPages: 1 });
  const [resettingLab, setResettingLab] = useState(false);

  const fetchStatus = useCallback(async () => {
    try {
      const { data } = await apiRequest<LabStatusData>('/lab/status');
      setStatus(data);
    } catch {
      // Ignore if backend unreachable
    }
  }, []);

  const loadLabWorkspace = useCallback(
    async (page = logsPage) => {
      if (!isAuthenticated) return;
      try {
        const [ovRes, sbRes, logRes] = await Promise.all([
          labApi.overview(),
          labApi.getSandbox(),
          labApi.getLogs(page, 12),
        ]);
        setRemoteOverview(ovRes.data);
        setSandbox(sbRes.data.sandbox);
        setLogsData({
          items: logRes.data.items,
          total: logRes.data.pagination.total,
          totalPages: logRes.data.pagination.totalPages,
        });
      } catch {
        // Fallback smoothly to local state if session expires mid-view
      }
    },
    [isAuthenticated, logsPage]
  );

  useEffect(() => {
    setSelectedRoute(resolveRouteFromPath(location.pathname));
  }, [location.pathname]);

  useEffect(() => {
    if (!open) return;
    void fetchStatus();
    if (isAuthenticated) {
      void loadLabWorkspace(logsPage);
    }
  }, [open, isAuthenticated, fetchStatus, loadLabWorkspace, logsPage]);

  const appendGuestLog = (
    action: string,
    details: Record<string, unknown>
  ) => {
    setLocalLogs((prev) => [
      {
        id: Date.now(),
        category: 'LAB',
        action,
        details,
        createdAt: new Date().toISOString(),
      },
      ...prev,
    ]);
  };

  const handleToggleMode = async (nextMode: 'VULNERABLE' | 'SECURE') => {
    setSwitchingMode(true);
    try {
      const { message } = await apiRequest<{ mode: 'VULNERABLE' | 'SECURE' }>(
        '/lab/mode',
        {
          method: 'POST',
          body: JSON.stringify({ mode: nextMode }),
        }
      );
      setStatus((prev) => ({ ...prev, mode: nextMode }));
      showToast(message ?? `Đã chuyển chế độ ${nextMode}`, {
        variant: 'info',
      });
    } finally {
      setSwitchingMode(false);
    }
  };

  const handleResetDemo = async () => {
    setResettingDemo(true);
    try {
      const { data, message } = await apiRequest<LabStatusData>(
        '/lab/reset-demo',
        { method: 'POST' }
      );
      setStatus(data);
      showToast(message ?? 'Đã khôi phục dữ liệu mặc định.', {
        variant: 'success',
      });
    } finally {
      setResettingDemo(false);
    }
  };

  const handleCopy = async (id: string, payload: string) => {
    try {
      await navigator.clipboard.writeText(payload);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1500);
    } catch {
      showToast(
        'Trình duyệt không hỗ trợ tự copy, vui lòng bôi đen copy thủ công.',
        { variant: 'error' }
      );
    }
  };

  const handleSaveProgress = async (
    lessonType: 'CHAPTER' | 'GUIDED_LAB',
    lessonId: string,
    completed: boolean,
    quizScore: number
  ) => {
    if (isAuthenticated) {
      const { data } = await labApi.saveProgress({
        lessonType,
        lessonId,
        completed,
        quizScore,
      });
      setRemoteOverview(data);
      void loadLabWorkspace(logsPage);
      showToast('Đã lưu tiến độ bài học.', { variant: 'success' });
      return;
    }

    setLessonProgress((prev) => {
      const filtered = prev.filter(
        (l) => !(l.lessonType === lessonType && l.lessonId === lessonId)
      );
      return [
        ...filtered,
        {
          lessonType,
          lessonId,
          completed,
          quizScore,
          updatedAt: new Date().toISOString(),
        },
      ];
    });
    appendGuestLog('LESSON_PROGRESS_LOCAL', {
      lessonType,
      lessonId,
      completed,
      quizScore,
    });
    showToast('Đã cập nhật tiến độ (phiên cục bộ).', { variant: 'success' });
  };

  const handleSubmitChallenge = async (
    challengeId: 'chal-1' | 'chal-2' | 'chal-3' | 'chal-4' | 'chal-5',
    submittedInput: string
  ) => {
    if (isAuthenticated) {
      const { data } = await labApi.submitChallenge({
        challengeId,
        submittedInput,
      });
      void loadLabWorkspace(logsPage);
      return data;
    }

    const res = evaluateChallengeGuest(challengeId, submittedInput);
    setChallengeSummary((prev) => {
      const existing = prev.find((c) => c.challengeId === challengeId);
      const nextItem: ChallengeSummaryItem = {
        challengeId,
        passed: Boolean(existing?.passed || res.passed),
        bestPoints: Math.max(existing?.bestPoints ?? 0, res.pointsEarned),
        attempts: (existing?.attempts ?? 0) + 1,
        lastAttemptAt: new Date().toISOString(),
      };
      return [
        ...prev.filter((c) => c.challengeId !== challengeId),
        nextItem,
      ];
    });
    appendGuestLog('CHALLENGE_ATTEMPT_LOCAL', {
      challengeId,
      passed: res.passed,
      pointsEarned: res.pointsEarned,
    });
    return res;
  };

  const handleExecutedSimulation = async (result: SimulationResult) => {
    setLastResult(result);
    setSandbox(result.nextSandbox);
    if (isAuthenticated) {
      await labApi.updateSandbox({
        sandbox: result.nextSandbox,
        simulationEvent: {
          scenario: result.scenario,
          mode: result.mode,
          rawInput: result.rawInput,
          riskLevel: result.riskLevel,
          rowsAffected: result.resultRows.length,
          summary: result.structuralChangeSummary,
        },
      });
      void loadLabWorkspace(logsPage);
    } else {
      appendGuestLog('SIMULATION_EXECUTED_LOCAL', {
        scenario: result.scenario,
        mode: result.mode,
        riskLevel: result.riskLevel,
        rowsAffected: result.resultRows.length,
      });
    }
  };

  const handleResetSandbox = async (includeProgress = false) => {
    setResettingLab(true);
    try {
      if (isAuthenticated) {
        const { data, message } = await labApi.reset(includeProgress);
        setSandbox(data.sandbox);
        setLastResult(null);
        await loadLabWorkspace(1);
        setLogsPage(1);
        showToast(message ?? 'Đã khôi phục dữ liệu Sandbox.', {
          variant: 'success',
        });
      } else {
        setSandbox(cloneDefaultLabDataset());
        setLastResult(null);
        if (includeProgress) {
          setLessonProgress([]);
          setChallengeSummary([]);
        }
        appendGuestLog('SANDBOX_RESET_LOCAL', { includeProgress });
        showToast('Đã khôi phục dữ liệu Sandbox cục bộ.', {
          variant: 'success',
        });
      }
    } finally {
      setResettingLab(false);
    }
  };

  const effectiveOverview: LabOverviewData =
    isAuthenticated && remoteOverview
      ? remoteOverview
      : buildLocalOverview(
          lessonProgress,
          challengeSummary,
          localLogs,
          localLogs.length
        );

  const effectiveLogs = isAuthenticated
    ? logsData
    : {
        items: localLogs.slice((logsPage - 1) * 12, logsPage * 12),
        total: localLogs.length,
        totalPages: Math.max(1, Math.ceil(localLogs.length / 12)),
      };

  const activeGroup =
    SQLI_CHEATSHEET.find((g) => g.route === selectedRoute) ?? SQLI_CHEATSHEET[0];

  const isQuickMode = activeTab === 'quick';

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          variants={overlayBackdropVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          className={`fixed inset-0 z-50 flex bg-[#050810]/75 backdrop-blur-sm ${
            isQuickMode
              ? 'justify-end'
              : 'items-center justify-center p-2 sm:p-4'
          }`}
          role="dialog"
          aria-modal="true"
          aria-label="Cybersecurity Lab & SQLi Menu"
        >
          <motion.div
            layout
            variants={drawerRightVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className={`bg-cyber-950 text-slate-100 border border-slate-800/90 shadow-cyber-panel flex flex-col overflow-hidden ${
              isQuickMode
                ? 'w-full max-w-xl h-full border-l'
                : 'w-full max-w-[1380px] h-[94vh] rounded-2xl border-[#7F1D1D]/70'
            }`}
          >
            {/* Top Workspace Header */}
            <div className="px-4 sm:px-5 py-3.5 border-b border-slate-800/80 bg-[#12080B] flex flex-wrap items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-400 flex items-center justify-center shrink-0 shadow-[0_0_18px_-4px_rgba(244,63,94,0.5)]">
                  <Terminal className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-sm font-bold text-white truncate tracking-tight">
                    NovaTrust Security Lab &amp; SQLi Terminal
                  </h2>
                  <p className="text-[11px] text-slate-400 font-mono truncate mt-0.5">
                    Route: <span className="text-rose-300">{location.pathname}</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {/* Workspace Switcher Pill */}
                <div className="flex items-center gap-1 bg-[#0D0608] p-1 rounded-xl border border-[#7F1D1D]/80">
                  <button
                    type="button"
                    onClick={() => setActiveTab('quick')}
                    className={`relative px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-colors whitespace-nowrap ${
                      isQuickMode
                        ? 'text-white'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {isQuickMode && (
                      <motion.span
                        layoutId="lab-workspace-switch"
                        transition={SPRING_SNAPPY}
                        className="absolute inset-0 rounded-lg bg-rose-600/90 border border-rose-400/30"
                      />
                    )}
                    <span className="relative z-10">Copy Lệnh Web</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveTab(isQuickMode ? 'dashboard' : activeTab)
                    }
                    className={`relative px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-colors whitespace-nowrap ${
                      !isQuickMode
                        ? 'text-white'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {!isQuickMode && (
                      <motion.span
                        layoutId="lab-workspace-switch"
                        transition={SPRING_SNAPPY}
                        className="absolute inset-0 rounded-lg bg-gradient-to-r from-rose-600 to-red-700 border border-rose-400/40"
                      />
                    )}
                    <span className="relative z-10 inline-flex items-center gap-1">
                      <Activity className="w-3 h-3" />
                      <span>Phòng Lab &amp; Sơ đồ Pixel</span>
                    </span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={closeLab}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700/70 text-slate-200 text-xs font-medium shrink-0 transition-colors active:scale-[0.97]"
                >
                  <X className="w-3.5 h-3.5" />
                  <span className="font-mono text-[11px]">Esc</span>
                </button>
              </div>
            </div>

            {/* QUICK SQLi COPY DRAWER MODE */}
            {isQuickMode ? (
              <>
                {/* Pixel Art Lab Quick-Jump Banner */}
                <div className="px-5 py-2.5 border-b border-[#7F1D1D]/50 bg-[#19090D] flex flex-wrap items-center justify-between gap-2 shrink-0">
                  <span className="text-[11px] font-mono text-rose-200 font-semibold">
                    Sơ đồ Pixel Art &amp; Mô phỏng:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      { id: 'dashboard' as const, label: 'Luồng Client→DB' },
                      { id: 'learning' as const, label: '5 Chương SVG' },
                      { id: 'erd' as const, label: 'ERD' },
                      { id: 'vuln' as const, label: 'Source→Sink' },
                      { id: 'simulator' as const, label: 'Simulator' },
                    ].map((quickLink) => (
                      <button
                        key={quickLink.id}
                        type="button"
                        onClick={() => setActiveTab(quickLink.id)}
                        className="px-2 py-1 rounded-md bg-[#0D0608] hover:bg-rose-950/80 border border-[#7F1D1D] hover:border-rose-500 text-[10.5px] font-mono text-rose-200 transition-colors"
                      >
                        {quickLink.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Mode Switch & Reset */}
                <div className="px-5 py-3 border-b border-slate-800/80 bg-cyber-900/50 flex flex-wrap items-center justify-between gap-2.5 shrink-0">
                  <div className="flex items-center gap-1 bg-cyber-950 p-1 rounded-xl border border-slate-800/90">
                    <button
                      type="button"
                      disabled={switchingMode}
                      onClick={() => void handleToggleMode('VULNERABLE')}
                      className={`relative inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                        status.mode === 'VULNERABLE'
                          ? 'text-white'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {status.mode === 'VULNERABLE' && (
                        <motion.span
                          layoutId="lab-mode-pill"
                          transition={SPRING_SNAPPY}
                          className="absolute inset-0 rounded-lg bg-rose-600/90 border border-rose-400/30 shadow-[0_0_14px_-2px_rgba(244,63,94,0.6)]"
                        />
                      )}
                      <ShieldAlert className="w-3.5 h-3.5 relative z-10" />
                      <span className="relative z-10">Vulnerable (Thực tế)</span>
                    </button>
                    <button
                      type="button"
                      disabled={switchingMode}
                      onClick={() => void handleToggleMode('SECURE')}
                      className={`relative inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                        status.mode === 'SECURE'
                          ? 'text-white'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {status.mode === 'SECURE' && (
                        <motion.span
                          layoutId="lab-mode-pill"
                          transition={SPRING_SNAPPY}
                          className="absolute inset-0 rounded-lg bg-emerald-600/90 border border-emerald-400/30 shadow-[0_0_14px_-2px_rgba(16,185,129,0.6)]"
                        />
                      )}
                      <Shield className="w-3.5 h-3.5 relative z-10" />
                      <span className="relative z-10">Secure (Đã vá)</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => void fetchStatus()}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700/60 text-[11px] font-medium text-slate-200 transition-colors active:scale-[0.97]"
                      title="Xem SQL vừa chạy"
                    >
                      <Database className="w-3 h-3 text-cyan-400" />
                      <span>SQL vừa chạy</span>
                    </button>
                    <button
                      type="button"
                      disabled={resettingDemo}
                      onClick={() => void handleResetDemo()}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-[11px] font-medium text-amber-300 transition-colors active:scale-[0.97]"
                    >
                      <RefreshCw
                        className={`w-3 h-3 ${resettingDemo ? 'animate-spin' : ''}`}
                      />
                      <span>Reset DB</span>
                    </button>
                  </div>
                </div>

                {/* Last Executed SQL Telemetry */}
                <AnimatePresence>
                  {status.lastQuery && (
                    <motion.div
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={TRANSITION_FAST}
                      className={`mx-5 mt-3 rounded-xl p-3 space-y-1.5 shrink-0 border ${
                        status.lastQuery.mode === 'VULNERABLE'
                          ? 'bg-rose-950/20 border-rose-500/30'
                          : 'bg-emerald-950/20 border-emerald-500/30'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-mono text-cyan-300 flex items-center gap-1.5">
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              status.lastQuery.error
                                ? 'bg-rose-400'
                                : 'bg-emerald-400'
                            }`}
                          />
                          {status.lastQuery.endpoint} · {status.lastQuery.mode}
                        </span>
                        <span
                          className={`font-mono font-semibold tabular-nums ${
                            status.lastQuery.error
                              ? 'text-rose-400'
                              : 'text-emerald-400'
                          }`}
                        >
                          {status.lastQuery.error
                            ? 'SQL Error'
                            : `${status.lastQuery.rowCount} rows`}
                        </span>
                      </div>
                      <pre className="text-[11px] font-mono text-amber-200 bg-black/35 rounded-lg px-2.5 py-2 border border-white/5 whitespace-pre-wrap break-all max-h-24 overflow-y-auto cyber-scroll">
                        {status.lastQuery.sql}
                      </pre>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Page Tabs */}
                <div className="px-5 pt-3 pb-2.5 border-b border-slate-800/80 flex flex-wrap gap-1.5 shrink-0">
                  {SQLI_CHEATSHEET.map((group) => {
                    const isCurrent = group.route === currentRoute;
                    const isActive = group.route === selectedRoute;
                    return (
                      <button
                        key={group.route}
                        type="button"
                        onClick={() => setSelectedRoute(group.route)}
                        className={`relative px-3 py-1.5 rounded-xl text-xs font-medium transition-colors border ${
                          isActive
                            ? 'border-cyan-400/50 text-white'
                            : 'bg-cyber-900/70 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                        }`}
                      >
                        {isActive && (
                          <motion.span
                            layoutId="lab-page-tab"
                            transition={SPRING_SNAPPY}
                            className="absolute inset-0 rounded-xl bg-gradient-to-b from-blue-600/90 to-blue-700/90 shadow-[0_0_16px_-4px_rgba(37,99,235,0.65)]"
                          />
                        )}
                        <span className="relative z-10 inline-flex items-center gap-1.5">
                          {group.label}
                          {isCurrent && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-white/15 text-cyan-100 font-semibold">
                              Đang mở
                            </span>
                          )}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Payload List */}
                <div className="flex-1 overflow-y-auto cyber-scroll p-5 space-y-3">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeGroup.route}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={TRANSITION_FAST}
                      className="space-y-3"
                    >
                      {activeGroup.items.map((item, idx) => {
                        const copied = copiedId === item.id;
                        return (
                          <motion.div
                            key={item.id}
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ ...TRANSITION_FAST, delay: idx * 0.03 }}
                            className="cyber-surface rounded-2xl border border-slate-800/90 hover:border-cyan-500/30 p-4 space-y-2.5 transition-colors"
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div>
                                <h3 className="text-xs sm:text-sm font-semibold text-white leading-snug">
                                  {item.title}
                                </h3>
                                <p className="text-[11px] text-cyan-400/90 mt-0.5 font-medium">
                                  {item.targetField}
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() =>
                                  void handleCopy(item.id, item.payload)
                                }
                                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold shrink-0 whitespace-nowrap transition-all active:scale-[0.96] ${
                                  copied
                                    ? 'bg-emerald-600 text-white shadow-[0_0_14px_-2px_rgba(16,185,129,0.55)]'
                                    : 'bg-blue-600 hover:bg-blue-500 text-white shadow-[0_0_12px_-3px_rgba(37,99,235,0.55)]'
                                }`}
                              >
                                {copied ? (
                                  <>
                                    <Check className="w-3.5 h-3.5" />
                                    <span>Đã copy</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="w-3.5 h-3.5" />
                                    <span>Copy</span>
                                  </>
                                )}
                              </button>
                            </div>

                            <pre className="rounded-xl bg-[#050810] border border-slate-800/90 px-3.5 py-2.5 text-xs font-mono text-amber-300 whitespace-pre-wrap break-all select-all leading-relaxed">
                              {item.payload}
                            </pre>

                            <p className="text-[11px] text-slate-400 leading-relaxed">
                              {item.note}
                            </p>
                          </motion.div>
                        );
                      })}
                    </motion.div>
                  </AnimatePresence>
                </div>
              </>
            ) : (
              /* FULL CYBERSECURITY LAB + PIXEL ART SVG DIAGRAMS WORKSPACE */
              <>
                <div className="px-4 sm:px-5 py-2.5 border-b border-slate-800/80 bg-[#0D0608] flex flex-wrap gap-1.5 shrink-0">
                  {LAB_FULL_TABS.map((tab) => {
                    const Icon = tab.icon;
                    const active = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setActiveTab(tab.id)}
                        className={`relative inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors whitespace-nowrap ${
                          active
                            ? 'border-rose-400/50 text-white'
                            : 'bg-[#160A0D] border-slate-800 text-slate-400 hover:text-slate-200 hover:border-[#7F1D1D]'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="full-lab-tab-pill"
                            transition={SPRING_SNAPPY}
                            className="absolute inset-0 rounded-xl bg-gradient-to-b from-rose-600/90 to-red-700/90 shadow-[0_0_16px_-4px_rgba(244,63,94,0.6)]"
                          />
                        )}
                        <Icon className="w-3.5 h-3.5 relative z-10" />
                        <span className="relative z-10">{tab.label}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex-1 overflow-y-auto cyber-scroll p-4 sm:p-6 bg-[#070910]">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeTab}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={TRANSITION_FAST}
                    >
                      {activeTab === 'dashboard' && (
                        <LabDashboard
                          overview={effectiveOverview}
                          isAuthenticated={isAuthenticated}
                          onNavigateTab={(next) =>
                            setActiveTab(next as LabTabId)
                          }
                          onResetSandbox={() => handleResetSandbox(false)}
                          resetting={resettingLab}
                        />
                      )}

                      {activeTab === 'learning' && (
                        <LearningCenter
                          lessonProgress={effectiveOverview.lessonProgress}
                          onSaveChapterProgress={(id, completed, quizScore) =>
                            handleSaveProgress('CHAPTER', id, completed, quizScore)
                          }
                        />
                      )}

                      {activeTab === 'erd' && (
                        <DatabaseExplorer sandbox={sandbox} />
                      )}

                      {activeTab === 'vuln' && <VulnerabilityAnalysis />}

                      {activeTab === 'simulator' && (
                        <Simulator
                          sandbox={sandbox}
                          selectedScenario={selectedScenario}
                          onScenarioChange={setSelectedScenario}
                          mode={simMode}
                          onModeChange={setSimMode}
                          manualInput={manualInput}
                          onManualInputChange={setManualInput}
                          lastResult={lastResult}
                          onAnalyzed={(res) => setLastResult(res)}
                          onExecuted={handleExecutedSimulation}
                        />
                      )}

                      {activeTab === 'visualizer' && (
                        <QueryVisualizationView
                          sandbox={sandbox}
                          scenario={selectedScenario}
                          onScenarioChange={setSelectedScenario}
                          manualInput={manualInput}
                          onManualInputChange={setManualInput}
                        />
                      )}

                      {activeTab === 'guided' && (
                        <GuidedLabs
                          lessonProgress={effectiveOverview.lessonProgress}
                          onOpenScenarioInSimulator={(sc, md) => {
                            setSelectedScenario(sc);
                            setSimMode(md);
                            setActiveTab('simulator');
                          }}
                          onSaveGuidedLabProgress={(id, completed, quizScore) =>
                            handleSaveProgress(
                              'GUIDED_LAB',
                              id,
                              completed,
                              quizScore
                            )
                          }
                        />
                      )}

                      {activeTab === 'challenges' && (
                        <Challenges
                          challengeSummary={effectiveOverview.challengeSummary}
                          securityScore={effectiveOverview.stats.securityScore}
                          onSubmitChallenge={handleSubmitChallenge}
                        />
                      )}

                      {activeTab === 'logs' && (
                        <ActivityLogs
                          logs={effectiveLogs.items}
                          page={logsPage}
                          totalPages={effectiveLogs.totalPages}
                          total={effectiveLogs.total}
                          onPageChange={(nextPage) => setLogsPage(nextPage)}
                          onReset={(inc) => handleResetSandbox(inc)}
                          resetting={resettingLab}
                        />
                      )}
                    </motion.div>
                  </AnimatePresence>
                </div>
              </>
            )}

            <div className="px-5 py-2.5 border-t border-slate-800/80 bg-[#12080B] text-[11px] text-slate-400 flex items-center justify-between shrink-0">
              <span>
                {isQuickMode
                  ? 'Dán trực tiếp lệnh vào ô nhập trên trang web hoặc mở tab Phòng Lab & Sơ đồ Pixel.'
                  : 'Mọi mô phỏng trong Phòng Lab chạy trên Sandbox biệt lập — không ảnh hưởng tài khoản ngân hàng.'}
              </span>
              <kbd className="font-mono px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-300">
                Shift + CapsLock
              </kbd>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
