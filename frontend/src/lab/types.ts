export type ActivityCategory = 'BANKING' | 'LAB';
export type LessonType = 'CHAPTER' | 'GUIDED_LAB';

export interface LabLessonProgressDTO {
  lessonType: LessonType;
  lessonId: string;
  completed: boolean;
  quizScore: number;
  updatedAt: string;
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
