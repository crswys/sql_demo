import { lazy, Suspense, useEffect, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import {
  LabShortcutProvider,
  useLabShortcut,
} from './context/LabShortcutContext';
import { ToastProvider } from './components/ui/Toast';
import { ProtectedLayout } from './components/layout/ProtectedLayout';
import { Home } from './pages/Home';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { Dashboard } from './pages/Dashboard';
import { Account } from './pages/Account';
import { Transactions } from './pages/Transactions';
import { Settings } from './pages/Settings';

const LazyLabOverlay = lazy(() => import('./lab/LabOverlay'));

function AppRoutes() {
  const { isLabOpen, registerCopyrightTap } = useLabShortcut();
  const [hasOpenedLab, setHasOpenedLab] = useState(false);

  useEffect(() => {
    if (isLabOpen) {
      setHasOpenedLab(true);
    }
  }, [isLabOpen]);

  return (
    <>
      <Routes>
        <Route
          path="/"
          element={<Home onCopyrightTap={registerCopyrightTap} />}
        />
        <Route
          path="/login"
          element={<Login onCopyrightTap={registerCopyrightTap} />}
        />
        <Route
          path="/register"
          element={<Register onCopyrightTap={registerCopyrightTap} />}
        />

        <Route
          element={<ProtectedLayout onCopyrightTap={registerCopyrightTap} />}
        >
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/account" element={<Account />} />
          <Route path="/transactions" element={<Transactions />} />
          <Route path="/settings" element={<Settings />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      {hasOpenedLab && (
        <Suspense fallback={null}>
          <LazyLabOverlay open={isLabOpen} />
        </Suspense>
      )}
    </>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <ToastProvider>
          <AuthProvider>
            <LabShortcutProvider>
              <AppRoutes />
            </LabShortcutProvider>
          </AuthProvider>
        </ToastProvider>
      </BrowserRouter>
    </MotionConfig>
  );
}
