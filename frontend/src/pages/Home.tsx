import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  CreditCard,
  Lock,
  Search,
  Send,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ApiClientError, bankingApi } from '../services/api';
import type { TransactionDTO } from '../types/contracts';
import { formatDateTime, formatVnd } from '../utils/format';
import { TRANSITION_FAST, TRANSITION_STANDARD } from '../utils/motion';
import { Footer } from '../components/layout/Footer';
import { Navbar } from '../components/layout/Navbar';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import {
  AnimatedCounter,
  FadeInStagger,
  PageTransition,
  SmoothCard,
  StaggerItem,
} from '../components/ui/MotionPrimitives';

interface HomeProps {
  onCopyrightTap?: () => void;
}

const FEATURES = [
  {
    icon: Send,
    title: 'Chuyển khoản Nội bộ Tức thì',
    desc: 'Xử lý giao dịch tức thời 24/7 giữa các tài khoản NovaTrust với độ chính xác và tính toàn vẹn cao.',
  },
  {
    icon: BarChart3,
    title: 'Theo dõi Dòng tiền Thông minh',
    desc: 'Biểu đồ phân tích thu chi trực quan theo tháng, giúp kiểm soát ngân sách cá nhân hiệu quả.',
  },
  {
    icon: Lock,
    title: 'Bảo mật Phiên & Dữ liệu Chuẩn mực',
    desc: 'Mật khẩu được băm an toàn và phiên đăng nhập lưu trữ bền vững, bảo vệ tài khoản mọi lúc.',
  },
  {
    icon: Smartphone,
    title: 'Trải nghiệm Đa thiết bị Mượt mà',
    desc: 'Giao diện tối giản, tốc độ phản hồi nhanh, hiển thị sắc nét trên cả máy tính và điện thoại.',
  },
];

export function Home({ onCopyrightTap }: HomeProps) {
  const { isAuthenticated, user, wallet } = useAuth();
  const [receiptRef, setReceiptRef] = useState('');
  const [receiptRows, setReceiptRows] = useState<TransactionDTO[] | null>(null);
  const [receiptError, setReceiptError] = useState('');
  const [searchingReceipt, setSearchingReceipt] = useState(false);
  const [recentItems, setRecentItems] = useState<TransactionDTO[]>([]);

  useEffect(() => {
    if (!isAuthenticated) {
      setRecentItems([]);
      return;
    }

    let cancelled = false;
    bankingApi
      .transactions({ page: 1, limit: 3 })
      .then(({ data }) => {
        if (!cancelled) {
          setRecentItems(data.items);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setRecentItems([]);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [isAuthenticated]);

  const handleReceiptSearch = async (event: FormEvent) => {
    event.preventDefault();
    if (!receiptRef.trim()) return;
    setReceiptError('');
    setSearchingReceipt(true);
    try {
      const { data } = await bankingApi.publicReceipt(receiptRef.trim());
      setReceiptRows(data.items);
    } catch (err) {
      setReceiptRows(null);
      if (err instanceof ApiClientError) {
        setReceiptError(err.message);
      } else {
        setReceiptError('Không thể tra cứu biên lai giao dịch.');
      }
    } finally {
      setSearchingReceipt(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <PageTransition className="flex-1">
        <main>
          <section className="relative overflow-hidden bg-navy-950 text-white">
            {/* Soft slow animated gradient mesh */}
            <div className="absolute -top-24 -right-24 w-[520px] h-[520px] rounded-full bg-[radial-gradient(circle,_rgba(37,99,235,0.34),_transparent_65%)] blur-2xl pointer-events-none animate-mesh-slow" />
            <div className="absolute -bottom-32 -left-24 w-[440px] h-[440px] rounded-full bg-[radial-gradient(circle,_rgba(29,78,216,0.22),_transparent_65%)] blur-2xl pointer-events-none" />
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 relative">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
                <motion.div
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={TRANSITION_STANDARD}
                  className="lg:col-span-7 space-y-6"
                >
                  <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.08] border border-white/15 backdrop-blur-sm text-xs font-medium text-blue-200">
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                    <span>Nền tảng Ngân hàng Trực tuyến Thế hệ mới</span>
                  </div>
                  <h1 className="text-3xl sm:text-5xl font-bold tracking-tight leading-[1.15]">
                    Quản lý tài chính minh bạch,{' '}
                    <span className="bg-gradient-to-r from-blue-300 to-sky-400 bg-clip-text text-transparent">
                      an tâm từng giao dịch
                    </span>
                  </h1>
                  <p className="text-slate-300 text-base sm:text-lg max-w-2xl leading-relaxed">
                    NovaTrust Bank mang đến không gian ngân hàng số tinh gọn với ví điện
                    tử trực quan, thẻ Platinum ảo, tra cứu sao kê tức thời và chuyển khoản
                    nội bộ liền mạch.
                  </p>

                  <div className="flex flex-wrap items-center gap-4 pt-2">
                    {isAuthenticated ? (
                      <Link
                        to="/dashboard"
                        className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-b from-brand-500 to-brand-600 hover:from-brand-600 hover:to-brand-700 text-white font-semibold text-sm shadow-[0_8px_24px_-4px_rgba(37,99,235,0.45)] ring-1 ring-white/15 transition-all hover:-translate-y-0.5 active:scale-[0.98]"
                      >
                        <span>Vào Bảng điều khiển</span>
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                    ) : (
                      <>
                        <Link
                          to="/register"
                          className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-b from-brand-500 to-brand-600 hover:from-brand-600 hover:to-brand-700 text-white font-semibold text-sm shadow-[0_8px_24px_-4px_rgba(37,99,235,0.45)] ring-1 ring-white/15 transition-all hover:-translate-y-0.5 active:scale-[0.98]"
                        >
                          <span>Mở tài khoản miễn phí</span>
                          <ArrowRight className="w-4 h-4" />
                        </Link>
                        <Link
                          to="/login"
                          className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] border border-white/20 backdrop-blur-sm text-white font-semibold text-sm transition-all hover:-translate-y-0.5 active:scale-[0.98]"
                        >
                          <span>Đăng nhập Internet Banking</span>
                        </Link>
                      </>
                    )}
                  </div>

                  <div className="grid grid-cols-3 gap-6 pt-6 border-t border-white/10 max-w-lg">
                    <div>
                      <p className="text-2xl font-bold text-white tabular-nums">24/7</p>
                      <p className="text-xs text-slate-300 mt-0.5">Giao dịch trực tuyến</p>
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-white tabular-nums">0 ₫</p>
                      <p className="text-xs text-slate-300 mt-0.5">Phí chuyển nội bộ</p>
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-white tabular-nums">100%</p>
                      <p className="text-xs text-slate-300 mt-0.5">Chuẩn xác từng đồng</p>
                    </div>
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ ...TRANSITION_STANDARD, delay: 0.08 }}
                  className="lg:col-span-5"
                >
                  {isAuthenticated && user && wallet ? (
                    <div className="rounded-3xl bg-white/[0.07] backdrop-blur-md border border-white/15 p-6 shadow-[0_24px_60px_-15px_rgba(0,0,0,0.6)] space-y-5">
                      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-brand-500 via-brand-600 to-navy-800 p-5 border border-white/20 shadow-lg">
                        <div className="absolute -right-8 -top-8 w-36 h-36 rounded-full bg-white/10 blur-xl pointer-events-none" />
                        <div className="flex items-center justify-between mb-6 relative">
                          <span className="text-xs uppercase tracking-widest text-blue-100 font-semibold">
                            NovaTrust Platinum
                          </span>
                          <CreditCard className="w-5 h-5 text-blue-100" />
                        </div>
                        <p className="text-xs text-blue-100 relative">
                          Số dư tài khoản của {user.fullName}
                        </p>
                        <p className="text-2xl font-bold text-white mt-1 tabular-nums relative">
                          <AnimatedCounter
                            value={wallet.balance}
                            formatter={formatVnd}
                          />
                        </p>
                        <div className="mt-6 flex items-center justify-between text-xs text-blue-100 font-mono tabular-nums relative">
                          <span>9704 •••• •••• {user.accountNumber.slice(-4)}</span>
                          <span>11/29</span>
                        </div>
                      </div>

                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between">
                          <p className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                            Hoạt động gần đây
                          </p>
                          <Link
                            to="/transactions"
                            className="text-[11px] font-medium text-blue-300 hover:text-blue-200 transition-colors"
                          >
                            Xem sao kê →
                          </Link>
                        </div>
                        {recentItems.length === 0 ? (
                          <div className="rounded-xl bg-white/[0.05] border border-white/10 px-4 py-3 text-xs text-slate-300">
                            Chưa có giao dịch gần đây trên tài khoản.
                          </div>
                        ) : (
                          recentItems.map((item) => {
                            const positive = item.type === 'INCOME';
                            return (
                              <div
                                key={item.id}
                                className="flex items-center justify-between gap-3 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] border border-white/10 px-4 py-2.5 text-xs transition-colors"
                              >
                                <span className="text-slate-200 truncate">
                                  {item.description}
                                </span>
                                <span
                                  className={`font-semibold tabular-nums shrink-0 ${
                                    positive ? 'text-emerald-300' : 'text-white'
                                  }`}
                                >
                                  {positive ? '+' : '-'}
                                  {formatVnd(item.amount)}
                                </span>
                              </div>
                            );
                          })
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="rounded-3xl bg-white/[0.07] backdrop-blur-md border border-white/15 p-6 shadow-[0_24px_60px_-15px_rgba(0,0,0,0.6)] space-y-5">
                      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-navy-800 via-[#133568] to-brand-700 p-5 border border-white/20 shadow-lg">
                        <div className="absolute -right-8 -top-8 w-36 h-36 rounded-full bg-blue-400/20 blur-xl pointer-events-none" />
                        <div className="flex items-center justify-between mb-6 relative">
                          <span className="text-xs uppercase tracking-widest text-blue-100 font-semibold">
                            NovaTrust Platinum
                          </span>
                          <Lock className="w-5 h-5 text-blue-200" />
                        </div>
                        <p className="text-xs text-blue-100/90 relative">
                          Thông tin ví &amp; số dư được bảo vệ
                        </p>
                        <p className="text-lg sm:text-xl font-semibold text-white mt-1.5 relative">
                          Đăng nhập để xem tài khoản
                        </p>
                        <div className="mt-6 flex items-center justify-between text-xs text-blue-100/80 font-mono tabular-nums relative">
                          <span>•••• •••• •••• ••••</span>
                          <span>••/••</span>
                        </div>
                      </div>

                      <div className="space-y-2.5">
                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                          Quyền lợi Internet Banking
                        </p>
                        {[
                          {
                            label: 'Bảo mật phiên & dữ liệu cá nhân',
                            badge: 'Đang bảo vệ',
                            highlight: true,
                          },
                          {
                            label: 'Chuyển khoản nội bộ tức thì 24/7',
                            badge: '0 ₫ phí',
                            highlight: false,
                          },
                          {
                            label: 'Theo dõi dòng tiền & sao kê trực tuyến',
                            badge: 'Thời gian thực',
                            highlight: false,
                          },
                        ].map((item) => (
                          <div
                            key={item.label}
                            className="flex items-center justify-between gap-3 rounded-xl bg-white/[0.06] border border-white/10 px-4 py-2.5 text-xs"
                          >
                            <span className="text-slate-200">{item.label}</span>
                            <span
                              className={`font-semibold shrink-0 ${
                                item.highlight ? 'text-emerald-300' : 'text-blue-200'
                              }`}
                            >
                              {item.badge}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </motion.div>
              </div>
            </div>
          </section>

          {/* Public Transaction Receipt Verification */}
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-10">
            <SmoothCard className="shadow-fintech-lg space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h2 className="text-base font-bold text-navy-900">
                    Tra cứu Biên lai Giao dịch Trực tuyến
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Nhập mã tham chiếu giao dịch để xác minh trạng thái biên lai điện tử
                    (Ví dụ: NTX-SEED-0001).
                  </p>
                </div>
                <form
                  onSubmit={handleReceiptSearch}
                  className="flex items-center gap-2 w-full md:max-w-md"
                >
                  <Input
                    placeholder="Nhập mã tham chiếu giao dịch..."
                    value={receiptRef}
                    onChange={(e) => setReceiptRef(e.target.value)}
                    leftIcon={<Search className="w-4 h-4" />}
                  />
                  <Button type="submit" loading={searchingReceipt}>
                    Kiểm tra
                  </Button>
                </form>
              </div>

              <AnimatePresence>
                {receiptError && (
                  <motion.div
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={TRANSITION_FAST}
                    className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs font-mono text-rose-700 break-all"
                  >
                    {receiptError}
                  </motion.div>
                )}
              </AnimatePresence>

              <AnimatePresence>
                {receiptRows !== null && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={TRANSITION_FAST}
                    className="overflow-x-auto border border-slate-200/90 rounded-xl"
                  >
                    {receiptRows.length === 0 ? (
                      <p className="p-5 text-xs text-slate-500 text-center">
                        Không tìm thấy biên lai khớp mã tham chiếu vừa nhập.
                      </p>
                    ) : (
                      <table className="w-full text-left text-xs border-collapse">
                        <thead>
                          <tr className="bg-slate-50/90 text-slate-500 border-b border-slate-200">
                            <th className="px-3.5 py-2.5 font-semibold">Mã tham chiếu</th>
                            <th className="px-3.5 py-2.5 font-semibold">Đối tác</th>
                            <th className="px-3.5 py-2.5 font-semibold">Nội dung</th>
                            <th className="px-3.5 py-2.5 font-semibold">Số tiền</th>
                            <th className="px-3.5 py-2.5 font-semibold">Trạng thái</th>
                            <th className="px-3.5 py-2.5 font-semibold">Thời gian</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {receiptRows.map((row, idx) => (
                            <tr
                              key={`${row.id}-${idx}`}
                              className="hover:bg-blue-50/35 transition-colors"
                            >
                              <td className="px-3.5 py-2.5 font-mono font-semibold text-navy-900 tabular-nums">
                                {row.referenceCode}
                              </td>
                              <td className="px-3.5 py-2.5 text-slate-800">
                                {row.counterparty}
                                {row.counterpartyAccount
                                  ? ` (${row.counterpartyAccount})`
                                  : ''}
                              </td>
                              <td className="px-3.5 py-2.5 text-slate-600">
                                {row.description}
                              </td>
                              <td className="px-3.5 py-2.5 font-semibold text-navy-900 whitespace-nowrap tabular-nums">
                                {formatVnd(row.amount)}
                              </td>
                              <td className="px-3.5 py-2.5 text-emerald-700 font-medium">
                                {row.status}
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
            </SmoothCard>
          </section>

          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <h2 className="text-2xl sm:text-3xl font-bold text-navy-900 tracking-tight">
                Hệ sinh thái Tài chính Toàn diện
              </h2>
              <p className="text-slate-600 mt-3 text-sm sm:text-base">
                Thiết kế hướng tới sự tin cậy, rõ ràng và tiện lợi trong từng thao tác giao dịch hàng ngày.
              </p>
            </div>

            <FadeInStagger className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {FEATURES.map(({ icon: Icon, title, desc }) => (
                <StaggerItem key={title}>
                  <SmoothCard interactive className="h-full">
                    <div className="w-11 h-11 rounded-xl bg-brand-50 text-brand-600 ring-1 ring-brand-100 flex items-center justify-center mb-4">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="font-semibold text-navy-900 mb-2">{title}</h3>
                    <p className="text-sm text-slate-600 leading-relaxed">{desc}</p>
                  </SmoothCard>
                </StaggerItem>
              ))}
            </FadeInStagger>
          </section>

          <section className="bg-white border-t border-slate-200/80 py-14">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-navy-950 via-navy-900 to-navy-800 text-white p-8 sm:p-12 shadow-fintech-lg flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
                <div className="absolute -right-12 -top-12 w-56 h-56 rounded-full bg-brand-600/20 blur-2xl pointer-events-none" />
                <div className="space-y-3 max-w-xl relative">
                  <h3 className="text-2xl font-bold tracking-tight">
                    Sẵn sàng trải nghiệm Ngân hàng Số NovaTrust?
                  </h3>
                  <p className="text-slate-300 text-sm leading-relaxed">
                    Đăng ký tài khoản mới chỉ trong 30 giây hoặc đăng nhập bằng tài khoản
                    khách hàng để khám phá bảng điều khiển quản lý ví và chuyển khoản tức thì.
                  </p>
                  <div className="flex flex-wrap gap-4 pt-1 text-xs text-slate-200">
                    <span className="inline-flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      Miễn phí mở tài khoản
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      Sao kê chi tiết theo thời gian thực
                    </span>
                  </div>
                </div>
                <div className="flex flex-wrap gap-3 shrink-0 relative">
                  <Link
                    to={isAuthenticated ? '/dashboard' : '/register'}
                    className="px-6 py-3 rounded-xl bg-gradient-to-b from-brand-500 to-brand-600 hover:from-brand-600 hover:to-brand-700 text-white text-sm font-semibold shadow-lg transition-all hover:-translate-y-0.5 active:scale-[0.98]"
                  >
                    {isAuthenticated ? 'Mở Bảng điều khiển' : 'Đăng ký ngay'}
                  </Link>
                </div>
              </div>
            </div>
          </section>
        </main>
      </PageTransition>

      <Footer onCopyrightTap={onCopyrightTap} />
    </div>
  );
}
