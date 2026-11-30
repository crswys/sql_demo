import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  CreditCard,
  History,
  Send,
  Wallet,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { bankingApi } from '../services/api';
import type { DashboardData } from '../types/contracts';
import { formatVnd } from '../utils/format';
import { BalanceChart } from '../components/banking/BalanceChart';
import { TransactionTable } from '../components/banking/TransactionTable';
import { TransferModal } from '../components/banking/TransferModal';
import { VirtualCard } from '../components/banking/VirtualCard';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import {
  AnimatedCounter,
  DashboardSkeleton,
  FadeInStagger,
  SmoothCard,
  StaggerItem,
} from '../components/ui/MotionPrimitives';

export function Dashboard() {
  const { setUser, setWallet } = useAuth();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [transferOpen, setTransferOpen] = useState(false);

  const loadDashboard = useCallback(async () => {
    setError('');
    try {
      const response = await bankingApi.dashboard();
      setData(response.data);
      setUser(response.data.user);
      setWallet(response.data.wallet);
    } catch {
      setError('Không thể tải dữ liệu tổng quan tài khoản.');
    } finally {
      setLoading(false);
    }
  }, [setUser, setWallet]);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  if (loading) {
    return <DashboardSkeleton />;
  }

  if (error || !data) {
    return (
      <Card className="text-center py-12">
        <p className="text-sm text-rose-600 mb-4">{error || 'Có lỗi xảy ra.'}</p>
        <Button onClick={() => void loadDashboard()}>Thử lại</Button>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-navy-900 tracking-tight">
            Xin chào, {data.user.fullName}
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Số tài khoản:{' '}
            <span className="font-mono font-semibold text-navy-900 tabular-nums">
              {data.user.accountNumber}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link to="/transactions">
            <Button variant="outline" icon={<History className="w-4 h-4" />}>
              Lịch sử giao dịch
            </Button>
          </Link>
          <Button
            onClick={() => setTransferOpen(true)}
            icon={<Send className="w-4 h-4" />}
          >
            Chuyển khoản demo
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 space-y-4">
          <VirtualCard
            holderName={data.user.fullName}
            accountNumber={data.user.accountNumber}
            balance={data.wallet.balance}
          />

          <div className="grid grid-cols-2 gap-3">
            <Link
              to="/account"
              className="group fintech-surface flex items-center justify-between rounded-2xl border border-slate-200/80 p-4 hover:border-brand-600/50 hover:-translate-y-0.5 transition-all duration-150"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-brand-50 text-brand-600 ring-1 ring-brand-100 flex items-center justify-center">
                  <CreditCard className="w-4 h-4" />
                </div>
                <span className="text-sm font-semibold text-navy-900">
                  Chi tiết Ví
                </span>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-brand-600 group-hover:translate-x-0.5 transition-all" />
            </Link>

            <button
              type="button"
              onClick={() => setTransferOpen(true)}
              className="group fintech-surface flex items-center justify-between rounded-2xl border border-slate-200/80 p-4 hover:border-brand-600/50 hover:-translate-y-0.5 active:scale-[0.98] transition-all duration-150 text-left"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200/70 flex items-center justify-center">
                  <Send className="w-4 h-4" />
                </div>
                <span className="text-sm font-semibold text-navy-900">
                  Chuyển tiền
                </span>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-600 group-hover:translate-x-0.5 transition-all" />
            </button>
          </div>
        </div>

        <div className="lg:col-span-7 flex flex-col gap-6">
          <FadeInStagger className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <StaggerItem>
              <SmoothCard interactive padding="sm">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200/70 flex items-center justify-center shrink-0">
                    <ArrowDownLeft className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs text-slate-500">Tổng tiền vào</p>
                    <p className="text-base font-bold text-navy-900 truncate">
                      <AnimatedCounter
                        value={data.summary.totalIncome}
                        formatter={formatVnd}
                      />
                    </p>
                  </div>
                </div>
              </SmoothCard>
            </StaggerItem>

            <StaggerItem>
              <SmoothCard interactive padding="sm">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-slate-100 text-navy-900 ring-1 ring-slate-200/80 flex items-center justify-center shrink-0">
                    <ArrowUpRight className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs text-slate-500">Tổng tiền ra</p>
                    <p className="text-base font-bold text-navy-900 truncate">
                      <AnimatedCounter
                        value={data.summary.totalExpense}
                        formatter={formatVnd}
                      />
                    </p>
                  </div>
                </div>
              </SmoothCard>
            </StaggerItem>

            <StaggerItem>
              <SmoothCard interactive padding="sm">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-brand-50 text-brand-600 ring-1 ring-brand-100 flex items-center justify-center shrink-0">
                    <Wallet className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs text-slate-500">Số giao dịch</p>
                    <p className="text-base font-bold text-navy-900">
                      <AnimatedCounter value={data.summary.transactionCount} />
                    </p>
                  </div>
                </div>
              </SmoothCard>
            </StaggerItem>
          </FadeInStagger>

          <Card className="flex-1">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-base font-semibold text-navy-900">
                  Biểu đồ Thu / Chi Mô phỏng
                </h2>
                <p className="text-xs text-slate-500">
                  Tổng hợp theo tháng trên ví thanh toán VND
                </p>
              </div>
            </div>
            <BalanceChart data={data.summary.monthlySeries} />
          </Card>
        </div>
      </div>

      <Card>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-base font-semibold text-navy-900">
              Giao dịch Gần đây
            </h2>
            <p className="text-xs text-slate-500">
              6 giao dịch phát sinh mới nhất trên tài khoản
            </p>
          </div>
          <Link
            to="/transactions"
            className="group text-xs font-semibold text-brand-600 hover:text-brand-700 inline-flex items-center gap-1 transition-colors"
          >
            <span>Xem tất cả</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>

        <TransactionTable transactions={data.recentTransactions} />
      </Card>

      <TransferModal
        open={transferOpen}
        onClose={() => setTransferOpen(false)}
        currentBalance={data.wallet.balance}
        onSuccess={() => void loadDashboard()}
      />
    </div>
  );
}
