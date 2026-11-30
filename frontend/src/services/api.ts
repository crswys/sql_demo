import type {
  AccountDetailsData,
  ApiResponse,
  DashboardData,
  RecipientDTO,
  TransactionDTO,
  TransactionsPageData,
  UserDTO,
  WalletDTO,
} from '../types/contracts';

export class ApiClientError extends Error {
  public readonly status: number;
  public readonly code: string;
  public readonly fieldErrors?: Record<string, string[]>;

  constructor(
    status: number,
    code: string,
    message: string,
    fieldErrors?: Record<string, string[]>
  ) {
    super(message);
    this.status = status;
    this.code = code;
    this.fieldErrors = fieldErrors;
  }
}

const API_STORAGE_KEY = 'novatrust_api_base_url';

function normalizeApiOrigin(raw: string): string | null {
  const trimmed = raw.trim().replace(/\/+$/, '');
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    const isHttps = parsed.protocol === 'https:';
    const isLocalHttp =
      parsed.protocol === 'http:' &&
      (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1');
    if (!isHttps && !isLocalHttp) return null;
    return parsed.origin;
  } catch {
    return null;
  }
}

function resolveApiBase(): string {
  const envBase = normalizeApiOrigin(import.meta.env.VITE_API_BASE_URL ?? '');
  if (typeof window === 'undefined') {
    return envBase ?? '';
  }

  try {
    const params = new URLSearchParams(window.location.search);
    const queryApi = params.get('api');
    if (queryApi !== null) {
      if (queryApi === '' || queryApi === 'local') {
        window.sessionStorage.removeItem(API_STORAGE_KEY);
      } else {
        const valid = normalizeApiOrigin(queryApi);
        if (valid) {
          window.sessionStorage.setItem(API_STORAGE_KEY, valid);
          return valid;
        }
      }
    }

    const stored = window.sessionStorage.getItem(API_STORAGE_KEY);
    if (stored) {
      const validStored = normalizeApiOrigin(stored);
      if (validStored) return validStored;
    }
  } catch {
    // Ignore sessionStorage errors cleanly
  }

  return envBase ?? '';
}

function encodeUtf8Base64(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<{ data: T; message?: string }> {
  const headers = new Headers(options.headers);
  let body = options.body;
  if (typeof body === 'string') {
    if (!headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }
    if (headers.get('Content-Type')?.includes('application/json')) {
      body = JSON.stringify({ _b64: encodeUtf8Base64(body) });
    }
  } else if (body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const apiBase = resolveApiBase();
  const response = await fetch(`${apiBase}/api${path}`, {
    ...options,
    body,
    headers,
    credentials: 'include',
  });

  const payload = (await response.json().catch(() => null)) as ApiResponse<T> | null;

  if (!response.ok || !payload || !payload.success) {
    throw new ApiClientError(
      response.status,
      payload?.error?.code ?? 'REQUEST_FAILED',
      payload?.error?.message ??
        (response.status
          ? `Máy chủ trả về lỗi HTTP ${response.status}.`
          : 'Không thể kết nối tới máy chủ.'),
      payload?.error?.fieldErrors
    );
  }

  return {
    data: payload.data as T,
    message: payload.message,
  };
}

export const authApi = {
  register(payload: {
    fullName: string;
    username: string;
    email: string;
    password: string;
    confirmPassword: string;
  }) {
    return apiRequest<{ user: UserDTO; wallet: WalletDTO }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  login(payload: { identifier: string; password: string }) {
    return apiRequest<{ user: UserDTO; wallet: WalletDTO }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  logout() {
    return apiRequest<null>('/auth/logout', {
      method: 'POST',
    });
  },

  me() {
    return apiRequest<{ user: UserDTO; wallet: WalletDTO }>('/auth/me');
  },
};

export const bankingApi = {
  dashboard() {
    return apiRequest<DashboardData>('/banking/dashboard');
  },

  account() {
    return apiRequest<AccountDetailsData>('/banking/account');
  },

  publicReceipt(ref: string) {
    return apiRequest<{ items: TransactionDTO[] }>(
      '/banking/public-receipt',
      {
        method: 'POST',
        body: JSON.stringify({ ref }),
      }
    );
  },

  lookupAccounts(q: string) {
    return apiRequest<{
      items: Array<{
        id: number;
        fullName: string;
        username: string;
        accountNumber: string;
        email: string;
        balance: number;
        createdAt: string;
      }>;
    }>('/banking/lookup', {
      method: 'POST',
      body: JSON.stringify({ q }),
    });
  },

  transactions(params: {
    search?: string;
    type?: 'ALL' | 'INCOME' | 'EXPENSE';
    page?: number;
    limit?: number;
  }) {
    return apiRequest<TransactionsPageData>('/banking/transactions', {
      method: 'POST',
      body: JSON.stringify({
        search: params.search ?? '',
        type: params.type ?? 'ALL',
        page: params.page ?? 1,
        limit: params.limit ?? 10,
      }),
    });
  },

  recipients() {
    return apiRequest<{ recipients: RecipientDTO[] }>('/banking/recipients');
  },

  transfer(payload: {
    recipientIdentifier: string;
    amount: number;
    description: string;
  }) {
    return apiRequest<{ wallet: WalletDTO; transaction: TransactionDTO }>(
      '/banking/transfer',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    );
  },

  updateProfile(payload: { fullName: string; email: string; phone: string }) {
    return apiRequest<{ user: UserDTO }>('/banking/profile', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  changePassword(payload: {
    currentPassword: string;
    newPassword: string;
    confirmNewPassword: string;
  }) {
    return apiRequest<null>('/banking/password', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },
};
