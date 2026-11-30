import { ArrowLeftRight, Sparkles } from 'lucide-react';
import {
  analyzeAndSimulate,
  SCENARIOS,
  type ScenarioId,
} from '../engine/mockSqlEngine';
import type { SandboxDataset } from '../types';
import { QueryVisualizer } from './QueryVisualizer';

interface QueryVisualizationViewProps {
  sandbox: SandboxDataset;
  scenario: ScenarioId;
  onScenarioChange: (scenario: ScenarioId) => void;
  manualInput: string;
  onManualInputChange: (value: string) => void;
}

export function QueryVisualizationView({
  sandbox,
  scenario,
  onScenarioChange,
  manualInput,
  onManualInputChange,
}: QueryVisualizationViewProps) {
  const vulnerableResult = analyzeAndSimulate(
    scenario,
    'VULNERABLE',
    manualInput,
    sandbox
  );
  const secureResult = analyzeAndSimulate(
    scenario,
    'SECURE',
    manualInput,
    sandbox
  );

  return (
    <div className="space-y-6">
      <div className="cyber-surface border border-slate-800/90 rounded-2xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2 tracking-tight">
            <ArrowLeftRight className="w-5 h-5 text-cyan-400" />
            <span>Query Visualization — Đối chiếu Cấu trúc Token Song song</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Đồng bộ trực tiếp với Input của Simulator để so sánh tức thì cách một chuỗi
            đầu vào được phân tách token ở hai chế độ Vulnerable và Prepared Statements.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={scenario}
            onChange={(e) => onScenarioChange(e.target.value as ScenarioId)}
            className="rounded-xl bg-[#050810] border border-slate-700 text-slate-100 text-xs px-3 py-2.5 focus:outline-none focus:border-cyan-400 transition-colors"
          >
            {Object.values(SCENARIOS).map((sc) => (
              <option key={sc.id} value={sc.id}>
                {sc.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="cyber-surface border border-slate-800/90 rounded-2xl p-4 sm:p-5 space-y-2.5">
        <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span>Nhập chuỗi bất kỳ để quan sát cây Token thay đổi trực tiếp:</span>
        </label>
        <input
          type="text"
          value={manualInput}
          onChange={(e) => onManualInputChange(e.target.value)}
          placeholder="Nhập dữ liệu thủ công (ví dụ: khoa_tm hoặc chuỗi thử nghiệm học thuật)..."
          className="w-full rounded-xl bg-[#050810] border border-slate-700 text-amber-200 font-mono text-sm px-3.5 py-2.5 focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-500/20 transition-all"
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <div className="cyber-surface border border-rose-500/35 rounded-2xl p-5 space-y-3">
          <h3 className="text-sm font-bold text-rose-300">
            1. Nối chuỗi (Vulnerable String Concatenation)
          </h3>
          <QueryVisualizer result={vulnerableResult} />
        </div>

        <div className="cyber-surface border border-emerald-500/35 rounded-2xl p-5 space-y-3">
          <h3 className="text-sm font-bold text-emerald-300">
            2. Tham số hóa (Secure Prepared Statement)
          </h3>
          <QueryVisualizer result={secureResult} />
        </div>
      </div>
    </div>
  );
}
