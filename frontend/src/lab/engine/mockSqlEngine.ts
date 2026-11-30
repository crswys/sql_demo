import type { SandboxDataset } from '../types';

export type ScenarioId =
  | 'LOGIN_CHECK'
  | 'TRANSACTION_SEARCH'
  | 'BALANCE_LOOKUP'
  | 'DEMO_RECORD_UPDATE';

export type ExecutionMode = 'VULNERABLE' | 'SECURE';

export type RiskLevel = 'SAFE' | 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export type TokenKind =
  | 'SQL_KEYWORD'
  | 'IDENTIFIER'
  | 'VALID_DATA'
  | 'STRING_DELIMITER'
  | 'LOGIC_OPERATOR'
  | 'INJECTED_CONDITION'
  | 'CLAUSE_INJECTION'
  | 'COMMENT_MARKER'
  | 'PLACEHOLDER'
  | 'OPERATOR'
  | 'WHITESPACE';

export interface QueryToken {
  text: string;
  kind: TokenKind;
  note?: string;
}

export interface DiffRecord {
  key: string;
  label: string;
  before: string;
  after: string;
}

export interface ScenarioDefinition {
  id: ScenarioId;
  title: string;
  subtitle: string;
  inputLabel: string;
  inputPlaceholder: string;
  vulnerablePrefix: string;
  vulnerableSuffix: string;
  secureTemplate: string;
  expectedColumns: string[];
  remediation: {
    vulnerable: string;
    secure: string;
    explanation: string;
  };
}

export interface SimulationResult {
  scenario: ScenarioId;
  mode: ExecutionMode;
  templateQuery: string;
  rawInput: string;
  renderedQuery: string;
  boundParameters: string[];
  tokens: QueryToken[];
  stepByStepExplanation: string[];
  riskLevel: RiskLevel;
  injectionDetected: boolean;
  structuralChangeSummary: string;
  simulatedError?: string;
  resultColumns: string[];
  resultRows: Array<Record<string, string | number>>;
  diffRecords: DiffRecord[];
  nextSandbox: SandboxDataset;
  remediationCode: ScenarioDefinition['remediation'];
}

export const SCENARIOS: Record<ScenarioId, ScenarioDefinition> = {
  LOGIN_CHECK: {
    id: 'LOGIN_CHECK',
    title: 'Login Check (Kiểm tra đăng nhập mẫu)',
    subtitle:
      'Truy vấn kiểm tra tài khoản đang hoạt động theo username trên bảng mock_accounts.',
    inputLabel: 'Tên đăng nhập sandbox (ví dụ: khoa_tm)',
    inputPlaceholder: 'Nhập username để kiểm tra hoặc thử chuỗi SQLi...',
    vulnerablePrefix:
      'SELECT id, account_code, holder_name, username, role, status FROM mock_accounts WHERE username = \'',
    vulnerableSuffix: '\' AND status = \'ACTIVE\'',
    secureTemplate:
      'SELECT id, account_code, holder_name, username, role, status FROM mock_accounts WHERE username = ? AND status = \'ACTIVE\'',
    expectedColumns: [
      'id',
      'accountCode',
      'holderName',
      'username',
      'role',
      'status',
    ],
    remediation: {
      vulnerable:
        'const sql = `SELECT id, account_code, holder_name, username, role, status\n  FROM mock_accounts\n  WHERE username = \'${usernameInput}\' AND status = \'ACTIVE\'`;\nconst rows = db.prepare(sql).all();',
      secure:
        'const stmt = db.prepare(\n  `SELECT id, account_code, holder_name, username, role, status\n   FROM mock_accounts\n   WHERE username = ? AND status = \'ACTIVE\'`\n);\nconst rows = stmt.all(usernameInput);',
      explanation:
        'Placeholder `?` tách biệt ranh giới giữa cú pháp SQL và dữ liệu người dùng. Mọi ký tự đặc biệt như `\'`, `OR`, `--` đều bị coi là văn bản thuần túy.',
    },
  },
  TRANSACTION_SEARCH: {
    id: 'TRANSACTION_SEARCH',
    title: 'Transaction Search (Tìm kiếm giao dịch)',
    subtitle:
      'Tìm kiếm lịch sử giao dịch theo từ khóa ghi chú trong bảng mock_transactions.',
    inputLabel: 'Từ khóa ghi chú giao dịch (ví dụ: Luong)',
    inputPlaceholder: 'Nhập từ khóa tìm kiếm...',
    vulnerablePrefix:
      'SELECT tx_code, account_code, tx_type, amount, merchant_or_peer, note FROM mock_transactions WHERE note LIKE \'%',
    vulnerableSuffix: '%\'',
    secureTemplate:
      'SELECT tx_code, account_code, tx_type, amount, merchant_or_peer, note FROM mock_transactions WHERE note LIKE ?',
    expectedColumns: [
      'txCode',
      'accountCode',
      'txType',
      'amount',
      'merchantOrPeer',
      'note',
    ],
    remediation: {
      vulnerable:
        'const sql = `SELECT tx_code, account_code, tx_type, amount, merchant_or_peer, note\n  FROM mock_transactions\n  WHERE note LIKE \'%${keyword}%\'`;\nconst rows = db.prepare(sql).all();',
      secure:
        'const stmt = db.prepare(\n  `SELECT tx_code, account_code, tx_type, amount, merchant_or_peer, note\n   FROM mock_transactions\n   WHERE note LIKE ?`\n);\nconst rows = stmt.all(`%${keyword}%`);',
      explanation:
        'Khi dùng `LIKE` với Prepared Statement, dấu `%` phải được ghép ở phía tham số truyền vào (`` `%${keyword}%` ``), không ghép biến vào chuỗi SQL.',
    },
  },
  BALANCE_LOOKUP: {
    id: 'BALANCE_LOOKUP',
    title: 'Balance Lookup (Tra cứu số dư)',
    subtitle:
      'Tra cứu số dư ví mẫu theo mã tài khoản trong bảng mock_accounts.',
    inputLabel: 'Mã tài khoản sandbox (ví dụ: LAB-1001)',
    inputPlaceholder: 'Nhập mã tài khoản LAB-xxxx...',
    vulnerablePrefix:
      'SELECT account_code, holder_name, role, balance, status FROM mock_accounts WHERE account_code = \'',
    vulnerableSuffix: '\'',
    secureTemplate:
      'SELECT account_code, holder_name, role, balance, status FROM mock_accounts WHERE account_code = ?',
    expectedColumns: [
      'accountCode',
      'holderName',
      'role',
      'balance',
      'status',
    ],
    remediation: {
      vulnerable:
        'const sql = "SELECT account_code, holder_name, role, balance, status FROM mock_accounts WHERE account_code = \'" + accountCode + "\'";\nconst rows = db.prepare(sql).all();',
      secure:
        'const stmt = db.prepare(\n  "SELECT account_code, holder_name, role, balance, status FROM mock_accounts WHERE account_code = ?"\n);\nconst rows = stmt.all(accountCode);',
      explanation:
        'Ngoài Prepared Statement, nên kết hợp kiểm tra định dạng đầu vào (`/^LAB-\\d{4}$/`) và kiểm tra quyền sở hữu tài khoản ở tầng nghiệp vụ.',
    },
  },
  DEMO_RECORD_UPDATE: {
    id: 'DEMO_RECORD_UPDATE',
    title: 'Demo Record Update (Cập nhật bản ghi Sandbox)',
    subtitle:
      'Mô phỏng câu lệnh UPDATE khóa trạng thái tài khoản trên sandbox (có thể Reset về mặc định).',
    inputLabel: 'Mã tài khoản cần khóa trên sandbox (ví dụ: LAB-1001)',
    inputPlaceholder: 'Nhập mã tài khoản sandbox để cập nhật trạng thái...',
    vulnerablePrefix:
      'UPDATE mock_accounts SET status = \'LOCKED\' WHERE account_code = \'',
    vulnerableSuffix: '\'',
    secureTemplate:
      'UPDATE mock_accounts SET status = \'LOCKED\' WHERE account_code = ?',
    expectedColumns: ['accountCode', 'holderName', 'previousStatus', 'status'],
    remediation: {
      vulnerable:
        'const sql = `UPDATE mock_accounts SET status = \'LOCKED\' WHERE account_code = \'${accountCode}\'`;\ndb.prepare(sql).run();',
      secure:
        'const stmt = db.prepare(\n  "UPDATE mock_accounts SET status = \'LOCKED\' WHERE account_code = ?"\n);\nstmt.run(accountCode);',
      explanation:
        'Nếu thiếu Parameterized Query ở câu lệnh UPDATE/DELETE, một biểu thức logic luôn đúng có thể làm biến đổi toàn bộ bảng thay vì chỉ một bản ghi.',
    },
  },
};

const SQL_KEYWORDS = new Set([
  'SELECT',
  'FROM',
  'WHERE',
  'UPDATE',
  'SET',
  'LIKE',
  'INSERT',
  'INTO',
  'VALUES',
  'DELETE',
  'UNION',
  'DROP',
  'ALTER',
  'TABLE',
  'AS',
  'LIMIT',
  'ORDER',
  'BY',
]);

const LOGIC_KEYWORDS = new Set(['OR', 'AND', 'NOT']);

function cloneDataset(dataset: SandboxDataset): SandboxDataset {
  return JSON.parse(JSON.stringify(dataset)) as SandboxDataset;
}

function tokenizeSqlFragment(
  sql: string,
  treatStringsAsValidData = false
): QueryToken[] {
  const tokens: QueryToken[] = [];
  let i = 0;

  while (i < sql.length) {
    const ch = sql[i];

    if (/\s/.test(ch)) {
      let j = i;
      while (j < sql.length && /\s/.test(sql[j])) j++;
      tokens.push({ text: sql.slice(i, j), kind: 'WHITESPACE' });
      i = j;
      continue;
    }

    if (sql.startsWith('--', i) || sql[i] === '#') {
      tokens.push({
        text: sql.slice(i),
        kind: 'COMMENT_MARKER',
        note: 'Chú thích SQL: phần còn lại bị trình phân tích bỏ qua',
      });
      break;
    }

    if (sql.startsWith('/*', i)) {
      const end = sql.indexOf('*/', i + 2);
      const sliceEnd = end === -1 ? sql.length : end + 2;
      tokens.push({
        text: sql.slice(i, sliceEnd),
        kind: 'COMMENT_MARKER',
        note: 'Chú thích khối SQL',
      });
      i = sliceEnd;
      continue;
    }

    if (ch === '?') {
      tokens.push({
        text: '?',
        kind: 'PLACEHOLDER',
        note: 'Prepared Statement placeholder — dữ liệu được bind tách biệt khỏi câu lệnh',
      });
      i++;
      continue;
    }

    if (ch === '\'') {
      let j = i + 1;
      while (j < sql.length && sql[j] !== '\'') j++;
      if (j < sql.length) j++;
      tokens.push({
        text: sql.slice(i, j),
        kind: treatStringsAsValidData ? 'VALID_DATA' : 'STRING_DELIMITER',
      });
      i = j;
      continue;
    }

    if (/[A-Za-z_]/.test(ch)) {
      let j = i;
      while (j < sql.length && /[A-Za-z0-9_.]/.test(sql[j])) j++;
      const word = sql.slice(i, j);
      const upper = word.toUpperCase();
      if (LOGIC_KEYWORDS.has(upper)) {
        tokens.push({ text: word, kind: 'LOGIC_OPERATOR' });
      } else if (SQL_KEYWORDS.has(upper)) {
        tokens.push({ text: word, kind: 'SQL_KEYWORD' });
      } else {
        tokens.push({ text: word, kind: 'IDENTIFIER' });
      }
      i = j;
      continue;
    }

    if (/[0-9]/.test(ch)) {
      let j = i;
      while (j < sql.length && /[0-9.]/.test(sql[j])) j++;
      tokens.push({ text: sql.slice(i, j), kind: 'VALID_DATA' });
      i = j;
      continue;
    }

    if (sql.startsWith('!=', i) || sql.startsWith('<>', i) || sql.startsWith('<=', i) || sql.startsWith('>=', i)) {
      tokens.push({ text: sql.slice(i, i + 2), kind: 'OPERATOR' });
      i += 2;
      continue;
    }

    tokens.push({ text: ch, kind: 'OPERATOR' });
    i++;
  }

  return tokens;
}

function tokenizeVulnerableWithInput(
  prefix: string,
  rawInput: string,
  suffix: string
): { tokens: QueryToken[]; hasCommentOut: boolean; brokeString: boolean } {
  const tokens: QueryToken[] = [];

  // Tokenize prefix excluding the trailing opening quote
  const prefixWithoutLastQuote = prefix.slice(0, -1);
  const openQuote = prefix.slice(-1);
  tokens.push(...tokenizeSqlFragment(prefixWithoutLastQuote, true));
  tokens.push({
    text: openQuote,
    kind: 'STRING_DELIMITER',
    note: 'Dấu nháy mở chuỗi dữ liệu gốc của câu truy vấn',
  });

  // Scan user input while tracking quote escape state
  let i = 0;
  let inInjectedContext = false;
  let brokeString = false;
  let hasCommentOut = false;

  while (i < rawInput.length) {
    const ch = rawInput[i];

    if (!inInjectedContext) {
      const nextQuote = rawInput.indexOf('\'', i);
      if (nextQuote === -1) {
        const rest = rawInput.slice(i);
        if (rest.length > 0) {
          tokens.push({
            text: rest,
            kind: 'VALID_DATA',
            note: 'Dữ liệu nằm bên trong ngữ cảnh chuỗi',
          });
        }
        break;
      }

      if (nextQuote > i) {
        tokens.push({
          text: rawInput.slice(i, nextQuote),
          kind: 'VALID_DATA',
          note: 'Phần dữ liệu trước dấu nháy thoát ngữ cảnh',
        });
      }

      tokens.push({
        text: '\'',
        kind: 'STRING_DELIMITER',
        note: 'Ký tự nháy đơn đóng sớm chuỗi dữ liệu và thoát ra vùng cú pháp SQL',
      });
      inInjectedContext = true;
      brokeString = true;
      i = nextQuote + 1;
      continue;
    }

    // Inside injected SQL context
    if (/\s/.test(ch)) {
      let j = i;
      while (j < rawInput.length && /\s/.test(rawInput[j])) j++;
      tokens.push({ text: rawInput.slice(i, j), kind: 'WHITESPACE' });
      i = j;
      continue;
    }

    if (rawInput.startsWith('--', i) || ch === '#') {
      hasCommentOut = true;
      tokens.push({
        text: rawInput.slice(i),
        kind: 'COMMENT_MARKER',
        note: 'Ký tự chú thích vô hiệu hóa phần điều kiện gốc phía sau',
      });
      break;
    }

    if (rawInput.startsWith('/*', i)) {
      const end = rawInput.indexOf('*/', i + 2);
      const sliceEnd = end === -1 ? rawInput.length : end + 2;
      if (end === -1) hasCommentOut = true;
      tokens.push({
        text: rawInput.slice(i, sliceEnd),
        kind: 'COMMENT_MARKER',
        note: 'Chú thích khối SQL',
      });
      i = sliceEnd;
      continue;
    }

    if (ch === ';') {
      tokens.push({
        text: ';',
        kind: 'CLAUSE_INJECTION',
        note: 'Dấu chấm phẩy kết thúc câu lệnh để chèn câu lệnh mới (Stacked Query)',
      });
      i++;
      continue;
    }

    if (ch === '\'') {
      // Check if this pairs with an upcoming closing quote inside rawInput
      let j = i + 1;
      while (j < rawInput.length && rawInput[j] !== '\'') j++;
      if (j < rawInput.length) {
        tokens.push({
          text: rawInput.slice(i, j + 1),
          kind: 'INJECTED_CONDITION',
          note: 'Hằng chuỗi được chèn trong biểu thức SQL mới',
        });
        i = j + 1;
      } else {
        tokens.push({
          text: '\'',
          kind: 'STRING_DELIMITER',
          note: 'Mở lại chuỗi khớp với dấu nháy đóng của mẫu truy vấn',
        });
        inInjectedContext = false;
        i++;
      }
      continue;
    }

    if (/[A-Za-z_]/.test(ch)) {
      let j = i;
      while (j < rawInput.length && /[A-Za-z0-9_.]/.test(rawInput[j])) j++;
      const word = rawInput.slice(i, j);
      const upper = word.toUpperCase();
      if (LOGIC_KEYWORDS.has(upper)) {
        tokens.push({
          text: word,
          kind: 'LOGIC_OPERATOR',
          note: `Toán tử logic ${upper} làm thay đổi nhánh điều kiện WHERE`,
        });
      } else if (SQL_KEYWORDS.has(upper)) {
        tokens.push({
          text: word,
          kind: 'CLAUSE_INJECTION',
          note: `Từ khóa SQL "${upper}" được diễn giải thành cấu trúc lệnh`,
        });
      } else if (upper === 'TRUE' || upper === 'FALSE') {
        tokens.push({
          text: word,
          kind: 'INJECTED_CONDITION',
          note: 'Giá trị Boolean được chèn vào điều kiện',
        });
      } else {
        tokens.push({
          text: word,
          kind: 'INJECTED_CONDITION',
          note: 'Tên cột hoặc biểu thức bị chèn',
        });
      }
      i = j;
      continue;
    }

    if (/[0-9]/.test(ch)) {
      let j = i;
      while (j < rawInput.length && /[0-9.]/.test(rawInput[j])) j++;
      tokens.push({
        text: rawInput.slice(i, j),
        kind: 'INJECTED_CONDITION',
        note: 'Giá trị số học trong biểu thức điều kiện mới',
      });
      i = j;
      continue;
    }

    if (
      rawInput.startsWith('!=', i) ||
      rawInput.startsWith('<>', i) ||
      rawInput.startsWith('<=', i) ||
      rawInput.startsWith('>=', i)
    ) {
      tokens.push({ text: rawInput.slice(i, i + 2), kind: 'OPERATOR' });
      i += 2;
      continue;
    }

    tokens.push({ text: ch, kind: 'OPERATOR' });
    i++;
  }

  if (hasCommentOut) {
    tokens.push({
      text: suffix,
      kind: 'COMMENT_MARKER',
      note: 'Phần đuôi của câu truy vấn gốc bị chú thích hóa và không còn hiệu lực',
    });
  } else {
    const closeQuote = suffix[0];
    const restSuffix = suffix.slice(1);
    tokens.push({
      text: closeQuote,
      kind: 'STRING_DELIMITER',
      note: 'Dấu nháy đóng của mẫu truy vấn gốc',
    });
    if (restSuffix.length > 0) {
      tokens.push(...tokenizeSqlFragment(restSuffix, true));
    }
  }

  return { tokens, hasCommentOut, brokeString };
}

function hasUnbalancedQuotes(fullSqlWithoutComments: string): boolean {
  const quoteMatches = fullSqlWithoutComments.match(/'/g);
  return (quoteMatches?.length ?? 0) % 2 !== 0;
}

function stripTrailingSqlComment(sql: string): string {
  let inQuote = false;
  for (let i = 0; i < sql.length; i++) {
    if (sql[i] === '\'') {
      inQuote = !inQuote;
    } else if (!inQuote && (sql.startsWith('--', i) || sql[i] === '#')) {
      return sql.slice(0, i);
    }
  }
  return sql;
}

function isTautologyAfterOr(injectedSql: string): boolean {
  const normalized = injectedSql.replace(/\s+/g, ' ').trim();
  if (!/\bOR\b/i.test(normalized)) return false;

  // Common Boolean tautology checks
  if (/\bOR\s+1\s*=\s*1\b/i.test(normalized)) return true;
  if (/\bOR\s+true\b/i.test(normalized)) return true;
  if (/\bOR\s+1\s*!=\s*2\b/i.test(normalized)) return true;
  if (/\bOR\s+0\s*<\s*1\b/i.test(normalized)) return true;

  const stringCompare = normalized.match(/\bOR\s+'([^']*)'\s*=\s*'([^']*)'/i);
  if (stringCompare && stringCompare[1] === stringCompare[2]) {
    return true;
  }

  const numCompare = normalized.match(/\bOR\s+(\d+)\s*=\s*(\d+)/i);
  if (numCompare && numCompare[1] === numCompare[2]) {
    return true;
  }

  return false;
}

function parseSpecificOrComparison(injectedSql: string): {
  field: string;
  value: string;
} | null {
  const match = injectedSql.match(
    /\bOR\s+([a-zA-Z_]+)\s*=\s*'([^']*)'/i
  );
  if (!match) return null;
  return { field: match[1].toLowerCase(), value: match[2] };
}

function parseUnionSelect(
  injectedSql: string
): { columns: string[]; table: string } | null {
  const match = injectedSql.match(
    /\bUNION\s+(?:ALL\s+)?SELECT\s+(.+?)\s+FROM\s+([a-zA-Z_]+)/i
  );
  if (!match) return null;
  const cols = match[1].split(',').map((c) => c.trim());
  return { columns: cols, table: match[2].toLowerCase() };
}

function formatAccountRow(acc: SandboxDataset['mock_accounts'][number]) {
  return {
    id: acc.id,
    accountCode: acc.accountCode,
    holderName: acc.holderName,
    username: acc.username,
    role: acc.role,
    status: acc.status,
  };
}

function formatBalanceRow(acc: SandboxDataset['mock_accounts'][number]) {
  return {
    accountCode: acc.accountCode,
    holderName: acc.holderName,
    role: acc.role,
    balance: acc.balance,
    status: acc.status,
  };
}

function formatTransactionRow(tx: SandboxDataset['mock_transactions'][number]) {
  return {
    txCode: tx.txCode,
    accountCode: tx.accountCode,
    txType: tx.txType,
    amount: tx.amount,
    merchantOrPeer: tx.merchantOrPeer,
    note: tx.note,
  };
}

export function analyzeAndSimulate(
  scenarioId: ScenarioId,
  mode: ExecutionMode,
  rawInput: string,
  dataset: SandboxDataset
): SimulationResult {
  const def = SCENARIOS[scenarioId];
  const nextSandbox = cloneDataset(dataset);

  if (mode === 'SECURE') {
    const boundParam =
      scenarioId === 'TRANSACTION_SEARCH' ? `%${rawInput}%` : rawInput;
    const tokens = tokenizeSqlFragment(def.secureTemplate, true);
    const hasSuspiciousChars = /['";]|--|\bOR\b|\bUNION\b/i.test(rawInput);

    let resultRows: Array<Record<string, string | number>> = [];
    const diffRecords: DiffRecord[] = [];

    if (scenarioId === 'LOGIN_CHECK') {
      resultRows = nextSandbox.mock_accounts
        .filter((a) => a.username === rawInput && a.status === 'ACTIVE')
        .map(formatAccountRow);
    } else if (scenarioId === 'TRANSACTION_SEARCH') {
      resultRows = nextSandbox.mock_transactions
        .filter((t) =>
          t.note.toLowerCase().includes(rawInput.trim().toLowerCase())
        )
        .map(formatTransactionRow);
    } else if (scenarioId === 'BALANCE_LOOKUP') {
      resultRows = nextSandbox.mock_accounts
        .filter((a) => a.accountCode === rawInput)
        .map(formatBalanceRow);
    } else if (scenarioId === 'DEMO_RECORD_UPDATE') {
      const target = nextSandbox.mock_accounts.find(
        (a) => a.accountCode === rawInput
      );
      if (target) {
        const beforeStatus = target.status;
        target.status = 'LOCKED';
        diffRecords.push({
          key: target.accountCode,
          label: `${target.accountCode} (${target.holderName})`,
          before: beforeStatus,
          after: target.status,
        });
        resultRows.push({
          accountCode: target.accountCode,
          holderName: target.holderName,
          previousStatus: beforeStatus,
          status: target.status,
        });
      }
    }

    const steps: string[] = [
      '1. Database biên dịch trước cấu trúc câu lệnh SQL với placeholder `?` cố định.',
      `2. Đầu vào "${rawInput || '(rỗng)'}" được gắn vào vị trí tham số với kiểu chuỗi thuần túy.`,
      hasSuspiciousChars
        ? '3. Các ký tự đặc biệt (`\'`, `--`, `OR`, `UNION`) không thể thoát khỏi ngữ cảnh dữ liệu vì không qua bước nối chuỗi.'
        : '3. Tham số được so khớp chính xác theo giá trị văn bản thông thường.',
      `4. Kết quả trả về ${resultRows.length} bản ghi đúng theo thiết kế ban đầu.`,
    ];

    return {
      scenario: scenarioId,
      mode,
      templateQuery: def.secureTemplate,
      rawInput,
      renderedQuery: def.secureTemplate,
      boundParameters: [boundParam],
      tokens,
      stepByStepExplanation: steps,
      riskLevel: 'SAFE',
      injectionDetected: false,
      structuralChangeSummary:
        'Cấu trúc AST của câu lệnh SQL được giữ nguyên tuyệt đối (0 thay đổi cấu trúc).',
      resultColumns: def.expectedColumns,
      resultRows,
      diffRecords,
      nextSandbox,
      remediationCode: def.remediation,
    };
  }

  // VULNERABLE mode: string concatenation analysis
  const renderedQuery = `${def.vulnerablePrefix}${rawInput}${def.vulnerableSuffix}`;
  const { tokens, hasCommentOut, brokeString } = tokenizeVulnerableWithInput(
    def.vulnerablePrefix,
    rawInput,
    def.vulnerableSuffix
  );

  const effectiveSql = stripTrailingSqlComment(renderedQuery);
  const unbalanced = hasUnbalancedQuotes(effectiveSql);

  if (unbalanced) {
    return {
      scenario: scenarioId,
      mode,
      templateQuery: `${def.vulnerablePrefix}{{INPUT}}${def.vulnerableSuffix}`,
      rawInput,
      renderedQuery,
      boundParameters: [],
      tokens,
      stepByStepExplanation: [
        '1. Chuỗi đầu vào chứa dấu nháy đơn không cân xứng sau khi ghép vào câu SQL.',
        '2. Bộ phân tích SQL gặp lỗi cú pháp (Unclosed string literal) tại vùng nối chuỗi.',
        '3. Nếu ứng dụng trả thông báo lỗi SQL chi tiết ra giao diện, kẻ tấn công có thể khai thác theo kỹ thuật Error-based SQLi.',
      ],
      riskLevel: 'MEDIUM',
      injectionDetected: true,
      structuralChangeSummary:
        'Cú pháp chuỗi bị phá vỡ gây lỗi phân tích câu lệnh SQL.',
      simulatedError:
        'SQLITE_ERROR: unrecognized token / unclosed string literal near injected quote.',
      resultColumns: def.expectedColumns,
      resultRows: [],
      diffRecords: [],
      nextSandbox,
      remediationCode: def.remediation,
    };
  }

  const injectedPart = brokeString
    ? rawInput.slice(rawInput.indexOf('\'') + 1)
    : '';
  const afterBreakSql = stripTrailingSqlComment(
    hasCommentOut ? injectedPart : `${injectedPart}${def.vulnerableSuffix}`
  );
  const hasStackedQuery = brokeString && /;/.test(afterBreakSql);

  if (hasStackedQuery) {
    return {
      scenario: scenarioId,
      mode,
      templateQuery: `${def.vulnerablePrefix}{{INPUT}}${def.vulnerableSuffix}`,
      rawInput,
      renderedQuery,
      boundParameters: [],
      tokens,
      stepByStepExplanation: [
        '1. Dấu nháy đơn thoát khỏi chuỗi và dấu chấm phẩy `;` cố gắng ngắt câu lệnh đầu tiên.',
        '2. Một câu lệnh thứ hai (Stacked Query) xuất hiện phía sau dấu `;`.',
        '3. Sandbox an toàn chặn thực thi câu lệnh phá hủy và ghi nhận cảnh báo mức CRITICAL.',
      ],
      riskLevel: 'CRITICAL',
      injectionDetected: true,
      structuralChangeSummary:
        'Phát hiện dấu hiệu chèn đa câu lệnh (Stacked Query) qua ký tự `;`.',
      simulatedError:
        'SANDBOX_GUARD: Phát hiện cấu trúc `;` chèn câu lệnh bổ sung — đã ngăn chặn vì an toàn giáo dục.',
      resultColumns: def.expectedColumns,
      resultRows: [],
      diffRecords: [],
      nextSandbox,
      remediationCode: def.remediation,
    };
  }

  const unionClause = brokeString ? parseUnionSelect(afterBreakSql) : null;
  if (
    unionClause &&
    (scenarioId === 'LOGIN_CHECK' ||
      scenarioId === 'TRANSACTION_SEARCH' ||
      scenarioId === 'BALANCE_LOOKUP')
  ) {
    const expectedCount = def.expectedColumns.length;
    if (unionClause.columns.length !== expectedCount) {
      return {
        scenario: scenarioId,
        mode,
        templateQuery: `${def.vulnerablePrefix}{{INPUT}}${def.vulnerableSuffix}`,
        rawInput,
        renderedQuery,
        boundParameters: [],
        tokens,
        stepByStepExplanation: [
          `1. Phát hiện mệnh đề UNION SELECT vào bảng "${unionClause.table}".`,
          `2. Câu truy vấn gốc trả về ${expectedCount} cột, nhưng mệnh đề UNION chỉ có ${unionClause.columns.length} cột.`,
          '3. SQL từ chối ghép kết quả do số lượng cột không trùng khớp.',
        ],
        riskLevel: 'HIGH',
        injectionDetected: true,
        structuralChangeSummary: `UNION SELECT sai số cột (${unionClause.columns.length} vs ${expectedCount}).`,
        simulatedError: `SQLITE_ERROR: SELECTs to the left and right of UNION do not have the same number of result columns (${expectedCount} vs ${unionClause.columns.length}).`,
        resultColumns: def.expectedColumns,
        resultRows: [],
        diffRecords: [],
        nextSandbox,
        remediationCode: def.remediation,
      };
    }

    const projectedRows: Array<Record<string, string | number>> = [];
    if (unionClause.table === 'mock_audit_records') {
      for (const rec of nextSandbox.mock_audit_records) {
        projectedRows.push({
          [def.expectedColumns[0]]: rec.id,
          [def.expectedColumns[1]]: rec.eventCode,
          [def.expectedColumns[2]]: rec.actor,
          [def.expectedColumns[3]]: rec.severity,
          [def.expectedColumns[4]]: rec.summary,
          ...(def.expectedColumns[5]
            ? { [def.expectedColumns[5]]: rec.createdAt }
            : {}),
        });
      }
    } else if (unionClause.table === 'mock_transactions') {
      for (const tx of nextSandbox.mock_transactions) {
        projectedRows.push({
          [def.expectedColumns[0]]: tx.txCode,
          [def.expectedColumns[1]]: tx.accountCode,
          [def.expectedColumns[2]]: tx.txType,
          [def.expectedColumns[3]]: tx.amount,
          [def.expectedColumns[4]]: tx.merchantOrPeer,
          ...(def.expectedColumns[5] ? { [def.expectedColumns[5]]: tx.note } : {}),
        });
      }
    } else if (unionClause.table === 'mock_accounts') {
      for (const acc of nextSandbox.mock_accounts) {
        projectedRows.push({
          [def.expectedColumns[0]]: acc.id,
          [def.expectedColumns[1]]: acc.accountCode,
          [def.expectedColumns[2]]: acc.holderName,
          [def.expectedColumns[3]]: acc.username,
          [def.expectedColumns[4]]: acc.balance,
          ...(def.expectedColumns[5] ? { [def.expectedColumns[5]]: acc.status } : {}),
        });
      }
    } else {
      return {
        scenario: scenarioId,
        mode,
        templateQuery: `${def.vulnerablePrefix}{{INPUT}}${def.vulnerableSuffix}`,
        rawInput,
        renderedQuery,
        boundParameters: [],
        tokens,
        stepByStepExplanation: [
          `1. Mệnh đề UNION SELECT tham chiếu tới bảng "${unionClause.table}".`,
          '2. Sandbox chỉ cho phép đọc các bảng giả lập của Lab (mock_accounts, mock_transactions, mock_audit_records).',
        ],
        riskLevel: 'HIGH',
        injectionDetected: true,
        structuralChangeSummary: 'Mệnh đề UNION tham chiếu bảng ngoài phạm vi sandbox.',
        simulatedError: `SQLITE_ERROR: no such table in lab sandbox: ${unionClause.table}`,
        resultColumns: def.expectedColumns,
        resultRows: [],
        diffRecords: [],
        nextSandbox,
        remediationCode: def.remediation,
      };
    }

    return {
      scenario: scenarioId,
      mode,
      templateQuery: `${def.vulnerablePrefix}{{INPUT}}${def.vulnerableSuffix}`,
      rawInput,
      renderedQuery,
      boundParameters: [],
      tokens,
      stepByStepExplanation: [
        '1. Ký tự nháy đơn đóng sớm chuỗi điều kiện đầu tiên.',
        `2. Từ khóa UNION SELECT nối thêm dữ liệu từ bảng "${unionClause.table}" vào kết quả trả về.`,
        '3. Ứng dụng hiển thị lẫn dữ liệu từ bảng khác trong cùng khung kết quả.',
      ],
      riskLevel: 'CRITICAL',
      injectionDetected: true,
      structuralChangeSummary: `Cấu trúc bị mở rộng bằng UNION SELECT đọc bảng ${unionClause.table}.`,
      resultColumns: def.expectedColumns,
      resultRows: projectedRows,
      diffRecords: [],
      nextSandbox,
      remediationCode: def.remediation,
    };
  }

  const tautology = brokeString && isTautologyAfterOr(afterBreakSql);
  const specificOr = brokeString ? parseSpecificOrComparison(afterBreakSql) : null;

  if (scenarioId === 'LOGIN_CHECK') {
    const leftUsername = brokeString
      ? rawInput.slice(0, rawInput.indexOf('\''))
      : rawInput;

    const matched = nextSandbox.mock_accounts.filter((acc) => {
      if (tautology) {
        // In SQL, AND has higher precedence than OR:
        // Without comment, `username = '' OR '1'='1' AND status = 'ACTIVE'` matches all ACTIVE rows
        // With comment `--`, `AND status = 'ACTIVE'` is truncated so ALL rows match
        return hasCommentOut ? true : acc.status === 'ACTIVE';
      }
      if (specificOr) {
        const fieldMatch =
          (specificOr.field === 'role' &&
            acc.role.toLowerCase() === specificOr.value.toLowerCase()) ||
          (specificOr.field === 'username' &&
            acc.username === specificOr.value) ||
          (specificOr.field === 'account_code' &&
            acc.accountCode === specificOr.value);
        return hasCommentOut
          ? acc.username === leftUsername || fieldMatch
          : (acc.username === leftUsername || fieldMatch) &&
              acc.status === 'ACTIVE';
      }
      if (hasCommentOut && brokeString) {
        return acc.username === leftUsername;
      }
      return acc.username === rawInput && acc.status === 'ACTIVE';
    });

    const injectionDetected = brokeString;
    const riskLevel: RiskLevel = tautology
      ? 'CRITICAL'
      : specificOr || hasCommentOut
        ? 'HIGH'
        : brokeString
          ? 'MEDIUM'
          : 'SAFE';

    const steps = injectionDetected
      ? [
          '1. Chuỗi đầu vào chứa dấu nháy đơn `\'` làm kết thúc sớm hằng chuỗi `username`.',
          tautology
            ? '2. Toán tử `OR` kết hợp biểu thức luôn đúng khiến điều kiện WHERE trả về TRUE.'
            : '2. Điều kiện hoặc ký tự chú thích bổ sung làm thay đổi logic lọc của câu truy vấn.',
          hasCommentOut
            ? '3. Ký tự chú thích (`--`) loại bỏ hoàn toàn điều kiện `AND status = \'ACTIVE\'` (bao gồm cả tài khoản LOCKED).'
            : '3. Mệnh đề `AND status = \'ACTIVE\'` vẫn giữ hiệu lực theo thứ tự ưu tiên toán tử SQL (`AND` trước `OR`).',
          `4. Truy vấn trả về ${matched.length} tài khoản sandbox thay vì chỉ kiểm tra đúng một người dùng.`,
        ]
      : [
          '1. Đầu vào không chứa ký tự thoát ngữ cảnh chuỗi SQL.',
          '2. Câu lệnh giữ đúng cấu trúc kiểm tra `username = ? AND status = \'ACTIVE\'`.',
          `3. Kết quả trả về ${matched.length} bản ghi khớp chính xác.`,
        ];

    return {
      scenario: scenarioId,
      mode,
      templateQuery: `${def.vulnerablePrefix}{{INPUT}}${def.vulnerableSuffix}`,
      rawInput,
      renderedQuery,
      boundParameters: [],
      tokens,
      stepByStepExplanation: steps,
      riskLevel,
      injectionDetected,
      structuralChangeSummary: injectionDetected
        ? hasCommentOut
          ? 'Điều kiện `WHERE` bị thay đổi logic và cắt bỏ điều kiện `status = ACTIVE`.'
          : 'Điều kiện `WHERE` bị mở rộng bởi toán tử logic chèn từ đầu vào.'
        : 'Không phát hiện biến đổi cấu trúc truy vấn.',
      resultColumns: def.expectedColumns,
      resultRows: matched.map(formatAccountRow),
      diffRecords: [],
      nextSandbox,
      remediationCode: def.remediation,
    };
  }

  if (scenarioId === 'TRANSACTION_SEARCH') {
    const matched = nextSandbox.mock_transactions.filter((tx) => {
      if (tautology) return true;
      if (specificOr) {
        if (specificOr.field === 'tx_type') {
          return tx.txType.toLowerCase() === specificOr.value.toLowerCase();
        }
        if (specificOr.field === 'account_code') {
          return tx.accountCode === specificOr.value;
        }
      }
      if (brokeString && hasCommentOut) {
        const keywordBefore = rawInput.slice(0, rawInput.indexOf('\'')).replace(/%$/, '');
        return tx.note.toLowerCase().includes(keywordBefore.toLowerCase());
      }
      return tx.note.toLowerCase().includes(rawInput.trim().toLowerCase());
    });

    const injectionDetected = brokeString;
    const riskLevel: RiskLevel = tautology
      ? 'HIGH'
      : brokeString
        ? 'MEDIUM'
        : 'SAFE';

    return {
      scenario: scenarioId,
      mode,
      templateQuery: `${def.vulnerablePrefix}{{INPUT}}${def.vulnerableSuffix}`,
      rawInput,
      renderedQuery,
      boundParameters: [],
      tokens,
      stepByStepExplanation: injectionDetected
        ? [
            '1. Dấu nháy đơn thoát khỏi mẫu `LIKE \'%...%\'`.',
            tautology
              ? '2. Biểu thức Boolean luôn đúng làm bộ lọc `LIKE` mất tác dụng.'
              : '2. Cấu trúc mệnh đề WHERE bị thay đổi do nối chuỗi trực tiếp.',
            `3. Hệ thống trả về ${matched.length} giao dịch sandbox.`,
          ]
        : [
            '1. Từ khóa được tìm kiếm bình thường trong cột `note`.',
            `2. Trả về ${matched.length} giao dịch khớp từ khóa.`,
          ],
      riskLevel,
      injectionDetected,
      structuralChangeSummary: injectionDetected
        ? 'Mẫu tìm kiếm LIKE bị phá vỡ ngữ cảnh chuỗi.'
        : 'Không phát hiện biến đổi cấu trúc truy vấn.',
      resultColumns: def.expectedColumns,
      resultRows: matched.map(formatTransactionRow),
      diffRecords: [],
      nextSandbox,
      remediationCode: def.remediation,
    };
  }

  if (scenarioId === 'BALANCE_LOOKUP') {
    const leftCode = brokeString
      ? rawInput.slice(0, rawInput.indexOf('\''))
      : rawInput;
    const matched = nextSandbox.mock_accounts.filter((acc) => {
      if (tautology) return true;
      if (specificOr) {
        return (
          acc.accountCode === leftCode ||
          (specificOr.field === 'role' &&
            acc.role.toLowerCase() === specificOr.value.toLowerCase()) ||
          (specificOr.field === 'account_code' &&
            acc.accountCode === specificOr.value)
        );
      }
      return acc.accountCode === (brokeString ? leftCode : rawInput);
    });

    const injectionDetected = brokeString;
    const riskLevel: RiskLevel = tautology
      ? 'CRITICAL'
      : brokeString
        ? 'HIGH'
        : 'SAFE';

    return {
      scenario: scenarioId,
      mode,
      templateQuery: `${def.vulnerablePrefix}{{INPUT}}${def.vulnerableSuffix}`,
      rawInput,
      renderedQuery,
      boundParameters: [],
      tokens,
      stepByStepExplanation: injectionDetected
        ? [
            '1. Dấu nháy đơn kết thúc sớm điều kiện `account_code = ...`.',
            tautology
              ? '2. Biểu thức luôn đúng khiến truy vấn trả về số dư của toàn bộ 6 tài khoản sandbox.'
              : '2. Điều kiện mở rộng làm rò rỉ dữ liệu ngoài phạm vi một tài khoản.',
            `3. Tổng số bản ghi rò rỉ trong mô phỏng: ${matched.length}.`,
          ]
        : [
            '1. Truy vấn tra cứu đúng một mã tài khoản.',
            `2. Trả về ${matched.length} bản ghi khớp mã tài khoản.`,
          ],
      riskLevel,
      injectionDetected,
      structuralChangeSummary: injectionDetected
        ? 'Truy vấn tra cứu đơn lẻ bị mở rộng thành truy xuất nhiều bản ghi.'
        : 'Không phát hiện biến đổi cấu trúc truy vấn.',
      resultColumns: def.expectedColumns,
      resultRows: matched.map(formatBalanceRow),
      diffRecords: [],
      nextSandbox,
      remediationCode: def.remediation,
    };
  }

  // DEMO_RECORD_UPDATE
  const leftCode = brokeString
    ? rawInput.slice(0, rawInput.indexOf('\''))
    : rawInput;
  const targets = nextSandbox.mock_accounts.filter((acc) => {
    if (tautology) return true;
    if (specificOr) {
      return (
        acc.accountCode === leftCode ||
        (specificOr.field === 'role' &&
          acc.role.toLowerCase() === specificOr.value.toLowerCase()) ||
        (specificOr.field === 'account_code' &&
          acc.accountCode === specificOr.value)
      );
    }
    return acc.accountCode === (brokeString ? leftCode : rawInput);
  });

  const diffRecords: DiffRecord[] = [];
  const resultRows: Array<Record<string, string | number>> = [];

  for (const target of targets) {
    const previousStatus = target.status;
    target.status = 'LOCKED';
    diffRecords.push({
      key: target.accountCode,
      label: `${target.accountCode} (${target.holderName})`,
      before: previousStatus,
      after: target.status,
    });
    resultRows.push({
      accountCode: target.accountCode,
      holderName: target.holderName,
      previousStatus,
      status: target.status,
    });
  }

  const injectionDetected = brokeString;
  const riskLevel: RiskLevel =
    tautology || targets.length > 1
      ? 'CRITICAL'
      : brokeString
        ? 'HIGH'
        : 'SAFE';

  return {
    scenario: scenarioId,
    mode,
    templateQuery: `${def.vulnerablePrefix}{{INPUT}}${def.vulnerableSuffix}`,
    rawInput,
    renderedQuery,
    boundParameters: [],
    tokens,
    stepByStepExplanation: injectionDetected
      ? [
          '1. Dấu nháy đơn thoát khỏi giá trị `account_code` trong câu lệnh `UPDATE`.',
          '2. Điều kiện `WHERE` bị mở rộng làm thao tác ghi tác động lên nhiều bản ghi cùng lúc.',
          `3. Đã cập nhật ${targets.length} bản ghi trên sandbox (có thể khôi phục bằng nút Reset Demo Lab Data).`,
        ]
      : [
          '1. Câu lệnh UPDATE chỉ tác động vào đúng mã tài khoản hợp lệ.',
          `2. Số bản ghi bị thay đổi: ${targets.length}.`,
        ],
    riskLevel,
    injectionDetected,
    structuralChangeSummary: injectionDetected
      ? `Câu lệnh UPDATE bị mở rộng phạm vi tác động lên ${targets.length} bản ghi sandbox.`
      : 'Phạm vi cập nhật giới hạn trong tối đa 1 bản ghi.',
    resultColumns: def.expectedColumns,
    resultRows,
    diffRecords,
    nextSandbox,
    remediationCode: def.remediation,
  };
}
