import { useState, type FormEvent } from 'react';
import { KeyRound, LogOut, Save, UserCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ApiClientError, bankingApi } from '../services/api';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { SmoothCard } from '../components/ui/MotionPrimitives';
import { useToast } from '../components/ui/Toast';

export function Settings() {
  const { user, setUser, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState(user?.fullName ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [profileErrors, setProfileErrors] = useState<Record<string, string[]>>({});
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [passwordErrors, setPasswordErrors] = useState<Record<string, string[]>>({});
  const [savingPassword, setSavingPassword] = useState(false);

  const handleProfileSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setProfileErrors({});
    setSavingProfile(true);
    try {
      const { data } = await bankingApi.updateProfile({
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
      });
      setUser(data.user);
      showToast('Đã lưu thông tin cá nhân', { variant: 'success' });
    } catch (err) {
      if (err instanceof ApiClientError) {
        if (err.fieldErrors) setProfileErrors(err.fieldErrors);
        showToast(err.message, { variant: 'error' });
      } else {
        showToast('Không thể cập nhật thông tin.', { variant: 'error' });
      }
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setPasswordErrors({});
    if (newPassword !== confirmNewPassword) {
      setPasswordErrors({
        confirmNewPassword: ['Mật khẩu xác nhận không khớp.'],
      });
      return;
    }

    setSavingPassword(true);
    try {
      await bankingApi.changePassword({
        currentPassword,
        newPassword,
        confirmNewPassword,
      });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
      showToast('Đổi mật khẩu thành công', { variant: 'success' });
    } catch (err) {
      if (err instanceof ApiClientError) {
        if (err.fieldErrors) setPasswordErrors(err.fieldErrors);
        showToast(err.message, { variant: 'error' });
      } else {
        showToast('Không thể đổi mật khẩu.', { variant: 'error' });
      }
    } finally {
      setSavingPassword(false);
    }
  };

  const handleSignOut = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-navy-900 tracking-tight">
          Cài đặt Tài khoản
        </h1>
        <p className="text-sm text-slate-600 mt-0.5">
          Cập nhật thông tin liên hệ và quản lý mật khẩu đăng nhập
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <SmoothCard>
          <div className="flex items-center gap-2.5 mb-5">
            <div className="w-8 h-8 rounded-lg bg-brand-50 text-brand-600 flex items-center justify-center">
              <UserCheck className="w-4 h-4" />
            </div>
            <h2 className="text-base font-semibold text-navy-900">
              Thông tin Cá nhân
            </h2>
          </div>

          <form onSubmit={handleProfileSubmit} className="space-y-4">
            <Input
              label="Họ và tên"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              error={profileErrors.fullName?.[0]}
              required
            />
            <Input
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={profileErrors.email?.[0]}
              required
            />
            <Input
              label="Số điện thoại"
              placeholder="0901234567"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              error={profileErrors.phone?.[0]}
              className="tabular-nums"
            />
            <Button
              type="submit"
              loading={savingProfile}
              icon={<Save className="w-4 h-4" />}
            >
              Lưu thay đổi
            </Button>
          </form>
        </SmoothCard>

        <SmoothCard>
          <div className="flex items-center gap-2.5 mb-5">
            <div className="w-8 h-8 rounded-lg bg-slate-100 text-navy-900 flex items-center justify-center">
              <KeyRound className="w-4 h-4" />
            </div>
            <h2 className="text-base font-semibold text-navy-900">
              Đổi Mật khẩu
            </h2>
          </div>

          <form onSubmit={handlePasswordSubmit} className="space-y-4">
            <Input
              label="Mật khẩu hiện tại"
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              error={passwordErrors.currentPassword?.[0]}
              required
            />
            <Input
              label="Mật khẩu mới"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              error={passwordErrors.newPassword?.[0]}
              hint="Tối thiểu 8 ký tự, gồm chữ và số"
              required
            />
            <Input
              label="Xác nhận mật khẩu mới"
              type="password"
              value={confirmNewPassword}
              onChange={(e) => setConfirmNewPassword(e.target.value)}
              error={passwordErrors.confirmNewPassword?.[0]}
              required
            />
            <Button
              type="submit"
              variant="secondary"
              loading={savingPassword}
              icon={<KeyRound className="w-4 h-4" />}
            >
              Cập nhật mật khẩu
            </Button>
          </form>
        </SmoothCard>
      </div>

      <SmoothCard>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-navy-900">
              Phiên đăng nhập hiện tại
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Đăng xuất an toàn khỏi trình duyệt này để kết thúc phiên làm việc.
            </p>
          </div>
          <Button
            variant="danger"
            onClick={handleSignOut}
            icon={<LogOut className="w-4 h-4" />}
          >
            Đăng xuất khỏi hệ thống
          </Button>
        </div>
      </SmoothCard>
    </div>
  );
}
