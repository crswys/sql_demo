# HỢP ĐỒNG REST API — NOVATRUST BANK & CYBERSECURITY LAB

- **Base URL (Backend):** `http://localhost:4000/api`
- **Frontend Dev Proxy:** Vite chuyển tiếp `/api/*` tới `http://localhost:4000/api/*` để dùng cookie phiên ổn định trên cùng origin `http://localhost:5173`.
- **Định dạng dữ liệu:** `application/json; charset=utf-8`
- **Xác thực phiên:** Cookie `novatrust.sid` (`HttpOnly`, `SameSite=Lax`, lưu trữ bền vững trong `data/sessions.db`).

---

## 1. Cấu trúc Phản hồi Chuẩn (Standard Response Envelope)

### Thành công (`2xx`)
```json
{
  "success": true,
  "data": {},
  "message": "Thông báo tùy chọn"
}
```

### Lỗi (`4xx` / `5xx`)
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Dữ liệu đầu vào không hợp lệ.",
    "fieldErrors": {
      "username": ["Tên đăng nhập đã được sử dụng."]
    }
  }
}
```

### Mã lỗi chuẩn
| HTTP | `error.code` | Ý nghĩa |
|---|---|---|
| `400` | `VALIDATION_ERROR` | Dữ liệu không đạt chuẩn Zod hoặc nghiệp vụ |
| `401` | `UNAUTHORIZED` | Chưa đăng nhập hoặc phiên hết hạn |
| `404` | `NOT_FOUND` | Không tìm thấy tài nguyên |
| `409` | `CONFLICT` | Trùng `username` hoặc `email` khi đăng ký/cập nhật |
| `422` | `BUSINESS_RULE_ERROR` | Số dư không đủ, tự chuyển cho chính mình, v.v. |
| `500` | `INTERNAL_ERROR` | Lỗi máy chủ nội bộ (ẩn chi tiết nhạy cảm) |

---

## 2. Health Check

### `GET /api/health`
- **Auth:** Công khai
- **Response `200`:**
```json
{
  "success": true,
  "data": {
    "status": "ok",
    "service": "novatrust-backend",
    "database": "connected",
    "timestamp": "2026-11-25T11:00:00.000Z"
  }
}
```

---

## 3. Authentication API (`/api/auth`)

### `POST /api/auth/register`
- **Auth:** Công khai
- **Request Body:**
  - `fullName`: string (2..80 ký tự)
  - `username`: string (4..30 ký tự, chỉ gồm `a-z`, `A-Z`, `0-9`, `_`)
  - `email`: string (email hợp lệ)
  - `password`: string (tối thiểu 8 ký tự, gồm chữ và số)
  - `confirmPassword`: string (phải trùng `password`)
- **Hành vi:**
  - Kiểm tra trùng `username` hoặc `email` -> trả `409 CONFLICT` với `fieldErrors` chính xác vào trường bị trùng.
  - Tạo bản ghi `users`, tạo `wallets` với số dư demo khởi tạo `2.000.000 VND`, tạo `lab_sandbox_state` mặc định, ghi `activity_logs` (`BANKING`), và thiết lập phiên đăng nhập (`req.session.userId`).
- **Response `201`:**
```json
{
  "success": true,
  "message": "Đăng ký tài khoản thành công.",
  "data": {
    "user": {
      "id": 6,
      "fullName": "Nguyen Van A",
      "username": "nguyenvana",
      "email": "vana@example.com",
      "accountNumber": "970410000006",
      "phone": "",
      "createdAt": "2026-11-25 11:05:00"
    },
    "wallet": {
      "id": 6,
      "balance": 2000000,
      "currency": "VND",
      "updatedAt": "2026-11-25 11:05:00"
    }
  }
}
```

### `POST /api/auth/login`
- **Auth:** Công khai
- **Request Body:**
  - `identifier`: string (username hoặc email)
  - `password`: string (không rỗng)
- **Response `200`:** Trả về `{ user, wallet }` và lưu `userId` vào SQLite session.
- **Response `401`:** `{ code: "INVALID_CREDENTIALS", message: "Tên đăng nhập/email hoặc mật khẩu không đúng." }`

### `POST /api/auth/logout`
- **Auth:** Công khai / Yêu cầu cookie hiện tại
- **Response `200`:** Xóa session trong `sessions.db` và xóa cookie `novatrust.sid`.

### `GET /api/auth/me`
- **Auth:** `requireAuth`
- **Response `200`:** `{ user, wallet }` (hoặc `401 UNAUTHORIZED` nếu chưa đăng nhập).

---

## 4. Banking API (`/api/banking`) — Yêu cầu `requireAuth`

### `GET /api/banking/dashboard`
- **Response `200`:**
  - `user`: thông tin người dùng hiện tại
  - `wallet`: số dư ví demo hiện tại
  - `summary`: `{ totalIncome, totalExpense, transactionCount, monthlySeries: Array<{ label: string; income: number; expense: number }> }`
  - `recentTransactions`: 6 giao dịch mới nhất

### `GET /api/banking/account`
- **Response `200`:**
  - `user`, `wallet`
  - `card`: `{ maskedNumber, holderName, expiry, cardTier: "NovaTrust Platinum Demo", status: "ACTIVE" }`

### `GET /api/banking/transactions`
- **Query Params:**
  - `search`: string (tùy chọn — tìm theo mã giao dịch, đối tác hoặc nội dung)
  - `type`: `'ALL' | 'INCOME' | 'EXPENSE'` (mặc định `'ALL'`)
  - `page`: number >= 1 (mặc định `1`)
  - `limit`: number 1..50 (mặc định `10`)
- **Response `200`:**
  - `items`: `TransactionDTO[]`
  - `pagination`: `{ page, limit, total, totalPages }`

### `GET /api/banking/recipients`
- **Mô tả:** Lấy danh sách tài khoản demo nội bộ khả dụng để chuyển khoản (chỉ trả về `username`, `fullName`, `accountNumber`, không lộ thông tin nhạy cảm).

### `POST /api/banking/transfer`
- **Request Body:**
  - `recipientIdentifier`: string (số tài khoản hoặc username nội bộ)
  - `amount`: number nguyên dương (`10.000` <= amount <= `100.000.000`)
  - `description`: string (2..140 ký tự)
- **Nghiệp vụ Atomic (`db.transaction`):**
  - Kiểm tra người nhận tồn tại và khác tài khoản hiện tại.
  - Kiểm tra số dư ví người gửi >= `amount`.
  - Trừ số dư người gửi, cộng số dư người nhận, chèn 2 bản ghi `transactions` (`EXPENSE` và `INCOME`), ghi `activity_logs` (`BANKING`).
- **Response `201`:** `{ wallet, transaction }`

### `PATCH /api/banking/profile`
- **Request Body:** `{ fullName, email, phone }`
- **Response `200`:** `{ user }` (trả `409 CONFLICT` nếu email trùng người khác).

### `PATCH /api/banking/password`
- **Request Body:** `{ currentPassword, newPassword, confirmNewPassword }`
- **Response `200`:** `{ message: "Đổi mật khẩu thành công." }`

---

## 5. Cybersecurity Lab Persistence API (`/api/lab`) — Yêu cầu `requireAuth`

> **Lưu ý:** Toàn bộ API `/api/lab/*` chỉ đọc/ghi tiến độ học tập, điểm thử thách, nhật ký Lab và JSON sandbox biệt lập. Tuyệt đối không thực thi SQL động hay truy cập dữ liệu người dùng khác.

### `GET /api/lab/overview`
- **Response `200`:**
  - `stats`:
    - `totalLabSessions`: số lượt thực hành/mô phỏng (`activity_logs` với `category = 'LAB'`)
    - `completedChapters`: số chương hoàn thành / `5`
    - `completedGuidedLabs`: số bài thực hành hoàn thành / `6`
    - `passedChallenges`: số thử thách đạt / `5`
    - `securityScore`: tổng điểm cao nhất từ các thử thách & quiz
    - `lastActivityAt`: mốc thời gian gần nhất hoặc `null`
    - `currentLearningProgress`: phần trăm tổng thể `(0..100)`
  - `lessonProgress`: danh sách tiến độ từng bài
  - `challengeSummary`: trạng thái và điểm cao nhất của 5 thử thách
  - `recentLogs`: 10 nhật ký Lab gần nhất

### `GET /api/lab/progress`
- **Response `200`:** `{ lessons, challenges }`

### `POST /api/lab/progress`
- **Request Body:**
  - `lessonType`: `'CHAPTER' | 'GUIDED_LAB'`
  - `lessonId`: string (`'ch-1'..'ch-5'` hoặc `'lab-1'..'lab-6'`)
  - `completed`: boolean
  - `quizScore`: number (`0..100`)
- **Response `200`:** `{ progress, securityScore }`

### `POST /api/lab/challenges/submit`
- **Request Body:**
  - `challengeId`: `'chal-1' | 'chal-2' | 'chal-3' | 'chal-4' | 'chal-5'`
  - `submittedInput`: string (câu trả lời trắc nghiệm, chuỗi phân tích hoặc đoạn mã vá lỗi)
- **Hành vi:** Chấm điểm xác định trên backend theo tiêu chí thử thách, lưu vào `lab_challenge_attempts`, ghi `activity_logs` (`category = 'LAB'`), trả về `{ passed, pointsEarned, feedback, bestScore }`.

### `GET /api/lab/sandbox`
- **Response `200`:** `{ sandbox: SandboxDataset, updatedAt: string }` (tự khởi tạo dataset mặc định nếu chưa có).

### `PUT /api/lab/sandbox`
- **Request Body:**
  - `sandbox`: `SandboxDataset` (cấu trúc `mock_accounts`, `mock_transactions`, `mock_audit_records` được xác thực bằng Zod)
  - `simulationEvent`: `{ scenario: string, mode: 'VULNERABLE' | 'SECURE', rawInput: string, riskLevel: string, rowsAffected: number, summary: string }`
- **Hành vi:** Lưu trạng thái sandbox mới vào `lab_sandbox_state` và ghi nhận lượt mô phỏng vào `activity_logs` (`category = 'LAB'`).

### `POST /api/lab/logs`
- **Request Body:** `{ action: string, details: Record<string, unknown> }`
- **Hành vi:** Ghi nhận sự kiện thao tác Lab (`OPEN_LAB`, `ANALYZE_QUERY`, v.v.) vào `activity_logs` (`category = 'LAB'`).

### `GET /api/lab/logs`
- **Query Params:** `page` (mặc định `1`), `limit` (mặc định `15`)
- **Response `200`:** `{ items: ActivityLogDTO[], pagination }`

### `POST /api/lab/reset`
- **Request Body:** `{ includeProgress?: boolean }` (mặc định `false`)
- **Hành vi:**
  - Khôi phục `lab_sandbox_state` của người dùng hiện tại về dataset mặc định ban đầu.
  - Nếu `includeProgress === true`, xóa thêm tiến độ bài học & thử thách của người dùng hiện tại.
  - **Không bao giờ** xóa hoặc chỉnh sửa bảng `users`, `wallets`, `transactions` thật của ngân hàng.
- **Response `200`:** `{ sandbox: SandboxDataset, message: string }`
