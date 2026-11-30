import { useState, type FormEvent } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Building2, Lock, LogIn, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ApiClientError } from '../services/api';
import { TRANSITION_FAST } from '../utils/motion';
import { Footer } from '../components/layout/Footer';
import { Navbar } from '../components/layout/Navbar';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { PageTransition } from '../components/ui/MotionPrimitives';
import { useToast } from '../components/ui/Toast';

interface LoginProps {
  onCopyrightTap?: () => void;
}

export function Login({ onCopyrightTap }: LoginProps) {
  const { isAuthenticated, login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTarget =
    (location.state as { from?: string } | null)?.from ?? '/dashboard';

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated) {
    return <Navigate to={redirectTarget} replace />;
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setFieldErrors({});
    setFormError('');
    setSubmitting(true);

    try {
      await login(identifier.trim(), password);
      showToast('Đăng nhập thành công', {
        variant: 'success',
        description: 'Chào mừng bạn quay trở lại NovaTrust Bank.',
      });
      navigate(redirectTarget, { replace: true });
    } catch (err) {
      if (err instanceof ApiClientError) {
        setFormError(err.message);
        if (err.fieldErrors) {
          setFieldErrors(err.fieldErrors);
        }
      } else {
        setFormError('Không thể kết nối tới máy chủ xác thực.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <main className="flex-1 relative overflow-hidden flex items-center justify-center px-4 py-12">
        <div className="pointer-events-none absolute -top-28 left-1/2 -translate-x-1/2 w-[540px] h-[340px] rounded-full bg-[radial-gradient(circle,_rgba(29,78,216,0.12),_transparent_68%)] blur-2xl" />
        <PageTransition className="w-full max-w-md space-y-6 relative z-10">
          <div className="text-center space-y-2">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-navy-900 to-brand-700 text-white mx-auto flex items-center justify-center shadow-fintech">
              <Building2 className="w-5 h-5" />
            </div>
            <h1 className="text-2xl font-bold text-navy-900 tracking-tight">
              Đăng nhập NovaTrust Bank
            </h1>
            <p className="text-sm text-slate-600">
              Truy cập tài khoản thanh toán và quản lý ví điện tử của bạn
            </p>
          </div>

          <Card padding="lg" className="shadow-fintech-lg">
            <form onSubmit={handleSubmit} className="space-y-4">
              <AnimatePresence>
                {formError && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={TRANSITION_FAST}
                    className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs text-rose-700 font-medium"
                  >
                    {formError}
                  </motion.div>
                )}
              </AnimatePresence>

              <Input
                label="Tên đăng nhập hoặc Email"
                placeholder="Nhập tên đăng nhập hoặc email"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                error={fieldErrors.identifier?.[0]}
                leftIcon={<User className="w-4 h-4" />}
                autoComplete="username"
                required
              />

              <Input
                label="Mật khẩu"
                type="password"
                placeholder="Nhập mật khẩu"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                error={fieldErrors.password?.[0]}
                leftIcon={<Lock className="w-4 h-4" />}
                autoComplete="current-password"
              />

              <Button
                type="submit"
                loading={submitting}
                className="w-full"
                size="lg"
                icon={<LogIn className="w-4 h-4" />}
              >
                Đăng nhập
              </Button>
            </form>

            <div className="mt-6 pt-5 border-t border-slate-100 text-center text-sm text-slate-600">
              Chưa có tài khoản NovaTrust?{' '}
              <Link
                to="/register"
                className="font-semibold text-brand-600 hover:text-brand-700 transition-colors"
              >
                Đăng ký ngay
              </Link>
            </div>
          </Card>
        </PageTransition>
      </main>
      <Footer onCopyrightTap={onCopyrightTap} />
    </div>
  );
}
