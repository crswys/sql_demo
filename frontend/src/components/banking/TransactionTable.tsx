import { ArrowDownLeft, ArrowUpRight } from 'lucide-react';
import type { TransactionDTO } from '../../types/contracts';
import { formatDateTime, formatVnd } from '../../utils/format';
import { Badge } from '../ui/Badge';

interface TransactionTableProps {
  transactions: TransactionDTO[];
  emptyMessage?: string;
}

export function TransactionTable({
  transactions,
  emptyMessage = 'Không có giao dịch nào phù hợp.',
}: TransactionTableProps) {
  if (transactions.length === 0) {
    return (
      <div className="py-12 text-center text-sm text-slate-500 border border-dashed border-slate-200 rounded-xl bg-slate-50/50">
        {emptyMessage}
      </div>
    );
  }

  return (
    <>
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <th className="py-3 pr-4">Giao dịch</th>
              <th className="py-3 px-4">Đối tác</th>
              <th className="py-3 px-4">Mã tham chiếu</th>
              <th className="py-3 px-4">Thời gian</th>
              <th className="py-3 px-4">Trạng thái</th>
              <th className="py-3 pl-4 text-right">Số tiền</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {transactions.map((tx) => {
              const isIncome = tx.type === 'INCOME';
              return (
                <tr
                  key={tx.id}
                  className="hover:bg-blue-50/35 transition-colors duration-150"
                >
                  <td className="py-3.5 pr-4">
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ring-1 ring-inset ${
                          isIncome
                            ? 'bg-emerald-50 text-emerald-600 ring-emerald-200/70'
                            : 'bg-slate-100 text-navy-900 ring-slate-200/80'
                        }`}
                      >
                        {isIncome ? (
                          <ArrowDownLeft className="w-4 h-4" />
                        ) : (
                          <ArrowUpRight className="w-4 h-4" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium text-navy-900 truncate max-w-[240px]">
                          {tx.description}
                        </p>
                        <p className="text-xs text-slate-500">{tx.category}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <p className="font-medium text-slate-800">{tx.counterparty}</p>
                    {tx.counterpartyAccount && (
                      <p className="text-xs text-slate-500 font-mono tabular-nums">
                        {tx.counterpartyAccount}
                      </p>
                    )}
                  </td>
                  <td className="py-3.5 px-4 font-mono text-xs text-slate-600 tabular-nums">
                    {tx.referenceCode}
                  </td>
                  <td className="py-3.5 px-4 text-xs text-slate-600 whitespace-nowrap tabular-nums">
                    {formatDateTime(tx.createdAt)}
                  </td>
                  <td className="py-3.5 px-4">
                    <Badge variant={tx.status === 'COMPLETED' ? 'success' : 'warning'}>
                      {tx.status === 'COMPLETED' ? 'Thành công' : tx.status}
                    </Badge>
                  </td>
                  <td
                    className={`py-3.5 pl-4 text-right font-semibold whitespace-nowrap tabular-nums ${
                      isIncome ? 'text-emerald-600' : 'text-navy-900'
                    }`}
                  >
                    {isIncome ? '+' : '-'}
                    {formatVnd(tx.amount)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="md:hidden divide-y divide-slate-100">
        {transactions.map((tx) => {
          const isIncome = tx.type === 'INCOME';
          return (
            <div key={tx.id} className="py-3.5 flex items-start justify-between gap-3">
              <div className="flex items-start gap-3 min-w-0">
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ring-1 ring-inset ${
                    isIncome
                      ? 'bg-emerald-50 text-emerald-600 ring-emerald-200/70'
                      : 'bg-slate-100 text-navy-900 ring-slate-200/80'
                  }`}
                >
                  {isIncome ? (
                    <ArrowDownLeft className="w-4 h-4" />
                  ) : (
                    <ArrowUpRight className="w-4 h-4" />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-navy-900 truncate">
                    {tx.description}
                  </p>
                  <p className="text-xs text-slate-600">{tx.counterparty}</p>
                  <p className="text-[11px] text-slate-400 mt-0.5 tabular-nums">
                    {formatDateTime(tx.createdAt)} · {tx.referenceCode}
                  </p>
                </div>
              </div>
              <div className="text-right shrink-0">
                <p
                  className={`text-sm font-semibold tabular-nums ${
                    isIncome ? 'text-emerald-600' : 'text-navy-900'
                  }`}
                >
                  {isIncome ? '+' : '-'}
                  {formatVnd(tx.amount)}
                </p>
                <span className="text-[11px] text-emerald-700 font-medium">
                  Thành công
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
