export type TransactionType = 'INCOME' | 'EXPENSE';
export type TransactionStatus = 'COMPLETED' | 'PENDING' | 'FAILED';
export type ActivityCategory = 'BANKING' | 'LAB';
export type LessonType = 'CHAPTER' | 'GUIDED_LAB';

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

export interface ActivityLogDTO {
  id: number;
  category: ActivityCategory;
  action: string;
  details: Record<string, unknown>;
  createdAt: string;
}

export interface LabLessonProgressDTO {
  lessonType: LessonType;
  lessonId: string;
  completed: boolean;
  quizScore: number;
  updatedAt: string;
}

export interface LabChallengeAttemptDTO {
  id: number;
  challengeId: string;
  submittedInput: string;
  passed: boolean;
  pointsEarned: number;
  createdAt: string;
}

export interface MockAccountRecord {
  id: number;
  accountCode: string;
  holderName: string;
  username: string;
  role: 'CUSTOMER' | 'VIP' | 'ANALYST_DEMO';
  balance: number;
  status: 'ACTIVE' | 'LOCKED';
  pinHint: string;
}

export interface MockTransactionRecord {
  id: number;
  accountCode: string;
  txCode: string;
  txType: 'CREDIT' | 'DEBIT';
  amount: number;
  merchantOrPeer: string;
  note: string;
  txDate: string;
}

export interface MockAuditRecord {
  id: number;
  eventCode: string;
  actor: string;
  severity: 'INFO' | 'WARN' | 'HIGH';
  summary: string;
  createdAt: string;
}

export interface SandboxDataset {
  mock_accounts: MockAccountRecord[];
  mock_transactions: MockTransactionRecord[];
  mock_audit_records: MockAuditRecord[];
}
