export type TransactionType = 'INCOME' | 'EXPENSE';
export type TransactionStatus = 'COMPLETED' | 'PENDING' | 'FAILED';

export interface ApiErrorPayload {
  code: string;
  message: string;
  fieldErrors?: Record<string, string[]>;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: ApiErrorPayload;
}

export interface UserDTO {
  id: number;
  fullName: string;
  username: string;
  email: string;
  accountNumber: string;
  phone: string;
  createdAt: string;
}

export interface WalletDTO {
  id: number;
  balance: number;
  currency: string;
  updatedAt: string;
}

export interface TransactionDTO {
  id: number;
  referenceCode: string;
  type: TransactionType;
  category: string;
  amount: number;
  counterparty: string;
  counterpartyAccount: string;
  description: string;
  status: TransactionStatus;
  createdAt: string;
}

export interface MonthlyCashflowPoint {
  label: string;
  income: number;
  expense: number;
}

export interface DashboardData {
  user: UserDTO;
  wallet: WalletDTO;
  summary: {
    totalIncome: number;
    totalExpense: number;
    transactionCount: number;
    monthlySeries: MonthlyCashflowPoint[];
  };
  recentTransactions: TransactionDTO[];
}

export interface AccountDetailsData {
  user: UserDTO;
  wallet: WalletDTO;
  card: {
    maskedNumber: string;
    holderName: string;
    expiry: string;
    cardTier: string;
    status: 'ACTIVE';
  };
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface TransactionsPageData {
  items: TransactionDTO[];
  pagination: PaginationMeta;
}

export interface RecipientDTO {
  fullName: string;
  username: string;
  accountNumber: string;
}
