export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface ChapterData {
  id: 'ch-1' | 'ch-2' | 'ch-3' | 'ch-4' | 'ch-5';
  number: number;
  title: string;
  subtitle: string;
  readTime: string;
  sections: Array<{
    heading: string;
    body: string[];
    highlight?: string;
  }>;
  beforeAfter: {
    beforeTitle: string;
    beforeCode: string;
    afterTitle: string;
    afterCode: string;
    takeaway: string;
  };
  quiz: QuizQuestion[];
}

export const CHAPTERS: ChapterData[] = [
  {
    id: 'ch-1',
    number: 1,
    title: 'SQL Injection là gì?',
    subtitle:
      'Hiểu bản chất giao tiếp giữa ứng dụng Web, câu truy vấn SQL và cơ sở dữ liệu.',
    readTime: '6 phút đọc',
    sections: [
      {
        heading: '1.1. Vai trò của SQL trong ứng dụng ngân hàng',
        body: [
          'Mọi ứng dụng web hiện đại như hệ thống ngân hàng đều cần lưu trữ thông tin khách hàng, số dư ví và lịch sử giao dịch trong cơ sở dữ liệu quan hệ (như SQLite, PostgreSQL hoặc MySQL). Ngôn ngữ chuẩn để ứng dụng trao đổi với cơ sở dữ liệu là SQL (Structured Query Language).',
          'Khi bạn đăng nhập, tìm kiếm sao kê hoặc kiểm tra số dư, máy chủ Backend đóng vai trò trung gian: tiếp nhận dữ liệu từ người dùng, đưa vào câu truy vấn SQL, gửi xuống Database Engine thực thi và trả kết quả về trình duyệt.',
        ],
      },
      {
        heading: '1.2. SQL Injection (SQLi) xảy ra vì sao?',
        body: [
          'SQL Injection xảy ra khi ứng dụng gộp trực tiếp dữ liệu đầu vào chưa kiểm soát của người dùng vào chuỗi câu lệnh SQL (String Concatenation). Lúc này, Database Engine không còn phân biệt được đâu là mã lệnh SQL của lập trình viên và đâu là dữ liệu thuần túy của người dùng.',
          'Nếu người dùng nhập các ký tự mang ý nghĩa cú pháp SQL (như dấu nháy đơn, toán tử logic OR/AND, hoặc dấu chú thích), phần dữ liệu đó bị diễn giải thành cấu trúc điều khiển mới, làm sai lệch hành vi ban đầu của truy vấn.',
        ],
        highlight:
          'Cốt lõi của SQLi không phải là "lỗi của database", mà là lỗi lập trình viên trộn lẫn ranh giới giữa CODE (mã lệnh SQL) và DATA (dữ liệu đầu vào).',
      },
    ],
    beforeAfter: {
      beforeTitle: 'Ứng dụng nối chuỗi (Dễ bị lỗi)',
      beforeCode:
        "const query = `SELECT * FROM mock_accounts WHERE username = '${input}'`;",
      afterTitle: 'Ứng dụng tách tham số (An toàn)',
      afterCode:
        'const stmt = db.prepare("SELECT * FROM mock_accounts WHERE username = ?");\nconst rows = stmt.all(input);',
      takeaway:
        'Trong cách nối chuỗi, nội dung của biến `input` trở thành một phần của văn bản câu lệnh SQL trước khi trình phân tích biên dịch.',
    },
    quiz: [
      {
        id: 'ch1-q1',
        question: 'Nguyên nhân gốc rễ tạo ra lỗ hổng SQL Injection là gì?',
        options: [
          'Database SQLite quá cũ không có mật khẩu',
          'Ứng dụng nối trực tiếp dữ liệu người dùng vào chuỗi câu lệnh SQL làm mờ ranh giới Code và Data',
          'Giao diện HTML sử dụng thẻ input kiểu text',
          'Người dùng đặt mật khẩu quá ngắn',
        ],
        correctIndex: 1,
        explanation:
          'SQLi xuất phát từ việc trộn lẫn dữ liệu người dùng vào cấu trúc mã lệnh SQL thông qua nối chuỗi.',
      },
      {
        id: 'ch1-q2',
        question: 'Việc ẩn nút mở menu hoặc đổi tên URL API có ngăn chặn được SQL Injection không?',
        options: [
          'Có, vì không ai nhìn thấy nút bấm',
          'Có, đó là biện pháp bảo mật mạnh nhất',
          'Không, ẩn giao diện chỉ là bố trí UX (Security through Obscurity), không sửa được truy vấn nối chuỗi',
          'Chỉ cần ẩn trên máy tính, điện thoại không bị ảnh hưởng',
        ],
        correctIndex: 2,
        explanation:
          'Bảo mật thực chất phải xử lý ở tầng truy vấn (Parameterized Queries) và phân quyền máy chủ, không dựa vào việc giấu giao diện.',
      },
    ],
  },
  {
    id: 'ch-2',
    number: 2,
    title: 'Cấu trúc truy vấn SQL & Logic Boolean',
    subtitle:
      'Nắm vững SELECT, FROM, WHERE, INSERT, UPDATE, DELETE và thứ tự ưu tiên AND/OR.',
    readTime: '8 phút đọc',
    sections: [
      {
        heading: '2.1. Các nhóm câu lệnh SQL cốt lõi',
        body: [
          'Đọc dữ liệu (SELECT ... FROM ... WHERE ...): Lấy danh sách cột từ bảng thỏa mãn điều kiện lọc. Đây là câu lệnh phổ biến nhất ở các chức năng đăng nhập, tìm kiếm và tra cứu số dư.',
          'Ghi và thay đổi dữ liệu (INSERT INTO, UPDATE ... SET ... WHERE ..., DELETE FROM ... WHERE ...): Nếu thiếu hoặc bị phá vỡ mệnh đề WHERE trong UPDATE/DELETE, thao tác sẽ ảnh hưởng trên toàn bộ bảng thay vì một bản ghi duy nhất.',
        ],
      },
      {
        heading: '2.2. Cách mệnh đề WHERE đánh giá điều kiện Boolean',
        body: [
          'Với mỗi dòng dữ liệu trong bảng, Database sẽ tính giá trị của biểu thức sau từ khóa WHERE thành ĐÚNG (TRUE) hoặc SAI (FALSE). Chỉ những dòng cho kết quả TRUE mới được chọn hoặc cập nhật.',
          'Đặc biệt lưu ý thứ tự ưu tiên toán tử: trong SQL, phép AND có độ ưu tiên CAO HƠN phép OR. Ví dụ: `A OR B AND C` được hiểu là `A OR (B AND C)`. Ngoài ra, ký tự `--` báo hiệu chú thích một dòng, khiến mọi điều kiện nằm phía sau nó bị bỏ qua hoàn toàn.',
        ],
        highlight:
          'Hiểu rõ độ ưu tiên `AND > OR` và ký tự chú thích `--` giúp bạn giải thích chính xác vì sao một số biểu thức chỉ trả về bản ghi ACTIVE trong khi số khác trả về cả bản ghi LOCKED.',
      },
    ],
    beforeAfter: {
      beforeTitle: 'Không có chú thích (AND giữ nguyên hiệu lực)',
      beforeCode:
        "WHERE (username = '') OR ('1'='1' AND status = 'ACTIVE')",
      afterTitle: 'Có ký tự chú thích -- (Loại bỏ phần đuôi)',
      afterCode:
        "WHERE username = '' OR 1=1 -- ' AND status = 'ACTIVE'",
      takeaway:
        'Ở trường hợp đầu, dòng LOCKED vẫn bị loại vì `status = ACTIVE` là FALSE. Ở trường hợp hai, `--` vô hiệu hóa `AND status = ACTIVE` nên cả dòng LOCKED cũng khớp.',
    },
    quiz: [
      {
        id: 'ch2-q1',
        question: 'Trong SQL chuẩn, toán tử nào có độ ưu tiên cao hơn khi không có dấu ngoặc đơn?',
        options: [
          'OR ưu tiên hơn AND',
          'AND ưu tiên hơn OR',
          'Cả hai ưu tiên bằng nhau từ phải sang trái',
          'Tùy thuộc vào tên cột',
        ],
        correctIndex: 1,
        explanation: 'Trong SQL, AND liên kết chặt hơn OR giống phép nhân ưu tiên hơn phép cộng.',
      },
      {
        id: 'ch2-q2',
        question: 'Điều gì xảy ra nếu câu lệnh UPDATE mất tác dụng bộ lọc WHERE?',
        options: [
          'Hệ thống chỉ cập nhật dòng đầu tiên',
          'Hệ thống từ chối chạy vì thiếu WHERE',
          'Mọi dòng trong bảng đều thỏa điều kiện và bị cập nhật hàng loạt',
          'Không dòng nào bị thay đổi',
        ],
        correctIndex: 2,
        explanation:
          'Khi mệnh đề WHERE luôn đúng hoặc bị bỏ qua, UPDATE/DELETE tác động lên toàn bộ các dòng trong bảng.',
      },
    ],
  },
  {
    id: 'ch-3',
    number: 3,
    title: 'Cơ chế hoạt động của SQL Injection',
    subtitle:
      'Quan sát quá trình chuỗi nhập liệu thoát khỏi ngữ cảnh dữ liệu và biến đổi cây cú pháp AST.',
    readTime: '8 phút đọc',
    sections: [
      {
        heading: '3.1. Ba giai đoạn thực thi một truy vấn SQL',
        body: [
          'Khi Database nhận một chuỗi SQL hoàn chỉnh, nó thực hiện 3 bước: (1) Lexical Analysis (tách token), (2) Parsing (dựng cây cú pháp AST), và (3) Query Execution (lập kế hoạch và chạy).',
          'Nếu lập trình viên ghép biến đầu vào trước Bước 1, mọi ký tự trong biến đó tham gia trực tiếp vào quá trình tách token và dựng cây cú pháp AST!',
        ],
      },
      {
        heading: '3.2. Sự khác biệt giữa Dữ liệu và Mã lệnh',
        body: [
          'Trong câu lệnh `WHERE username = \'...\'`, cặp dấu nháy đơn đóng vai trò hàng rào bảo vệ ngữ cảnh dữ liệu. Khi đầu vào chứa dấu nháy đơn `\'`, hàng rào này bị đóng sớm.',
          'Mọi từ khóa viết tiếp sau dấu nháy đó (như `OR`, `UNION`, `--`) nằm ngoài cặp nháy nên trình phân tích SQL xem chúng là mã lệnh thực thụ, làm thay đổi cấu trúc cây cú pháp ban đầu.',
        ],
        highlight:
          'Phòng chống SQLi hiệu quả nhất là dùng Prepared Statements: Database dựng cây AST (Bước 2) TRƯỚC khi gắn tham số (Bước 3), nên dữ liệu không bao giờ chạm tới trình phân tích cú pháp.',
      },
    ],
    beforeAfter: {
      beforeTitle: 'Chuỗi SQL dự kiến (1 điều kiện)',
      beforeCode: "SELECT * FROM mock_accounts WHERE account_code = 'LAB-1001'",
      afterTitle: 'Cây cú pháp bị biến đổi sau nối chuỗi',
      afterCode:
        "SELECT * FROM mock_accounts WHERE account_code = '' OR '1'='1'",
      takeaway:
        'So sánh ở chế độ Query Visualization giúp thấy rõ dấu nháy `\'` chuyển màu thành Delimiter và `OR \'1\'=\'1\'` chuyển thành Logic/Condition token.',
    },
    quiz: [
      {
        id: 'ch3-q1',
        question: 'Vì sao Prepared Statement miễn nhiễm với ký tự nháy đơn `\'` trong input?',
        options: [
          'Vì nó xóa bỏ mọi dấu nháy đơn trước khi chạy',
          'Vì cây cú pháp SQL được biên dịch cố định với placeholder `?` trước khi bind giá trị dữ liệu',
          'Vì nó mã hóa dữ liệu bằng Base64',
          'Vì nó chỉ chạy trên bảng có ít dòng',
        ],
        correctIndex: 1,
        explanation:
          'Prepared Statement biên dịch trước AST với `?`, nên giá trị truyền vào luôn là literal data, không thể sinh ra node cú pháp mới.',
      },
      {
        id: 'ch3-q2',
        question: 'Trong chuỗi `WHERE user = \'abc\'`, dấu nháy đơn trong input đóng vai trò gì ở chế độ Vulnerable?',
        options: [
          'Tăng tốc độ tìm kiếm',
          'Thoát khỏi ngữ cảnh hằng chuỗi để phần theo sau được hiểu như từ khóa SQL',
          'Tự động sửa lỗi chính tả',
          'Mã hóa chuỗi thành số nguyên',
        ],
        correctIndex: 1,
        explanation: 'Dấu nháy đơn chưa escape đóng sớm hằng chuỗi dữ liệu, mở đường cho các token SQL phía sau.',
      },
    ],
  },
  {
    id: 'ch-4',
    number: 4,
    title: 'Các nhóm lỗ hổng SQL Injection phổ biến',
    subtitle:
      'Phân loại cơ chế, dấu hiệu nhận biết và tác động của 6 nhóm SQLi trong nghiên cứu phòng thủ.',
    readTime: '10 phút đọc',
    sections: [
      {
        heading: '4.1. In-band & Logic-based SQLi (Phản hồi trực tiếp)',
        body: [
          'Authentication-related & Boolean-based SQLi: Làm sai lệch nhánh điều kiện Đúng/Sai trong đăng nhập hoặc bộ lọc dữ liệu, dẫn tới bỏ qua kiểm tra danh tính hoặc trả về nhiều bản ghi ngoài ý muốn.',
          'Error-based SQLi: Lợi dụng việc ứng dụng hiển thị nguyên văn thông báo lỗi cú pháp SQL ra giao diện để thu thập thông tin về tên bảng, tên cột hoặc loại hệ quản trị cơ sở dữ liệu.',
          'UNION-based SQLi: Khi số lượng cột khớp nhau, toán tử UNION SELECT có thể ghép kết quả từ một bảng khác (ví dụ bảng nhật ký audit) vào cùng luồng hiển thị của bảng hiện tại.',
        ],
      },
      {
        heading: '4.2. Blind & Second-Order SQLi (Gián tiếp)',
        body: [
          'Time-based Blind SQLi: Khi ứng dụng không trả dữ liệu lẫn thông báo lỗi, biểu thức điều kiện kết hợp hàm trễ thời gian (trên các DB hỗ trợ như SLEEP/WAITFOR) giúp suy luận từng bit thông tin qua độ trễ phản hồi.',
          'Second-Order SQLi: Dữ liệu chứa ký tự đặc biệt được lưu hợp lệ vào DB ở bước 1 (qua Prepared Statement), nhưng ở bước 2 một tính năng khác (ví dụ báo cáo định kỳ) lại đọc dữ liệu đó từ DB ra và nối chuỗi SQL thô!',
        ],
        highlight:
          'Cảnh giác Second-Order SQLi: Đừng bao giờ tin tưởng dữ liệu "đã nằm sẵn trong DB" để nối chuỗi SQL ở các module khác — hãy luôn dùng Parameterized Query ở MỌI truy vấn.',
      },
    ],
    beforeAfter: {
      beforeTitle: 'Rò rỉ lỗi SQL thô (Error-based Risk)',
      beforeCode:
        'res.status(500).json({ error: err.message }); // Lộ "no such column: ..."',
      afterTitle: 'Xử lý lỗi an toàn (Safe Error Handling)',
      afterCode:
        'logger.error(err); // Ghi log nội bộ\nres.status(500).json({ error: "Đã xảy ra lỗi hệ thống." });',
      takeaway:
        'Ẩn thông báo lỗi nội bộ giúp cắt đứt kênh phản hồi Error-based, đồng thời log nội bộ giúp đội ngũ bảo mật phát hiện bất thường.',
    },
    quiz: [
      {
        id: 'ch4-q1',
        question: 'Điều kiện tiên quyết để mệnh đề UNION SELECT hoạt động hợp lệ trong SQL là gì?',
        options: [
          'Hai bảng phải có cùng tên',
          'Số lượng cột ở câu SELECT bên trái và bên phải UNION phải bằng nhau (và tương thích kiểu)',
          'Bảng thứ hai chỉ được có 1 dòng',
          'Phải sử dụng toán tử LIKE',
        ],
        correctIndex: 1,
        explanation:
          'SQL yêu cầu số lượng cột trong hai truy vấn ghép bởi UNION phải khớp nhau chính xác.',
      },
      {
        id: 'ch4-q2',
        question: 'Vì sao Second-Order SQLi vẫn có thể xảy ra dù bước đăng ký tài khoản đã dùng Prepared Statement?',
        options: [
          'Do trình duyệt tự sửa dữ liệu',
          'Do một chức năng khác đọc giá trị đã lưu trong DB ra và lại dùng phép nối chuỗi SQL ở lần truy vấn sau',
          'Do bcrypt bị giải mã ngược',
          'Do SQLite không hỗ trợ khóa ngoại',
        ],
        correctIndex: 1,
        explanation:
          'Second-Order SQLi xảy ra khi dữ liệu được lưu an toàn trước đó nhưng lại được dùng bằng cách nối chuỗi ở bước xử lý phía sau.',
      },
    ],
  },
  {
    id: 'ch-5',
    number: 5,
    title: 'Phòng chống SQL Injection Toàn diện (OWASP)',
    subtitle:
      'Áp dụng phòng thủ đa tầng: Prepared Statements, Zod Validation, Least Privilege và ORM an toàn.',
    readTime: '9 phút đọc',
    sections: [
      {
        heading: '5.1. Prepared Statements & Parameterized Queries (Bắt buộc)',
        body: [
          'Đây là tuyến phòng thủ số 1 theo khuyến nghị của OWASP. Dù dùng `better-sqlite3`, `pg`, `mysql2` hay ORM (Prisma, Drizzle, TypeORM), hãy luôn tách câu lệnh SQL khỏi tham số thông qua placeholder (`?`, `$1`, `:name`).',
          'Đối với những thành phần không thể tham số hóa bằng `?` như tên cột trong `ORDER BY` hoặc tên bảng, tuyệt đối không nhận trực tiếp chuỗi từ client — hãy ánh xạ qua danh sách cho phép cố định (Allowlist Map).',
        ],
      },
      {
        heading: '5.2. Phòng thủ đa tầng (Defense in Depth)',
        body: [
          'Input Validation (Allowlist với Zod): Kiểm tra chặt chẽ kiểu dữ liệu, độ dài, định dạng (`accountNumber`, `amount` là số nguyên dương, enum trạng thái). Lưu ý: Validation bổ trợ chứ không thay thế Prepared Statements.',
          'Least Privilege & Error Handling: Tài khoản DB của ứng dụng chỉ nên có quyền đọc/ghi cần thiết trên các bảng nghiệp vụ; tuyệt đối ẩn chi tiết lỗi SQL khỏi phản hồi người dùng và ghi nhật ký giám sát bất thường.',
        ],
        highlight:
          'Quy tắc vàng: Không bao giờ dùng phương thức `db.exec()` hay `$queryRawUnsafe()` với chuỗi chứa biến người dùng.',
      },
    ],
    beforeAfter: {
      beforeTitle: 'Sắp xếp cột động nối chuỗi (Nguy hiểm)',
      beforeCode:
        'const sql = `SELECT * FROM transactions ORDER BY ${req.query.sort} DESC`;',
      afterTitle: 'Ánh xạ qua Allowlist + Parameterized Filter',
      afterCode:
        'const SORT_MAP = { date: "created_at", amount: "amount" } as const;\nconst col = SORT_MAP[sortKey] ?? "created_at";\ndb.prepare(`SELECT * FROM transactions WHERE wallet_id = ? ORDER BY ${col} DESC`).all(walletId);',
      takeaway:
        'Kết hợp Allowlist cho định danh cấu trúc và Placeholder `?` cho giá trị dữ liệu tạo thành hàng rào bảo vệ kín kẽ.',
    },
    quiz: [
      {
        id: 'ch5-q1',
        question: 'Biện pháp nào sau đây giải quyết TRIỆT ĐỂ lỗ hổng SQL Injection ở tầng truy vấn?',
        options: [
          'Thay thế từ khóa "SELECT" bằng chuỗi rỗng ở frontend',
          'Sử dụng Prepared Statements / Parameterized Queries nhất quán trên backend',
          'Ẩn các nút quản trị khỏi menu điều hướng',
          'Chỉ cho phép nhập tối đa 50 ký tự',
        ],
        correctIndex: 1,
        explanation:
          'Chỉ Prepared Statements / Parameterized Queries mới tách biệt hoàn toàn cấu trúc SQL khỏi dữ liệu đầu vào.',
      },
      {
        id: 'ch5-q2',
        question: 'Với tham số sắp xếp động `ORDER BY <column>`, cách phòng chống đúng chuẩn là gì?',
        options: [
          'Truyền tên cột qua placeholder `?` (SQLite sẽ hiểu thành hằng chuỗi, không sắp xếp đúng)',
          'Ánh xạ giá trị đầu vào qua một bảng Allowlist các tên cột hợp lệ định nghĩa sẵn',
          'Chỉ xóa dấu chấm phẩy `;`',
          'Không cần kiểm tra vì ORDER BY đứng cuối câu lệnh',
        ],
        correctIndex: 1,
        explanation:
          'Placeholder `?` chỉ bind giá trị literal chứ không bind tên cột/bảng; do đó tên cột động phải kiểm soát bằng Allowlist.',
      },
    ],
  },
];
