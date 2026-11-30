import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { ApiClientError, bankingApi } from '../services/api';
import type { PaginationMeta, TransactionDTO } from '../types/contracts';
import { SPRING_SNAPPY, TRANSITION_FAST } from '../utils/motion';
import { TransactionTable } from '../components/banking/TransactionTable';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { TableSkeleton } from '../components/ui/MotionPrimitives';

export function Transactions() {
  const [items, setItems] = useState<TransactionDTO[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    limit: 8,
    total: 0,
    totalPages: 1,
  });
  const [searchInput, setSearchInput] = useState('');
  const [activeSearch, setActiveSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'ALL' | 'INCOME' | 'EXPENSE'>('ALL');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const loadTransactions = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const { data } = await bankingApi.transactions({
        search: activeSearch,
        type: typeFilter,
        page,
        limit: 8,
      });
      setItems(data.items);
      setPagination(data.pagination);
    } catch (err) {
      setItems([]);
      if (err instanceof ApiClientError) {
        setErrorMsg(err.message);
      } else {
        setErrorMsg('Không thể tải danh sách giao dịch.');
      }
    } finally {
      setLoading(false);
    }
  }, [activeSearch, typeFilter, page]);

  useEffect(() => {
    void loadTransactions();
  }, [loadTransactions]);

  const handleSearchSubmit = (event: FormEvent) => {
    event.preventDefault();
    setPage(1);
    setActiveSearch(searchInput.trim());
  };

  const handleFilterChange = (nextType: 'ALL' | 'INCOME' | 'EXPENSE') => {
    setTypeFilter(nextType);
    setPage(1);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-900 tracking-tight">
          Lịch sử Giao dịch
        </h1>
        <p className="text-sm text-slate-600 mt-0.5">
          Tra cứu, lọc theo dòng tiền Thu / Chi và theo dõi sao kê chi tiết
        </p>
      </div>

      <Card>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 mb-5 border-b border-slate-100">
          <form
            onSubmit={handleSearchSubmit}
            className="flex items-center gap-2 w-full md:max-w-md"
          >
            <Input
              placeholder="Tìm mã giao dịch, đối tác hoặc nội dung..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              leftIcon={<Search className="w-4 h-4" />}
            />
            <Button type="submit" variant="secondary">
              Tìm
            </Button>
          </form>

          <div className="flex items-center gap-1 bg-slate-100/90 p-1 rounded-xl self-start border border-slate-200/70">
            {(
              [
                { value: 'ALL', label: 'Tất cả' },
                { value: 'INCOME', label: 'Tiền vào (Thu)' },
                { value: 'EXPENSE', label: 'Tiền ra (Chi)' },
              ] as const
            ).map((opt) => {
              const active = typeFilter === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => handleFilterChange(opt.value)}
                  className={`relative px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors duration-150 ${
                    active ? 'text-navy-900 font-semibold' : 'text-slate-600 hover:text-navy-900'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="tx-type-filter"
                      transition={SPRING_SNAPPY}
                      className="absolute inset-0 rounded-lg bg-white shadow-sm ring-1 ring-slate-200/80"
                    />
                  )}
                  <span className="relative z-10">{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <AnimatePresence>
          {errorMsg && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={TRANSITION_FAST}
              className="mb-4 rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs font-mono text-rose-700 break-all"
            >
              {errorMsg}
            </motion.div>
          )}
        </AnimatePresence>

        {loading ? (
          <TableSkeleton rows={6} />
        ) : (
          <TransactionTable transactions={items} />
        )}

        <div className="mt-5 pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600 tabular-nums">
          <p>
            Hiển thị {items.length} / {pagination.total} giao dịch (Trang{' '}
            {pagination.page} / {pagination.totalPages})
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={pagination.page <= 1 || loading}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              icon={<ChevronLeft className="w-4 h-4" />}
            >
              Trước
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={pagination.page >= pagination.totalPages || loading}
              onClick={() =>
                setPage((p) => Math.min(pagination.totalPages, p + 1))
              }
            >
              <span>Sau</span>
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
