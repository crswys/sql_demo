import { Building2, Mail, Phone, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';

interface FooterProps {
  onCopyrightTap?: () => void;
}

export function Footer({ onCopyrightTap }: FooterProps) {
  return (
    <footer className="bg-white border-t border-slate-200/80 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-8 border-b border-slate-100">
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-navy-800 to-navy-950 flex items-center justify-center shadow-sm">
                <Building2 className="w-4 h-4 text-white" />
              </div>
              <span className="font-semibold text-navy-900 text-base tracking-tight">
                NovaTrust Bank
              </span>
            </div>
            <p className="text-sm text-slate-600 max-w-md leading-relaxed">
              Giải pháp ngân hàng trực tuyến hiện đại, minh bạch và an toàn. Quản lý tài
              khoản, theo dõi thu chi và thực hiện chuyển khoản nội bộ mọi lúc, mọi nơi.
            </p>
            <div className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 bg-emerald-50/80 border border-emerald-200/90 px-3 py-1 rounded-full">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Hệ thống mô phỏng nội bộ chạy trên Localhost</span>
            </div>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">
              Dịch vụ Khách hàng
            </h4>
            <ul className="space-y-2 text-sm text-slate-600">
              <li>
                <Link
                  to="/dashboard"
                  className="hover:text-brand-600 transition-colors"
                >
                  Tài khoản Thanh toán
                </Link>
              </li>
              <li>
                <Link
                  to="/transactions"
                  className="hover:text-brand-600 transition-colors"
                >
                  Tra cứu Sao kê
                </Link>
              </li>
              <li>
                <Link
                  to="/account"
                  className="hover:text-brand-600 transition-colors"
                >
                  Thẻ ghi nợ Platinum
                </Link>
              </li>
              <li>
                <Link
                  to="/settings"
                  className="hover:text-brand-600 transition-colors"
                >
                  Quản lý Bảo mật
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">
              Liên hệ Hỗ trợ
            </h4>
            <ul className="space-y-2 text-sm text-slate-600">
              <li className="flex items-center gap-2 tabular-nums">
                <Phone className="w-4 h-4 text-slate-400" />
                <span>1900 8888 00 (Nội bộ)</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-slate-400" />
                <span>support@novatrust.local</span>
              </li>
              <li className="text-xs text-slate-400 pt-1">
                Tháp Tài chính NovaTrust, Quận 1
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <p onClick={onCopyrightTap} className="select-none">
            © {new Date().getFullYear()} NovaTrust Bank. Bảo lưu mọi quyền.
          </p>
          <p className="text-slate-400">
            Dữ liệu hiển thị chỉ phục vụ mục đích mô phỏng học tập cục bộ.
          </p>
        </div>
      </div>
    </footer>
  );
}
