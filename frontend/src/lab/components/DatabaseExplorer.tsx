import { useState } from 'react';
import { motion } from 'framer-motion';
import { Database, Lock, TableProperties } from 'lucide-react';
import type { SandboxDataset } from '../types';
import { SPRING_SNAPPY } from '../../utils/motion';
import { SandboxErdDiagram } from './SvgDiagrams';

interface DatabaseExplorerProps {
  sandbox: SandboxDataset;
}

type TableKey = 'mock_accounts' | 'mock_transactions' | 'mock_audit_records';

const TABLE_METADATA: Record<
  TableKey,
  {
    description: string;
    columns: Array<{ name: string; type: string; note: string }>;
    sampleQuery: string;
  }
> = {
  mock_accounts: {
    description:
      'Bảng tài khoản giả lập riêng của Lab Sandbox (tách biệt hoàn toàn khỏi bảng users thật).',
    columns: [
      { name: 'id', type: 'INTEGER PK', note: 'Khóa chính tự tăng' },
      {
        name: 'accountCode',
        type: 'TEXT UNIQUE',
        note: 'Mã tài khoản (LAB-1001..1006)',
      },
      { name: 'holderName', type: 'TEXT', note: 'Tên chủ tài khoản mẫu' },
      { name: 'username', type: 'TEXT', note: 'Tên đăng nhập sandbox' },
      { name: 'role', type: 'TEXT', note: 'CUSTOMER / VIP / ANALYST_DEMO' },
      { name: 'balance', type: 'INTEGER', note: 'Số dư mô phỏng (VND)' },
      { name: 'status', type: 'TEXT', note: 'ACTIVE hoặc LOCKED' },
      {
        name: 'pinHint',
        type: 'TEXT',
        note: 'Chuỗi gợi ý giả lập (không phải mật khẩu thật)',
      },
    ],
    sampleQuery:
      "SELECT accountCode, holderName, role, balance, status FROM mock_accounts WHERE status = 'ACTIVE';",
  },
  mock_transactions: {
    description:
      'Bảng lịch sử giao dịch giả lập gắn với accountCode trong Sandbox.',
    columns: [
      { name: 'id', type: 'INTEGER PK', note: 'Khóa chính tự tăng' },
      {
        name: 'accountCode',
        type: 'TEXT FK',
        note: 'Tham chiếu mock_accounts.accountCode',
      },
      { name: 'txCode', type: 'TEXT', note: 'Mã giao dịch mẫu' },
      { name: 'txType', type: 'TEXT', note: 'CREDIT (Thu) hoặc DEBIT (Chi)' },
      { name: 'amount', type: 'INTEGER', note: 'Số tiền giao dịch (VND)' },
      {
        name: 'merchantOrPeer',
        type: 'TEXT',
        note: 'Đối tác giao dịch giả lập',
      },
      { name: 'note', type: 'TEXT', note: 'Ghi chú nội dung giao dịch' },
      { name: 'txDate', type: 'TEXT', note: 'Thời điểm giao dịch mẫu' },
    ],
    sampleQuery:
      'SELECT txCode, accountCode, txType, amount, note FROM mock_transactions ORDER BY txDate DESC;',
  },
  mock_audit_records: {
    description:
      'Bảng nhật ký kiểm toán giả lập trong Sandbox dùng để minh họa bài UNION-based SQLi.',
    columns: [
      { name: 'id', type: 'INTEGER PK', note: 'Khóa chính tự tăng' },
      { name: 'eventCode', type: 'TEXT', note: 'Mã sự kiện (AUD-901..905)' },
      { name: 'actor', type: 'TEXT', note: 'Tên tài khoản thực hiện' },
      { name: 'severity', type: 'TEXT', note: 'INFO / WARN / HIGH' },
      { name: 'summary', type: 'TEXT', note: 'Tóm tắt sự kiện' },
      { name: 'createdAt', type: 'TEXT', note: 'Thời gian ghi nhận' },
    ],
    sampleQuery:
      "SELECT eventCode, actor, severity, summary FROM mock_audit_records WHERE severity != 'INFO';",
  },
};

export function DatabaseExplorer({ sandbox }: DatabaseExplorerProps) {
  const [activeTable, setActiveTable] = useState<TableKey>('mock_accounts');
  const [predefinedResult, setPredefinedResult] = useState<
    'ALL' | 'ACTIVE_ACCOUNTS' | 'HIGH_AUDIT'
  >('ALL');

  const meta = TABLE_METADATA[activeTable];
  const rows =
    activeTable === 'mock_accounts'
      ? predefinedResult === 'ACTIVE_ACCOUNTS'
        ? sandbox.mock_accounts.filter((a) => a.status === 'ACTIVE')
        : sandbox.mock_accounts
      : activeTable === 'mock_transactions'
        ? sandbox.mock_transactions
        : predefinedResult === 'HIGH_AUDIT'
          ? sandbox.mock_audit_records.filter((r) => r.severity !== 'INFO')
          : sandbox.mock_audit_records;

  return (
    <div className="space-y-6">
      <div className="cyber-surface flex flex-col sm:flex-row sm:items-center justify-between gap-3 border border-slate-800/90 rounded-2xl p-4 sm:p-5">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2 tracking-tight">
            <Database className="w-5 h-5 text-cyan-400" />
            <span>Database Explorer (Read-Only Lab Sandbox)</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Chỉ hiển thị 3 bảng mẫu của Lab. Không kết nối bảng users, sessions hay
            chạy SQL tự do.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-xs text-emerald-300 font-medium shrink-0">
          <Lock className="w-3.5 h-3.5" />
          Chế độ Chỉ đọc (Isolated Sandbox)
        </span>
      </div>

      {/* SVG ERD Diagram */}
      <div className="cyber-surface border border-slate-800/90 rounded-2xl p-5 space-y-3">
        <h3 className="text-sm font-semibold text-white">
          Sơ đồ Quan hệ Thực thể (ERD — Lab Sandbox)
        </h3>
        <SandboxErdDiagram />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-4 space-y-4">
          <div className="cyber-surface border border-slate-800/90 rounded-2xl p-4 space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
              Danh sách Bảng Sandbox
            </p>
            {(Object.keys(TABLE_METADATA) as TableKey[]).map((key) => {
              const count = sandbox[key].length;
              const active = activeTable === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    setActiveTable(key);
                    setPredefinedResult('ALL');
                  }}
                  className={`relative w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-mono transition-colors ${
                    active
                      ? 'text-white font-semibold'
                      : 'bg-[#050810] text-slate-300 hover:bg-slate-800/80'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="db-explorer-table-pill"
                      transition={SPRING_SNAPPY}
                      className="absolute inset-0 rounded-xl bg-blue-600 shadow-[0_0_16px_-4px_rgba(37,99,235,0.65)]"
                    />
                  )}
                  <span className="relative z-10">{key}</span>
                  <span className="relative z-10 opacity-85 tabular-nums">
                    {count} rows
                  </span>
                </button>
              );
            })}
          </div>

          <div className="cyber-surface border border-slate-800/90 rounded-2xl p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-cyan-300">
              <TableProperties className="w-4 h-4" />
              <span>Cấu trúc Cột ({activeTable})</span>
            </div>
            <p className="text-xs text-slate-400">{meta.description}</p>
            <div className="space-y-1.5">
              {meta.columns.map((col) => (
                <div
                  key={col.name}
                  className="rounded-lg bg-[#050810] border border-slate-800 px-3 py-2 text-xs"
                >
                  <div className="flex items-center justify-between font-mono">
                    <span className="text-slate-100 font-semibold">
                      {col.name}
                    </span>
                    <span className="text-cyan-400 text-[11px]">{col.type}</span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-0.5">{col.note}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-8 cyber-surface border border-slate-800/90 rounded-2xl p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-white font-mono">
                {activeTable}
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Truy vấn mẫu định nghĩa sẵn:
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setPredefinedResult('ALL')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                  predefinedResult === 'ALL'
                    ? 'bg-blue-600 border-blue-500 text-white'
                    : 'bg-[#050810] border-slate-800 text-slate-300 hover:border-slate-700'
                }`}
              >
                Tất cả bản ghi
              </button>
              {activeTable === 'mock_accounts' && (
                <button
                  type="button"
                  onClick={() => setPredefinedResult('ACTIVE_ACCOUNTS')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                    predefinedResult === 'ACTIVE_ACCOUNTS'
                      ? 'bg-blue-600 border-blue-500 text-white'
                      : 'bg-[#050810] border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  Lọc status = ACTIVE
                </button>
              )}
              {activeTable === 'mock_audit_records' && (
                <button
                  type="button"
                  onClick={() => setPredefinedResult('HIGH_AUDIT')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                    predefinedResult === 'HIGH_AUDIT'
                      ? 'bg-blue-600 border-blue-500 text-white'
                      : 'bg-[#050810] border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  Lọc WARN / HIGH
                </button>
              )}
            </div>
          </div>

          <pre className="text-xs font-mono text-cyan-300 bg-[#050810] border border-slate-800 rounded-xl p-3 overflow-x-auto cyber-scroll">
            {meta.sampleQuery}
          </pre>

          <div className="overflow-x-auto cyber-scroll rounded-xl border border-slate-800 bg-[#050810]">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-cyber-900 text-slate-400 border-b border-slate-800">
                  {meta.columns.map((col) => (
                    <th
                      key={col.name}
                      className="px-3 py-2.5 font-mono whitespace-nowrap"
                    >
                      {col.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {rows.map((row, idx) => {
                  const record = row as unknown as Record<string, string | number>;
                  return (
                    <tr key={idx} className="hover:bg-slate-900/50 transition-colors">
                      {meta.columns.map((col) => (
                        <td
                          key={col.name}
                          className="px-3 py-2.5 font-mono text-slate-200 whitespace-nowrap tabular-nums"
                        >
                          {String(record[col.name] ?? '')}
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
