import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { authApi } from '../services/api';
import type { UserDTO, WalletDTO } from '../types/contracts';

interface AuthContextValue {
  user: UserDTO | null;
  wallet: WalletDTO | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (identifier: string, password: string) => Promise<void>;
  register: (payload: {
    fullName: string;
    username: string;
    email: string;
    password: string;
    confirmPassword: string;
  }) => Promise<void>;
  logout: () => Promise<void>;
  refreshAuth: () => Promise<void>;
  setUser: (user: UserDTO) => void;
  setWallet: (wallet: WalletDTO) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUserState] = useState<UserDTO | null>(null);
  const [wallet, setWalletState] = useState<WalletDTO | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshAuth = useCallback(async () => {
    try {
      const { data } = await authApi.me();
      setUserState(data.user);
      setWalletState(data.wallet);
    } catch {
      setUserState(null);
      setWalletState(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshAuth();
  }, [refreshAuth]);

  const login = useCallback(async (identifier: string, password: string) => {
    const { data } = await authApi.login({ identifier, password });
    setUserState(data.user);
    setWalletState(data.wallet);
  }, []);

  const register = useCallback(
    async (payload: {
      fullName: string;
      username: string;
      email: string;
      password: string;
      confirmPassword: string;
    }) => {
      const { data } = await authApi.register(payload);
      setUserState(data.user);
      setWalletState(data.wallet);
    },
    []
  );

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } finally {
      setUserState(null);
      setWalletState(null);
    }
  }, []);

  const setUser = useCallback((nextUser: UserDTO) => {
    setUserState(nextUser);
  }, []);

  const setWallet = useCallback((nextWallet: WalletDTO) => {
    setWalletState(nextWallet);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        wallet,
        isAuthenticated: Boolean(user),
        isLoading,
        login,
        register,
        logout,
        refreshAuth,
        setUser,
        setWallet,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
