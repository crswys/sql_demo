import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { MonthlyCashflowPoint } from '../../types/contracts';
import { formatVnd } from '../../utils/format';

interface BalanceChartProps {
  data: MonthlyCashflowPoint[];
}

interface CustomTooltipPayloadItem {
  name?: string;
  value?: number;
  color?: string;
  dataKey?: string;
}

function CashflowTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: CustomTooltipPayloadItem[];
  label?: string;
}) {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div className="rounded-xl bg-navy-950/95 backdrop-blur-md text-white border border-white/15 shadow-fintech-lg px-3.5 py-2.5 text-xs space-y-1.5">
      <p className="font-semibold text-blue-200 border-b border-white/10 pb-1">
        Kỳ {label}
      </p>
      {payload.map((entry) => {
        const isIncome = entry.dataKey === 'income';
        return (
          <div
            key={String(entry.dataKey)}
            className="flex items-center justify-between gap-4"
          >
            <span className="inline-flex items-center gap-1.5 text-slate-300">
              <span
                className={`w-2 h-2 rounded-full ${
                  isIncome ? 'bg-blue-500' : 'bg-slate-400'
                }`}
              />
              {isIncome ? 'Tiền vào (Thu)' : 'Tiền ra (Chi)'}
            </span>
            <span className="font-mono font-semibold text-white tabular-nums">
              {formatVnd(Number(entry.value ?? 0))}
            </span>
          </div>
        );
      })}
    </div>
  );
}

export function BalanceChart({ data }: BalanceChartProps) {
  if (data.length === 0) {
    return (
      <div className="h-64 flex items-center justify-center text-sm text-slate-500 border border-dashed border-slate-200 rounded-xl">
        Chưa có dữ liệu dòng tiền theo tháng.
      </div>
    );
  }

  return (
    <div className="w-full h-64">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          margin={{ top: 10, right: 12, left: 0, bottom: 0 }}
        >
          <defs>
            <linearGradient id="ntIncomeGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#3B82F6" stopOpacity={0.95} />
              <stop offset="100%" stopColor="#1D4ED8" stopOpacity={0.9} />
            </linearGradient>
            <linearGradient id="ntExpenseGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1E3A5F" stopOpacity={0.95} />
              <stop offset="100%" stopColor="#0B1F3A" stopOpacity={0.95} />
            </linearGradient>
          </defs>
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="#E2E8F0"
            vertical={false}
          />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 12, fill: '#64748B' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 11, fill: '#64748B' }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(value: number) =>
              value >= 1000000
                ? `${(value / 1000000).toFixed(1)}M`
                : value >= 1000
                  ? `${Math.round(value / 1000)}K`
                  : String(value)
            }
          />
          <Tooltip
            cursor={{ fill: 'rgba(29, 78, 216, 0.06)' }}
            content={<CashflowTooltip />}
          />
          <Legend
            formatter={(value: string) =>
              value === 'income' ? 'Tiền vào (Thu)' : 'Tiền ra (Chi)'
            }
            wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }}
          />
          <Bar
            dataKey="income"
            name="income"
            fill="url(#ntIncomeGrad)"
            radius={[6, 6, 0, 0]}
            maxBarSize={36}
            animationDuration={650}
          />
          <Bar
            dataKey="expense"
            name="expense"
            fill="url(#ntExpenseGrad)"
            radius={[6, 6, 0, 0]}
            maxBarSize={36}
            animationDuration={650}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
