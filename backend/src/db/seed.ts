import bcrypt from 'bcryptjs';
import { getDb } from './connection';
import { cloneDefaultSandbox } from '../data/labDefaults';

export const DEFAULT_DEMO_PASSWORD = 'NovaTrust@2026';
const SALT_ROUNDS = 10;

interface SeedUserDef {
  fullName: string;
  username: string;
  email: string;
  accountNumber: string;
  phone: string;
  balance: number;
}

const SEED_USERS: SeedUserDef[] = [
  {
    fullName: 'Demo User 01',
    username: 'demo01',
    email: 'demo01@novatrust.local',
    accountNumber: '970410000001',
    phone: '0901000001',
    balance: 5000000,
  },
  {
    fullName: 'Demo User 02',
    username: 'demo02',
    email: 'demo02@novatrust.local',
    accountNumber: '970410000002',
    phone: '0901000002',
    balance: 12000000,
  },
  {
    fullName: 'Demo User 03',
    username: 'demo03',
    email: 'demo03@novatrust.local',
    accountNumber: '970410000003',
    phone: '0901000003',
    balance: 8500000,
  },
  {
    fullName: 'Demo User 04',
    username: 'demo04',
    email: 'demo04@novatrust.local',
    accountNumber: '970410000004',
    phone: '0901000004',
    balance: 20000000,
  },
  {
    fullName: 'Demo User 05',
    username: 'demo05',
    email: 'demo05@novatrust.local',
    accountNumber: '970410000005',
    phone: '0901000005',
    balance: 3000000,
  },
];

interface SeedTransactionDef {
  username: string;
  referenceCode: string;
  type: 'INCOME' | 'EXPENSE';
  category: string;
  amount: number;
  counterparty: string;
  counterpartyAccount: string;
  description: string;
  createdAt: string;
}

const SEED_TRANSACTIONS: SeedTransactionDef[] = [
  {
    username: 'demo01',
    referenceCode: 'NTX-SEED-0001',
    type: 'INCOME',
    category: 'SALARY',
    amount: 7500000,
    counterparty: 'Công ty Công nghệ Sao Việt',
    counterpartyAccount: '970499110001',
    description: 'Thanh toán lương tháng 08/2026',
    createdAt: '2026-08-05 09:15:00',
  },
  {
    username: 'demo01',
    referenceCode: 'NTX-SEED-0002',
    type: 'EXPENSE',
    category: 'BILL',
    amount: 1250000,
    counterparty: 'Tổng Công ty Điện lực',
    counterpartyAccount: '970488220010',
    description: 'Thanh toán hóa đơn điện sinh hoạt',
    createdAt: '2026-09-10 14:20:00',
  },
  {
    username: 'demo01',
    referenceCode: 'NTX-SEED-0003',
    type: 'INCOME',
    category: 'TRANSFER',
    amount: 2000000,
    counterparty: 'Demo User 02',
    counterpartyAccount: '970410000002',
    description: 'Nhận chuyển khoản chia sẻ chi phí nhóm',
    createdAt: '2026-10-03 11:05:00',
  },
  {
    username: 'demo01',
    referenceCode: 'NTX-SEED-0004',
    type: 'EXPENSE',
    category: 'SHOPPING',
    amount: 850000,
    counterparty: 'Siêu thị NovaMart',
    counterpartyAccount: '970477330025',
    description: 'Mua sắm nhu yếu phẩm cuối tuần',
    createdAt: '2026-10-22 18:40:00',
  },
  {
    username: 'demo01',
    referenceCode: 'NTX-SEED-0005',
    type: 'INCOME',
    category: 'SALARY',
    amount: 8200000,
    counterparty: 'Công ty Công nghệ Sao Việt',
    counterpartyAccount: '970499110001',
    description: 'Thanh toán lương tháng 11/2026',
    createdAt: '2026-11-05 09:00:00',
  },
  {
    username: 'demo01',
    referenceCode: 'NTX-SEED-0006',
    type: 'EXPENSE',
    category: 'TRANSFER',
    amount: 1500000,
    counterparty: 'Demo User 05',
    counterpartyAccount: '970410000005',
    description: 'Chuyển khoản hỗ trợ học phí',
    createdAt: '2026-11-18 16:30:00',
  },
  {
    username: 'demo02',
    referenceCode: 'NTX-SEED-0007',
    type: 'INCOME',
    category: 'BUSINESS',
    amount: 14000000,
    counterparty: 'Đối tác Giải pháp Số Á Châu',
    counterpartyAccount: '970466440088',
    description: 'Thanh toán hợp đồng tư vấn hạ tầng',
    createdAt: '2026-08-19 10:30:00',
  },
  {
    username: 'demo02',
    referenceCode: 'NTX-SEED-0008',
    type: 'EXPENSE',
    category: 'TRANSFER',
    amount: 2000000,
    counterparty: 'Demo User 01',
    counterpartyAccount: '970410000001',
    description: 'Chuyển khoản chia sẻ chi phí nhóm',
    createdAt: '2026-10-03 11:05:00',
  },
  {
    username: 'demo02',
    referenceCode: 'NTX-SEED-0009',
    type: 'EXPENSE',
    category: 'TRAVEL',
    amount: 3450000,
    counterparty: 'Hãng Hàng không Quốc gia',
    counterpartyAccount: '970455550012',
    description: 'Đặt vé máy bay công tác Hà Nội',
    createdAt: '2026-10-28 15:10:00',
  },
  {
    username: 'demo02',
    referenceCode: 'NTX-SEED-0010',
    type: 'INCOME',
    category: 'SAVINGS',
    amount: 4200000,
    counterparty: 'Tiết kiệm Kỳ hạn NovaTrust',
    counterpartyAccount: '970410990001',
    description: 'Lãi suất tiết kiệm định kỳ quý IV',
    createdAt: '2026-11-12 08:00:00',
  },
  {
    username: 'demo03',
    referenceCode: 'NTX-SEED-0011',
    type: 'INCOME',
    category: 'SALARY',
    amount: 11000000,
    counterparty: 'Tập đoàn Viễn thông Phương Nam',
    counterpartyAccount: '970433110044',
    description: 'Thu nhập chính thức tháng 09/2026',
    createdAt: '2026-09-05 08:45:00',
  },
  {
    username: 'demo03',
    referenceCode: 'NTX-SEED-0012',
    type: 'EXPENSE',
    category: 'BILL',
    amount: 680000,
    counterparty: 'Nhà cung cấp Internet Cáp quang',
    counterpartyAccount: '970422001122',
    description: 'Cước Internet gia đình 3 tháng',
    createdAt: '2026-09-20 13:15:00',
  },
  {
    username: 'demo03',
    referenceCode: 'NTX-SEED-0013',
    type: 'EXPENSE',
    category: 'DINING',
    amount: 920000,
    counterparty: 'Chuỗi Nhà hàng Phố Cổ',
    counterpartyAccount: '970411990033',
    description: 'Chi tiêu tiếp khách hàng tuần',
    createdAt: '2026-11-01 19:50:00',
  },
  {
    username: 'demo03',
    referenceCode: 'NTX-SEED-0014',
    type: 'INCOME',
    category: 'TRANSFER',
    amount: 2500000,
    counterparty: 'Demo User 04',
    counterpartyAccount: '970410000004',
    description: 'Hoàn ứng chi phí sự kiện nội bộ',
    createdAt: '2026-11-15 10:25:00',
  },
  {
    username: 'demo04',
    referenceCode: 'NTX-SEED-0015',
    type: 'INCOME',
    category: 'INVESTMENT',
    amount: 18500000,
    counterparty: 'Quỹ Trái phiếu An Toàn',
    counterpartyAccount: '970400880077',
    description: 'Tất toán lợi tức trái phiếu doanh nghiệp',
    createdAt: '2026-08-25 14:00:00',
  },
  {
    username: 'demo04',
    referenceCode: 'NTX-SEED-0016',
    type: 'EXPENSE',
    category: 'TRANSFER',
    amount: 2500000,
    counterparty: 'Demo User 03',
    counterpartyAccount: '970410000003',
    description: 'Hoàn ứng chi phí sự kiện nội bộ',
    createdAt: '2026-11-15 10:25:00',
  },
  {
    username: 'demo04',
    referenceCode: 'NTX-SEED-0017',
    type: 'EXPENSE',
    category: 'HEALTHCARE',
    amount: 3100000,
    counterparty: 'Bệnh viện Quốc tế NovaCare',
    counterpartyAccount: '970444770099',
    description: 'Gói khám sức khỏe định kỳ tổng quát',
    createdAt: '2026-11-20 09:40:00',
  },
  {
    username: 'demo05',
    referenceCode: 'NTX-SEED-0018',
    type: 'INCOME',
    category: 'SCHOLARSHIP',
    amount: 4500000,
    counterparty: 'Quỹ Phát triển Tài năng Trẻ',
    counterpartyAccount: '970488990055',
    description: 'Học bổng nghiên cứu kỹ thuật phần mềm',
    createdAt: '2026-09-12 10:00:00',
  },
  {
    username: 'demo05',
    referenceCode: 'NTX-SEED-0019',
    type: 'EXPENSE',
    category: 'EDUCATION',
    amount: 1950000,
    counterparty: 'Nhà sách Kỹ thuật Minh Khai',
    counterpartyAccount: '970477110066',
    description: 'Mua giáo trình và tài liệu tham khảo',
    createdAt: '2026-10-14 15:45:00',
  },
  {
    username: 'demo05',
    referenceCode: 'NTX-SEED-0020',
    type: 'INCOME',
    category: 'TRANSFER',
    amount: 1500000,
    counterparty: 'Demo User 01',
    counterpartyAccount: '970410000001',
    description: 'Nhận chuyển khoản hỗ trợ học phí',
    createdAt: '2026-11-18 16:30:00',
  },
];

interface SeedActivityDef {
  username: string;
  action: string;
  details: Record<string, unknown>;
  createdAt: string;
}

const SEED_ACTIVITIES: SeedActivityDef[] = [
  {
    username: 'demo01',
    action: 'ACCOUNT_ACTIVATED',
    details: { accountNumber: '970410000001', channel: 'WEB_PORTAL' },
    createdAt: '2026-08-01 08:00:00',
  },
  {
    username: 'demo01',
    action: 'TRANSFER_COMPLETED',
    details: { referenceCode: 'NTX-SEED-0006', amount: 1500000, to: '970410000005' },
    createdAt: '2026-11-18 16:30:05',
  },
  {
    username: 'demo02',
    action: 'ACCOUNT_ACTIVATED',
    details: { accountNumber: '970410000002', channel: 'WEB_PORTAL' },
    createdAt: '2026-08-01 08:05:00',
  },
  {
    username: 'demo02',
    action: 'TRANSFER_COMPLETED',
    details: { referenceCode: 'NTX-SEED-0008', amount: 2000000, to: '970410000001' },
    createdAt: '2026-10-03 11:05:05',
  },
  {
    username: 'demo03',
    action: 'ACCOUNT_ACTIVATED',
    details: { accountNumber: '970410000003', channel: 'WEB_PORTAL' },
    createdAt: '2026-08-01 08:10:00',
  },
  {
    username: 'demo03',
    action: 'BILL_PAYMENT',
    details: { referenceCode: 'NTX-SEED-0012', amount: 680000, provider: 'ISP' },
    createdAt: '2026-09-20 13:15:10',
  },
  {
    username: 'demo04',
    action: 'ACCOUNT_ACTIVATED',
    details: { accountNumber: '970410000004', channel: 'WEB_PORTAL' },
    createdAt: '2026-08-01 08:15:00',
  },
  {
    username: 'demo04',
    action: 'TRANSFER_COMPLETED',
    details: { referenceCode: 'NTX-SEED-0016', amount: 2500000, to: '970410000003' },
    createdAt: '2026-11-15 10:25:05',
  },
  {
    username: 'demo05',
    action: 'ACCOUNT_ACTIVATED',
    details: { accountNumber: '970410000005', channel: 'WEB_PORTAL' },
    createdAt: '2026-08-01 08:20:00',
  },
  {
    username: 'demo05',
    action: 'PROFILE_VERIFIED',
    details: { tier: 'STUDENT_DEMO', kycStatus: 'VERIFIED' },
    createdAt: '2026-10-15 09:00:00',
  },
];

export function seedDatabase(): void {
  const db = getDb();

  const findUserByUsername = db.prepare<[string], { id: number }>(
    'SELECT id FROM users WHERE username = ?'
  );
  const insertUser = db.prepare(
    `INSERT INTO users (full_name, username, email, password_hash, account_number, phone)
     VALUES (?, ?, ?, ?, ?, ?)`
  );
  const findWalletByUserId = db.prepare<[number], { id: number }>(
    'SELECT id FROM wallets WHERE user_id = ?'
  );
  const insertWallet = db.prepare(
    `INSERT INTO wallets (user_id, balance, currency) VALUES (?, ?, 'VND')`
  );
  const insertSandbox = db.prepare(
    `INSERT OR IGNORE INTO lab_sandbox_state (user_id, sandbox_json) VALUES (?, ?)`
  );
  const insertTransactionIgnore = db.prepare(
    `INSERT OR IGNORE INTO transactions
      (wallet_id, reference_code, type, category, amount, counterparty, counterparty_account, description, status, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'COMPLETED', ?)`
  );
  const countActivityLogs = db.prepare<[], { total: number }>(
    'SELECT COUNT(*) AS total FROM activity_logs'
  );
  const insertActivityLog = db.prepare(
    `INSERT INTO activity_logs (user_id, category, action, details, created_at)
     VALUES (?, 'BANKING', ?, ?, ?)`
  );

  const runSeed = db.transaction(() => {
    const userWalletMap = new Map<string, { userId: number; walletId: number }>();
    let cachedPasswordHash: string | null = null;
    const defaultSandboxJson = JSON.stringify(cloneDefaultSandbox());

    for (const userDef of SEED_USERS) {
      let existingUser = findUserByUsername.get(userDef.username);
      let userId: number;

      if (!existingUser) {
        if (!cachedPasswordHash) {
          cachedPasswordHash = bcrypt.hashSync(DEFAULT_DEMO_PASSWORD, SALT_ROUNDS);
        }
        const info = insertUser.run(
          userDef.fullName,
          userDef.username,
          userDef.email,
          cachedPasswordHash,
          userDef.accountNumber,
          userDef.phone
        );
        userId = Number(info.lastInsertRowid);
      } else {
        userId = existingUser.id;
      }

      let existingWallet = findWalletByUserId.get(userId);
      let walletId: number;

      if (!existingWallet) {
        const walletInfo = insertWallet.run(userId, userDef.balance);
        walletId = Number(walletInfo.lastInsertRowid);
      } else {
        walletId = existingWallet.id;
      }

      insertSandbox.run(userId, defaultSandboxJson);
      userWalletMap.set(userDef.username, { userId, walletId });
    }

    for (const tx of SEED_TRANSACTIONS) {
      const target = userWalletMap.get(tx.username);
      if (!target) continue;
      insertTransactionIgnore.run(
        target.walletId,
        tx.referenceCode,
        tx.type,
        tx.category,
        tx.amount,
        tx.counterparty,
        tx.counterpartyAccount,
        tx.description,
        tx.createdAt
      );
    }

    const logCount = countActivityLogs.get()?.total ?? 0;
    if (logCount === 0) {
      for (const log of SEED_ACTIVITIES) {
        const target = userWalletMap.get(log.username);
        if (!target) continue;
        insertActivityLog.run(
          target.userId,
          log.action,
          JSON.stringify(log.details),
          log.createdAt
        );
      }
    }
  });

  runSeed();
}
