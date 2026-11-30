import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Building2, Lock, Mail, User, UserPlus } from 'lucide-react';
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

interface RegisterProps {
  onCopyrightTap?: () => void;
}

export function Register({ onCopyrightTap }: RegisterProps) {
  const { isAuthenticated, register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setFieldErrors({});
    setFormError('');

    if (password !== confirmPassword) {
      setFieldErrors({ confirmPassword: ['Mật khẩu xác nhận không khớp.'] });
      return;
    }

    setSubmitting(true);
    try {
      await register({
        fullName: fullName.trim(),
        username: username.trim(),
        email: email.trim(),
        password,
        confirmPassword,
      });
      showToast('Đăng ký tài khoản thành công', {
        variant: 'success',
        description: 'Tài khoản và ví demo của bạn đã được kích hoạt.',
      });
      navigate('/dashboard', { replace: true });
    } catch (err) {
      if (err instanceof ApiClientError) {
        setFormError(err.message);
        if (err.fieldErrors) {
          setFieldErrors(err.fieldErrors);
        }
      } else {
        setFormError('Đăng ký thất bại. Vui lòng thử lại.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <main className="flex-1 relative overflow-hidden flex items-center justify-center px-4 py-12">
        <div className="pointer-events-none absolute -top-28 left-1/2 -translate-x-1/2 w-[560px] h-[360px] rounded-full bg-[radial-gradient(circle,_rgba(29,78,216,0.12),_transparent_68%)] blur-2xl" />
        <PageTransition className="w-full max-w-lg space-y-6 relative z-10">
          <div className="text-center space-y-2">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-navy-900 to-brand-700 text-white mx-auto flex items-center justify-center shadow-fintech">
              <Building2 className="w-5 h-5" />
            </div>
            <h1 className="text-2xl font-bold text-navy-900 tracking-tight">
              Mở tài khoản NovaTrust Bank
            </h1>
            <p className="text-sm text-slate-600">
              Khởi tạo tài khoản ngân hàng số và ví demo tức thì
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
                label="Họ và tên"
                placeholder="Nguyễn Văn An"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                error={fieldErrors.fullName?.[0]}
                leftIcon={<User className="w-4 h-4" />}
                required
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Tên đăng nhập"
                  placeholder="nguyenvanan"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  error={fieldErrors.username?.[0]}
                  hint="4-30 ký tự (chữ, số, _)"
                  autoComplete="username"
                  required
                />

                <Input
                  label="Email"
                  type="email"
                  placeholder="an@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  error={fieldErrors.email?.[0]}
                  leftIcon={<Mail className="w-4 h-4" />}
                  autoComplete="email"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Mật khẩu"
                  type="password"
                  placeholder="Tối thiểu 8 ký tự"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  error={fieldErrors.password?.[0]}
                  hint="Gồm ít nhất 1 chữ và 1 số"
                  leftIcon={<Lock className="w-4 h-4" />}
                  autoComplete="new-password"
                  required
                />

                <Input
                  label="Xác nhận mật khẩu"
                  type="password"
                  placeholder="Nhập lại mật khẩu"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  error={fieldErrors.confirmPassword?.[0]}
                  leftIcon={<Lock className="w-4 h-4" />}
                  autoComplete="new-password"
                  required
                />
              </div>

              <Button
                type="submit"
                loading={submitting}
                className="w-full"
                size="lg"
                icon={<UserPlus className="w-4 h-4" />}
              >
                Tạo tài khoản ngay
              </Button>
            </form>

            <div className="mt-6 pt-5 border-t border-slate-100 text-center text-sm text-slate-600">
              Đã có tài khoản?{' '}
              <Link
                to="/login"
                className="font-semibold text-brand-600 hover:text-brand-700 transition-colors"
              >
                Đăng nhập
              </Link>
            </div>
          </Card>
        </PageTransition>
      </main>
      <Footer onCopyrightTap={onCopyrightTap} />
    </div>
  );
}
