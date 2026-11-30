import type { ExecutionMode, ScenarioId } from '../engine/mockSqlEngine';

export interface GuidedLabStep {
  id: 'lab-1' | 'lab-2' | 'lab-3' | 'lab-4' | 'lab-5' | 'lab-6';
  number: number;
  title: string;
  objective: string;
  theory: string;
  targetScenario: ScenarioId;
  targetMode: ExecutionMode;
  manualInstructions: string[];
  suggestedManualExercise: string;
  expectedOutcome: string;
  causeExplanation: string;
  checkQuestion: {
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  };
}

export const GUIDED_LABS: GuidedLabStep[] = [
  {
    id: 'lab-1',
    number: 1,
    title: 'Bài 1: Quan sát truy vấn bình thường (Input → Query → Output)',
    objective:
      'Hiểu cách một giá trị đầu vào hợp lệ đi qua khuôn mẫu truy vấn và trả về chính xác một bản ghi trong Sandbox.',
    theory:
      'Trước khi phân tích bất thường, người học cần quan sát trạng thái chuẩn mực của truy vấn SQL: dữ liệu người dùng nằm hoàn toàn bên trong cặp dấu nháy đơn và không làm thay đổi cấu trúc cây cú pháp.',
    targetScenario: 'LOGIN_CHECK',
    targetMode: 'VULNERABLE',
    manualInstructions: [
      'Nhấn nút "Mở kịch bản trong Simulator" để chuyển sang kịch bản Login Check ở chế độ Vulnerable.',
      'Tự nhập bằng tay tên đăng nhập hợp lệ `khoa_tm` vào ô Input Console.',
      'Nhấn nút Analyze để quan sát bảng phân giải Token ở Khu vực B, sau đó nhấn Run Simulation.',
    ],
    suggestedManualExercise: 'Thử tự nhập: khoa_tm',
    expectedOutcome:
      'Toàn bộ chữ `khoa_tm` được tô màu xanh lá (Dữ liệu hợp lệ), Risk Level = SAFE, kết quả trả về đúng 1 bản ghi của Tran Minh Khoa (LAB-1001).',
    causeExplanation:
      'Do `khoa_tm` không chứa ký tự đặc biệt nào của cú pháp SQL, chuỗi tạo thành vẫn giữ đúng cấu trúc `WHERE username = \'khoa_tm\' AND status = \'ACTIVE\'`.',
    checkQuestion: {
      question:
        'Khi nhập `khoa_tm` ở kịch bản Login Check, vì sao tài khoản `bao_pq` (trạng thái LOCKED) không xuất hiện?',
      options: [
        'Vì cả hai điều kiện username = \'khoa_tm\' và status = \'ACTIVE\' đều phải đồng thời đúng',
        'Vì bảng mock_accounts không có bao_pq',
        'Vì Simulator chỉ hiển thị 1 dòng tối đa',
      ],
      correctIndex: 0,
      explanation:
        'Truy vấn kiểm tra cả username lẫn điều kiện status = \'ACTIVE\', nên chỉ dòng thỏa mãn cả hai mới được trả về.',
    },
  },
  {
    id: 'lab-2',
    number: 2,
    title: 'Bài 2: Mô phỏng lỗi nối chuỗi & Thoát ngữ cảnh',
    objective:
      'Quan sát cách dấu nháy đơn và từ khóa SQL làm thay đổi cấu trúc câu lệnh khi ứng dụng nối chuỗi thô.',
    theory:
      'Ở chế độ Vulnerable, ứng dụng ghép trực tiếp chuỗi bạn nhập vào giữa cặp dấu nháy `\'...\'`. Nếu chuỗi bạn nhập có dấu nháy đơn lẻ hoặc có ký tự đóng chuỗi kèm toán tử SQL, trình phân tích token sẽ diễn giải phần theo sau như mã lệnh thực thụ.',
    targetScenario: 'BALANCE_LOOKUP',
    targetMode: 'VULNERABLE',
    manualInstructions: [
      'Mở kịch bản Balance Lookup (chế độ Vulnerable).',
      'Thử bước 1: Chỉ nhập đúng một dấu nháy đơn `\'` rồi nhấn Analyze để quan sát lỗi cú pháp (Unclosed string literal).',
      'Thử bước 2: Xóa ô nhập và tự nhập chuỗi mẫu học thuật `\' OR \'1\'=\'1` rồi nhấn Analyze và Run Simulation.',
    ],
    suggestedManualExercise: "Thử tự nhập lần lượt: '  sau đó  ' OR '1'='1",
    expectedOutcome:
      'Bước 1 xuất hiện lỗi mô phỏng SQLITE_ERROR (unclosed string literal). Bước 2 hiển thị các token màu vàng/đỏ và trả về toàn bộ 6 tài khoản sandbox với mức Risk = CRITICAL.',
    causeExplanation:
      'Dấu nháy đơn đầu tiên đóng sớm chuỗi `account_code = \'\'`, biến `OR \'1\'=\'1\'` thành nhánh điều kiện mới luôn đúng cho mọi dòng.',
    checkQuestion: {
      question:
        'Ở Bước 1 (chỉ nhập một dấu nháy đơn `\'`), thông báo lỗi SQL xuất hiện cho thấy dấu hiệu của loại rủi ro nào?',
      options: [
        'Time-based Blind SQLi',
        'Error-based SQLi (ứng dụng rò rỉ thông báo lỗi cú pháp DB khi ghép chuỗi thiếu kiểm soát)',
        'Phân trang dữ liệu sai',
      ],
      correctIndex: 1,
      explanation:
        'Lỗi cú pháp do dấu nháy không cân xứng bị lộ ra ngoài là dấu hiệu điển hình cho thấy ứng dụng đang nối chuỗi SQL trực tiếp.',
    },
  },
  {
    id: 'lab-3',
    number: 3,
    title: 'Bài 3: Boolean Logic Simulation (AND vs OR & Chú thích `--`)',
    objective:
      'Phân biệt tác động của thứ tự ưu tiên toán tử SQL (`AND` trước `OR`) và ký tự chú thích (`--`).',
    theory:
      'Trong kịch bản Login Check (`WHERE username = \'<INPUT>\' AND status = \'ACTIVE\'`), SQL thực hiện phép AND trước phép OR. Nếu không có ký tự chú thích `--`, điều kiện `AND status = \'ACTIVE\'` vẫn lọc bỏ tài khoản bị khóa.',
    targetScenario: 'LOGIN_CHECK',
    targetMode: 'VULNERABLE',
    manualInstructions: [
      'Mở kịch bản Login Check ở chế độ Vulnerable.',
      'Thử tự nhập `\' OR \'1\'=\'1` rồi nhấn Run Simulation — đếm số dòng trả về và kiểm tra tài khoản `bao_pq` (LOCKED) có xuất hiện không.',
      'Tiếp theo, thử tự nhập `\' OR 1=1 --` rồi nhấn Run Simulation — quan sát phần đuôi câu truy vấn bị gạch ngang màu xám và số dòng trả về.',
    ],
    suggestedManualExercise: "So sánh: ' OR '1'='1   với   ' OR 1=1 --",
    expectedOutcome:
      'Với `\' OR \'1\'=\'1`, chỉ 5 tài khoản ACTIVE trả về (vì `AND status = ACTIVE` vẫn chạy). Với `\' OR 1=1 --`, `--` vô hiệu hóa phần đuôi nên cả 6 tài khoản (gồm `bao_pq` LOCKED) đều xuất hiện.',
    causeExplanation:
      'Token `--` biến phần `\' AND status = \'ACTIVE\'` phía sau thành comment bị SQL bỏ qua.',
    checkQuestion: {
      question:
        'Tại sao khi dùng `\' OR 1=1 --`, tài khoản có `status = LOCKED` lại xuất hiện trong kết quả?',
      options: [
        'Vì `--` biến điều kiện `AND status = \'ACTIVE\'` thành chú thích nên điều kiện đó không còn được kiểm tra',
        'Vì 1=1 tự động đổi trạng thái trong database từ LOCKED sang ACTIVE',
        'Vì chế độ Login Check không có cột status',
      ],
      correctIndex: 0,
      explanation:
        'Ký tự chú thích `--` cắt bỏ hoàn toàn điều kiện `AND status = \'ACTIVE\'` ở phía cuối câu lệnh.',
    },
  },
  {
    id: 'lab-4',
    number: 4,
    title: 'Bài 4: Database Result Simulation (UNION & Rò rỉ Dữ liệu)',
    objective:
      'Phân tích cơ chế mệnh đề UNION SELECT khi số lượng cột khớp hoặc lệch với truy vấn gốc.',
    theory:
      'Trong học thuật, khi truy vấn gốc trả về N cột và hiển thị trực tiếp ra bảng kết quả, toán tử `UNION SELECT` với đúng N cột có thể đọc chéo dữ liệu từ bảng khác trong cùng database (ví dụ đọc `mock_audit_records` từ truy vấn tìm tài khoản).',
    targetScenario: 'LOGIN_CHECK',
    targetMode: 'VULNERABLE',
    manualInstructions: [
      'Mở kịch bản Login Check (chế độ Vulnerable — truy vấn gốc có 6 cột).',
      'Thử tự nhập một mệnh đề UNION sai số cột như `\' UNION SELECT id, event_code FROM mock_audit_records --` để xem lỗi lệch cột.',
      'Sau đó thử đủ 6 cột: `\' UNION SELECT id, event_code, actor, severity, summary, created_at FROM mock_audit_records --` và nhấn Run Simulation.',
    ],
    suggestedManualExercise:
      "Thử đủ 6 cột: ' UNION SELECT id, event_code, actor, severity, summary, created_at FROM mock_audit_records --",
    expectedOutcome:
      'Lần đầu báo lỗi chênh lệch số cột (6 vs 2). Lần thứ hai, 5 bản ghi từ bảng `mock_audit_records` xuất hiện trong kết quả với mức rủi ro CRITICAL.',
    causeExplanation:
      'Do bảng truy vấn gốc có 6 cột nên UNION SELECT 6 cột hợp lệ về mặt ngữ pháp SQL và trộn dữ liệu bảng audit vào kết quả trả về.',
    checkQuestion: {
      question:
        'Trong bài thực hành trên, lý do mệnh đề UNION bị từ chối ở lần thử đầu tiên là gì?',
      options: [
        'Không có bảng mock_audit_records',
        'Số lượng cột ở câu SELECT sau UNION (2 cột) không khớp với truy vấn gốc (6 cột)',
        'Dữ liệu trong bảng quá dài',
      ],
      correctIndex: 1,
      explanation:
        'SQL yêu cầu các nhánh của UNION phải có số lượng cột bằng nhau.',
    },
  },
  {
    id: 'lab-5',
    number: 5,
    title: 'Bài 5: Data Modification Simulation & Reset Sandbox',
    objective:
      'Quan sát tác động nghiêm trọng khi câu lệnh ghi (UPDATE) bị nối chuỗi và cách khôi phục Sandbox an toàn.',
    theory:
      'Khác với SELECT chỉ gây lộ dữ liệu, lỗ hổng nối chuỗi trong UPDATE hoặc DELETE có thể làm sai lệch dữ liệu hàng loạt. Lab cung cấp khung Diff Trước/Sau và nút Reset để bạn quan sát an toàn trên sandbox.',
    targetScenario: 'DEMO_RECORD_UPDATE',
    targetMode: 'VULNERABLE',
    manualInstructions: [
      'Mở kịch bản Demo Record Update ở chế độ Vulnerable.',
      'Tự nhập `\' OR \'1\'=\'1` vào ô Input và nhấn Run Simulation.',
      'Quan sát khung Diff Trước / Sau ở Khu vực C, kiểm tra Database Explorer (bảng mock_accounts), rồi nhấn nút Reset Demo Lab Data ở thanh trên hoặc mục Activity Logs để khôi phục.',
    ],
    suggestedManualExercise: "Thử tự nhập: ' OR '1'='1",
    expectedOutcome:
      'Khung Diff ghi nhận toàn bộ 6 tài khoản sandbox chuyển trạng thái sang LOCKED. Sau khi nhấn Reset, mọi tài khoản sandbox trở lại trạng thái ban đầu (còn tài khoản ngân hàng của bạn vẫn giữ nguyên).',
    causeExplanation:
      'Mệnh đề WHERE trong câu UPDATE bị mở rộng thành luôn đúng, khiến lệnh khóa tài khoản áp dụng trên mọi bản ghi trong bảng sandbox.',
    checkQuestion: {
      question:
        'Khi nhấn nút Reset Demo Lab Data sau bài thực hành này, dữ liệu nào bị đặt lại?',
      options: [
        'Xóa toàn bộ người dùng đã đăng ký trong hệ thống NovaTrust Bank',
        'Chỉ khôi phục 3 bảng dữ liệu giả lập của Lab Sandbox về mặc định, tài khoản và ví ngân hàng vẫn nguyên vẹn',
        'Đặt lại số dư ví ngân hàng về 0',
      ],
      correctIndex: 1,
      explanation:
        'Dữ liệu ngân hàng (users, wallets, transactions) và dữ liệu Lab Sandbox được tách biệt hoàn toàn.',
    },
  },
  {
    id: 'lab-6',
    number: 6,
    title: 'Bài 6: Phòng chống SQL Injection với Prepared Statements',
    objective:
      'Kiểm chứng cơ chế bảo vệ triệt để khi chuyển sang chế độ Secure (Prepared Statements) với cùng dữ liệu thử nghiệm.',
    theory:
      'Prepared Statement biên dịch khung câu lệnh SQL với placeholder `?` cố định. Dữ liệu đầu vào được bind vào tham số tách biệt, khiến mọi ký tự đặc biệt mất hoàn toàn khả năng điều khiển cú pháp.',
    targetScenario: 'LOGIN_CHECK',
    targetMode: 'SECURE',
    manualInstructions: [
      'Mở kịch bản Login Check ở chế độ Secure (Prepared Statements).',
      'Tự nhập lại chính chuỗi đã từng vượt bộ lọc ở Bài 3: `\' OR 1=1 --`.',
      'Nhấn Analyze và Run Simulation — quan sát vùng Tham số được Bind (`?`) ở Khu vực B và kết quả ở Khu vực C.',
    ],
    suggestedManualExercise: "Nhập lại chính chuỗi: ' OR 1=1 --",
    expectedOutcome:
      'Truy vấn giữ nguyên cấu trúc với placeholder `?`, Risk Level = SAFE, 0 bản ghi khớp (vì không có tài khoản nào tên là `\' OR 1=1 --`).',
    causeExplanation:
      'SQL Engine tìm đúng người dùng có username trùng khớp từng ký tự với chuỗi văn bản `\' OR 1=1 --`, không diễn giải `OR` hay `--` thành lệnh.',
    checkQuestion: {
      question:
        'Trong chế độ Secure, chuỗi `\' OR 1=1 --` được hệ quản trị cơ sở dữ liệu xử lý như thế nào?',
      options: [
        'Bị xóa bỏ tự động trước khi truy vấn',
        'Được xử lý như một giá trị chuỗi văn bản thuần túy gắn vào vị trí placeholder `?`',
        'Chạy xong rồi mới kiểm tra lỗi',
      ],
      correctIndex: 1,
      explanation:
        'Prepared Statement xem toàn bộ giá trị truyền qua `?` là dữ liệu literal, không bao giờ phân tích cú pháp SQL.',
    },
  },
];
