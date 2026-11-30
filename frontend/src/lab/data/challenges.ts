export interface ChallengeItem {
  id: 'chal-1' | 'chal-2' | 'chal-3' | 'chal-4' | 'chal-5';
  title: string;
  difficulty: 'Dễ' | 'Trung bình' | 'Trung bình - Khó' | 'Khó';
  points: number;
  kind: 'MULTIPLE_CHOICE' | 'TEXT_INPUT';
  prompt: string;
  codeSnippet?: string;
  options?: Array<{ value: string; label: string; code?: string }>;
  placeholder?: string;
  hint: string;
}

export const CHALLENGES: ChallengeItem[] = [
  {
    id: 'chal-1',
    title: 'Thử thách 1: Nhận diện truy vấn lỗi nối chuỗi',
    difficulty: 'Dễ',
    points: 60,
    kind: 'MULTIPLE_CHOICE',
    prompt:
      'Đoạn mã Node.js (`better-sqlite3`) nào dưới đây đang tồn tại lỗ hổng SQL Injection?',
    options: [
      {
        value: 'OPTION_A',
        label: 'Phương án A',
        code: 'db.prepare("SELECT id, username FROM users WHERE username = ?").get(username);',
      },
      {
        value: 'OPTION_B',
        label: 'Phương án B',
        code: 'db.prepare(`SELECT id, username FROM users WHERE username = \'${username}\'`).get();',
      },
      {
        value: 'OPTION_C',
        label: 'Phương án C',
        code: 'db.prepare("SELECT * FROM wallets WHERE user_id = ? AND balance >= ?").get(userId, minBalance);',
      },
      {
        value: 'OPTION_D',
        label: 'Phương án D',
        code: 'const pattern = `%${keyword}%`; db.prepare("SELECT * FROM transactions WHERE description LIKE ?").all(pattern);',
      },
    ],
    hint: 'Tìm đoạn mã chèn biến JavaScript `${...}` trực tiếp vào chuỗi SQL thay vì sử dụng dấu `?`.',
  },
  {
    id: 'chal-2',
    title: 'Thử thách 2: Dự đoán kết quả biểu thức Boolean SQL',
    difficulty: 'Dễ',
    points: 80,
    kind: 'MULTIPLE_CHOICE',
    prompt:
      'Cho truy vấn bị nối chuỗi dưới đây trên bảng `mock_accounts` (có 5 tài khoản ACTIVE và 1 tài khoản LOCKED). Kết quả trả về sẽ như thế nào?',
    codeSnippet:
      "SELECT * FROM mock_accounts WHERE username = '' OR 'a'='a' --' AND status = 'ACTIVE'",
    options: [
      {
        value: 'ZERO_ROWS',
        label: '0 bản ghi vì không có username rỗng',
      },
      {
        value: 'ONLY_ACTIVE_ROWS',
        label: 'Chỉ trả về 5 bản ghi ACTIVE vì vẫn có AND status = \'ACTIVE\'',
      },
      {
        value: 'ALL_ACTIVE_OR_ALL_ROWS',
        label:
          'Trả về toàn bộ 6 bản ghi (cả ACTIVE và LOCKED) vì `\'a\'=\'a\'` luôn đúng và `--` vô hiệu hóa phần đuôi',
      },
      {
        value: 'SYNTAX_ERROR',
        label: 'Báo lỗi cú pháp SQL',
      },
    ],
    hint: 'Chú ý ký tự chú thích `--` nằm ngay trước `AND status = \'ACTIVE\'`.',
  },
  {
    id: 'chal-3',
    title: 'Thử thách 3: Phân tích luồng thoát ngữ cảnh dữ liệu',
    difficulty: 'Trung bình',
    points: 100,
    kind: 'TEXT_INPUT',
    prompt:
      'Xét khuôn mẫu truy vấn không an toàn: `SELECT account_code, balance FROM mock_accounts WHERE account_code = \'<INPUT>\'`. Hãy nhập một chuỗi mẫu `<INPUT>` minh họa cách đóng chuỗi bằng dấu nháy đơn, chèn toán tử `OR` và một biểu thức so sánh luôn đúng.',
    placeholder: "Ví dụ cấu trúc: ' OR '1'='1",
    hint: 'Chuỗi hợp lệ cần chứa dấu nháy đơn (`\'`), từ khóa `OR` và một phép so sánh luôn đúng (ví dụ `1=1` hoặc `\'1\'=\'1\'`).',
  },
  {
    id: 'chal-4',
    title: 'Thử thách 4: Vá lỗ hổng truy vấn tìm kiếm `LIKE`',
    difficulty: 'Trung bình - Khó',
    points: 120,
    kind: 'TEXT_INPUT',
    prompt:
      'Viết lại đoạn mã Node.js sử dụng `db.prepare(...).all(...)` an toàn cho truy vấn tìm kiếm `mock_transactions` theo từ khóa `keyword` (không chèn `${keyword}` vào trong chuỗi SQL).',
    codeSnippet:
      '// Đoạn mã lỗi:\nconst rows = db.prepare(`SELECT * FROM mock_transactions WHERE note LIKE \'%${keyword}%\'`).all();',
    placeholder:
      'db.prepare("SELECT * FROM mock_transactions WHERE note LIKE ?").all(`%${keyword}%`)',
    hint: 'Đặt dấu `?` sau `LIKE`, sau đó truyền `` `%${keyword}%` `` vào bên trong `.all(...)`.',
  },
  {
    id: 'chal-5',
    title: 'Thử thách 5: Vá lỗ hổng cập nhật số dư (Defense-in-Depth)',
    difficulty: 'Khó',
    points: 140,
    kind: 'TEXT_INPUT',
    prompt:
      'Hoàn thiện câu lệnh `db.prepare(...).run(...)` vừa sử dụng Parameterized Query (`?`) vừa ngăn chặn số dư âm bằng cách kiểm tra `balance >= ?` ngay trong điều kiện `WHERE` với tham số theo thứ tự `(amount, accountCode, amount)`.',
    codeSnippet:
      '// Đoạn mã lỗi:\nconst sql = `UPDATE mock_accounts SET balance = balance - ${amount} WHERE account_code = \'${accountCode}\'`;\ndb.prepare(sql).run();',
    placeholder:
      'db.prepare("UPDATE mock_accounts SET balance = balance - ? WHERE account_code = ? AND balance >= ?").run(amount, accountCode, amount)',
    hint: 'Cần có đủ 3 dấu `?` tương ứng với `balance - ?`, `account_code = ?`, `balance >= ?` và `.run(amount, accountCode, amount)`.',
  },
];
