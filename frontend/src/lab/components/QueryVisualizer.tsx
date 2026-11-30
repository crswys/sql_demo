import { motion } from 'framer-motion';
import { AlertTriangle, CheckCircle2, Info } from 'lucide-react';
import {
  SCENARIOS,
  type QueryToken,
  type SimulationResult,
  type TokenKind,
} from '../engine/mockSqlEngine';
import { TRANSITION_FAST } from '../../utils/motion';

const TOKEN_STYLE_MAP: Record<TokenKind, string> = {
  SQL_KEYWORD: 'text-cyan-300 font-semibold',
  IDENTIFIER: 'text-slate-200',
  VALID_DATA:
    'text-emerald-300 bg-emerald-500/15 border border-emerald-500/30 px-1.5 py-0.5 rounded-md',
  STRING_DELIMITER:
    'text-amber-300 bg-amber-500/15 border border-amber-500/40 px-1 py-0.5 rounded-md font-bold',
  LOGIC_OPERATOR:
    'text-rose-200 bg-rose-500/20 border border-rose-500/40 px-1.5 py-0.5 rounded-md font-bold',
  INJECTED_CONDITION:
    'text-rose-200 bg-rose-500/20 border border-rose-500/40 px-1.5 py-0.5 rounded-md underline decoration-rose-400',
  CLAUSE_INJECTION:
    'text-fuchsia-200 bg-fuchsia-500/20 border border-fuchsia-500/40 px-1.5 py-0.5 rounded-md font-bold',
  COMMENT_MARKER:
    'text-slate-400 bg-slate-800/90 border border-slate-700/70 px-1.5 py-0.5 rounded-md line-through',
  PLACEHOLDER:
    'text-emerald-200 bg-emerald-500/25 px-2 py-0.5 rounded-md font-bold border border-emerald-400/50 shadow-[0_0_10px_-2px_rgba(16,185,129,0.45)]',
  OPERATOR: 'text-slate-300',
  WHITESPACE: '',
};

const LEGEND_ITEMS = [
  { label: 'Từ khóa SQL gốc', sample: 'SELECT / WHERE', cls: TOKEN_STYLE_MAP.SQL_KEYWORD },
  { label: 'Dữ liệu hợp lệ', sample: 'khoa_tm', cls: TOKEN_STYLE_MAP.VALID_DATA },
  { label: 'Dấu nháy thoát chuỗi', sample: "'", cls: TOKEN_STYLE_MAP.STRING_DELIMITER },
  { label: 'Toán tử / Điều kiện chèn', sample: "OR '1'='1'", cls: TOKEN_STYLE_MAP.LOGIC_OPERATOR },
  { label: 'Mệnh đề mở rộng / Chú thích', sample: '-- / UNION', cls: TOKEN_STYLE_MAP.COMMENT_MARKER },
  { label: 'Placeholder an toàn', sample: '?', cls: TOKEN_STYLE_MAP.PLACEHOLDER },
];

export function QueryVisualizer({
  result,
  showScenarioContext = true,
}: {
  result: SimulationResult;
  showScenarioContext?: boolean;
}) {
  const scenarioDef = SCENARIOS[result.scenario];
  const interestingTokens = result.tokens.filter(
    (t) =>
      t.note &&
      (t.kind === 'STRING_DELIMITER' ||
        t.kind === 'LOGIC_OPERATOR' ||
        t.kind === 'INJECTED_CONDITION' ||
        t.kind === 'CLAUSE_INJECTION' ||
        t.kind === 'COMMENT_MARKER' ||
        t.kind === 'PLACEHOLDER')
  );

  const isSecureMode = result.mode === 'SECURE';

  return (
    <div className="space-y-4">
      {showScenarioContext && (
        <div
          className={`rounded-xl bg-cyber-950/90 border p-4 space-y-2.5 transition-colors duration-200 ${
            isSecureMode
              ? 'border-emerald-500/30 shadow-[0_0_24px_-12px_rgba(16,185,129,0.45)]'
              : 'border-rose-500/30 shadow-[0_0_24px_-12px_rgba(244,63,94,0.4)]'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Truy vấn mẫu ban đầu ({scenarioDef.title})
            </span>
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border transition-colors ${
                isSecureMode
                  ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
                  : 'bg-rose-500/15 text-rose-300 border-rose-500/40'
              }`}
            >
              {isSecureMode
                ? 'Chế độ Prepared Statement'
                : 'Chế độ Nối chuỗi (Vulnerable)'}
            </span>
          </div>
          <pre className="text-xs font-mono text-slate-300 whitespace-pre-wrap break-all bg-[#050810] rounded-lg p-3 border border-slate-800/90">
            {result.templateQuery}
          </pre>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="bg-[#050810] rounded-lg p-3 border border-slate-800/90">
              <p className="text-slate-400 mb-1 text-[11px]">
                Dữ liệu đầu vào (Raw Input)
              </p>
              <code className="text-amber-300 font-mono break-all">
                {result.rawInput === '' ? '(chuỗi rỗng)' : result.rawInput}
              </code>
            </div>
            <div className="bg-[#050810] rounded-lg p-3 border border-slate-800/90">
              <p className="text-slate-400 mb-1 text-[11px]">
                {isSecureMode ? 'Tham số được Bind (?)' : 'Kiểu ghép tham số'}
              </p>
              {isSecureMode ? (
                <code className="text-emerald-300 font-mono break-all">
                  {JSON.stringify(result.boundParameters)}
                </code>
              ) : (
                <span className="text-rose-300">
                  Nối chuỗi trực tiếp không tách ranh giới Data / Code
                </span>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="rounded-xl bg-[#050810] border border-slate-800/90 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Phân tích Token câu truy vấn sau xử lý
          </span>
          {result.injectionDetected ? (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-300 bg-rose-500/10 border border-rose-500/30 px-2.5 py-0.5 rounded-full">
              <AlertTriangle className="w-3.5 h-3.5" />
              Cấu trúc SQL bị thay đổi
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300 bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-0.5 rounded-full">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Cấu trúc SQL nguyên vẹn
            </span>
          )}
        </div>

        <motion.div
          key={`${result.mode}-${result.rawInput}-${result.scenario}`}
          initial={{ opacity: 0.7 }}
          animate={{ opacity: 1 }}
          transition={TRANSITION_FAST}
          className="p-3.5 rounded-xl bg-cyber-900/90 border border-slate-800 font-mono text-xs sm:text-sm leading-loose break-all"
        >
          {result.tokens.map((token: QueryToken, index: number) => (
            <span
              key={`${index}-${token.text}`}
              title={token.note}
              className={`${TOKEN_STYLE_MAP[token.kind]} transition-colors duration-150`}
            >
              {token.text}
            </span>
          ))}
        </motion.div>

        <div className="flex flex-wrap gap-2 pt-1">
          {LEGEND_ITEMS.map((item) => (
            <div
              key={item.label}
              className="inline-flex items-center gap-1.5 text-[11px] text-slate-400 bg-cyber-900/80 border border-slate-800 px-2.5 py-1 rounded-lg"
            >
              <code className={`font-mono ${item.cls}`}>{item.sample}</code>
              <span>{item.label}</span>
            </div>
          ))}
        </div>
      </div>

      {interestingTokens.length > 0 && (
        <div className="rounded-xl bg-cyber-900/70 border border-slate-800/90 p-4 space-y-2.5">
          <p className="text-[11px] font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
            <Info className="w-3.5 h-3.5 text-cyan-400" />
            Phân giải Token nổi bật
          </p>
          <ul className="space-y-2 text-xs text-slate-300">
            {interestingTokens.slice(0, 6).map((tok, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <code
                  className={`font-mono shrink-0 ${TOKEN_STYLE_MAP[tok.kind]}`}
                >
                  {tok.text}
                </code>
                <span className="text-slate-400 leading-relaxed">
                  — {tok.note}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="rounded-xl bg-cyber-900/70 border border-slate-800/90 p-4 space-y-2">
        <p className="text-[11px] font-semibold text-slate-300 uppercase tracking-wider">
          Giải thích từng bước bằng tiếng Việt
        </p>
        <p className="text-xs text-cyan-300 font-semibold">
          {result.structuralChangeSummary}
        </p>
        <ul className="space-y-1.5 text-xs text-slate-300 leading-relaxed">
          {result.stepByStepExplanation.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
