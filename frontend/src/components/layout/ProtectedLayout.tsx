import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { DashboardSkeleton, PageTransition } from '../ui/MotionPrimitives';
import { Footer } from './Footer';
import { Navbar } from './Navbar';

interface ProtectedLayoutProps {
  onCopyrightTap?: () => void;
}

export function ProtectedLayout({ onCopyrightTap }: ProtectedLayoutProps) {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col bg-slate-50">
        <div className="h-16 bg-navy-900 border-b border-navy-800" />
        <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <DashboardSkeleton />
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <PageTransition key={location.pathname}>
          <Outlet />
        </PageTransition>
      </main>
      <Footer onCopyrightTap={onCopyrightTap} />
    </div>
  );
}
