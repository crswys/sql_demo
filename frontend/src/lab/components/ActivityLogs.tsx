import { ChevronLeft, ChevronRight, History, RefreshCw } from 'lucide-react';
import { formatDateTime } from '../../utils/format';
import type { LabLogItem } from '../services/labApi';

interface ActivityLogsProps {
  logs: LabLogItem[];
  page: number;
  totalPages: number;
  total: number;
  onPageChange: (page: number) => void;
  onReset: (includeProgress: boolean) => Promise<void>;
  resetting: boolean;
}

export function ActivityLogs({
  logs,
  page,
  totalPages,
  total,
  onPageChange,
  onReset,
  resetting,
}: ActivityLogsProps) {
  return (
    <div className="space-y-6">
      <div className="cyber-surface border border-slate-800/90 rounded-2xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2 tracking-tight">
            <History className="w-5 h-5 text-cyan-400" />
            <span>Lab Activity Logs &amp; Quản lý Dữ liệu Sandbox</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Ghi nhận toàn bộ phiên mô phỏng, hoàn thành bài học và chấm điểm thử thách.
            Nút Reset chỉ khôi phục dữ liệu Lab Sandbox, không xóa tài khoản ngân hàng.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={resetting}
            onClick={() => void onReset(false)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-xs font-semibold transition-all active:scale-[0.98]"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${resetting ? 'animate-spin' : ''}`}
            />
            <span>Reset Demo Lab Data (Sandbox)</span>
          </button>
          <button
            type="button"
            disabled={resetting}
            onClick={() => void onReset(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-200 text-xs font-semibold border border-slate-700 transition-colors active:scale-[0.98]"
          >
            <span>Reset cả Tiến độ Lab</span>
          </button>
        </div>
      </div>

      <div className="cyber-surface border border-slate-800/90 rounded-2xl overflow-hidden">
        {logs.length === 0 ? (
          <div className="p-12 text-center text-xs text-slate-500">
            Chưa có bản ghi nhật ký Lab nào.
          </div>
        ) : (
          <div className="overflow-x-auto cyber-scroll">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-[#050810] text-slate-400 border-b border-slate-800">
                  <th className="px-4 py-3 font-semibold">Thời gian</th>
                  <th className="px-4 py-3 font-semibold">Hành động</th>
                  <th className="px-4 py-3 font-semibold">Chi tiết</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {logs.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-slate-900/50 transition-colors"
                  >
                    <td className="px-4 py-3 text-slate-400 whitespace-nowrap font-mono tabular-nums">
                      {formatDateTime(item.createdAt)}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className="px-2.5 py-1 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 font-mono font-semibold">
                        {item.action}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono text-slate-300 break-all">
                      {JSON.stringify(item.details)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="px-4 py-3 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400 tabular-nums">
          <span>
            Tổng {total} bản ghi · Trang {page} / {totalPages}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => onPageChange(Math.max(1, page - 1))}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#050810] border border-slate-800 text-slate-200 hover:border-slate-700 disabled:opacity-40 transition-colors"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Trước</span>
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => onPageChange(Math.min(totalPages, page + 1))}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#050810] border border-slate-800 text-slate-200 hover:border-slate-700 disabled:opacity-40 transition-colors"
            >
              <span>Sau</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
