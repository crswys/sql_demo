import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  Copy,
  CreditCard,
  Search,
  ShieldCheck,
  Wallet,
} from 'lucide-react';
import { ApiClientError, bankingApi } from '../services/api';
import type { AccountDetailsData } from '../types/contracts';
import { formatAccountSpaced, formatDateTime, formatVnd } from '../utils/format';
import { TRANSITION_FAST } from '../utils/motion';
import { VirtualCard } from '../components/banking/VirtualCard';
import { TransferModal } from '../components/banking/TransferModal';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import {
  AccountSkeleton,
  AnimatedCounter,
  SmoothCard,
} from '../components/ui/MotionPrimitives';

export function Account() {
  const [data, setData] = useState<AccountDetailsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [transferOpen, setTransferOpen] = useState(false);

  const [lookupInput, setLookupInput] = useState('');
  const [lookupRows, setLookupRows] = useState<Array<{
    id: number;
    fullName: string;
    username: string;
    accountNumber: string;
    email: string;
    balance: number;
    createdAt: string;
  }> | null>(null);
  const [lookupError, setLookupError] = useState('');
  const [lookingUp, setLookingUp] = useState(false);

  const loadAccount = useCallback(async () => {
    try {
      const response = await bankingApi.account();
      setData(response.data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAccount();
  }, [loadAccount]);

  const handleCopyAccount = async () => {
    if (!data) return;
    try {
      await navigator.clipboard.writeText(data.user.accountNumber);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const handleLookup = async (event: FormEvent) => {
    event.preventDefault();
    if (!lookupInput.trim()) return;
    setLookupError('');
    setLookingUp(true);
    try {
      const res = await bankingApi.lookupAccounts(lookupInput.trim());
      setLookupRows(res.data.items);
    } catch (err) {
      setLookupRows(null);
      if (err instanceof ApiClientError) {
        setLookupError(err.message);
      } else {
        setLookupError('Không thể tra cứu tài khoản.');
      }
    } finally {
      setLookingUp(false);
    }
  };

  if (loading || !data) {
    return <AccountSkeleton />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-navy-900 tracking-tight">
            Thông tin Tài khoản &amp; Ví Demo
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Quản lý thông tin định danh tài khoản và số dư ví thanh toán
          </p>
        </div>
        <Button onClick={() => setTransferOpen(true)}>Chuyển khoản nhanh</Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5">
          <VirtualCard
            holderName={data.user.fullName}
            accountNumber={data.user.accountNumber}
            balance={data.wallet.balance}
            maskedNumber={data.card.maskedNumber}
            expiry={data.card.expiry}
          />
        </div>

        <div className="lg:col-span-7 space-y-6">
          <SmoothCard>
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-brand-50 text-brand-600 flex items-center justify-center">
                  <Wallet className="w-4 h-4" />
                </div>
                <h2 className="text-base font-semibold text-navy-900">
                  Hồ sơ Tài khoản Thanh toán
                </h2>
              </div>
              <Badge variant="success">
                <ShieldCheck className="w-3.5 h-3.5" />
                Đang hoạt động
              </Badge>
            </div>

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-5 text-sm">
              <div>
                <dt className="text-xs text-slate-500">Chủ tài khoản</dt>
                <dd className="font-semibold text-navy-900 mt-1">
                  {data.user.fullName}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Tên đăng nhập</dt>
                <dd className="font-mono text-navy-900 mt-1">
                  @{data.user.username}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Số tài khoản nội bộ</dt>
                <dd className="flex items-center gap-2 mt-1">
                  <span className="font-mono font-semibold text-navy-900 tabular-nums">
                    {formatAccountSpaced(data.user.accountNumber)}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyAccount}
                    className="text-xs text-brand-600 hover:text-brand-700 inline-flex items-center gap-1 p-1 rounded-md hover:bg-brand-50 transition-colors"
                    aria-label="Sao chép số tài khoản"
                  >
                    {copied ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Email liên hệ</dt>
                <dd className="text-slate-800 mt-1">{data.user.email}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Số điện thoại</dt>
                <dd className="text-slate-800 mt-1 tabular-nums">
                  {data.user.phone || 'Chưa cập nhật'}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Ngày mở tài khoản</dt>
                <dd className="text-slate-800 mt-1 tabular-nums">
                  {formatDateTime(data.user.createdAt)}
                </dd>
              </div>
            </dl>
          </SmoothCard>

          <SmoothCard>
            <div className="flex items-center gap-2.5 mb-3">
              <div className="w-8 h-8 rounded-lg bg-slate-100 text-navy-900 flex items-center justify-center">
                <CreditCard className="w-4 h-4" />
              </div>
              <h2 className="text-base font-semibold text-navy-900">
                Thông số Ví &amp; Thẻ Ảo
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
              <div className="rounded-xl bg-slate-50/90 p-4 border border-slate-200/70">
                <p className="text-xs text-slate-500">Số dư hiện tại</p>
                <p className="text-lg font-bold text-brand-600 mt-1">
                  <AnimatedCounter
                    value={data.wallet.balance}
                    formatter={formatVnd}
                  />
                </p>
              </div>
              <div className="rounded-xl bg-slate-50/90 p-4 border border-slate-200/70">
                <p className="text-xs text-slate-500">Hạng thẻ</p>
                <p className="font-semibold text-navy-900 mt-1">
                  {data.card.cardTier}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50/90 p-4 border border-slate-200/70">
                <p className="text-xs text-slate-500">Loại tiền tệ</p>
                <p className="font-semibold text-navy-900 mt-1">
                  {data.wallet.currency}
                </p>
              </div>
            </div>
          </SmoothCard>
        </div>
      </div>

      {/* Internal Account Lookup */}
      <Card>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
          <div>
            <h2 className="text-base font-semibold text-navy-900">
              Tra cứu Nhanh Tài khoản Nội bộ
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Xác minh thông tin chủ tài khoản theo số tài khoản hoặc username (ví dụ: demo02).
            </p>
          </div>

          <form
            onSubmit={handleLookup}
            className="flex items-center gap-2 w-full md:max-w-md"
          >
            <Input
              placeholder="Số tài khoản hoặc username..."
              value={lookupInput}
              onChange={(e) => setLookupInput(e.target.value)}
              leftIcon={<Search className="w-4 h-4" />}
            />
            <Button type="submit" loading={lookingUp}>
              Tra cứu
            </Button>
          </form>
        </div>

        <AnimatePresence>
          {lookupError && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={TRANSITION_FAST}
              className="mb-4 rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs font-mono text-rose-700 break-all"
            >
              {lookupError}
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {lookupRows !== null && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={TRANSITION_FAST}
              className="overflow-x-auto border border-slate-200/90 rounded-xl"
            >
              {lookupRows.length === 0 ? (
                <p className="p-4 text-xs text-slate-500 text-center">
                  Không tìm thấy tài khoản phù hợp.
                </p>
              ) : (
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-50/90 text-slate-500 border-b border-slate-200">
                      <th className="px-3.5 py-2.5 font-semibold">Chủ tài khoản</th>
                      <th className="px-3.5 py-2.5 font-semibold">Username</th>
                      <th className="px-3.5 py-2.5 font-semibold">Số tài khoản</th>
                      <th className="px-3.5 py-2.5 font-semibold">Email</th>
                      <th className="px-3.5 py-2.5 font-semibold">Số dư</th>
                      <th className="px-3.5 py-2.5 font-semibold">Ngày tạo</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {lookupRows.map((row, idx) => (
                      <tr
                        key={`${row.id}-${idx}`}
                        className="hover:bg-blue-50/35 transition-colors"
                      >
                        <td className="px-3.5 py-2.5 font-medium text-navy-900">
                          {row.fullName}
                        </td>
                        <td className="px-3.5 py-2.5 font-mono text-slate-700">
                          {row.username}
                        </td>
                        <td className="px-3.5 py-2.5 font-mono text-slate-700 tabular-nums">
                          {row.accountNumber}
                        </td>
                        <td className="px-3.5 py-2.5 text-slate-600">{row.email}</td>
                        <td className="px-3.5 py-2.5 font-semibold text-brand-600 whitespace-nowrap tabular-nums">
                          {formatVnd(row.balance)}
                        </td>
                        <td className="px-3.5 py-2.5 text-slate-500 whitespace-nowrap tabular-nums">
                          {formatDateTime(row.createdAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </Card>

      <TransferModal
        open={transferOpen}
        onClose={() => setTransferOpen(false)}
        currentBalance={data.wallet.balance}
        onSuccess={() => void loadAccount()}
      />
    </div>
  );
}
