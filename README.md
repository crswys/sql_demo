# NovaTrust Bank — Online Banking Simulation & Interactive SQL Injection Lab

> **Tuyên bố phạm vi giáo dục (Defensive Security Education):**
> Dự án chạy **100% cục bộ trên `localhost`**, sử dụng hoàn toàn dữ liệu giả lập phục vụ đào tạo phát triển web an toàn và phòng chống lỗ hổng SQL Injection (SQLi). Không kết nối đến ngân hàng thật, cổng thanh toán thật hay cơ sở dữ liệu bên ngoài.

---

## 1. Kiến trúc & Nguyên tắc An toàn Cốt lõi

Dự án phân tách tuyệt đối **2 lớp dữ liệu**:

1. **Application Database (`data/banking_lab.db` & `data/sessions.db`):**
   - Lưu thông tin người dùng (`users`), ví demo (`wallets`), giao dịch giả lập (`transactions`), nhật ký (`activity_logs`), tiến độ bài học (`lab_lesson_progress`), điểm thử thách (`lab_challenge_attempts`), trạng thái sandbox (`lab_sandbox_state`) và phiên đăng nhập (`sessions`).
   - **100% truy vấn vào cơ sở dữ liệu ứng dụng đều sử dụng Parameterized Queries (`?`)** qua `better-sqlite3`. Không sử dụng nối chuỗi SQL hay chạy SQL động từ đầu vào người dùng.
2. **Safe Mock SQL Engine & Lab Sandbox (`frontend/src/lab/engine/mockSqlEngine.ts`):**
   - Bộ phân tích Tokenizer & Rule/AST Evaluator viết bằng TypeScript thuần, chỉ chạy trên dữ liệu mẫu của Lab (`mock_accounts`, `mock_transactions`, `mock_audit_records`).
   - Tuyệt đối không kết nối tới bảng `users`, bảng `sessions` hay thực thi `db.exec()` trên database thật của ứng dụng.

Xem chi tiết kiến trúc và API Contract tại:
- [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md)
- [docs/API_CONTRACT.md](./docs/API_CONTRACT.md)

---

## 2. Yêu cầu Môi trường & Cài đặt Dependencies

### Yêu cầu hệ thống
- **Node.js LTS** (khuyến nghị Node.js v20+ / v22+ / v26+)
- **npm** đi kèm Node.js
- Hệ điều hành Windows, macOS hoặc Linux

### Cài đặt toàn bộ gói phụ thuộc

Tại thư mục gốc dự án:

```bash
npm run install:all
```

Hoặc cài đặt thủ công từng phần:

```bash
npm --prefix backend install
npm --prefix frontend install
```

*(Trên Windows PowerShell nếu bị chính sách script chặn lệnh `npm`, hãy dùng `npm.cmd` thay cho `npm`, hoặc chạy trong Command Prompt).*

---

## 3. Cấu hình & Khởi động Ứng dụng

### Cấu hình biến môi trường Backend (tùy chọn)
Backend có cấu hình mặc định chạy ổn định trên `localhost:4000`. Nếu muốn tùy chỉnh, sao chép file mẫu:

```bash
cp backend/.env.example backend/.env
```

Các biến mặc định:
- `PORT=4000`
- `CORS_ORIGIN=http://localhost:5173`
- `DB_DIR=../data`
- `SESSION_SECRET=novatrust-local-dev-session-secret-change-in-production`

### Khởi động Backend & Frontend

#### Cách 1: Chạy tất cả chỉ bằng 1 click / 1 lệnh (Khuyên dùng)
- **Nhấp đúp (Double-click)** vào tệp **`Start-NovaTrust.bat`** tại thư mục gốc dự án — hệ thống sẽ tự kiểm tra cài đặt, khởi động đồng thời Backend + Frontend và tự mở trình duyệt tại `http://localhost:5173`.
- Hoặc chạy từ terminal:
  ```bash
  npm run dev
  ```

#### Cách 2: Chạy thủ công trên 2 terminal riêng biệt

**Terminal 1 — Khởi động Backend (API + SQLite + Auto Seed):**
```bash
npm run dev:backend
```
- Backend chạy tại: `http://localhost:4000`
- Khi chạy lần đầu, hệ thống tự tạo thư mục `data/`, khởi tạo `data/banking_lab.db` và `data/sessions.db`, đồng thời nạp dữ liệu mẫu Idempotent (5 tài khoản demo, 20 giao dịch, 10 bản ghi lịch sử hoạt động).

**Terminal 2 — Khởi động Frontend (React + Vite):**
```bash
npm run dev:frontend
```
- Truy cập website ngân hàng trực tuyến tại: **`http://localhost:5173`**

---

## 4. Bảng Tài khoản Demo Mặc định

Mật khẩu mặc định chung cho cả 5 tài khoản demo (được băm an toàn bằng `bcryptjs` trước khi lưu SQLite):

> **Mật khẩu mặc định:** `NovaTrust@2026`

| Họ và tên | Tên đăng nhập | Email | Số tài khoản | Số dư ví demo ban đầu |
|---|---|---|---|---|
| Demo User 01 | `demo01` | `demo01@novatrust.local` | `970410000001` | `5.000.000 VND` |
| Demo User 02 | `demo02` | `demo02@novatrust.local` | `970410000002` | `12.000.000 VND` |
| Demo User 03 | `demo03` | `demo03@novatrust.local` | `970410000003` | `8.500.000 VND` |
| Demo User 04 | `demo04` | `demo04@novatrust.local` | `970410000004` | `20.000.000 VND` |
| Demo User 05 | `demo05` | `demo05@novatrust.local` | `970410000005` | `3.000.000 VND` |

### Đăng ký tài khoản mới
1. Nhấn **Mở tài khoản** trên trang chủ hoặc truy cập `/register`.
2. Nhập **Họ và tên**, **Tên đăng nhập** (4–30 ký tự), **Email**, **Mật khẩu** (tối thiểu 8 ký tự gồm chữ và số) và **Xác nhận mật khẩu**.
3. Hệ thống kiểm tra trùng `username` / `email` trực tiếp từ SQLite, cấp số tài khoản mới và số dư trải nghiệm `2.000.000 VND`.
4. Toàn bộ dữ liệu được lưu bền vững trong `data/banking_lab.db`; khởi động lại server hay tắt máy vẫn giữ nguyên tài khoản, giao dịch và tiến độ học.

---

## 5. Hướng dẫn Mở & Sử dụng CYBERSECURITY LAB (Ẩn hoàn toàn trên UI)

Giao diện mặc định của **NovaTrust Bank** hoàn toàn không hiển thị bất kỳ nút bấm, biểu tượng hay liên kết nào dẫn tới phòng thực hành.

### Cách mở & sử dụng Menu Copy Lệnh SQLi (`Shift + CapsLock`)
- **Trên máy tính:** Nhấn **`Shift + CapsLock`** tại bất kỳ trang nào (kể cả khi chưa đăng nhập) để mở **SQLi Quick Menu**. Nhấn **`Shift + CapsLock`** hoặc **`Esc`** để đóng.
- **Trên điện thoại:** Chạm nhanh **5 lần liên tiếp** vào dòng chữ bản quyền ở cuối trang (Footer).

Menu sẽ tự nhận diện trang bạn đang mở (`/`, `/login`, `/transactions`, `/account`, `/settings`) để gợi ý danh sách lệnh SQLi dùng ngay trên ô nhập liệu của trang đó kèm giải thích ngắn gọn và nút **Copy**.
- Bạn có thể chuyển nhanh giữa **`Vulnerable (Thực tế)`** (thử SQLi trực tiếp trên web như một website thực tế) và **`Secure (Đã vá ?)`** (kiểm chứng Prepared Statements), xem câu SQL vừa chạy, hoặc bấm **Reset DB** để khôi phục dữ liệu mẫu.

---

## 6. Reset Dữ liệu Demo, Sao lưu & Khôi phục Database

### Reset dữ liệu Lab Sandbox
- Trong Cybersecurity Lab (tại Dashboard, thanh Header hoặc mục **Lab Activity Logs**), nhấn **Reset Demo Lab Data (Sandbox)**.
- Thao tác này **chỉ khôi phục 3 bảng dữ liệu mẫu của Lab Sandbox** về mặc định; **không xóa** tài khoản bạn đã đăng ký, số dư ví hay lịch sử giao dịch ngân hàng.
- Nếu muốn xóa luôn điểm thử thách và tiến độ học để luyện lại từ đầu, chọn nút **Reset cả Tiến độ Lab** tại mục Lab Activity Logs.

### Sao lưu & Khôi phục `data/banking_lab.db`
- **Sao lưu:** Dừng backend server (`Ctrl + C`), sau đó sao chép hai tệp `data/banking_lab.db` và `data/sessions.db` sang thư mục lưu trữ an toàn.
- **Khôi phục:** Dừng backend server, thay thế tệp `data/banking_lab.db` bằng bản sao lưu và khởi động lại `npm run dev:backend`.
- **Làm sạch toàn bộ hệ thống về trạng thái ban đầu:** Dừng backend, xóa các tệp `data/*.db*`, rồi chạy lại `npm run dev:backend` để tự động tạo mới schema và seed data.

---

## 7. Kiểm tra TypeScript & Build Production

```bash
npm run typecheck
npm run build
```
