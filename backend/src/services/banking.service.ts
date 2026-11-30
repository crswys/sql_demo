import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';
import { z } from 'zod';
import { getDb } from '../db/connection';
import { AppError } from '../middleware/error.middleware';
import { getUserAndWalletById } from './auth.service';
import { getSecurityMode, recordLastQuery } from './labMode.service';
import type { TransactionDTO, UserDTO, WalletDTO } from '../types/contracts';

const SALT_ROUNDS = 10;

export const transferSchema = z.object({
  recipientIdentifier: z
    .string()
    .trim()
    .min(1, 'Vui lòng nhập số tài khoản hoặc tên đăng nhập người nhận.'),
  amount: z.coerce
    .number({ invalid_type_error: 'Số tiền phải là chữ số hợp lệ.' })
    .int('Số tiền phải là số nguyên (VND).')
    .min(10000, 'Số tiền chuyển tối thiểu là 10.000 VND.')
    .max(100000000, 'Số tiền chuyển tối đa mỗi lần là 100.000.000 VND.'),
  description: z
    .string()
    .trim()
    .min(2, 'Nội dung chuyển khoản phải có ít nhất 2 ký tự.')
    .max(140, 'Nội dung chuyển khoản tối đa 140 ký tự.'),
});

export const updateProfileSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(1, 'Họ và tên không được để trống.')
    .max(200, 'Họ và tên tối đa 200 ký tự.'),
  email: z
    .string()
    .trim()
    .email('Địa chỉ email không đúng định dạng.')
    .max(120, 'Email tối đa 120 ký tự.'),
  phone: z
    .string()
    .trim()
    .max(120, 'Số điện thoại tối đa 120 ký tự.'),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Vui lòng nhập mật khẩu hiện tại.'),
    newPassword: z
      .string()
      .min(8, 'Mật khẩu mới phải có ít nhất 8 ký tự.')
      .max(72, 'Mật khẩu mới tối đa 72 ký tự.')
      .regex(
        /^(?=.*[A-Za-z])(?=.*\d).+$/,
        'Mật khẩu mới phải chứa ít nhất 1 chữ cái và 1 chữ số.'
      ),
    confirmNewPassword: z.string().min(1, 'Vui lòng xác nhận mật khẩu mới.'),
  })
  .refine((data) => data.newPassword === data.confirmNewPassword, {
    path: ['confirmNewPassword'],
    message: 'Mật khẩu xác nhận không khớp.',
  });

export const transactionsQuerySchema = z.object({
  search: z.string().trim().max(300).optional().default(''),
  type: z.enum(['ALL', 'INCOME', 'EXPENSE']).optional().default('ALL'),
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(50).optional().default(10),
});

export const lookupQuerySchema = z.object({
  q: z.string().trim().max(300).optional().default(''),
});

interface TransactionRow {
  id: number;
  reference_code: string;
  type: 'INCOME' | 'EXPENSE';
  category: string;
  amount: number;
  counterparty: string;
  counterparty_account: string;
  description: string;
  status: 'COMPLETED' | 'PENDING' | 'FAILED';
  created_at: string;
}

function mapTransactionRow(row: TransactionRow): TransactionDTO {
  return {
    id: row.id,
    referenceCode: row.reference_code,
    type: row.type,
    category: row.category,
    amount: row.amount,
    counterparty: row.counterparty,
    counterpartyAccount: row.counterparty_account,
    description: row.description,
    status: row.status,
    createdAt: row.created_at,
  };
}

export function lookupPublicReceipt(ref: string) {
  const db = getDb();
  const mode = getSecurityMode();
  const trimmed = ref.trim();
  if (!trimmed) {
    return { items: [] };
  }

  if (mode === 'SECURE') {
    const sql =
      'SELECT id, reference_code, type, category, amount, counterparty, counterparty_account, description, status, created_at FROM transactions WHERE reference_code = ?';
    const rows = db.prepare<[string], TransactionRow>(sql).all(trimmed);
    recordLastQuery({
      endpoint: 'GET /api/banking/public-receipt',
      mode: 'SECURE',
      sql,
      rowCount: rows.length,
    });
    return { items: rows.map(mapTransactionRow) };
  }

  const vulnerableSql = `SELECT id, reference_code, type, category, amount, counterparty, counterparty_account, description, status, created_at FROM transactions WHERE reference_code = '${trimmed}'`;
  try {
    const rows = db.prepare<[], TransactionRow>(vulnerableSql).all();
    recordLastQuery({
      endpoint: 'GET /api/banking/public-receipt',
      mode: 'VULNERABLE',
      sql: vulnerableSql,
      rowCount: rows.length,
    });
    return { items: rows.map(mapTransactionRow) };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'SQL execution error';
    recordLastQuery({
      endpoint: 'GET /api/banking/public-receipt',
      mode: 'VULNERABLE',
      sql: vulnerableSql,
      rowCount: 0,
      error: msg,
    });
    throw new AppError(400, 'SQL_SYNTAX_ERROR', `SQLite Error: ${msg}`);
  }
}

export function getDashboardData(userId: number) {
  const db = getDb();
  const { user, wallet } = getUserAndWalletById(userId);

  const totals = db
    .prepare<[number], { totalIncome: number; totalExpense: number; txCount: number }>(
      `SELECT
         COALESCE(SUM(CASE WHEN type = 'INCOME' THEN amount ELSE 0 END), 0) AS totalIncome,
         COALESCE(SUM(CASE WHEN type = 'EXPENSE' THEN amount ELSE 0 END), 0) AS totalExpense,
         COUNT(*) AS txCount
       FROM transactions
       WHERE wallet_id = ?`
    )
    .get(wallet.id);

  const monthlyRows = db
    .prepare<
      [number],
      { monthKey: string; income: number; expense: number }
    >(
      `SELECT
         strftime('%Y-%m', created_at) AS monthKey,
         COALESCE(SUM(CASE WHEN type = 'INCOME' THEN amount ELSE 0 END), 0) AS income,
         COALESCE(SUM(CASE WHEN type = 'EXPENSE' THEN amount ELSE 0 END), 0) AS expense
       FROM transactions
       WHERE wallet_id = ?
       GROUP BY strftime('%Y-%m', created_at)
       ORDER BY monthKey DESC
       LIMIT 6`
    )
    .all(wallet.id)
    .reverse();

  const monthlySeries = monthlyRows.map((row) => {
    const [year, month] = row.monthKey.split('-');
    return {
      label: `T${Number(month)}/${year.slice(-2)}`,
      income: row.income,
      expense: row.expense,
    };
  });

  const recentRows = db
    .prepare<[number], TransactionRow>(
      `SELECT id, reference_code, type, category, amount, counterparty, counterparty_account, description, status, created_at
       FROM transactions
       WHERE wallet_id = ?
       ORDER BY created_at DESC, id DESC
       LIMIT 6`
    )
    .all(wallet.id);

  return {
    user,
    wallet,
    summary: {
      totalIncome: totals?.totalIncome ?? 0,
      totalExpense: totals?.totalExpense ?? 0,
      transactionCount: totals?.txCount ?? 0,
      monthlySeries,
    },
    recentTransactions: recentRows.map(mapTransactionRow),
  };
}

export function getAccountDetails(userId: number) {
  const { user, wallet } = getUserAndWalletById(userId);
  const last4 = user.accountNumber.slice(-4);
  return {
    user,
    wallet,
    card: {
      maskedNumber: `9704 •••• •••• ${last4}`,
      holderName: user.fullName.toUpperCase(),
      expiry: '11/29',
      cardTier: 'NovaTrust Platinum Demo',
      status: 'ACTIVE' as const,
    },
  };
}

export function lookupInternalAccounts(q: string) {
  const db = getDb();
  const mode = getSecurityMode();
  const trimmed = q.trim();
  if (!trimmed) {
    return { items: [] };
  }

  type LookupRow = {
    id: number;
    full_name: string;
    username: string;
    account_number: string;
    email: string;
    balance: number;
    created_at: string;
  };

  if (mode === 'SECURE') {
    const sql = `SELECT u.id, u.full_name, u.username, u.account_number, u.email, w.balance, u.created_at
                 FROM users u JOIN wallets w ON w.user_id = u.id
                 WHERE u.account_number = ? OR u.username = ?`;
    const rows = db.prepare<[string, string], LookupRow>(sql).all(trimmed, trimmed.toLowerCase());
    recordLastQuery({
      endpoint: 'GET /api/banking/lookup',
      mode: 'SECURE',
      sql,
      rowCount: rows.length,
    });
    return {
      items: rows.map((r) => ({
        id: r.id,
        fullName: r.full_name,
        username: r.username,
        accountNumber: r.account_number,
        email: r.email,
        balance: r.balance,
        createdAt: r.created_at,
      })),
    };
  }

  const vulnerableSql = `SELECT u.id, u.full_name, u.username, u.account_number, u.email, w.balance, u.created_at FROM users u JOIN wallets w ON w.user_id = u.id WHERE u.account_number = '${trimmed}' OR u.username = '${trimmed}'`;
  try {
    const rows = db.prepare<[], LookupRow>(vulnerableSql).all();
    recordLastQuery({
      endpoint: 'GET /api/banking/lookup',
      mode: 'VULNERABLE',
      sql: vulnerableSql,
      rowCount: rows.length,
    });
    return {
      items: rows.map((r) => ({
        id: r.id,
        fullName: r.full_name,
        username: r.username,
        accountNumber: r.account_number,
        email: r.email,
        balance: r.balance,
        createdAt: r.created_at,
      })),
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'SQL execution error';
    recordLastQuery({
      endpoint: 'GET /api/banking/lookup',
      mode: 'VULNERABLE',
      sql: vulnerableSql,
      rowCount: 0,
      error: msg,
    });
    throw new AppError(400, 'SQL_SYNTAX_ERROR', `SQLite Error: ${msg}`);
  }
}

export function listTransactions(
  userId: number,
  rawQuery: z.infer<typeof transactionsQuerySchema>
) {
  const db = getDb();
  const mode = getSecurityMode();
  const { wallet } = getUserAndWalletById(userId);

  if (mode === 'VULNERABLE' && rawQuery.search.length > 0) {
    const typeCondition =
      rawQuery.type !== 'ALL' ? ` AND type = '${rawQuery.type}'` : '';
    const vulnerableSql = `SELECT id, reference_code, type, category, amount, counterparty, counterparty_account, description, status, created_at FROM transactions WHERE reference_code || ' ' || counterparty || ' ' || description LIKE '%${rawQuery.search}%' AND wallet_id = ${wallet.id}${typeCondition} ORDER BY created_at DESC, id DESC`;

    try {
      const allMatched = db.prepare<[], TransactionRow>(vulnerableSql).all();
      recordLastQuery({
        endpoint: 'GET /api/banking/transactions',
        mode: 'VULNERABLE',
        sql: vulnerableSql,
        rowCount: allMatched.length,
      });

      const total = allMatched.length;
      const totalPages = Math.max(1, Math.ceil(total / rawQuery.limit));
      const safePage = Math.min(rawQuery.page, totalPages);
      const offset = (safePage - 1) * rawQuery.limit;
      const paged = allMatched.slice(offset, offset + rawQuery.limit);

      return {
        items: paged.map(mapTransactionRow),
        pagination: {
          page: safePage,
          limit: rawQuery.limit,
          total,
          totalPages,
        },
      };
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'SQL execution error';
      recordLastQuery({
        endpoint: 'GET /api/banking/transactions',
        mode: 'VULNERABLE',
        sql: vulnerableSql,
        rowCount: 0,
        error: msg,
      });
      throw new AppError(400, 'SQL_SYNTAX_ERROR', `SQLite Error: ${msg}`);
    }
  }

  const conditions: string[] = ['wallet_id = ?'];
  const params: Array<string | number> = [wallet.id];

  if (rawQuery.type !== 'ALL') {
    conditions.push('type = ?');
    params.push(rawQuery.type);
  }

  if (rawQuery.search.length > 0) {
    const pattern = `%${rawQuery.search}%`;
    conditions.push(
      '(reference_code LIKE ? OR counterparty LIKE ? OR description LIKE ?)'
    );
    params.push(pattern, pattern, pattern);
  }

  const whereClause = conditions.join(' AND ');
  const countRow = db
    .prepare<Array<string | number>, { total: number }>(
      `SELECT COUNT(*) AS total FROM transactions WHERE ${whereClause}`
    )
    .get(...params);

  const total = countRow?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / rawQuery.limit));
  const safePage = Math.min(rawQuery.page, totalPages);
  const offset = (safePage - 1) * rawQuery.limit;

  const selectSql = `SELECT id, reference_code, type, category, amount, counterparty, counterparty_account, description, status, created_at
       FROM transactions
       WHERE ${whereClause}
       ORDER BY created_at DESC, id DESC
       LIMIT ? OFFSET ?`;

  const rows = db
    .prepare<Array<string | number>, TransactionRow>(selectSql)
    .all(...params, rawQuery.limit, offset);

  if (rawQuery.search.length > 0) {
    recordLastQuery({
      endpoint: 'GET /api/banking/transactions',
      mode: 'SECURE',
      sql: selectSql,
      rowCount: total,
    });
  }

  return {
    items: rows.map(mapTransactionRow),
    pagination: {
      page: safePage,
      limit: rawQuery.limit,
      total,
      totalPages,
    },
  };
}

export function listTransferRecipients(userId: number) {
  const db = getDb();
  const rows = db
    .prepare<
      [number],
      { full_name: string; username: string; account_number: string }
    >(
      `SELECT full_name, username, account_number
       FROM users
       WHERE id != ?
       ORDER BY id ASC
       LIMIT 20`
    )
    .all(userId);

  return rows.map((row) => ({
    fullName: row.full_name,
    username: row.username,
    accountNumber: row.account_number,
  }));
}

export function executeTransfer(
  userId: number,
  input: z.infer<typeof transferSchema>
): { wallet: WalletDTO; transaction: TransactionDTO } {
  const db = getDb();
  const recipientKey = input.recipientIdentifier.trim().toLowerCase();

  const result = db.transaction(() => {
    const sender = getUserAndWalletById(userId);

    const recipientRow = db
      .prepare<
        [string, string],
        { id: number; full_name: string; username: string; account_number: string }
      >(
        `SELECT id, full_name, username, account_number
         FROM users
         WHERE account_number = ? OR username = ?`
      )
      .get(input.recipientIdentifier.trim(), recipientKey);

    if (!recipientRow) {
      throw new AppError(
        404,
        'NOT_FOUND',
        'Không tìm thấy tài khoản người nhận nội bộ.',
        {
          recipientIdentifier: [
            'Số tài khoản hoặc tên đăng nhập người nhận không tồn tại.',
          ],
        }
      );
    }

    if (recipientRow.id === sender.user.id) {
      throw new AppError(
        422,
        'BUSINESS_RULE_ERROR',
        'Không thể tự chuyển khoản cho chính tài khoản của bạn.',
        {
          recipientIdentifier: [
            'Vui lòng chọn tài khoản nội bộ khác để chuyển khoản.',
          ],
        }
      );
    }

    if (sender.wallet.balance < input.amount) {
      throw new AppError(
        422,
        'BUSINESS_RULE_ERROR',
        'Số dư ví demo không đủ để thực hiện giao dịch.',
        {
          amount: ['Số dư khả dụng không đủ cho giao dịch này.'],
        }
      );
    }

    const recipientWallet = db
      .prepare<[number], { id: number }>(
        'SELECT id FROM wallets WHERE user_id = ?'
      )
      .get(recipientRow.id);

    if (!recipientWallet) {
      throw new AppError(404, 'NOT_FOUND', 'Ví người nhận không tồn tại.');
    }

    const debitResult = db
      .prepare(
        `UPDATE wallets
         SET balance = balance - ?, updated_at = datetime('now')
         WHERE id = ? AND balance >= ?`
      )
      .run(input.amount, sender.wallet.id, input.amount);

    if (debitResult.changes === 0) {
      throw new AppError(
        422,
        'BUSINESS_RULE_ERROR',
        'Số dư ví demo không đủ để thực hiện giao dịch.'
      );
    }

    db.prepare(
      `UPDATE wallets
       SET balance = balance + ?, updated_at = datetime('now')
       WHERE id = ?`
    ).run(input.amount, recipientWallet.id);

    const codeSuffix = crypto.randomBytes(3).toString('hex').toUpperCase();
    const outRef = `NTX-OUT-${Date.now()}-${codeSuffix}`;
    const inRef = `NTX-IN-${Date.now()}-${codeSuffix}`;

    const outTxInfo = db
      .prepare(
        `INSERT INTO transactions
          (wallet_id, reference_code, type, category, amount, counterparty, counterparty_account, description, status)
         VALUES (?, ?, 'EXPENSE', 'TRANSFER', ?, ?, ?, ?, 'COMPLETED')`
      )
      .run(
        sender.wallet.id,
        outRef,
        input.amount,
        recipientRow.full_name,
        recipientRow.account_number,
        input.description
      );

    db.prepare(
      `INSERT INTO transactions
        (wallet_id, reference_code, type, category, amount, counterparty, counterparty_account, description, status)
       VALUES (?, ?, 'INCOME', 'TRANSFER', ?, ?, ?, ?, 'COMPLETED')`
    ).run(
      recipientWallet.id,
      inRef,
      input.amount,
      sender.user.fullName,
      sender.user.accountNumber,
      input.description
    );

    db.prepare(
      `INSERT INTO activity_logs (user_id, category, action, details)
       VALUES (?, 'BANKING', 'TRANSFER_COMPLETED', ?)`
    ).run(
      userId,
      JSON.stringify({
        referenceCode: outRef,
        amount: input.amount,
        recipientAccount: recipientRow.account_number,
      })
    );

    const updatedSender = getUserAndWalletById(userId);
    const createdTx = db
      .prepare<[number], TransactionRow>(
        `SELECT id, reference_code, type, category, amount, counterparty, counterparty_account, description, status, created_at
         FROM transactions WHERE id = ?`
      )
      .get(Number(outTxInfo.lastInsertRowid));

    if (!createdTx) {
      throw new AppError(500, 'INTERNAL_ERROR', 'Không thể đọc lại giao dịch.');
    }

    return {
      wallet: updatedSender.wallet,
      transaction: mapTransactionRow(createdTx),
    };
  });

  return result();
}

export function updateProfile(
  userId: number,
  input: z.infer<typeof updateProfileSchema>
): { user: UserDTO } {
  const db = getDb();
  const mode = getSecurityMode();
  const normalizedEmail = input.email.toLowerCase();

  const conflict = db
    .prepare<[string, number], { id: number }>(
      'SELECT id FROM users WHERE email = ? AND id != ?'
    )
    .get(normalizedEmail, userId);

  if (conflict) {
    throw new AppError(409, 'CONFLICT', 'Email đã thuộc tài khoản khác.', {
      email: ['Địa chỉ email này đã được sử dụng.'],
    });
  }

  if (mode === 'SECURE') {
    if (!/^[0-9+\-\s]*$/.test(input.phone)) {
      throw new AppError(400, 'VALIDATION_ERROR', 'Dữ liệu đầu vào không hợp lệ.', {
        phone: ['Số điện thoại chứa ký tự không hợp lệ.'],
      });
    }
    const sql = `UPDATE users SET full_name = ?, email = ?, phone = ?, updated_at = datetime('now') WHERE id = ?`;
    db.prepare(sql).run(input.fullName, normalizedEmail, input.phone, userId);
    recordLastQuery({
      endpoint: 'PATCH /api/banking/profile',
      mode: 'SECURE',
      sql,
      rowCount: 1,
    });
  } else {
    const vulnerableSql = `UPDATE users SET full_name = '${input.fullName}', email = '${normalizedEmail}', phone = '${input.phone}', updated_at = datetime('now') WHERE id = ${userId}`;
    try {
      const info = db.prepare(vulnerableSql).run();
      recordLastQuery({
        endpoint: 'PATCH /api/banking/profile',
        mode: 'VULNERABLE',
        sql: vulnerableSql,
        rowCount: info.changes,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'SQL execution error';
      recordLastQuery({
        endpoint: 'PATCH /api/banking/profile',
        mode: 'VULNERABLE',
        sql: vulnerableSql,
        rowCount: 0,
        error: msg,
      });
      throw new AppError(400, 'SQL_SYNTAX_ERROR', `SQLite Error: ${msg}`);
    }
  }

  db.prepare(
    `INSERT INTO activity_logs (user_id, category, action, details)
     VALUES (?, 'BANKING', 'PROFILE_UPDATED', ?)`
  ).run(userId, JSON.stringify({ fullName: input.fullName }));

  const updated = getUserAndWalletById(userId);
  return { user: updated.user };
}

export function changePassword(
  userId: number,
  input: z.infer<typeof changePasswordSchema>
): void {
  const db = getDb();
  const row = db
    .prepare<[number], { password_hash: string }>(
      'SELECT password_hash FROM users WHERE id = ?'
    )
    .get(userId);

  if (!row) {
    throw new AppError(404, 'NOT_FOUND', 'Không tìm thấy tài khoản.');
  }

  if (!bcrypt.compareSync(input.currentPassword, row.password_hash)) {
    throw new AppError(
      400,
      'VALIDATION_ERROR',
      'Mật khẩu hiện tại không chính xác.',
      {
        currentPassword: ['Mật khẩu hiện tại không đúng.'],
      }
    );
  }

  const newHash = bcrypt.hashSync(input.newPassword, SALT_ROUNDS);
  db.prepare(
    `UPDATE users SET password_hash = ?, updated_at = datetime('now') WHERE id = ?`
  ).run(newHash, userId);

  db.prepare(
    `INSERT INTO activity_logs (user_id, category, action, details)
     VALUES (?, 'BANKING', 'PASSWORD_CHANGED', '{}')`
  ).run(userId);
}
