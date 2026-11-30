import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { getDb } from '../db/connection';
import { cloneDefaultSandbox } from '../data/labDefaults';
import { AppError } from '../middleware/error.middleware';
import { getSecurityMode, recordLastQuery } from './labMode.service';
import type { UserDTO, WalletDTO } from '../types/contracts';

const SALT_ROUNDS = 10;
const INITIAL_DEMO_BALANCE = 2000000;

export const registerSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, 'Họ và tên phải có ít nhất 2 ký tự.')
      .max(80, 'Họ và tên tối đa 80 ký tự.'),
    username: z
      .string()
      .trim()
      .min(4, 'Tên đăng nhập phải có ít nhất 4 ký tự.')
      .max(30, 'Tên đăng nhập tối đa 30 ký tự.')
      .regex(
        /^[a-zA-Z0-9_]+$/,
        'Tên đăng nhập chỉ được chứa chữ cái, chữ số và dấu gạch dưới (_).'
      ),
    email: z
      .string()
      .trim()
      .email('Địa chỉ email không đúng định dạng.')
      .max(120, 'Email tối đa 120 ký tự.'),
    password: z
      .string()
      .min(8, 'Mật khẩu phải có ít nhất 8 ký tự.')
      .max(72, 'Mật khẩu tối đa 72 ký tự.')
      .regex(
        /^(?=.*[A-Za-z])(?=.*\d).+$/,
        'Mật khẩu phải chứa ít nhất 1 chữ cái và 1 chữ số.'
      ),
    confirmPassword: z.string().min(1, 'Vui lòng xác nhận mật khẩu.'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Mật khẩu xác nhận không khớp.',
  });

export const loginSchema = z.object({
  identifier: z
    .string()
    .trim()
    .min(1, 'Vui lòng nhập tên đăng nhập hoặc email.'),
  password: z.string().optional().default(''),
});

interface UserRow {
  id: number;
  full_name: string;
  username: string;
  email: string;
  password_hash: string;
  account_number: string;
  phone: string;
  created_at: string;
}

interface WalletRow {
  id: number;
  user_id: number;
  balance: number;
  currency: string;
  updated_at: string;
}

export function mapUserRow(row: UserRow): UserDTO {
  return {
    id: row.id,
    fullName: row.full_name,
    username: row.username,
    email: row.email,
    accountNumber: row.account_number,
    phone: row.phone,
    createdAt: row.created_at,
  };
}

export function mapWalletRow(row: WalletRow): WalletDTO {
  return {
    id: row.id,
    balance: row.balance,
    currency: row.currency,
    updatedAt: row.updated_at,
  };
}

export function registerUser(input: z.infer<typeof registerSchema>): {
  user: UserDTO;
  wallet: WalletDTO;
} {
  const db = getDb();
  const normalizedUsername = input.username.toLowerCase();
  const normalizedEmail = input.email.toLowerCase();

  const existingUsername = db
    .prepare<[string], { id: number }>(
      'SELECT id FROM users WHERE username = ?'
    )
    .get(normalizedUsername);

  const existingEmail = db
    .prepare<[string], { id: number }>('SELECT id FROM users WHERE email = ?')
    .get(normalizedEmail);

  if (existingUsername || existingEmail) {
    const fieldErrors: Record<string, string[]> = {};
    if (existingUsername) {
      fieldErrors.username = ['Tên đăng nhập đã được sử dụng.'];
    }
    if (existingEmail) {
      fieldErrors.email = ['Email này đã được đăng ký.'];
    }
    throw new AppError(
      409,
      'CONFLICT',
      'Thông tin đăng ký đã tồn tại trong hệ thống.',
      fieldErrors
    );
  }

  const passwordHash = bcrypt.hashSync(input.password, SALT_ROUNDS);

  const createdUserId = db.transaction(() => {
    const maxRow = db
      .prepare<[], { maxId: number | null }>(
        'SELECT MAX(id) AS maxId FROM users'
      )
      .get();
    const nextSeq = (maxRow?.maxId ?? 0) + 1;
    const accountNumber = `970410${String(nextSeq).padStart(6, '0')}`;

    const userInsert = db
      .prepare(
        `INSERT INTO users (full_name, username, email, password_hash, account_number, phone)
         VALUES (?, ?, ?, ?, ?, '')`
      )
      .run(
        input.fullName,
        normalizedUsername,
        normalizedEmail,
        passwordHash,
        accountNumber
      );
    const userId = Number(userInsert.lastInsertRowid);

    const walletInsert = db
      .prepare(
        `INSERT INTO wallets (user_id, balance, currency) VALUES (?, ?, 'VND')`
      )
      .run(userId, INITIAL_DEMO_BALANCE);
    const walletId = Number(walletInsert.lastInsertRowid);

    const welcomeRef = `NTX-OPEN-${String(userId).padStart(4, '0')}`;
    db.prepare(
      `INSERT INTO transactions
        (wallet_id, reference_code, type, category, amount, counterparty, counterparty_account, description, status)
       VALUES (?, ?, 'INCOME', 'WELCOME', ?, 'NovaTrust Bank', '970410000000', 'Số dư trải nghiệm tài khoản mới', 'COMPLETED')`
    ).run(walletId, welcomeRef, INITIAL_DEMO_BALANCE);

    db.prepare(
      `INSERT INTO lab_sandbox_state (user_id, sandbox_json) VALUES (?, ?)`
    ).run(userId, JSON.stringify(cloneDefaultSandbox()));

    db.prepare(
      `INSERT INTO activity_logs (user_id, category, action, details)
       VALUES (?, 'BANKING', 'USER_REGISTERED', ?)`
    ).run(
      userId,
      JSON.stringify({
        username: normalizedUsername,
        accountNumber,
      })
    );

    return userId;
  })();

  return getUserAndWalletById(createdUserId);
}

export function authenticateUser(input: z.infer<typeof loginSchema>): {
  user: UserDTO;
  wallet: WalletDTO;
} {
  const db = getDb();
  const mode = getSecurityMode();
  const rawIdentifier = input.identifier.trim();
  const normalizedIdentifier = rawIdentifier.toLowerCase();

  // Standard parameterized credential check (supports bcrypt hashed accounts)
  const standardRow = db
    .prepare<[string, string], UserRow>(
      `SELECT id, full_name, username, email, password_hash, account_number, phone, created_at
       FROM users
       WHERE username = ? OR email = ?`
    )
    .get(normalizedIdentifier, normalizedIdentifier);

  if (standardRow && bcrypt.compareSync(input.password, standardRow.password_hash)) {
    recordLastQuery({
      endpoint: 'POST /api/auth/login',
      mode,
      sql:
        mode === 'SECURE'
          ? 'SELECT id, username, password_hash FROM users WHERE username = ? OR email = ?'
          : `SELECT id, full_name, username FROM users WHERE username = '${rawIdentifier}' AND password_hash = '***'`,
      rowCount: 1,
    });
    db.prepare(
      `INSERT INTO activity_logs (user_id, category, action, details)
       VALUES (?, 'BANKING', 'USER_LOGIN', ?)`
    ).run(standardRow.id, JSON.stringify({ username: standardRow.username }));
    return getUserAndWalletById(standardRow.id);
  }

  if (mode === 'SECURE') {
    recordLastQuery({
      endpoint: 'POST /api/auth/login',
      mode: 'SECURE',
      sql: 'SELECT id, username, password_hash FROM users WHERE username = ? OR email = ?',
      rowCount: 0,
    });
    throw new AppError(
      401,
      'INVALID_CREDENTIALS',
      'Tên đăng nhập/email hoặc mật khẩu không đúng.'
    );
  }

  // VULNERABLE mode: intentionally concatenated SQL query executed directly on local demo DB
  const vulnerableSql = `SELECT id, full_name, username, email, password_hash, account_number, phone, created_at FROM users WHERE username = '${rawIdentifier}' AND password_hash = '${input.password}' OR email = '${rawIdentifier}' AND password_hash = '${input.password}'`;

  let matchedRow: UserRow | undefined;
  try {
    matchedRow = db.prepare<[], UserRow>(vulnerableSql).get();
    recordLastQuery({
      endpoint: 'POST /api/auth/login',
      mode: 'VULNERABLE',
      sql: vulnerableSql,
      rowCount: matchedRow ? 1 : 0,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'SQL execution error';
    recordLastQuery({
      endpoint: 'POST /api/auth/login',
      mode: 'VULNERABLE',
      sql: vulnerableSql,
      rowCount: 0,
      error: msg,
    });
    throw new AppError(
      400,
      'SQL_SYNTAX_ERROR',
      `SQLite Error: ${msg}`
    );
  }

  if (!matchedRow) {
    throw new AppError(
      401,
      'INVALID_CREDENTIALS',
      'Tên đăng nhập/email hoặc mật khẩu không đúng.'
    );
  }

  db.prepare(
    `INSERT INTO activity_logs (user_id, category, action, details)
     VALUES (?, 'BANKING', 'USER_LOGIN_VULNERABLE', ?)`
  ).run(matchedRow.id, JSON.stringify({ username: matchedRow.username }));

  return getUserAndWalletById(matchedRow.id);
}

export function getUserAndWalletById(userId: number): {
  user: UserDTO;
  wallet: WalletDTO;
} {
  const db = getDb();
  const userRow = db
    .prepare<[number], UserRow>(
      `SELECT id, full_name, username, email, password_hash, account_number, phone, created_at
       FROM users WHERE id = ?`
    )
    .get(userId);

  if (!userRow) {
    throw new AppError(404, 'NOT_FOUND', 'Không tìm thấy tài khoản.');
  }

  const walletRow = db
    .prepare<[number], WalletRow>(
      `SELECT id, user_id, balance, currency, updated_at
       FROM wallets WHERE user_id = ?`
    )
    .get(userId);

  if (!walletRow) {
    throw new AppError(404, 'NOT_FOUND', 'Không tìm thấy ví tài khoản.');
  }

  return {
    user: mapUserRow(userRow),
    wallet: mapWalletRow(walletRow),
  };
}
