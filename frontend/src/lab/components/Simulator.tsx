import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  CheckCircle2,
  Eraser,
  Play,
  ScanSearch,
  Shield,
  ShieldAlert,
} from 'lucide-react';
import {
  analyzeAndSimulate,
  SCENARIOS,
  type ExecutionMode,
  type RiskLevel,
  type ScenarioId,
  type SimulationResult,
} from '../engine/mockSqlEngine';
import type { SandboxDataset } from '../types';
import { SPRING_SNAPPY } from '../../utils/motion';
import { QueryVisualizer } from './QueryVisualizer';

interface SimulatorProps {
  sandbox: SandboxDataset;
  selectedScenario: ScenarioId;
  onScenarioChange: (scenario: ScenarioId) => void;
  mode: ExecutionMode;
  onModeChange: (mode: ExecutionMode) => void;
  manualInput: string;
  onManualInputChange: (value: string) => void;
  lastResult: SimulationResult | null;
  onAnalyzed: (result: SimulationResult) => void;
  onExecuted: (result: SimulationResult) => Promise<void>;
}

const RISK_STYLES: Record<RiskLevel, string> = {
  SAFE: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40',
  LOW: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/40',
  MEDIUM: 'bg-amber-500/15 text-amber-300 border-amber-500/40',
  HIGH: 'bg-orange-500/15 text-orange-300 border-orange-500/40',
  CRITICAL: 'bg-rose-500/20 text-rose-300 border-rose-500/50',
};

export function Simulator({
  sandbox,
  selectedScenario,
  onScenarioChange,
  mode,
  onModeChange,
  manualInput,
  onManualInputChange,
  lastResult,
  onAnalyzed,
  onExecuted,
}: SimulatorProps) {
  const [statusMessage, setStatusMessage] = useState(
    'Chưa chạy — nhập dữ liệu thủ công và nhấn Analyze hoặc Run Simulation.'
  );
  const [running, setRunning] = useState(false);

  const scenarioDef = SCENARIOS[selectedScenario];

  const handleAnalyze = () => {
    const result = analyzeAndSimulate(
      selectedScenario,
      mode,
      manualInput,
      sandbox
    );
    onAnalyzed(result);
    setStatusMessage(
      `Đã phân tích token ở chế độ ${mode} (chưa ghi thay đổi vào Sandbox).`
    );
  };

  const handleRunSimulation = async () => {
    setRunning(true);
    try {
      const result = analyzeAndSimulate(
        selectedScenario,
        mode,
        manualInput,
        sandbox
      );
      await onExecuted(result);
      setStatusMessage(
        `Đã thực thi mô phỏng (${result.resultRows.length} bản ghi khớp, mức độ: ${result.riskLevel}).`
      );
    } finally {
      setRunning(false);
    }
  };

  const handleClear = () => {
    onManualInputChange('');
    setStatusMessage(
      'Đã xóa ô nhập liệu. Sẵn sàng cho kịch bản thử nghiệm mới.'
    );
  };

  const previewResult =
    lastResult ??
    analyzeAndSimulate(selectedScenario, mode, manualInput, sandbox);

  return (
    <div className="space-y-6">
      <div className="cyber-surface flex flex-col sm:flex-row sm:items-center justify-between gap-3 border border-slate-800/90 rounded-2xl p-4 sm:p-5">
        <div>
          <h2 className="text-lg font-bold text-white tracking-tight">
            Manual SQL Injection Simulator (100% Thủ công)
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Toàn bộ dữ liệu thử nghiệm do bạn tự nhập và tự kích hoạt. Simulator chỉ
            chạy trên dataset sandbox biệt lập, tuyệt đối không chạm DB ngân hàng.
          </p>
        </div>
        <span className="text-xs font-mono px-3 py-1.5 rounded-xl bg-[#050810] border border-slate-800 text-cyan-300 shrink-0 tabular-nums">
          {statusMessage}
        </span>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Khu vực A: Input Console */}
        <div className="xl:col-span-4 cyber-surface border border-slate-800/90 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-cyan-400">
              Khu vực A — Input Console
            </span>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-medium text-slate-300">
              Chọn kịch bản mô phỏng
            </label>
            <select
              value={selectedScenario}
              onChange={(e) => onScenarioChange(e.target.value as ScenarioId)}
              className="w-full rounded-xl bg-[#050810] border border-slate-700 text-slate-100 text-sm px-3 py-2.5 focus:outline-none focus:border-cyan-400 transition-colors"
            >
              {Object.values(SCENARIOS).map((sc) => (
                <option key={sc.id} value={sc.id}>
                  {sc.title}
                </option>
              ))}
            </select>
            <p className="text-xs text-slate-400">{scenarioDef.subtitle}</p>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-medium text-slate-300">
              Chế độ xử lý truy vấn
            </label>
            <div className="grid grid-cols-2 gap-1.5 bg-[#050810] p-1 rounded-xl border border-slate-800">
              <button
                type="button"
                onClick={() => onModeChange('VULNERABLE')}
                className={`relative flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors ${
                  mode === 'VULNERABLE'
                    ? 'text-rose-100'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {mode === 'VULNERABLE' && (
                  <motion.span
                    layoutId="sim-exec-mode"
                    transition={SPRING_SNAPPY}
                    className="absolute inset-0 rounded-lg bg-rose-600/80 border border-rose-400/40 shadow-[0_0_14px_-3px_rgba(244,63,94,0.6)]"
                  />
                )}
                <ShieldAlert className="w-4 h-4 relative z-10" />
                <span className="relative z-10">Vulnerable</span>
              </button>
              <button
                type="button"
                onClick={() => onModeChange('SECURE')}
                className={`relative flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors ${
                  mode === 'SECURE'
                    ? 'text-emerald-100'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {mode === 'SECURE' && (
                  <motion.span
                    layoutId="sim-exec-mode"
                    transition={SPRING_SNAPPY}
                    className="absolute inset-0 rounded-lg bg-emerald-600/80 border border-emerald-400/40 shadow-[0_0_14px_-3px_rgba(16,185,129,0.6)]"
                  />
                )}
                <Shield className="w-4 h-4 relative z-10" />
                <span className="relative z-10">Secure (?)</span>
              </button>
            </div>
            <p className="text-[11px] text-slate-400">
              {mode === 'VULNERABLE'
                ? 'Nối chuỗi trực tiếp (String Concatenation) — dễ thay đổi cấu trúc SQL.'
                : 'Prepared Statements (?) — tách biệt hoàn toàn cấu trúc SQL và dữ liệu.'}
            </p>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-medium text-slate-300">
              {scenarioDef.inputLabel}
            </label>
            <textarea
              rows={4}
              value={manualInput}
              onChange={(e) => onManualInputChange(e.target.value)}
              placeholder={scenarioDef.inputPlaceholder}
              className="w-full rounded-xl bg-[#050810] border border-slate-700 text-amber-200 font-mono text-sm p-3 placeholder:text-slate-600 focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-500/20 transition-all"
            />
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              onClick={handleAnalyze}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700/80 text-slate-100 text-xs font-semibold transition-all active:scale-[0.98]"
            >
              <ScanSearch className="w-4 h-4 text-cyan-400" />
              <span>Analyze</span>
            </button>
            <button
              type="button"
              disabled={running}
              onClick={() => void handleRunSimulation()}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-xs font-semibold shadow-[0_0_16px_-4px_rgba(37,99,235,0.6)] transition-all active:scale-[0.98]"
            >
              <Play className="w-4 h-4" />
              <span>{running ? 'Đang chạy...' : 'Run Simulation'}</span>
            </button>
            <button
              type="button"
              onClick={handleClear}
              className="inline-flex items-center justify-center gap-1 px-3 py-2.5 rounded-xl bg-[#050810] border border-slate-800 hover:bg-slate-800 text-slate-300 text-xs font-medium transition-colors active:scale-[0.98]"
              title="Xóa nội dung"
            >
              <Eraser className="w-4 h-4" />
              <span>Clear</span>
            </button>
          </div>
        </div>

        {/* Khu vực B: Query Visualization */}
        <div className="xl:col-span-4 cyber-surface border border-slate-800/90 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-cyan-400">
              Khu vực B — Query Visualization
            </span>
          </div>
          <QueryVisualizer result={previewResult} />
        </div>

        {/* Khu vực C: Simulation Result */}
        <div className="xl:col-span-4 cyber-surface border border-slate-800/90 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-cyan-400">
              Khu vực C — Simulation Result
            </span>
            <span
              className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                RISK_STYLES[previewResult.riskLevel]
              }`}
            >
              Risk: {previewResult.riskLevel}
            </span>
          </div>

          {previewResult.simulatedError && (
            <div className="rounded-xl bg-amber-500/10 border border-amber-500/40 p-3 text-xs text-amber-200 font-mono flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <span>{previewResult.simulatedError}</span>
            </div>
          )}

          {previewResult.diffRecords.length > 0 && (
            <div className="rounded-xl bg-[#050810] border border-rose-500/40 p-3.5 space-y-2">
              <p className="text-xs font-semibold text-rose-300 tabular-nums">
                Diff Trước / Sau khi cập nhật Sandbox ({previewResult.diffRecords.length} dòng)
              </p>
              <div className="space-y-1.5 text-xs">
                {previewResult.diffRecords.map((diff) => (
                  <div
                    key={diff.key}
                    className="flex items-center justify-between bg-cyber-900 rounded-lg px-2.5 py-1.5"
                  >
                    <span className="text-slate-200 font-mono">{diff.label}</span>
                    <span className="font-mono">
                      <span className="text-emerald-300">{diff.before}</span>
                      <span className="text-slate-500 mx-1.5">→</span>
                      <span className="text-rose-300">{diff.after}</span>
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="rounded-xl bg-[#050810] border border-slate-800 overflow-hidden">
            <div className="px-3.5 py-2.5 border-b border-slate-800 flex items-center justify-between text-xs text-slate-300">
              <span>Bảng bản ghi Sandbox trả về</span>
              <span className="font-mono text-cyan-300 tabular-nums">
                {previewResult.resultRows.length} rows
              </span>
            </div>
            {previewResult.resultRows.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-500">
                Không có bản ghi nào khớp điều kiện truy vấn.
              </div>
            ) : (
              <div className="overflow-x-auto max-h-64 cyber-scroll">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-cyber-900/90 text-slate-400 border-b border-slate-800">
                      {previewResult.resultColumns.map((col) => (
                        <th
                          key={col}
                          className="px-3 py-2 font-mono font-semibold whitespace-nowrap"
                        >
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/80">
                    {previewResult.resultRows.map((row, idx) => (
                      <tr key={idx} className="hover:bg-slate-900/50 transition-colors">
                        {previewResult.resultColumns.map((col) => (
                          <td
                            key={col}
                            className="px-3 py-2 text-slate-200 font-mono whitespace-nowrap tabular-nums"
                          >
                            {String(row[col] ?? '')}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="rounded-xl bg-[#050810] border border-emerald-500/35 p-3.5 space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
              <CheckCircle2 className="w-4 h-4" />
              <span>Mã nguồn khắc phục bằng Parameterized Query</span>
            </div>
            <pre className="text-[11px] font-mono text-emerald-200 whitespace-pre-wrap overflow-x-auto bg-cyber-900 rounded-lg p-3 border border-slate-800 cyber-scroll">
              {previewResult.remediationCode.secure}
            </pre>
            <p className="text-xs text-slate-300 leading-relaxed">
              {previewResult.remediationCode.explanation}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
