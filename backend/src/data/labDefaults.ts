import type { SandboxDataset } from '../types/contracts';

export const DEFAULT_SANDBOX_DATASET: SandboxDataset = {
  mock_accounts: [
    {
      id: 1,
      accountCode: 'LAB-1001',
      holderName: 'Tran Minh Khoa',
      username: 'khoa_tm',
      role: 'CUSTOMER',
      balance: 4500000,
      status: 'ACTIVE',
      pinHint: 'demo-pin-1',
    },
    {
      id: 2,
      accountCode: 'LAB-1002',
      holderName: 'Le Thi Mai',
      username: 'mai_lt',
      role: 'VIP',
      balance: 28000000,
      status: 'ACTIVE',
      pinHint: 'demo-pin-2',
    },
    {
      id: 3,
      accountCode: 'LAB-1003',
      holderName: 'Pham Quoc Bao',
      username: 'bao_pq',
      role: 'CUSTOMER',
      balance: 1200000,
      status: 'LOCKED',
      pinHint: 'demo-pin-3',
    },
    {
      id: 4,
      accountCode: 'LAB-1004',
      holderName: 'Nguyen Hoang Anh',
      username: 'anh_nh',
      role: 'VIP',
      balance: 54000000,
      status: 'ACTIVE',
      pinHint: 'demo-pin-4',
    },
    {
      id: 5,
      accountCode: 'LAB-1005',
      holderName: 'Vo Thanh Tam',
      username: 'tam_vt',
      role: 'ANALYST_DEMO',
      balance: 9800000,
      status: 'ACTIVE',
      pinHint: 'demo-pin-5',
    },
    {
      id: 6,
      accountCode: 'LAB-1006',
      holderName: 'Hoang Gia Huy',
      username: 'huy_hg',
      role: 'CUSTOMER',
      balance: 3250000,
      status: 'ACTIVE',
      pinHint: 'demo-pin-6',
    },
  ],
  mock_transactions: [
    {
      id: 1,
      accountCode: 'LAB-1001',
      txCode: 'MOCK-TX-01',
      txType: 'CREDIT',
      amount: 3500000,
      merchantOrPeer: 'Cong ty Phan mem ABC',
      note: 'Luong thang 11 (mau lab)',
      txDate: '2026-11-05 09:00:00',
    },
    {
      id: 2,
      accountCode: 'LAB-1001',
      txCode: 'MOCK-TX-02',
      txType: 'DEBIT',
      amount: 420000,
      merchantOrPeer: 'Sieu thi Metro Demo',
      note: 'Mua sam thiet yeu',
      txDate: '2026-11-08 17:30:00',
    },
    {
      id: 3,
      accountCode: 'LAB-1002',
      txCode: 'MOCK-TX-03',
      txType: 'CREDIT',
      amount: 15000000,
      merchantOrPeer: 'Hop dong Tu van Q4',
      note: 'Thanh toan dich vu VIP',
      txDate: '2026-11-10 10:15:00',
    },
    {
      id: 4,
      accountCode: 'LAB-1002',
      txCode: 'MOCK-TX-04',
      txType: 'DEBIT',
      amount: 2400000,
      merchantOrPeer: 'Hang hang khong DemoAir',
      note: 'Dat ve cong tac',
      txDate: '2026-11-12 14:20:00',
    },
    {
      id: 5,
      accountCode: 'LAB-1003',
      txCode: 'MOCK-TX-05',
      txType: 'DEBIT',
      amount: 650000,
      merchantOrPeer: 'Dien luc Thanh pho',
      note: 'Hoa don tien dien',
      txDate: '2026-11-14 08:45:00',
    },
    {
      id: 6,
      accountCode: 'LAB-1004',
      txCode: 'MOCK-TX-06',
      txType: 'CREDIT',
      amount: 22000000,
      merchantOrPeer: 'Quy Dau tu Demo',
      note: 'Co tuc quy 4',
      txDate: '2026-11-16 11:00:00',
    },
    {
      id: 7,
      accountCode: 'LAB-1005',
      txCode: 'MOCK-TX-07',
      txType: 'DEBIT',
      amount: 1250000,
      merchantOrPeer: 'Trung tam Dao tao An ninh',
      note: 'Gia han tai lieu phong thu',
      txDate: '2026-11-18 16:10:00',
    },
    {
      id: 8,
      accountCode: 'LAB-1006',
      txCode: 'MOCK-TX-08',
      txType: 'CREDIT',
      amount: 1800000,
      merchantOrPeer: 'Hoc bong Sinh vien IT',
      note: 'Ho tro nghien cuu an toan web',
      txDate: '2026-11-20 13:05:00',
    },
  ],
  mock_audit_records: [
    {
      id: 1,
      eventCode: 'AUD-901',
      actor: 'system_sandbox',
      severity: 'INFO',
      summary: 'Khoi tao bo du lieu mau cho phong thuc hanh phong thu.',
      createdAt: '2026-11-01 08:00:00',
    },
    {
      id: 2,
      eventCode: 'AUD-902',
      actor: 'khoa_tm',
      severity: 'INFO',
      summary: 'Truy van so du hop le qua Prepared Statement.',
      createdAt: '2026-11-06 09:20:00',
    },
    {
      id: 3,
      eventCode: 'AUD-903',
      actor: 'bao_pq',
      severity: 'WARN',
      summary: 'Phat hien ky tu nhay don bat thuong trong bo loc mo phong.',
      createdAt: '2026-11-14 09:00:00',
    },
    {
      id: 4,
      eventCode: 'AUD-904',
      actor: 'tam_vt',
      severity: 'HIGH',
      summary: 'Kich hoat kiem tra so sanh che do Vulnerable va Secure.',
      createdAt: '2026-11-18 16:40:00',
    },
    {
      id: 5,
      eventCode: 'AUD-905',
      actor: 'anh_nh',
      severity: 'INFO',
      summary: 'Xac nhan cau hinh toi thieu quyen truy cap chi doc.',
      createdAt: '2026-11-21 10:00:00',
    },
  ],
};

export function cloneDefaultSandbox(): SandboxDataset {
  return JSON.parse(JSON.stringify(DEFAULT_SANDBOX_DATASET)) as SandboxDataset;
}

export interface ChallengeEvaluationResult {
  passed: boolean;
  pointsEarned: number;
  maxPoints: number;
  feedback: string;
}

export function evaluateChallengeSubmission(
  challengeId: string,
  rawInput: string
): ChallengeEvaluationResult | null {
  const trimmed = rawInput.trim();
  const normalized = trimmed.replace(/\s+/g, ' ');

  switch (challengeId) {
    case 'chal-1': {
      const maxPoints = 60;
      const passed = trimmed.toUpperCase() === 'OPTION_B';
      return {
        passed,
        pointsEarned: passed ? maxPoints : 0,
        maxPoints,
        feedback: passed
          ? 'Chính xác! OPTION_B nối trực tiếp `${username}` vào chuỗi SQL nên cho phép kẻ xấu thay đổi cấu trúc mệnh đề WHERE.'
          : 'Chưa chính xác. Hãy tìm đoạn mã sử dụng template literal hoặc phép cộng `+` trực tiếp vào chuỗi SQL thay vì truyền qua placeholder `?`.',
      };
    }

    case 'chal-2': {
      const maxPoints = 80;
      const passed = trimmed.toUpperCase() === 'ALL_ACTIVE_OR_ALL_ROWS';
      return {
        passed,
        pointsEarned: passed ? maxPoints : 0,
        maxPoints,
        feedback: passed
          ? "Chính xác! Vì `'a'='a'` luôn đúng và `--` biến phần kiểm tra `status = 'ACTIVE'` phía sau thành chú thích, mệnh đề WHERE luôn đúng cho mọi dòng."
          : "Chưa đúng. Lưu ý toán tử `OR 'a'='a'` luôn trả về TRUE và ký tự `--` vô hiệu hóa điều kiện `AND status = 'ACTIVE'` phía sau.",
      };
    }

    case 'chal-3': {
      const maxPoints = 100;
      const hasSingleQuote = /'/.test(trimmed);
      const hasOrKeyword = /\bOR\b/i.test(normalized);
      const hasTautology =
        /('[^']*'\s*=\s*'[^']*')|(\b1\s*=\s*1\b)|(\btrue\b)/i.test(normalized);
      const passed = hasSingleQuote && hasOrKeyword && hasTautology;
      return {
        passed,
        pointsEarned: passed ? maxPoints : 0,
        maxPoints,
        feedback: passed
          ? 'Đạt yêu cầu! Chuỗi mẫu đã minh họa rõ 3 thành phần: đóng chuỗi (`\'`), toán tử logic (`OR`) và biểu thức luôn đúng để phá vỡ ngữ cảnh dữ liệu.'
          : 'Chưa đạt. Mẫu thử cần có dấu nháy đơn (`\'`) để thoát ngữ cảnh chuỗi, toán tử `OR` và một điều kiện luôn đúng (ví dụ so sánh hai giá trị bằng nhau).',
      };
    }

    case 'chal-4': {
      const maxPoints = 120;
      const noInterpolationInSql = !/\$\{[^}]+\}/.test(
        normalized.split('.all(')[0] ?? normalized
      );
      const hasPreparedSelect =
        /db\.prepare\s*\(\s*['"`]SELECT\s+\*\s+FROM\s+mock_transactions\s+WHERE\s+note\s+LIKE\s+\?\s*['"`]\s*\)/i.test(
          normalized
        );
      const hasBoundWildcard =
        /\.all\s*\(\s*`%?\$\{keyword\}%?`\s*\)|\.all\s*\(\s*['"]%['"]\s*\+\s*keyword\s*\+\s*['"]%['"]\s*\)/i.test(
          normalized
        );
      const passed = noInterpolationInSql && hasPreparedSelect && hasBoundWildcard;
      return {
        passed,
        pointsEarned: passed ? maxPoints : 0,
        maxPoints,
        feedback: passed
          ? 'Xuất sắc! Bạn đã tách biệt hoàn toàn cấu trúc SQL (`WHERE note LIKE ?`) khỏi dữ liệu tìm kiếm (`%${keyword}%`) khi gọi `.all(...)`.'
          : 'Chưa đúng chuẩn Parameterized Query. Hãy dùng `db.prepare("SELECT * FROM mock_transactions WHERE note LIKE ?").all(\`%\${keyword}%\`)` — không chèn biến trực tiếp vào chuỗi SQL.',
      };
    }

    case 'chal-5': {
      const maxPoints = 140;
      const hasUpdatePrepared =
        /UPDATE\s+mock_accounts\s+SET\s+balance\s*=\s*balance\s*-\s*\?\s+WHERE\s+account_code\s*=\s*\?\s+AND\s+balance\s*>=\s*\?/i.test(
          normalized
        );
      const hasPrepareCall = /db\.prepare\s*\(/i.test(normalized);
      const hasRunParams =
        /\.run\s*\(\s*amount\s*,\s*accountCode\s*,\s*amount\s*\)/i.test(normalized);
      const noTemplateInSql = !/\$\{/.test(normalized);
      const passed = hasUpdatePrepared && hasPrepareCall && hasRunParams && noTemplateInSql;
      return {
        passed,
        pointsEarned: passed ? maxPoints : 0,
        maxPoints,
        feedback: passed
          ? 'Hoàn hảo! Câu lệnh vừa dùng Prepared Statement (`?`) chống SQLi, vừa kiểm tra `balance >= ?` nguyên tử ở tầng DB để chống âm số dư.'
          : 'Chưa chính xác. Cần viết đầy đủ: `db.prepare("UPDATE mock_accounts SET balance = balance - ? WHERE account_code = ? AND balance >= ?").run(amount, accountCode, amount)`.',
      };
    }

    default:
      return null;
  }
}
