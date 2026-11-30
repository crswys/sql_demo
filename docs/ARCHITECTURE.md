# KIẾN TRÚC HỆ THỐNG — NOVATRUST BANK & INTERACTIVE SQL INJECTION LAB

## 1. Tầm nhìn & Phạm vi An toàn (Defensive Security Education)

**NovaTrust Bank** là nền tảng mô phỏng ngân hàng trực tuyến kết hợp phòng thực hành an ninh mạng phòng thủ (Defensive Security Education) chạy **100% cục bộ trên `localhost`**.

### Nguyên tắc an toàn bắt buộc
1. **Không kết nối thực tế:** Hệ thống không kết nối tới bất kỳ ngân hàng, cổng thanh toán, API hay cơ sở dữ liệu bên ngoài nào. Mọi số dư, thẻ, số tài khoản và giao dịch đều là dữ liệu giả lập phục vụ học tập.
2. **Tách biệt tuyệt đối 2 lớp dữ liệu (Strict Two-Layer Isolation):**
   - **Lớp 1 — Application Database (`data/banking_lab.db` & `data/sessions.db`):** Lưu tài khoản người dùng, mật khẩu đã băm (`bcryptjs`), ví demo, giao dịch giả lập, nhật ký hoạt động và tiến độ học tập Lab. **100% truy vấn tới cơ sở dữ liệu thật của ứng dụng phải sử dụng Parameterized Queries (`?`) thông qua `better-sqlite3`.** Tuyệt đối không nối chuỗi SQL hay thực thi chuỗi SQL thô từ người dùng (`db.exec()` với input).
   - **Lớp 2 — Safe Mock SQL Engine & Isolated Lab Sandbox (`mockSqlEngine.ts` + `lab_sandbox_state`):** Mọi bài thực hành mô phỏng SQL Injection chạy hoàn toàn trên bộ phân tích cú pháp/token viết bằng TypeScript thuần (`mockSqlEngine.ts`) và thao tác trên tập dữ liệu sandbox riêng (`mock_accounts`, `mock_transactions`, `mock_audit_records`). Lớp này **không bao giờ** đọc/ghi vào bảng `users`, `sessions`, `wallets` hay `transactions` thật của ứng dụng.
3. **Ẩn giao diện Lab theo nguyên tắc UX (Zero-Leakage Default UI):** Giao diện ngân hàng mặc định hoàn toàn sạch sẽ, không chứa nút bấm, đường dẫn, icon hay gợi ý nào về SQLi/Lab. Module `src/lab/` được tách mã nguồn và nạp động (`React.lazy`) chỉ khi người dùng nhấn phím tắt `Shift + CapsLock` (hoặc chạm 5 lần vào dòng bản quyền Footer trên thiết bị di động). Trong Lab luôn nhấn mạnh: *việc ẩn menu chỉ là bố trí UX, tuyệt đối không phải biện pháp bảo mật (Security through Obscurity).*

---

## 2. Sơ đồ Kiến trúc Tổng thể & Tách biệt Hai Lớp Dữ liệu

```mermaid
flowchart TD
    User["Người dùng (Trình duyệt localhost:5173)"]

    subgraph Frontend["Frontend (React 18 + TypeScript + Vite + Tailwind)"]
        BankUI["NovaTrust Banking UI\n(Home, Login, Register, Dashboard, Account, Transactions, Settings)"]
        Shortcut["LabShortcutContext\n(Shift + CapsLock / 5-tap mobile)"]
        LabUI["Cybersecurity Lab Overlay (Lazy Loaded)\n(Dashboard, Learning Center, Simulator, Guided Labs, Challenges, Explorer, Logs)"]
        MockEngine["Safe Mock SQL Engine\n(Tokenizer + AST Evaluator - TypeScript thuần)"]
    end

    subgraph Backend["Backend API (Node.js + Express + TypeScript localhost:4000)"]
        Middleware["Security & Auth Middleware\n(Helmet, CORS, Zod Validation, requireAuth)"]
        AuthSvc["Auth & Session Service\n(bcryptjs >= 10 rounds)"]
        BankingSvc["Banking Service\n(Atomic SQLite Transactions)"]
        LabSvc["Lab Persistence Service\n(Progress, Grading, Sandbox JSON, Activity Logs)"]
    end

    subgraph Storage["Lưu trữ cục bộ (data/)"]
        AppDB[("data/banking_lab.db\nusers, wallets, transactions,\nactivity_logs, lab_lesson_progress,\nlab_challenge_attempts, lab_sandbox_state")]
        SessDB[("data/sessions.db\nsessions")]
    end

    User --> BankUI
    User --> Shortcut
    Shortcut -->|"Mở / Đóng Lab"| LabUI
    LabUI --> MockEngine
    MockEngine -->|"Chỉ đọc/ghi Sandbox JSON"| LabUI

    BankUI -->|"REST API + Cookie (Parameterized)"| Middleware
    LabUI -->|"REST API: Lưu tiến độ, chấm điểm, sandbox JSON"| Middleware

    Middleware --> AuthSvc
    Middleware --> BankingSvc
    Middleware --> LabSvc

    AuthSvc -->|"Prepared Statements (?)"| AppDB
    AuthSvc -->|"connect-sqlite3"| SessDB
    BankingSvc -->|"Prepared Statements (?)"| AppDB
    LabSvc -->|"Prepared Statements (?)"| AppDB
```

---

## 3. Cấu trúc Thư mục Dự án

```text
banking-sqli-lab/                  # Thư mục gốc workspace
├── data/                          # Tự động tạo khi backend khởi chạy: banking_lab.db, sessions.db
├── docs/
│   ├── ARCHITECTURE.md            # Tài liệu kiến trúc tổng thể (file này)
│   └── API_CONTRACT.md            # Hợp đồng REST API & Validation Rules
├── backend/
│   ├── package.json
│   ├── tsconfig.json
│   ├── .env.example
│   └── src/
│       ├── db/
│       │   ├── connection.ts      # Khởi tạo kết nối SQLite, PRAGMA WAL & foreign_keys
│       │   ├── schema.sql         # Định nghĩa toàn bộ bảng và chỉ mục
│       │   └── seed.ts            # Dữ liệu mẫu Idempotent (5 user, 20 giao dịch, 10 log)
│       ├── middleware/
│       │   ├── auth.middleware.ts # Kiểm tra session đăng nhập (requireAuth)
│       │   └── error.middleware.ts# Chuẩn hóa lỗi Zod, SQLite và HTTP errors
│       ├── routes/
│       │   ├── auth.routes.ts     # /api/auth/*
│       │   ├── banking.routes.ts  # /api/banking/*
│       │   └── lab.routes.ts      # /api/lab/*
│       ├── services/
│       │   ├── auth.service.ts
│       │   ├── banking.service.ts
│       │   └── lab.service.ts
│       ├── types/
│       │   ├── contracts.ts       # Kiểu dữ liệu dùng chung Backend
│       │   ├── connect-sqlite3.d.ts
│       │   └── express-session.d.ts
│       └── server.ts              # Khởi tạo Express, Helmet, CORS, Session, Routes
├── frontend/
│   ├── package.json
│   ├── tsconfig.json
│   ├── tsconfig.node.json
│   ├── vite.config.ts             # Proxy /api -> http://localhost:4000
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   ├── index.html
│   └── src/
│       ├── components/
│       │   ├── layout/            # Navbar, Footer, AuthLayout, ProtectedLayout
│       │   ├── banking/           # VirtualCard, BalanceChart, TransferModal, TransactionTable
│       │   └── ui/                # Button, Input, Card, Badge, Modal, Toast
│       ├── pages/                 # Home, Login, Register, Dashboard, Account, Transactions, Settings
│       ├── lab/                   # Module Cybersecurity Lab (tách biệt, lazy-loaded)
│       │   ├── engine/
│       │   │   └── mockSqlEngine.ts
│       │   ├── data/
│       │   │   ├── mockDataset.ts
│       │   │   ├── chapters.ts
│       │   │   ├── guidedLabs.ts
│       │   │   └── challenges.ts
│       │   ├── components/
│       │   │   ├── SvgDiagrams.tsx
│       │   │   ├── LabDashboard.tsx
│       │   │   ├── LearningCenter.tsx
│       │   │   ├── Simulator.tsx
│       │   │   ├── QueryVisualizer.tsx
│       │   │   ├── GuidedLabs.tsx
│       │   │   ├── Challenges.tsx
│       │   │   ├── DatabaseExplorer.tsx
│       │   │   ├── VulnerabilityAnalysis.tsx
│       │   │   └── ActivityLogs.tsx
│       │   └── LabOverlay.tsx
│       ├── context/
│       │   ├── AuthContext.tsx
│       │   └── LabShortcutContext.tsx
│       ├── services/
│       │   └── api.ts
│       ├── types/
│       │   └── contracts.ts
│       ├── App.tsx
│       ├── main.tsx
│       └── index.css
├── package.json
└── README.md
```

---

## 4. Mô hình Cơ sở Dữ liệu SQLite (`data/banking_lab.db`)

```mermaid
erDiagram
    users ||--|| wallets : "owns"
    wallets ||--o{ transactions : "records"
    users ||--o{ activity_logs : "generates"
    users ||--o{ lab_lesson_progress : "tracks"
    users ||--o{ lab_challenge_attempts : "submits"
    users ||--|| lab_sandbox_state : "isolates"

    users {
        INTEGER id PK
        TEXT full_name
        TEXT username UK
        TEXT email UK
        TEXT password_hash
        TEXT account_number UK
        TEXT phone
        TEXT created_at
        TEXT updated_at
    }

    wallets {
        INTEGER id PK
        INTEGER user_id FK
        INTEGER balance
        TEXT currency
        TEXT updated_at
    }

    transactions {
        INTEGER id PK
        INTEGER wallet_id FK
        TEXT reference_code UK
        TEXT type
        TEXT category
        INTEGER amount
        TEXT counterparty
        TEXT counterparty_account
        TEXT description
        TEXT status
        TEXT created_at
    }

    activity_logs {
        INTEGER id PK
        INTEGER user_id FK
        TEXT category
        TEXT action
        TEXT details
        TEXT created_at
    }

    lab_lesson_progress {
        INTEGER id PK
        INTEGER user_id FK
        TEXT lesson_type
        TEXT lesson_id
        INTEGER completed
        INTEGER quiz_score
        TEXT updated_at
    }

    lab_challenge_attempts {
        INTEGER id PK
        INTEGER user_id FK
        TEXT challenge_id
        TEXT submitted_input
        INTEGER passed
        INTEGER points_earned
        TEXT created_at
    }

    lab_sandbox_state {
        INTEGER user_id PK
        TEXT sandbox_json
        TEXT updated_at
    }
```

### Quy ước thiết kế bảng & kiểu dữ liệu
- **Tiền tệ (`balance`, `amount`)**: Lưu dưới dạng số nguyên (`INTEGER`, đơn vị VND) để tránh sai số dấu phẩy động (`float`), kèm ràng buộc `CHECK (balance >= 0)` và `CHECK (amount > 0)`.
- **Xác thực (`username`, `email`)**: Đặt `COLLATE NOCASE` và `UNIQUE` ở mức SQLite để chống trùng lặp không phân biệt hoa/thường.
- **Khóa ngoại & Toàn vẹn**: Kích hoạt `PRAGMA foreign_keys = ON` trên mọi kết nối và `PRAGMA journal_mode = WAL` để tối ưu đọc/ghi đồng thời.
- **Session Store (`data/sessions.db`)**: Tách riêng tệp SQLite quản lý phiên bởi `connect-sqlite3`, giữ đăng nhập ổn định kể cả khi khởi động lại server Node.js.

---

## 5. Kiến trúc Safe Mock SQL Engine (`mockSqlEngine.ts`)

`mockSqlEngine.ts` hoạt động hoàn toàn trên bộ nhớ và dữ liệu sandbox JSON (`mock_accounts`, `mock_transactions`, `mock_audit_records`), tuyệt đối không dùng `eval()` hay kết nối SQLite thật.

### Quy trình xử lý 4 bước
1. **Scenario Selection**: Chọn mẫu truy vấn (`LOGIN_CHECK`, `TRANSACTION_SEARCH`, `BALANCE_LOOKUP`, `DEMO_RECORD_UPDATE`) và chế độ thực thi (`VULNERABLE` hoặc `SECURE`).
2. **Tokenizer & Structural Analysis**:
   - Ở chế độ **VULNERABLE**: Phân tách đầu vào thành các token ngữ nghĩa (`SQL_KEYWORD`, `VALID_DATA`, `LOGIC_OPERATOR`, `STRING_DELIMITER`, `COMMENT_MARKER`, `CLAUSE_INJECTION`, `PLAIN_TEXT`) để phát hiện xem chuỗi nhập vào có thoát khỏi ngữ cảnh dữ liệu (`'`) và chèn toán tử logic (`OR`, `AND`, `UNION`, `;`, `--`, `/*`) hay không.
   - Ở chế độ **SECURE (Prepared Statements)**: Giữ nguyên cấu trúc AST của câu lệnh với placeholder `?`; toàn bộ chuỗi đầu vào được đánh dấu là `BOUND_PARAM` (dữ liệu thuần túy, không bao giờ được phân tích thành từ khóa SQL).
3. **Sandbox Evaluator**:
   - Đánh giá biểu thức điều kiện hoặc cập nhật trên bản sao dữ liệu sandbox trong bộ nhớ, trả về danh sách bản ghi khớp, bản ghi diff Trước/Sau (nếu là `DEMO_RECORD_UPDATE`), mức độ rủi ro (`SAFE`, `LOW`, `MEDIUM`, `HIGH`, `CRITICAL`) và giải thích cơ chế bằng tiếng Việt.
4. **Persistence & Audit**:
   - Khi nhấn `Run Simulation`, kết quả sandbox mới (nếu có thay đổi) và nhật ký mô phỏng được lưu qua `PUT /api/lab/sandbox` vào `lab_sandbox_state` và `activity_logs` (`category = 'LAB'`).

---

## 6. Kiến trúc Bảo mật Lớp Ứng dụng

- **Mật khẩu**: Hash bằng `bcryptjs` với `SALT_ROUNDS = 10`, không bao giờ trả `password_hash` trong API response.
- **Phiên đăng nhập**: Cookie `novatrust.sid` thiết lập `httpOnly: true`, `sameSite: 'lax'`, `maxAge: 7 ngày`.
- **Xác thực đầu vào**: Toàn bộ payload đi qua `Zod` schema validation trước khi xuống service layer; lỗi trả về chi tiết theo từng trường (`fieldErrors`).
- **Headers & CORS**: Sử dụng `helmet()` và `cors({ origin: CORS_ORIGIN, credentials: true })`.
- **Giao dịch chuyển khoản**: Sử dụng `db.transaction(...)` của `better-sqlite3` để đảm bảo tính nguyên tử (ACID) khi trừ tiền người gửi, cộng tiền người nhận và ghi lịch sử giao dịch.
