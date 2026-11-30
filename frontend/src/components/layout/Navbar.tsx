import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Building2,
  CreditCard,
  History,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { SPRING_SNAPPY, TRANSITION_FAST } from '../../utils/motion';
import { Button } from '../ui/Button';

const AUTH_NAV_ITEMS = [
  { to: '/dashboard', label: 'Tổng quan', icon: LayoutDashboard },
  { to: '/account', label: 'Tài khoản & Ví', icon: CreditCard },
  { to: '/transactions', label: 'Giao dịch', icon: History },
  { to: '/settings', label: 'Cài đặt', icon: Settings },
];

export function Navbar() {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 8);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
      navigate('/login');
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-200 backdrop-blur-md text-white border-b ${
        scrolled
          ? 'bg-navy-900/90 border-white/10 shadow-[0_8px_24px_-8px_rgba(7,20,38,0.45)]'
          : 'bg-navy-900/95 border-navy-800'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <Link
          to={isAuthenticated ? '/dashboard' : '/'}
          className="flex items-center gap-3 shrink-0 group"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center shadow-[0_2px_10px_rgba(29,78,216,0.45)] ring-1 ring-white/20 group-hover:scale-[1.03] transition-transform duration-150">
            <Building2 className="w-5 h-5 text-white" />
          </div>
          <div className="leading-tight">
            <span className="font-semibold text-base sm:text-lg tracking-tight block">
              NovaTrust Bank
            </span>
            <span className="text-[11px] text-slate-300/90 hidden sm:block">
              Ngân hàng Số Thế hệ mới
            </span>
          </div>
        </Link>

        {isAuthenticated ? (
          <>
            <nav className="hidden md:flex items-center gap-1 bg-navy-950/40 p-1 rounded-2xl border border-white/10">
              {AUTH_NAV_ITEMS.map(({ to, label, icon: Icon }) => {
                const active = location.pathname === to;
                return (
                  <NavLink
                    key={to}
                    to={to}
                    className={`relative inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium transition-colors duration-150 ${
                      active
                        ? 'text-white'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="banking-nav-pill"
                        transition={SPRING_SNAPPY}
                        className="absolute inset-0 rounded-xl bg-gradient-to-b from-brand-500 to-brand-600 shadow-[0_2px_10px_rgba(29,78,216,0.4)] ring-1 ring-white/15"
                      />
                    )}
                    <Icon className="w-4 h-4 relative z-10" />
                    <span className="relative z-10">{label}</span>
                  </NavLink>
                );
              })}
            </nav>

            <div className="hidden md:flex items-center gap-3">
              <div className="text-right leading-tight px-3 py-1.5 rounded-xl bg-white/[0.04] border border-white/10">
                <p className="text-xs font-semibold text-white truncate max-w-[150px]">
                  {user?.fullName}
                </p>
                <p className="text-[11px] text-blue-200/80 font-mono">
                  @{user?.username}
                </p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                loading={loggingOut}
                onClick={handleLogout}
                className="text-slate-200 hover:text-white hover:bg-white/10"
                icon={<LogOut className="w-4 h-4" />}
              >
                Đăng xuất
              </Button>
            </div>
          </>
        ) : (
          <div className="hidden md:flex items-center gap-3">
            <Link
              to="/login"
              className="px-4 py-2 text-sm font-medium text-slate-200 hover:text-white rounded-xl hover:bg-white/[0.06] transition-colors"
            >
              Đăng nhập
            </Link>
            <Link
              to="/register"
              className="px-4 py-2 text-sm font-semibold rounded-xl bg-gradient-to-b from-brand-500 to-brand-600 hover:from-brand-600 hover:to-brand-700 text-white shadow-[0_2px_12px_rgba(29,78,216,0.4)] ring-1 ring-white/15 transition-all hover:-translate-y-px"
            >
              Mở tài khoản
            </Link>
          </div>
        )}

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="md:hidden p-2 rounded-xl text-slate-200 hover:bg-white/10 transition-colors"
          aria-label="Mở menu điều hướng"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={TRANSITION_FAST}
            className="md:hidden border-t border-white/10 bg-navy-900/95 backdrop-blur-md px-4 py-4 space-y-2"
          >
            {isAuthenticated ? (
              <>
                <div className="px-3.5 py-2.5 rounded-xl bg-white/[0.06] border border-white/10 mb-2">
                  <p className="text-sm font-semibold text-white">{user?.fullName}</p>
                  <p className="text-xs text-slate-300 font-mono tabular-nums mt-0.5">
                    STK: {user?.accountNumber}
                  </p>
                </div>
                {AUTH_NAV_ITEMS.map(({ to, label, icon: Icon }) => (
                  <NavLink
                    key={to}
                    to={to}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                        isActive
                          ? 'bg-brand-600 text-white shadow-sm'
                          : 'text-slate-200 hover:bg-white/10'
                      }`
                    }
                  >
                    <Icon className="w-4 h-4" />
                    <span>{label}</span>
                  </NavLink>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    void handleLogout();
                  }}
                  className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-rose-300 hover:bg-white/10 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Đăng xuất</span>
                </button>
              </>
            ) : (
              <div className="flex flex-col gap-2">
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="px-4 py-2.5 rounded-xl text-sm font-medium text-center text-white bg-navy-800 hover:bg-navy-700 transition-colors"
                >
                  Đăng nhập
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="px-4 py-2.5 rounded-xl text-sm font-semibold text-center text-white bg-brand-600 hover:bg-brand-700 transition-colors"
                >
                  Mở tài khoản ngay
                </Link>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
