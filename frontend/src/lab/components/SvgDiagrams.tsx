import { useState } from 'react';
import {
  AnimatedDataPath,
  CRIMSON_COLORS,
  PIXEL_FONT_MONO,
  PIXEL_FONT_TITLE,
  PIXEL_FONT_UI,
  PixelAlertIcon,
  PixelBrowserIcon,
  PixelCanvas,
  PixelDatabaseIcon,
  PixelHourglassIcon,
  PixelKeyIcon,
  PixelLockIcon,
  PixelNodeBox,
  PixelServerIcon,
  PixelShieldIcon,
  PixelTableIcon,
} from './PixelSvgPrimitives';

/* ============================================================================
 * 1. ARCHITECTURE FLOW DIAGRAM (Client -> Web App -> SQL Query -> Sandbox DB)
 * ============================================================================ */

type ArchNodeId = 'browser' | 'app' | 'query' | 'db' | null;

export function ArchitectureFlowDiagram() {
  const [flowMode, setFlowMode] = useState<'SECURE' | 'VULNERABLE'>('SECURE');
  const [hoveredNode, setHoveredNode] = useState<ArchNodeId>(null);

  const isSecure = flowMode === 'SECURE';
  const queryColor = isSecure
    ? CRIMSON_COLORS.safeEmerald
    : CRIMSON_COLORS.alertRed;
  const responseColor = isSecure
    ? CRIMSON_COLORS.safeMint
    : CRIMSON_COLORS.alertRed;

  const isDimmedNode = (id: Exclude<ArchNodeId, null>) =>
    hoveredNode !== null && hoveredNode !== id;

  const isDimmedConduit = (nodes: Array<Exclude<ArchNodeId, null>>) =>
    hoveredNode !== null && !nodes.includes(hoveredNode);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="inline-flex items-center gap-1.5 bg-[#0D0608] p-1 rounded-xl border border-[#7F1D1D]">
          <button
            type="button"
            onClick={() => setFlowMode('SECURE')}
            className={`px-3 py-1.5 rounded-lg font-mono text-[11px] font-semibold transition-colors ${
              isSecure
                ? 'bg-emerald-600/90 text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Luồng An toàn (Prepared ?)
          </button>
          <button
            type="button"
            onClick={() => setFlowMode('VULNERABLE')}
            className={`px-3 py-1.5 rounded-lg font-mono text-[11px] font-semibold transition-colors ${
              !isSecure
                ? 'bg-rose-600/90 text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Luồng Lỗi (Nối chuỗi +)
          </button>
        </div>

        <span className="text-[11px] font-mono text-[#C4A1A6]">
          Di chuột vào từng trạm để theo dõi tuyến Request &amp; Response
        </span>
      </div>

      <PixelCanvas
        viewBox="0 0 920 275"
        ariaLabel="Sơ đồ luồng Client - App - Query - Database phong cách Pixel Đỏ"
      >
        {/* Top Retro Terminal Header */}
        <rect
          x="16"
          y="12"
          width="888"
          height="26"
          fill="#160A0D"
          stroke="#7F1D1D"
          strokeWidth="1.5"
          shapeRendering="crispEdges"
        />
        <rect x="24" y="21" width="6" height="8" fill={queryColor} className="pixel-led-blink" shapeRendering="crispEdges" />
        <text
          x="38"
          y="29"
          fill={CRIMSON_COLORS.textPrimary}
          fontSize="11"
          fontWeight="700"
          fontFamily={PIXEL_FONT_TITLE}
        >
          {isSecure
            ? 'SYS.FLOW // CHẾ ĐỘ AN TOÀN: PREPARED STATEMENT TÁCH RỜI CODE & DATA'
            : 'SYS.FLOW // CẢNH BÁO: NỐI CHUỖI LÀM BIẾN ĐỔI CẤU TRÚC CÂU LỆNH SQL'}
        </text>

        {/* Legend badges inside header */}
        <g fontFamily={PIXEL_FONT_MONO} fontSize="10">
          <rect x="615" y="21" width="7" height="7" fill={CRIMSON_COLORS.gold} shapeRendering="crispEdges" />
          <text x="627" y="28" fill={CRIMSON_COLORS.textSecondary}>SQL Template</text>
          <rect x="716" y="21" width="7" height="7" fill={CRIMSON_COLORS.safeEmerald} shapeRendering="crispEdges" />
          <text x="728" y="28" fill={CRIMSON_COLORS.textSecondary}>An toàn</text>
          <rect x="790" y="21" width="7" height="7" fill={CRIMSON_COLORS.alertRed} shapeRendering="crispEdges" />
          <text x="802" y="28" fill={CRIMSON_COLORS.textSecondary}>Nguy hiểm</text>
        </g>

        {/* Node 1: Client Browser */}
        <PixelNodeBox
          x={24}
          y={58}
          width={180}
          height={102}
          borderColor={CRIMSON_COLORS.borderRed}
          ledColor={CRIMSON_COLORS.gold}
          dimmed={isDimmedNode('browser')}
          highlighted={hoveredNode === 'browser'}
          onMouseEnter={() => setHoveredNode('browser')}
          onMouseLeave={() => setHoveredNode(null)}
        >
          <PixelBrowserIcon x={36} y={70} size={18} />
          <text
            x="62"
            y="84"
            fill={CRIMSON_COLORS.gold}
            fontSize="11"
            fontWeight="700"
            fontFamily={PIXEL_FONT_MONO}
          >
            1. CLIENT UI
          </text>
          <text
            x="114"
            y="108"
            textAnchor="middle"
            fill={CRIMSON_COLORS.textPrimary}
            fontSize="12.5"
            fontWeight="700"
            fontFamily={PIXEL_FONT_UI}
          >
            Trình duyệt / Form
          </text>
          <rect x="36" y="122" width="156" height="24" fill="#0D0608" stroke="#450A0A" strokeWidth="1" shapeRendering="crispEdges" />
          <text
            x="114"
            y="138"
            textAnchor="middle"
            fill={isSecure ? CRIMSON_COLORS.safeMint : '#FDA4AF'}
            fontSize="10.5"
            fontFamily={PIXEL_FONT_MONO}
          >
            {isSecure ? 'Input: "demo01"' : "Input: \"' OR 1=1 --\""}
          </text>
        </PixelNodeBox>

        {/* Node 2: Web Application */}
        <PixelNodeBox
          x={256}
          y={58}
          width={186}
          height={102}
          borderColor={CRIMSON_COLORS.borderRed}
          ledColor={CRIMSON_COLORS.safeEmerald}
          dimmed={isDimmedNode('app')}
          highlighted={hoveredNode === 'app'}
          onMouseEnter={() => setHoveredNode('app')}
          onMouseLeave={() => setHoveredNode(null)}
        >
          <PixelServerIcon x={268} y={70} size={18} ledColor={CRIMSON_COLORS.safeEmerald} />
          <text
            x="294"
            y="84"
            fill={CRIMSON_COLORS.fkCoral}
            fontSize="11"
            fontWeight="700"
            fontFamily={PIXEL_FONT_MONO}
          >
            2. BACKEND APP
          </text>
          <text
            x="349"
            y="108"
            textAnchor="middle"
            fill={CRIMSON_COLORS.textPrimary}
            fontSize="12.5"
            fontWeight="700"
            fontFamily={PIXEL_FONT_UI}
          >
            API + Zod Validation
          </text>
          <rect x="268" y="122" width="162" height="24" fill="#0D0608" stroke="#450A0A" strokeWidth="1" shapeRendering="crispEdges" />
          <text
            x="349"
            y="138"
            textAnchor="middle"
            fill={CRIMSON_COLORS.textSecondary}
            fontSize="10.5"
            fontFamily={PIXEL_FONT_UI}
          >
            Kiểm tra kiểu &amp; chuyển tiếp
          </text>
        </PixelNodeBox>

        {/* Node 3: Query Layer */}
        <PixelNodeBox
          x={494}
          y={58}
          width={194}
          height={102}
          borderColor={queryColor}
          fill={isSecure ? '#081C15' : '#24090E'}
          ledColor={queryColor}
          dimmed={isDimmedNode('query')}
          highlighted={hoveredNode === 'query'}
          onMouseEnter={() => setHoveredNode('query')}
          onMouseLeave={() => setHoveredNode(null)}
        >
          {isSecure ? (
            <PixelShieldIcon x={506} y={70} size={18} color={CRIMSON_COLORS.safeEmerald} />
          ) : (
            <PixelAlertIcon x={506} y={70} size={16} />
          )}
          <text
            x="532"
            y="84"
            fill={queryColor}
            fontSize="11"
            fontWeight="700"
            fontFamily={PIXEL_FONT_MONO}
          >
            {isSecure ? '3. PREPARED (?)' : '3. CONCAT (+)'}
          </text>
          <text
            x="591"
            y="108"
            textAnchor="middle"
            fill={CRIMSON_COLORS.textPrimary}
            fontSize="12"
            fontWeight="700"
            fontFamily={PIXEL_FONT_UI}
          >
            {isSecure ? 'Trình tạo truy vấn An toàn' : 'Nối chuỗi SQL trực tiếp'}
          </text>
          <rect
            x="506"
            y="122"
            width="170"
            height="24"
            fill="#0D0608"
            stroke={isSecure ? '#065F46' : '#7F1D1D'}
            strokeWidth="1"
            shapeRendering="crispEdges"
          />
          <text
            x="591"
            y="138"
            textAnchor="middle"
            fill={isSecure ? CRIMSON_COLORS.safeMint : '#FDA4AF'}
            fontSize="10"
            fontFamily={PIXEL_FONT_MONO}
          >
            {isSecure ? 'WHERE user = ? [Literal]' : "WHERE user = '' OR 1=1"}
          </text>
        </PixelNodeBox>

        {/* Node 4: Database Sandbox */}
        <PixelNodeBox
          x={740}
          y={58}
          width={156}
          height={102}
          borderColor={CRIMSON_COLORS.gold}
          ledColor={CRIMSON_COLORS.gold}
          ledSlow
          dimmed={isDimmedNode('db')}
          highlighted={hoveredNode === 'db'}
          onMouseEnter={() => setHoveredNode('db')}
          onMouseLeave={() => setHoveredNode(null)}
        >
          <PixelDatabaseIcon x={752} y={70} size={18} color={CRIMSON_COLORS.gold} />
          <text
            x="778"
            y="84"
            fill={CRIMSON_COLORS.gold}
            fontSize="11"
            fontWeight="700"
            fontFamily={PIXEL_FONT_MONO}
          >
            4. SANDBOX DB
          </text>
          <text
            x="818"
            y="108"
            textAnchor="middle"
            fill={CRIMSON_COLORS.textPrimary}
            fontSize="12.5"
            fontWeight="700"
            fontFamily={PIXEL_FONT_UI}
          >
            SQL Engine
          </text>
          <rect x="752" y="122" width="132" height="24" fill="#0D0608" stroke="#78350F" strokeWidth="1" shapeRendering="crispEdges" />
          <text
            x="818"
            y="138"
            textAnchor="middle"
            fill={isSecure ? CRIMSON_COLORS.safeMint : '#FDA4AF'}
            fontSize="10.5"
            fontFamily={PIXEL_FONT_UI}
          >
            {isSecure ? 'Thực thi AST cố định' : 'Trả sai toàn bộ bảng'}
          </text>
        </PixelNodeBox>

        {/* Forward Request Conduits (Orthogonal 90deg) */}
        <AnimatedDataPath
          d="M 204 109 H 254"
          color={isSecure ? CRIMSON_COLORS.gold : CRIMSON_COLORS.alertRed}
          packetColor={isSecure ? CRIMSON_COLORS.gold : CRIMSON_COLORS.alertRed}
          durationSec={1.6}
          dimmed={isDimmedConduit(['browser', 'app'])}
          highlighted={hoveredNode === 'browser' || hoveredNode === 'app'}
          arrowEnd={{ x: 254, y: 109, direction: 'right' }}
        />

        <AnimatedDataPath
          d="M 442 109 H 492"
          color={isSecure ? CRIMSON_COLORS.safeEmerald : CRIMSON_COLORS.alertRed}
          packetColor={isSecure ? CRIMSON_COLORS.safeEmerald : CRIMSON_COLORS.alertRed}
          secondaryPacketColor={CRIMSON_COLORS.gold}
          durationSec={1.6}
          delaySec={0.2}
          dimmed={isDimmedConduit(['app', 'query'])}
          highlighted={hoveredNode === 'app' || hoveredNode === 'query'}
          arrowEnd={{ x: 492, y: 109, direction: 'right' }}
        />

        <AnimatedDataPath
          d="M 688 109 H 738"
          color={queryColor}
          packetColor={queryColor}
          secondaryPacketColor={isSecure ? CRIMSON_COLORS.gold : undefined}
          durationSec={1.6}
          delaySec={0.4}
          dimmed={isDimmedConduit(['query', 'db'])}
          highlighted={hoveredNode === 'query' || hoveredNode === 'db'}
          arrowEnd={{ x: 738, y: 109, direction: 'right' }}
        />

        {/* Return Response Orthogonal Conduit (Bottom Lane) */}
        <AnimatedDataPath
          d="M 818 160 V 214 H 114 V 162"
          color={responseColor}
          packetColor={responseColor}
          durationSec={3.4}
          delaySec={0.3}
          dimmed={isDimmedConduit(['db', 'browser'])}
          highlighted={hoveredNode === 'db' || hoveredNode === 'browser'}
          arrowEnd={{ x: 114, y: 162, direction: 'up' }}
        />

        {/* Response Badge Box centered cleanly over bottom return line */}
        <rect
          x="295"
          y="199"
          width="330"
          height="28"
          fill="#160A0D"
          stroke={responseColor}
          strokeWidth="1.5"
          shapeRendering="crispEdges"
        />
        <text
          x="460"
          y="217"
          textAnchor="middle"
          fill={isSecure ? CRIMSON_COLORS.safeMint : '#FDA4AF'}
          fontSize="11"
          fontWeight="700"
          fontFamily={PIXEL_FONT_UI}
        >
          {isSecure
            ? 'RESPONSE AN TOÀN: CHỈ TRẢ ĐÚNG DỮ LIỆU ĐƯỢC PHÉP'
            : 'RESPONSE RÒ RỈ: BỘ LỌC BỊ VÔ HIỆU HÓA — LỘ TOÀN BỘ BẢNG'}
        </text>

        {/* Bottom Footnote */}
        <text
          x="460"
          y="256"
          textAnchor="middle"
          fill={CRIMSON_COLORS.textSecondary}
          fontSize="11"
          fontFamily={PIXEL_FONT_UI}
        >
          Nguyên tắc cốt lõi: Dữ liệu người dùng không bao giờ được phép thay đổi cấu trúc cây cú pháp SQL (AST).
        </text>
      </PixelCanvas>
    </div>
  );
}

/* ============================================================================
 * 2. SANDBOX ERD DIAGRAM (mock_accounts, mock_transactions, mock_audit_records)
 * ============================================================================ */

type ErdTableId = 'mock_accounts' | 'mock_transactions' | 'mock_audit_records' | null;

export function SandboxErdDiagram() {
  const [selectedTable, setSelectedTable] = useState<ErdTableId>(null);
  const [hoveredTable, setHoveredTable] = useState<ErdTableId>(null);

  const activeTable = hoveredTable ?? selectedTable;

  const isTableHighlighted = (id: Exclude<ErdTableId, null>) =>
    activeTable === id;

  const isTableDimmed = (id: Exclude<ErdTableId, null>) => {
    if (!activeTable) return false;
    if (activeTable === id) return false;
    // Highlight related parent/child tables across FK links
    if (activeTable === 'mock_accounts') return false; // parent connects to both
    if (
      activeTable === 'mock_transactions' &&
      id === 'mock_accounts'
    ) {
      return false;
    }
    if (
      activeTable === 'mock_audit_records' &&
      id === 'mock_accounts'
    ) {
      return false;
    }
    return true;
  };

  const isRelTxHighlighted =
    activeTable === 'mock_accounts' || activeTable === 'mock_transactions';
  const isRelTxDimmed = activeTable !== null && !isRelTxHighlighted;

  const isRelAuditHighlighted =
    activeTable === 'mock_accounts' || activeTable === 'mock_audit_records';
  const isRelAuditDimmed = activeTable !== null && !isRelAuditHighlighted;

  const toggleSelect = (id: Exclude<ErdTableId, null>) => {
    setSelectedTable((prev) => (prev === id ? null : id));
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="text-[11px] font-mono text-[#C4A1A6]">
          Di chuột hoặc bấm vào bảng để làm nổi bật quan hệ khóa ngoại (1 : N)
        </span>
        {selectedTable && (
          <button
            type="button"
            onClick={() => setSelectedTable(null)}
            className="px-2.5 py-1 rounded-lg bg-[#210F14] border border-[#7F1D1D] text-[11px] font-mono text-[#FDECEC] hover:border-[#EF4444] transition-colors"
          >
            Bỏ chọn ({selectedTable})
          </button>
        )}
      </div>

      <PixelCanvas
        viewBox="0 0 920 356"
        ariaLabel="Sơ đồ ERD dữ liệu Sandbox phong cách Pixel Đỏ"
      >
        {/* Top Retro Status Strip */}
        <rect
          x="16"
          y="10"
          width="888"
          height="24"
          fill="#160A0D"
          stroke="#7F1D1D"
          strokeWidth="1.5"
          shapeRendering="crispEdges"
        />
        <text
          x="26"
          y="26"
          fill={CRIMSON_COLORS.gold}
          fontSize="11"
          fontWeight="700"
          fontFamily={PIXEL_FONT_TITLE}
        >
          ERD.SANDBOX // MÔ HÌNH QUAN HỆ DỮ LIỆU ĐỘC LẬP
        </text>
        <g transform="translate(650, 16)">
          <PixelKeyIcon x={0} y={1} size={11} variant="pk" />
          <text x="16" y="10" fill={CRIMSON_COLORS.gold} fontSize="10" fontFamily={PIXEL_FONT_MONO}>
            PK / UK (Khóa chính)
          </text>
          <PixelKeyIcon x={150} y={1} size={11} variant="fk" />
          <text x="166" y="10" fill={CRIMSON_COLORS.fkCoral} fontSize="10" fontFamily={PIXEL_FONT_MONO}>
            FK (Khóa ngoại)
          </text>
        </g>

        {/* Relation 1 (1:N): mock_accounts.accountCode -> mock_transactions.accountCode */}
        <AnimatedDataPath
          d="M 276 119 H 344"
          color={CRIMSON_COLORS.gold}
          packetColor={CRIMSON_COLORS.gold}
          secondaryPacketColor={CRIMSON_COLORS.fkCoral}
          durationSec={2.0}
          dimmed={isRelTxDimmed}
          highlighted={isRelTxHighlighted}
          crowsFootEnd={{ x: 344, y: 119, side: 'left' }}
        />
        <rect
          x="289"
          y="93"
          width="40"
          height="18"
          fill="#210F14"
          stroke={CRIMSON_COLORS.gold}
          strokeWidth="1"
          opacity={isRelTxDimmed ? 0.3 : 1}
          shapeRendering="crispEdges"
        />
        <text
          x="309"
          y="106"
          textAnchor="middle"
          fill={CRIMSON_COLORS.gold}
          fontSize="10"
          fontWeight="700"
          fontFamily={PIXEL_FONT_MONO}
          opacity={isRelTxDimmed ? 0.3 : 1}
        >
          1 : N
        </text>

        {/* Relation 2 (1:N): mock_accounts.username -> mock_audit_records.actor (Strictly Orthogonal below Tx box) */}
        <AnimatedDataPath
          d="M 150 282 V 318 H 628 V 163 H 666"
          color={CRIMSON_COLORS.fkCoral}
          packetColor={CRIMSON_COLORS.fkCoral}
          secondaryPacketColor={CRIMSON_COLORS.gold}
          durationSec={3.6}
          delaySec={0.4}
          dimmed={isRelAuditDimmed}
          highlighted={isRelAuditHighlighted}
          crowsFootEnd={{ x: 666, y: 163, side: 'left' }}
        />
        <rect
          x="315"
          y="305"
          width="254"
          height="24"
          fill="#160A0D"
          stroke={CRIMSON_COLORS.fkCoral}
          strokeWidth="1.5"
          opacity={isRelAuditDimmed ? 0.3 : 1}
          shapeRendering="crispEdges"
        />
        <text
          x="442"
          y="321"
          textAnchor="middle"
          fill={CRIMSON_COLORS.fkCoral}
          fontSize="10.5"
          fontWeight="700"
          fontFamily={PIXEL_FONT_MONO}
          opacity={isRelAuditDimmed ? 0.3 : 1}
        >
          1 : N  (mock_accounts.username → actor)
        </text>

        {/* Table 1: mock_accounts */}
        <PixelNodeBox
          x={24}
          y={46}
          width={252}
          height={236}
          borderColor={
            isTableHighlighted('mock_accounts')
              ? CRIMSON_COLORS.gold
              : CRIMSON_COLORS.borderRed
          }
          dimmed={isTableDimmed('mock_accounts')}
          highlighted={isTableHighlighted('mock_accounts')}
          onMouseEnter={() => setHoveredTable('mock_accounts')}
          onMouseLeave={() => setHoveredTable(null)}
          onClick={() => toggleSelect('mock_accounts')}
        >
          <rect x="24" y="46" width="252" height="32" fill="#7F1D1D" shapeRendering="crispEdges" />
          <PixelTableIcon x={34} y={55} size={14} />
          <text
            x="56"
            y="66"
            fill={CRIMSON_COLORS.textPrimary}
            fontSize="12"
            fontWeight="700"
            fontFamily={PIXEL_FONT_MONO}
          >
            mock_accounts
          </text>
          <rect x="24" y="78" width="252" height="2" fill={CRIMSON_COLORS.borderRed} shapeRendering="crispEdges" />

          <g fontFamily={PIXEL_FONT_MONO} fontSize="11">
            <PixelKeyIcon x={34} y={89} size={12} variant="pk" />
            <text x="52" y="99" fill={CRIMSON_COLORS.gold} fontWeight="700">PK id : INTEGER</text>

            <PixelKeyIcon x={34} y={113} size={12} variant="pk" />
            <text x="52" y="123" fill={CRIMSON_COLORS.gold}>UK accountCode : TEXT</text>

            <text x="52" y="146" fill={CRIMSON_COLORS.textPrimary}>holderName : TEXT</text>
            <text x="52" y="169" fill={CRIMSON_COLORS.fkCoral}>username : TEXT</text>
            <text x="52" y="192" fill={CRIMSON_COLORS.textPrimary}>role : CUSTOMER | VIP</text>
            <text x="52" y="215" fill={CRIMSON_COLORS.textPrimary}>balance : INTEGER</text>
            <text x="52" y="238" fill={CRIMSON_COLORS.safeMint}>status : ACTIVE | LOCKED</text>
            <text x="52" y="261" fill={CRIMSON_COLORS.textSecondary}>pinHint : TEXT</text>
          </g>
        </PixelNodeBox>

        {/* Table 2: mock_transactions */}
        <PixelNodeBox
          x={344}
          y={46}
          width={260}
          height={236}
          borderColor={
            isTableHighlighted('mock_transactions')
              ? CRIMSON_COLORS.gold
              : CRIMSON_COLORS.borderRed
          }
          dimmed={isTableDimmed('mock_transactions')}
          highlighted={isTableHighlighted('mock_transactions')}
          onMouseEnter={() => setHoveredTable('mock_transactions')}
          onMouseLeave={() => setHoveredTable(null)}
          onClick={() => toggleSelect('mock_transactions')}
        >
          <rect x="344" y="46" width="260" height="32" fill="#7F1D1D" shapeRendering="crispEdges" />
          <PixelTableIcon x={354} y={55} size={14} />
          <text
            x="376"
            y="66"
            fill={CRIMSON_COLORS.textPrimary}
            fontSize="12"
            fontWeight="700"
            fontFamily={PIXEL_FONT_MONO}
          >
            mock_transactions
          </text>
          <rect x="344" y="78" width="260" height="2" fill={CRIMSON_COLORS.borderRed} shapeRendering="crispEdges" />

          <g fontFamily={PIXEL_FONT_MONO} fontSize="11">
            <PixelKeyIcon x={354} y={89} size={12} variant="pk" />
            <text x="372" y="99" fill={CRIMSON_COLORS.gold} fontWeight="700">PK id : INTEGER</text>

            <PixelKeyIcon x={354} y={113} size={12} variant="fk" />
            <text x="372" y="123" fill={CRIMSON_COLORS.fkCoral}>FK accountCode : TEXT</text>

            <text x="372" y="146" fill={CRIMSON_COLORS.textPrimary}>txCode : TEXT</text>
            <text x="372" y="169" fill={CRIMSON_COLORS.textPrimary}>txType : CREDIT | DEBIT</text>
            <text x="372" y="192" fill={CRIMSON_COLORS.textPrimary}>amount : INTEGER</text>
            <text x="372" y="215" fill={CRIMSON_COLORS.textPrimary}>merchantOrPeer : TEXT</text>
            <text x="372" y="238" fill={CRIMSON_COLORS.textPrimary}>note : TEXT</text>
            <text x="372" y="261" fill={CRIMSON_COLORS.textSecondary}>txDate : TEXT</text>
          </g>
        </PixelNodeBox>

        {/* Table 3: mock_audit_records */}
        <PixelNodeBox
          x={666}
          y={64}
          width={230}
          height={196}
          borderColor={
            isTableHighlighted('mock_audit_records')
              ? CRIMSON_COLORS.gold
              : CRIMSON_COLORS.borderRed
          }
          dimmed={isTableDimmed('mock_audit_records')}
          highlighted={isTableHighlighted('mock_audit_records')}
          onMouseEnter={() => setHoveredTable('mock_audit_records')}
          onMouseLeave={() => setHoveredTable(null)}
          onClick={() => toggleSelect('mock_audit_records')}
        >
          <rect x="666" y="64" width="230" height="32" fill="#7F1D1D" shapeRendering="crispEdges" />
          <PixelTableIcon x={676} y={73} size={14} />
          <text
            x="698"
            y="84"
            fill={CRIMSON_COLORS.textPrimary}
            fontSize="12"
            fontWeight="700"
            fontFamily={PIXEL_FONT_MONO}
          >
            mock_audit_records
          </text>
          <rect x="666" y="96" width="230" height="2" fill={CRIMSON_COLORS.borderRed} shapeRendering="crispEdges" />

          <g fontFamily={PIXEL_FONT_MONO} fontSize="11">
            <PixelKeyIcon x={676} y={107} size={12} variant="pk" />
            <text x="694" y="117" fill={CRIMSON_COLORS.gold} fontWeight="700">PK id : INTEGER</text>

            <text x="694" y="140" fill={CRIMSON_COLORS.textPrimary}>eventCode : TEXT</text>

            <PixelKeyIcon x={676} y={153} size={12} variant="fk" />
            <text x="694" y="163" fill={CRIMSON_COLORS.fkCoral}>FK actor : TEXT</text>

            <text x="694" y="186" fill={CRIMSON_COLORS.textPrimary}>severity : INFO|WARN|HIGH</text>
            <text x="694" y="209" fill={CRIMSON_COLORS.textPrimary}>summary : TEXT</text>
            <text x="694" y="232" fill={CRIMSON_COLORS.textSecondary}>createdAt : TEXT</text>
          </g>
        </PixelNodeBox>
      </PixelCanvas>
    </div>
  );
}

/* ============================================================================
 * 3. CHAPTER DIAGRAMS (5 CHAPTERS IN LEARNING CENTER)
 * ============================================================================ */

function Chapter1OverviewDiagram() {
  return (
    <PixelCanvas
      viewBox="0 0 920 278"
      ariaLabel="Chương 1: Sơ đồ tổng quan SQL Injection"
    >
      <rect x="16" y="10" width="888" height="24" fill="#160A0D" stroke="#7F1D1D" strokeWidth="1.5" shapeRendering="crispEdges" />
      <text x="28" y="26" fill={CRIMSON_COLORS.textPrimary} fontSize="11" fontWeight="700" fontFamily={PIXEL_FONT_TITLE}>
        CH.01 // SO SÁNH LUỒNG DỮ LIỆU BÌNH THƯỜNG VS LỖI NỐI CHUỖI SQLI
      </text>

      {/* Track 1: Normal Flow (Emerald) */}
      <PixelNodeBox x={24} y={52} width={220} height={82} borderColor={CRIMSON_COLORS.safeEmerald} fill="#081C15" ledColor={CRIMSON_COLORS.safeEmerald}>
        <PixelBrowserIcon x={34} y={62} size={16} color={CRIMSON_COLORS.safeMint} />
        <text x="58" y="75" fill={CRIMSON_COLORS.safeMint} fontSize="11" fontWeight="700" fontFamily={PIXEL_FONT_MONO}>
          LUỒNG BÌNH THƯỜNG
        </text>
        <text x="134" y="99" textAnchor="middle" fill={CRIMSON_COLORS.textPrimary} fontSize="11.5" fontFamily={PIXEL_FONT_MONO}>
          Input: "khoa_tm"
        </text>
        <text x="134" y="120" textAnchor="middle" fill={CRIMSON_COLORS.textSecondary} fontSize="10" fontFamily={PIXEL_FONT_UI}>
          Chỉ là dữ liệu thuần túy
        </text>
      </PixelNodeBox>

      <AnimatedDataPath
        d="M 244 93 H 316"
        color={CRIMSON_COLORS.safeEmerald}
        packetColor={CRIMSON_COLORS.safeEmerald}
        durationSec={1.9}
        arrowEnd={{ x: 316, y: 93, direction: 'right' }}
      />

      <PixelNodeBox x={318} y={52} width={316} height={82} borderColor={CRIMSON_COLORS.safeEmerald} fill="#081C15">
        <PixelShieldIcon x={328} y={62} size={16} color={CRIMSON_COLORS.safeEmerald} />
        <text x="352" y="75" fill={CRIMSON_COLORS.safeMint} fontSize="11" fontWeight="700" fontFamily={PIXEL_FONT_MONO}>
          TRUY VẤN GIỮ NGUYÊN CẤU TRÚC
        </text>
        <rect x="330" y="88" width="292" height="32" fill="#0D0608" stroke="#065F46" strokeWidth="1" shapeRendering="crispEdges" />
        <text x="476" y="108" textAnchor="middle" fill={CRIMSON_COLORS.safeMint} fontSize="11" fontFamily={PIXEL_FONT_MONO}>
          WHERE username = 'khoa_tm'
        </text>
      </PixelNodeBox>

      <AnimatedDataPath
        d="M 634 93 H 696"
        color={CRIMSON_COLORS.safeEmerald}
        packetColor={CRIMSON_COLORS.safeEmerald}
        durationSec={1.8}
        delaySec={0.25}
        arrowEnd={{ x: 696, y: 93, direction: 'right' }}
      />

      <PixelNodeBox x={698} y={52} width={198} height={82} borderColor={CRIMSON_COLORS.safeEmerald} fill="#081C15">
        <PixelDatabaseIcon x={708} y={62} size={16} color={CRIMSON_COLORS.safeEmerald} />
        <text x="732" y="75" fill={CRIMSON_COLORS.safeMint} fontSize="11" fontWeight="700" fontFamily={PIXEL_FONT_MONO}>
          KẾT QUẢ AN TOÀN
        </text>
        <text x="797" y="105" textAnchor="middle" fill={CRIMSON_COLORS.textPrimary} fontSize="12" fontWeight="700" fontFamily={PIXEL_FONT_UI}>
          Trả về đúng 1 bản ghi
        </text>
        <text x="797" y="122" textAnchor="middle" fill={CRIMSON_COLORS.textSecondary} fontSize="10" fontFamily={PIXEL_FONT_UI}>
          Đúng mục đích thiết kế
        </text>
      </PixelNodeBox>

      {/* Track 2: Concatenation SQLi Risk (Crimson Red) */}
      <PixelNodeBox x={24} y={162} width={220} height={88} borderColor={CRIMSON_COLORS.alertRed} fill="#24090E" ledColor={CRIMSON_COLORS.alertRed}>
        <PixelBrowserIcon x={34} y={172} size={16} color="#FDA4AF" />
        <text x="58" y="185" fill={CRIMSON_COLORS.alertRed} fontSize="11" fontWeight="700" fontFamily={PIXEL_FONT_MONO}>
          KHI NỐI CHUỖI LỖI (+)
        </text>
        <text x="134" y="209" textAnchor="middle" fill="#FFE4E6" fontSize="11" fontFamily={PIXEL_FONT_MONO}>
          Input: "' OR '1'='1"
        </text>
        <text x="134" y="232" textAnchor="middle" fill={CRIMSON_COLORS.textSecondary} fontSize="10" fontFamily={PIXEL_FONT_UI}>
          Chứa nháy ' &amp; toán tử OR
        </text>
      </PixelNodeBox>

      <AnimatedDataPath
        d="M 244 206 H 316"
        color={CRIMSON_COLORS.alertRed}
        packetColor={CRIMSON_COLORS.alertRed}
        durationSec={1.7}
        arrowEnd={{ x: 316, y: 206, direction: 'right' }}
      />

      {/* Collision Point Badge on track */}
      <rect x="268" y="183" width="24" height="16" fill="#7F1D1D" stroke={CRIMSON_COLORS.gold} strokeWidth="1" shapeRendering="crispEdges" />
      <text x="280" y="195" textAnchor="middle" fill={CRIMSON_COLORS.gold} fontSize="10" fontWeight="700" fontFamily={PIXEL_FONT_MONO}>
        +
      </text>

      <PixelNodeBox x={318} y={162} width={316} height={88} borderColor={CRIMSON_COLORS.alertRed} fill="#24090E" ledColor={CRIMSON_COLORS.alertRed}>
        <PixelAlertIcon x={328} y={172} size={16} />
        <text x="352" y="185" fill="#FDA4AF" fontSize="11" fontWeight="700" fontFamily={PIXEL_FONT_MONO}>
          CẤU TRÚC LỆNH BỊ BIẾN ĐỔI
        </text>
        <rect x="330" y="198" width="292" height="36" fill="#0D0608" stroke="#9F1239" strokeWidth="1" shapeRendering="crispEdges" />
        <text x="476" y="220" textAnchor="middle" fill="#FFE4E6" fontSize="11" fontFamily={PIXEL_FONT_MONO}>
          WHERE username = '' OR '1'='1'
        </text>
      </PixelNodeBox>

      <AnimatedDataPath
        d="M 634 206 H 696"
        color={CRIMSON_COLORS.alertRed}
        packetColor={CRIMSON_COLORS.alertRed}
        durationSec={1.7}
        delaySec={0.25}
        arrowEnd={{ x: 696, y: 206, direction: 'right' }}
      />

      <PixelNodeBox x={698} y={162} width={198} height={88} borderColor={CRIMSON_COLORS.alertRed} fill="#24090E">
        <PixelDatabaseIcon x={708} y={172} size={16} color={CRIMSON_COLORS.alertRed} />
        <text x="732" y="185" fill={CRIMSON_COLORS.alertRed} fontSize="11" fontWeight="700" fontFamily={PIXEL_FONT_MONO}>
          HẬU QUẢ TRUY VẤN
        </text>
        <text x="797" y="213" textAnchor="middle" fill="#FFE4E6" fontSize="12" fontWeight="700" fontFamily={PIXEL_FONT_UI}>
          Vượt qua bộ lọc WHERE
        </text>
        <text x="797" y="232" textAnchor="middle" fill="#FDA4AF" fontSize="10" fontFamily={PIXEL_FONT_UI}>
          Rò rỉ toàn bộ bản ghi
        </text>
      </PixelNodeBox>
    </PixelCanvas>
  );
}

function Chapter2BooleanCircuitDiagram() {
  const [commentActive, setCommentActive] = useState(false);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="inline-flex items-center gap-1.5 bg-[#0D0608] p-1 rounded-xl border border-[#7F1D1D]">
          <button
            type="button"
            onClick={() => setCommentActive(false)}
            className={`px-3 py-1.5 rounded-lg font-mono text-[11px] font-semibold transition-colors ${
              !commentActive
                ? 'bg-amber-600/90 text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Mạch chuẩn: A OR (B AND C)
          </button>
          <button
            type="button"
            onClick={() => setCommentActive(true)}
            className={`px-3 py-1.5 rounded-lg font-mono text-[11px] font-semibold transition-colors ${
              commentActive
                ? 'bg-rose-600/90 text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Bật chú thích (--) cắt AND
          </button>
        </div>

        <span className="text-[11px] font-mono text-[#C4A1A6]">
          Độ ưu tiên: AND &gt; OR · Dòng kiểm thử: status = 'LOCKED'
        </span>
      </div>

      <PixelCanvas
        viewBox="0 0 920 305"
        ariaLabel="Chương 2: Giải phẫu SQL & Mạch logic Boolean AND/OR dạng Pixel"
      >
        {/* Anatomy Bar */}
        <rect x="20" y="14" width="166" height="52" fill="#160A0D" stroke={CRIMSON_COLORS.gold} strokeWidth="2" shapeRendering="crispEdges" />
        <text x="103" y="36" textAnchor="middle" fill={CRIMSON_COLORS.gold} fontSize="12" fontWeight="700" fontFamily={PIXEL_FONT_MONO}>SELECT</text>
        <text x="103" y="54" textAnchor="middle" fill={CRIMSON_COLORS.textSecondary} fontSize="10.5" fontFamily={PIXEL_FONT_UI}>Chọn cột trả về</text>

        <AnimatedDataPath d="M 186 40 H 214" color={CRIMSON_COLORS.gold} durationSec={1.5} arrowEnd={{ x: 214, y: 40, direction: 'right' }} />

        <rect x="216" y="14" width="166" height="52" fill="#160A0D" stroke={CRIMSON_COLORS.borderRed} strokeWidth="2" shapeRendering="crispEdges" />
        <text x="299" y="36" textAnchor="middle" fill={CRIMSON_COLORS.textPrimary} fontSize="12" fontWeight="700" fontFamily={PIXEL_FONT_MONO}>FROM</text>
        <text x="299" y="54" textAnchor="middle" fill={CRIMSON_COLORS.textSecondary} fontSize="10.5" fontFamily={PIXEL_FONT_UI}>Chọn bảng nguồn</text>

        <AnimatedDataPath d="M 382 40 H 410" color={CRIMSON_COLORS.gold} durationSec={1.5} delaySec={0.2} arrowEnd={{ x: 410, y: 40, direction: 'right' }} />

        <rect x="412" y="14" width="484" height="52" fill="#210F14" stroke={CRIMSON_COLORS.borderRed} strokeWidth="2" shapeRendering="crispEdges" />
        <text x="654" y="35" textAnchor="middle" fill={CRIMSON_COLORS.fkCoral} fontSize="11.5" fontWeight="700" fontFamily={PIXEL_FONT_MONO}>
          WHERE (MẠCH LOGIC BOOLEAN ĐÁNH GIÁ TỪNG DÒNG)
        </text>
        <text x="654" y="54" textAnchor="middle" fill={CRIMSON_COLORS.textPrimary} fontSize="11" fontFamily={PIXEL_FONT_MONO}>
          {commentActive
            ? "user = '' OR 1=1  -- ' AND status = 'ACTIVE'"
            : "user = '' OR '1'='1' AND status = 'ACTIVE'"}
        </text>

        {/* Circuit Section Label */}
        <text x="24" y="96" fill={CRIMSON_COLORS.gold} fontSize="11" fontWeight="700" fontFamily={PIXEL_FONT_TITLE}>
          MẠCH CỔNG LOGIC SỐ PIXEL // VÍ DỤ DÒNG CÓ STATUS = 'LOCKED':
        </text>

        {/* Input A */}
        <PixelNodeBox x={24} y={114} width={210} height={46} borderColor={CRIMSON_COLORS.alertRed} fill="#160A0D">
          <text x="36" y="133" fill={CRIMSON_COLORS.textSecondary} fontSize="10" fontFamily={PIXEL_FONT_MONO}>NHÁNH A</text>
          <text x="36" y="150" fill={CRIMSON_COLORS.textPrimary} fontSize="11.5" fontFamily={PIXEL_FONT_MONO}>user = '' → FALSE</text>
          <rect x="214" y="122" width="12" height="12" fill={CRIMSON_COLORS.alertRed} shapeRendering="crispEdges" />
        </PixelNodeBox>

        {/* Input B */}
        <PixelNodeBox x={24} y={176} width={210} height={46} borderColor={CRIMSON_COLORS.safeEmerald} fill="#081C15">
          <text x="36" y="195" fill={CRIMSON_COLORS.textSecondary} fontSize="10" fontFamily={PIXEL_FONT_MONO}>NHÁNH B</text>
          <text x="36" y="212" fill={CRIMSON_COLORS.safeMint} fontSize="11.5" fontFamily={PIXEL_FONT_MONO}>'1'='1' → TRUE</text>
          <rect x="214" y="184" width="12" height="12" fill={CRIMSON_COLORS.safeEmerald} shapeRendering="crispEdges" />
        </PixelNodeBox>

        {/* Input C */}
        <PixelNodeBox
          x={24}
          y={238}
          width={210}
          height={46}
          borderColor={CRIMSON_COLORS.alertRed}
          dimmed={commentActive}
        >
          <text x="36" y="257" fill={CRIMSON_COLORS.textSecondary} fontSize="10" fontFamily={PIXEL_FONT_MONO}>NHÁNH C (BỊ AND RÀNG BUỘC)</text>
          <text x="36" y="274" fill="#FDA4AF" fontSize="11" fontFamily={PIXEL_FONT_MONO}>status = 'ACTIVE' → FALSE</text>
          <rect x="214" y="246" width="12" height="12" fill={CRIMSON_COLORS.alertRed} shapeRendering="crispEdges" />
        </PixelNodeBox>

        {/* Wires from B & C -> AND Gate */}
        <AnimatedDataPath
          d="M 234 199 H 356"
          color={CRIMSON_COLORS.safeEmerald}
          durationSec={1.8}
          dimmed={commentActive}
          arrowEnd={{ x: 356, y: 199, direction: 'right' }}
        />
        <AnimatedDataPath
          d="M 234 261 H 314 V 227 H 356"
          color={CRIMSON_COLORS.alertRed}
          durationSec={2.1}
          dimmed={commentActive}
          arrowEnd={{ x: 356, y: 227, direction: 'right' }}
        />

        {/* Optional Comment Cut Marker */}
        {commentActive && (
          <g>
            <rect x="266" y="248" width="44" height="24" fill="#7F1D1D" stroke={CRIMSON_COLORS.gold} strokeWidth="1.5" shapeRendering="crispEdges" />
            <text x="288" y="264" textAnchor="middle" fill={CRIMSON_COLORS.gold} fontSize="11" fontWeight="700" fontFamily={PIXEL_FONT_MONO}>
              -- CUT
            </text>
          </g>
        )}

        {/* Gate 1: AND Gate (Higher Priority) */}
        <PixelNodeBox
          x={358}
          y={182}
          width={154}
          height={64}
          borderColor={commentActive ? '#475569' : CRIMSON_COLORS.gold}
          fill="#210F14"
          dimmed={commentActive}
        >
          <text x="435" y="205" textAnchor="middle" fill={CRIMSON_COLORS.gold} fontSize="12" fontWeight="700" fontFamily={PIXEL_FONT_MONO}>
            CỔNG AND
          </text>
          <text x="435" y="222" textAnchor="middle" fill={CRIMSON_COLORS.textSecondary} fontSize="10" fontFamily={PIXEL_FONT_UI}>
            (Ưu tiên cao hơn OR)
          </text>
          <text x="435" y="238" textAnchor="middle" fill="#FDA4AF" fontSize="10.5" fontWeight="700" fontFamily={PIXEL_FONT_MONO}>
            {commentActive ? 'BỊ -- BỎ QUA' : 'TRUE && FALSE = FALSE'}
          </text>
        </PixelNodeBox>

        {/* Wire A -> OR Gate */}
        <AnimatedDataPath
          d="M 234 137 H 572"
          color={CRIMSON_COLORS.alertRed}
          durationSec={2.2}
          arrowEnd={{ x: 572, y: 137, direction: 'right' }}
        />

        {/* Wire from B directly (when commentActive) OR from AND Gate -> OR Gate */}
        {commentActive ? (
          <AnimatedDataPath
            d="M 234 199 H 542 V 167 H 572"
            color={CRIMSON_COLORS.safeEmerald}
            packetColor={CRIMSON_COLORS.safeEmerald}
            durationSec={2.0}
            arrowEnd={{ x: 572, y: 167, direction: 'right' }}
          />
        ) : (
          <AnimatedDataPath
            d="M 512 214 H 542 V 167 H 572"
            color={CRIMSON_COLORS.alertRed}
            packetColor={CRIMSON_COLORS.alertRed}
            durationSec={1.8}
            delaySec={0.3}
            arrowEnd={{ x: 572, y: 167, direction: 'right' }}
          />
        )}

        {/* Gate 2: OR Gate */}
        <PixelNodeBox
          x={574}
          y={116}
          width={146}
          height={72}
          borderColor={commentActive ? CRIMSON_COLORS.safeEmerald : CRIMSON_COLORS.borderRed}
          fill="#210F14"
        >
          <text x="647" y="142" textAnchor="middle" fill={CRIMSON_COLORS.textPrimary} fontSize="13" fontWeight="700" fontFamily={PIXEL_FONT_MONO}>
            CỔNG OR
          </text>
          <text x="647" y="160" textAnchor="middle" fill={CRIMSON_COLORS.textSecondary} fontSize="10" fontFamily={PIXEL_FONT_UI}>
            Kết hợp A || nhánh dưới
          </text>
          <text
            x="647"
            y="178"
            textAnchor="middle"
            fill={commentActive ? CRIMSON_COLORS.safeMint : '#FDA4AF'}
            fontSize="10.5"
            fontWeight="700"
            fontFamily={PIXEL_FONT_MONO}
          >
            {commentActive ? 'FALSE || TRUE' : 'FALSE || FALSE'}
          </text>
        </PixelNodeBox>

        {/* Final Output Signal Wire */}
        <AnimatedDataPath
          d="M 720 152 H 766"
          color={commentActive ? CRIMSON_COLORS.safeEmerald : CRIMSON_COLORS.alertRed}
          durationSec={1.3}
          arrowEnd={{ x: 766, y: 152, direction: 'right' }}
        />

        {/* Final Result Node */}
        <PixelNodeBox
          x={768}
          y={114}
          width={128}
          height={76}
          borderColor={commentActive ? CRIMSON_COLORS.safeEmerald : CRIMSON_COLORS.alertRed}
          fill={commentActive ? '#081C15' : '#24090E'}
          ledColor={commentActive ? CRIMSON_COLORS.safeEmerald : CRIMSON_COLORS.alertRed}
        >
          <text
            x="832"
            y="142"
            textAnchor="middle"
            fill={commentActive ? CRIMSON_COLORS.safeMint : '#FDA4AF'}
            fontSize="14"
            fontWeight="700"
            fontFamily={PIXEL_FONT_MONO}
          >
            {commentActive ? 'TRUE' : 'FALSE'}
          </text>
          <text
            x="832"
            y="163"
            textAnchor="middle"
            fill={CRIMSON_COLORS.textPrimary}
            fontSize="10.5"
            fontFamily={PIXEL_FONT_UI}
          >
            {commentActive ? 'Dòng LOCKED lọt qua!' : 'Dòng LOCKED bị chặn'}
          </text>
        </PixelNodeBox>
      </PixelCanvas>
    </div>
  );
}

function Chapter3MechanismDiagram() {
  const [viewMode, setViewMode] = useState<'BOTH' | 'VULN' | 'SAFE'>('BOTH');

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="inline-flex items-center gap-1.5 bg-[#0D0608] p-1 rounded-xl border border-[#7F1D1D]">
          {(
            [
              { id: 'BOTH', label: 'So sánh Song song' },
              { id: 'VULN', label: 'Nối chuỗi (Lỗi)' },
              { id: 'SAFE', label: 'Tách dữ liệu (An toàn)' },
            ] as const
          ).map((btn) => (
            <button
              key={btn.id}
              type="button"
              onClick={() => setViewMode(btn.id)}
              className={`px-3 py-1.5 rounded-lg font-mono text-[11px] font-semibold transition-colors ${
                viewMode === btn.id
                  ? 'bg-red-600/90 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>
        <span className="text-[11px] font-mono text-[#C4A1A6]">
          Giai đoạn: Lexer (Token) → Parser (AST) → Execute
        </span>
      </div>

      <PixelCanvas
        viewBox="0 0 920 296"
        ariaLabel="Chương 3: Cơ chế thoát ngữ cảnh chuỗi vs Tách biệt mã lệnh"
      >
        <rect x="16" y="10" width="888" height="24" fill="#160A0D" stroke="#7F1D1D" strokeWidth="1.5" shapeRendering="crispEdges" />
        <text x="28" y="26" fill={CRIMSON_COLORS.textPrimary} fontSize="11" fontWeight="700" fontFamily={PIXEL_FONT_TITLE}>
          CH.03 // CƠ CHẾ HÒA LẪN CODE + DATA VS KHÓA NGỮ CẢNH LITERAL
        </text>

        {/* TOP TRACK: VULNERABLE */}
        <g style={{ opacity: viewMode === 'SAFE' ? 0.25 : 1, transition: 'opacity 180ms ease' }}>
          <text x="24" y="54" fill={CRIMSON_COLORS.alertRed} fontSize="11" fontWeight="700" fontFamily={PIXEL_FONT_MONO}>
            [1] NỐI CHUỖI KHÔNG AN TOÀN — DỮ LIỆU CHẠM TRÌNH PHÂN TÍCH AST:
          </text>

          <PixelNodeBox x={24} y={64} width={190} height={80} borderColor={CRIMSON_COLORS.gold} fill="#160A0D">
            <text x="119" y="88" textAnchor="middle" fill={CRIMSON_COLORS.gold} fontSize="11" fontWeight="700" fontFamily={PIXEL_FONT_MONO}>
              SQL TEMPLATE GỐC
            </text>
            <text x="119" y="110" textAnchor="middle" fill={CRIMSON_COLORS.textPrimary} fontSize="10.5" fontFamily={PIXEL_FONT_MONO}>
              WHERE code = ' ... '
            </text>
            <text x="119" y="130" textAnchor="middle" fill={CRIMSON_COLORS.textSecondary} fontSize="10" fontFamily={PIXEL_FONT_UI}>
              Mã lệnh vàng
            </text>
          </PixelNodeBox>

          <PixelNodeBox x={238} y={64} width={170} height={80} borderColor={CRIMSON_COLORS.alertRed} fill="#24090E">
            <text x="323" y="88" textAnchor="middle" fill={CRIMSON_COLORS.alertRed} fontSize="11" fontWeight="700" fontFamily={PIXEL_FONT_MONO}>
              RAW USER INPUT
            </text>
            <text x="323" y="110" textAnchor="middle" fill="#FFE4E6" fontSize="11" fontFamily={PIXEL_FONT_MONO}>
              ' OR '1'='1
            </text>
            <text x="323" y="130" textAnchor="middle" fill="#FDA4AF" fontSize="10" fontFamily={PIXEL_FONT_UI}>
              Thoát nháy đơn '
            </text>
          </PixelNodeBox>

          <AnimatedDataPath
            d="M 214 88 H 228 V 104 H 458"
            color={CRIMSON_COLORS.gold}
            durationSec={2.1}
            arrowEnd={{ x: 458, y: 104, direction: 'right' }}
          />
          <AnimatedDataPath
            d="M 408 104 H 458"
            color={CRIMSON_COLORS.alertRed}
            durationSec={1.6}
            arrowEnd={{ x: 458, y: 104, direction: 'right' }}
          />

          <PixelNodeBox x={460} y={64} width={178} height={80} borderColor={CRIMSON_COLORS.alertRed} fill="#330B14" ledColor={CRIMSON_COLORS.alertRed}>
            <PixelAlertIcon x={470} y={74} size={16} />
            <text x="492" y="87" fill="#FFE4E6" fontSize="11" fontWeight="700" fontFamily={PIXEL_FONT_MONO}>
              BỘ GHÉP (+)
            </text>
            <text x="549" y="110" textAnchor="middle" fill="#FDA4AF" fontSize="10.5" fontFamily={PIXEL_FONT_UI}>
              Gói Đỏ hòa vào Vàng!
            </text>
            <text x="549" y="128" textAnchor="middle" fill={CRIMSON_COLORS.gold} fontSize="10" fontFamily={PIXEL_FONT_MONO}>
              Lexer sinh thêm token OR
            </text>
          </PixelNodeBox>

          <AnimatedDataPath
            d="M 638 104 H 694"
            color={CRIMSON_COLORS.alertRed}
            durationSec={1.4}
            arrowEnd={{ x: 694, y: 104, direction: 'right' }}
          />

          <PixelNodeBox x={696} y={64} width={200} height={80} borderColor={CRIMSON_COLORS.alertRed} fill="#24090E">
            <text x="796" y="88" textAnchor="middle" fill={CRIMSON_COLORS.alertRed} fontSize="11" fontWeight="700" fontFamily={PIXEL_FONT_MONO}>
              AST BỊ BIẾN DẠNG
            </text>
            <text x="796" y="110" textAnchor="middle" fill="#FFE4E6" fontSize="10.5" fontFamily={PIXEL_FONT_MONO}>
              (code='') OR ('1'='1')
            </text>
            <text x="796" y="130" textAnchor="middle" fill="#FDA4AF" fontSize="10" fontFamily={PIXEL_FONT_UI}>
              Thêm nhánh điều kiện mới
            </text>
          </PixelNodeBox>
        </g>

        {/* Divider */}
        <line x1="20" y1="163" x2="900" y2="163" stroke="#450A0A" strokeWidth="1.5" strokeDasharray="4 4" shapeRendering="crispEdges" />

        {/* BOTTOM TRACK: SAFE ISOLATION */}
        <g style={{ opacity: viewMode === 'VULN' ? 0.25 : 1, transition: 'opacity 180ms ease' }}>
          <text x="24" y="184" fill={CRIMSON_COLORS.safeMint} fontSize="11" fontWeight="700" fontFamily={PIXEL_FONT_MONO}>
            [2] TÁCH BIỆT MÃ LỆNH &amp; DỮ LIỆU — KHÓA CHẶT TRONG LITERAL:
          </text>

          <PixelNodeBox x={24} y={194} width={220} height={82} borderColor={CRIMSON_COLORS.gold} fill="#160A0D">
            <text x="134" y="218" textAnchor="middle" fill={CRIMSON_COLORS.gold} fontSize="11" fontWeight="700" fontFamily={PIXEL_FONT_MONO}>
              1. BIÊN DỊCH AST TRƯỚC
            </text>
            <text x="134" y="240" textAnchor="middle" fill={CRIMSON_COLORS.textPrimary} fontSize="10.5" fontFamily={PIXEL_FONT_MONO}>
              WHERE code = ?
            </text>
            <text x="134" y="260" textAnchor="middle" fill={CRIMSON_COLORS.textSecondary} fontSize="10" fontFamily={PIXEL_FONT_UI}>
              Cấu trúc khóa cứng 1 nhánh
            </text>
          </PixelNodeBox>

          <AnimatedDataPath
            d="M 244 235 H 322"
            color={CRIMSON_COLORS.gold}
            durationSec={1.8}
            arrowEnd={{ x: 322, y: 235, direction: 'right' }}
          />

          <PixelNodeBox x={324} y={194} width={290} height={82} borderColor={CRIMSON_COLORS.safeEmerald} fill="#081C15" ledColor={CRIMSON_COLORS.safeEmerald}>
            <PixelLockIcon x={336} y={205} size={15} />
            <text x="358" y="218" fill={CRIMSON_COLORS.safeMint} fontSize="11" fontWeight="700" fontFamily={PIXEL_FONT_MONO}>
              2. KHÓA INPUT TRONG LITERAL
            </text>
            <rect x="336" y="230" width="266" height="32" fill="#0D0608" stroke={CRIMSON_COLORS.safeEmerald} strokeWidth="1.5" shapeRendering="crispEdges" />
            <text x="469" y="250" textAnchor="middle" fill={CRIMSON_COLORS.safeMint} fontSize="10.5" fontFamily={PIXEL_FONT_MONO}>
              ? = "' OR '1'='1" (Chuỗi chữ thuần)
            </text>
          </PixelNodeBox>

          <AnimatedDataPath
            d="M 614 235 H 694"
            color={CRIMSON_COLORS.safeEmerald}
            durationSec={1.8}
            delaySec={0.25}
            arrowEnd={{ x: 694, y: 235, direction: 'right' }}
          />

          <PixelNodeBox x={696} y={194} width={200} height={82} borderColor={CRIMSON_COLORS.safeEmerald} fill="#081C15">
            <PixelShieldIcon x={706} y={204} size={16} color={CRIMSON_COLORS.safeEmerald} />
            <text x="730" y="218" fill={CRIMSON_COLORS.safeMint} fontSize="11" fontWeight="700" fontFamily={PIXEL_FONT_MONO}>
              AST NGUYÊN VẸN
            </text>
            <text x="796" y="242" textAnchor="middle" fill={CRIMSON_COLORS.textPrimary} fontSize="11" fontFamily={PIXEL_FONT_UI}>
              Tìm đúng mã "' OR '1'='1"
            </text>
            <text x="796" y="260" textAnchor="middle" fill={CRIMSON_COLORS.safeMint} fontSize="10" fontFamily={PIXEL_FONT_UI}>
              Không sinh lệnh SQL mới
            </text>
          </PixelNodeBox>
        </g>
      </PixelCanvas>
    </div>
  );
}

function Chapter4TaxonomyDiagram() {
  const [hoveredBranch, setHoveredBranch] = useState<string | null>(null);

  const branches = [
    {
      id: 'auth',
      col: 0,
      row: 0,
      title: '1. Auth-related SQLi',
      sub: 'Vượt qua đăng nhập',
      detail: "' OR 1=1 --",
      color: CRIMSON_COLORS.alertRed,
      dur: 2.0,
    },
    {
      id: 'bool',
      col: 1,
      row: 0,
      title: '2. Boolean-based SQLi',
      sub: 'Suy luận Đúng / Sai',
      detail: 'AND 1=1 / AND 1=2',
      color: CRIMSON_COLORS.gold,
      dur: 2.2,
    },
    {
      id: 'error',
      col: 2,
      row: 0,
      title: '3. Error-based SQLi',
      sub: 'Rò rỉ lỗi cú pháp DB',
      detail: 'SQLite Error: ...',
      color: '#FB923C',
      dur: 1.9,
    },
    {
      id: 'union',
      col: 0,
      row: 1,
      title: '4. UNION-based SQLi',
      sub: '2 luồng bảng gộp thành 1',
      detail: 'T1 + T2 → Output',
      color: CRIMSON_COLORS.fkCoral,
      dur: 2.1,
    },
    {
      id: 'time',
      col: 1,
      row: 1,
      title: '5. Time-based Blind',
      sub: 'Đo độ trễ phản hồi SLEEP',
      detail: 'Delay ~ 5000ms',
      color: '#C084FC',
      dur: 4.4,
    },
    {
      id: 'second',
      col: 2,
      row: 1,
      title: '6. Second-Order SQLi',
      sub: 'Lưu DB → Nối chuỗi bước 2',
      detail: 'DB -> Report Concat',
      color: CRIMSON_COLORS.borderRed,
      dur: 2.6,
    },
  ] as const;

  const boxWidth = 196;
  const boxHeight = 84;
  const colX = [278, 492, 704];
  const rowY = [66, 212];

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-[11px] font-mono text-[#C4A1A6]">
        <span>6 nhánh tấn công xuất phát từ lõi truy vấn nối chuỗi bị lỗi</span>
        <span>Di chuột vào từng nhánh để quan sát luồng tín hiệu riêng</span>
      </div>

      <PixelCanvas
        viewBox="0 0 920 332"
        ariaLabel="Chương 4: Phân loại 6 nhóm lỗ hổng SQL Injection"
      >
        <rect x="16" y="10" width="888" height="24" fill="#160A0D" stroke="#7F1D1D" strokeWidth="1.5" shapeRendering="crispEdges" />
        <text x="28" y="26" fill={CRIMSON_COLORS.textPrimary} fontSize="11" fontWeight="700" fontFamily={PIXEL_FONT_TITLE}>
          CH.04 // BẢN ĐỒ PHÂN LOẠI 6 NHÓM LỖ HỔNG SQL INJECTION
        </text>

        {/* Central / Left Root Core Node */}
        <PixelNodeBox
          x={22}
          y={134}
          width={182}
          height={96}
          borderColor={CRIMSON_COLORS.alertRed}
          fill="#24090E"
          ledColor={CRIMSON_COLORS.alertRed}
        >
          <PixelAlertIcon x={34} y={146} size={16} />
          <text x="58" y="159" fill={CRIMSON_COLORS.alertRed} fontSize="11" fontWeight="700" fontFamily={PIXEL_FONT_MONO}>
            LÕI QUERY LỖI
          </text>
          <text x="113" y="185" textAnchor="middle" fill={CRIMSON_COLORS.textPrimary} fontSize="12" fontWeight="700" fontFamily={PIXEL_FONT_UI}>
            String Concat (+)
          </text>
          <text x="113" y="206" textAnchor="middle" fill={CRIMSON_COLORS.textSecondary} fontSize="10" fontFamily={PIXEL_FONT_UI}>
            Không dùng Parameterized
          </text>
        </PixelNodeBox>

        {/* Orthogonal Routing Bus + 6 Branches */}
        {branches.map((b) => {
          const bx = colX[b.col];
          const by = rowY[b.row];
          const busX = 236;
          const laneY = b.row === 0 ? 44 + b.col * 4 : 318 - b.col * 4;
          const enterX = bx + boxWidth / 2;
          const enterY = b.row === 0 ? by : by + boxHeight;
          const d =
            b.row === 0
              ? `M 204 176 H ${busX} V ${laneY} H ${enterX} V ${enterY - 2}`
              : `M 204 188 H ${busX} V ${laneY} H ${enterX} V ${enterY + 2}`;

          const active = hoveredBranch === b.id;
          const dimmed = hoveredBranch !== null && !active;

          return (
            <g key={b.id}>
              <AnimatedDataPath
                d={d}
                color={b.color}
                packetColor={b.color}
                durationSec={b.dur}
                dimmed={dimmed}
                highlighted={active}
                arrowEnd={{
                  x: enterX,
                  y: b.row === 0 ? enterY - 2 : enterY + 2,
                  direction: b.row === 0 ? 'down' : 'up',
                }}
              />

              <PixelNodeBox
                x={bx}
                y={by}
                width={boxWidth}
                height={boxHeight}
                borderColor={b.color}
                fill="#160A0D"
                ledColor={b.id === 'time' ? undefined : b.color}
                dimmed={dimmed}
                highlighted={active}
                onMouseEnter={() => setHoveredBranch(b.id)}
                onMouseLeave={() => setHoveredBranch(null)}
              >
                <text
                  x={bx + 12}
                  y={by + 23}
                  fill={b.color}
                  fontSize="11.5"
                  fontWeight="700"
                  fontFamily={PIXEL_FONT_MONO}
                >
                  {b.title}
                </text>
                <text
                  x={bx + 12}
                  y={by + 44}
                  fill={CRIMSON_COLORS.textPrimary}
                  fontSize="10.5"
                  fontFamily={PIXEL_FONT_UI}
                >
                  {b.sub}
                </text>
                <rect
                  x={bx + 12}
                  y={by + 54}
                  width={boxWidth - 24}
                  height="20"
                  fill="#0D0608"
                  stroke="#3B1119"
                  strokeWidth="1"
                  shapeRendering="crispEdges"
                />
                <text
                  x={bx + 20}
                  y={by + 68}
                  fill={CRIMSON_COLORS.textSecondary}
                  fontSize="10"
                  fontFamily={PIXEL_FONT_MONO}
                >
                  {b.detail}
                </text>

                {/* Special icon overlays per specific taxonomy */}
                {b.id === 'time' && (
                  <PixelHourglassIcon x={bx + boxWidth - 24} y={by + 10} size={14} />
                )}
                {b.id === 'union' && (
                  <g shapeRendering="crispEdges">
                    <rect x={bx + boxWidth - 34} y={by + 58} width="8" height="4" fill={CRIMSON_COLORS.gold} />
                    <rect x={bx + boxWidth - 34} y={by + 64} width="8" height="4" fill={CRIMSON_COLORS.fkCoral} />
                    <rect x={bx + boxWidth - 22} y={by + 60} width="10" height="6" fill={CRIMSON_COLORS.safeMint} />
                  </g>
                )}
                {b.id === 'second' && (
                  <rect
                    x={bx + boxWidth - 28}
                    y={by + 58}
                    width="14"
                    height="10"
                    fill="none"
                    stroke={CRIMSON_COLORS.alertRed}
                    strokeWidth="1.5"
                    className="pixel-led-blink"
                    shapeRendering="crispEdges"
                  />
                )}
              </PixelNodeBox>
              <title>{`${b.title}: ${b.sub}`}</title>
            </g>
          );
        })}
      </PixelCanvas>
    </div>
  );
}

function Chapter5DefenseDiagram() {
  return (
    <PixelCanvas
      viewBox="0 0 920 310"
      ariaLabel="Chương 5: Kiến trúc 2 làn tách biệt qua Prepared Statement & Defense in Depth"
    >
      <rect x="16" y="10" width="888" height="24" fill="#160A0D" stroke="#065F46" strokeWidth="1.5" shapeRendering="crispEdges" />
      <text x="28" y="26" fill={CRIMSON_COLORS.safeMint} fontSize="11" fontWeight="700" fontFamily={PIXEL_FONT_TITLE}>
        CH.05 // KIẾN TRÚC 2 LÀN ĐƯỜNG TÁCH BIỆT QUA CỔNG KHIÊN PREPARED STATEMENT (?)
      </text>

      {/* LANE 1 (TOP): SQL Template + Placeholder ? */}
      <PixelNodeBox x={24} y={54} width={356} height={82} borderColor={CRIMSON_COLORS.gold} fill="#160A0D" ledColor={CRIMSON_COLORS.gold}>
        <text x="38" y="76" fill={CRIMSON_COLORS.gold} fontSize="11" fontWeight="700" fontFamily={PIXEL_FONT_MONO}>
          LÀN 1: KHUNG MÃ LỆNH SQL TEMPLATE
        </text>
        <rect x="38" y="88" width="328" height="32" fill="#0D0608" stroke="#78350F" strokeWidth="1" shapeRendering="crispEdges" />
        <text x="202" y="108" textAnchor="middle" fill={CRIMSON_COLORS.textPrimary} fontSize="11" fontFamily={PIXEL_FONT_MONO}>
          SELECT * FROM accounts WHERE id = ?
        </text>
      </PixelNodeBox>

      {/* LANE 2 (BOTTOM): User Input -> Zod Validation */}
      <PixelNodeBox x={24} y={176} width={166} height={86} borderColor={CRIMSON_COLORS.borderRed} fill="#160A0D">
        <PixelBrowserIcon x={34} y={186} size={16} />
        <text x="58" y="198" fill={CRIMSON_COLORS.fkCoral} fontSize="10.5" fontWeight="700" fontFamily={PIXEL_FONT_MONO}>
          LÀN 2: INPUT
        </text>
        <text x="107" y="223" textAnchor="middle" fill="#FFE4E6" fontSize="10.5" fontFamily={PIXEL_FONT_MONO}>
          "' OR 1=1 --"
        </text>
        <text x="107" y="244" textAnchor="middle" fill={CRIMSON_COLORS.textSecondary} fontSize="10" fontFamily={PIXEL_FONT_UI}>
          Dữ liệu chưa tin cậy
        </text>
      </PixelNodeBox>

      <AnimatedDataPath
        d="M 190 219 H 232"
        color={CRIMSON_COLORS.gold}
        durationSec={1.6}
        arrowEnd={{ x: 232, y: 219, direction: 'right' }}
      />

      <PixelNodeBox x={234} y={176} width={146} height={86} borderColor={CRIMSON_COLORS.safeEmerald} fill="#081C15">
        <text x="307" y="198" textAnchor="middle" fill={CRIMSON_COLORS.safeMint} fontSize="10.5" fontWeight="700" fontFamily={PIXEL_FONT_MONO}>
          LỚP 1: ZOD
        </text>
        <text x="307" y="220" textAnchor="middle" fill={CRIMSON_COLORS.textPrimary} fontSize="10.5" fontFamily={PIXEL_FONT_UI}>
          Allowlist Check
        </text>
        <text x="307" y="242" textAnchor="middle" fill={CRIMSON_COLORS.textSecondary} fontSize="10" fontFamily={PIXEL_FONT_UI}>
          Kiểm tra kiểu &amp; độ dài
        </text>
      </PixelNodeBox>

      {/* Lane 1 & Lane 2 Orthogonal Conduits -> Central Shield Gate */}
      <AnimatedDataPath
        d="M 380 95 H 416 V 136 H 446"
        color={CRIMSON_COLORS.gold}
        packetColor={CRIMSON_COLORS.gold}
        durationSec={2.0}
        arrowEnd={{ x: 446, y: 136, direction: 'right' }}
      />
      <AnimatedDataPath
        d="M 380 219 H 416 V 182 H 446"
        color={CRIMSON_COLORS.safeEmerald}
        packetColor={CRIMSON_COLORS.safeEmerald}
        durationSec={2.0}
        delaySec={0.3}
        arrowEnd={{ x: 446, y: 182, direction: 'right' }}
      />

      {/* Central Shield Engine: Prepared Statement */}
      <PixelNodeBox
        x={448}
        y={84}
        width={210}
        height={148}
        borderColor={CRIMSON_COLORS.safeEmerald}
        fill="#06281E"
        ledColor={CRIMSON_COLORS.safeEmerald}
      >
        <PixelShieldIcon x={544} y={96} size={22} color={CRIMSON_COLORS.safeEmerald} />
        <text x="553" y="136" textAnchor="middle" fill={CRIMSON_COLORS.safeMint} fontSize="12" fontWeight="700" fontFamily={PIXEL_FONT_MONO}>
          LỚP 2: PREPARED (?)
        </text>
        <text x="553" y="155" textAnchor="middle" fill={CRIMSON_COLORS.textPrimary} fontSize="11" fontFamily={PIXEL_FONT_UI}>
          Biên dịch AST trước
        </text>
        <rect x="462" y="168" width="182" height="48" fill="#0D0608" stroke={CRIMSON_COLORS.safeEmerald} strokeWidth="1" shapeRendering="crispEdges" />
        <text x="553" y="187" textAnchor="middle" fill={CRIMSON_COLORS.gold} fontSize="10" fontFamily={PIXEL_FONT_MONO}>
          1. Compile AST: [WHERE id=?]
        </text>
        <text x="553" y="205" textAnchor="middle" fill={CRIMSON_COLORS.safeMint} fontSize="10" fontFamily={PIXEL_FONT_MONO}>
          2. Bind Parameter (Literal)
        </text>
      </PixelNodeBox>

      {/* Output from Shield -> Layers 3 & 4 */}
      <AnimatedDataPath
        d="M 658 158 H 706"
        color={CRIMSON_COLORS.safeEmerald}
        packetColor={CRIMSON_COLORS.safeEmerald}
        secondaryPacketColor={CRIMSON_COLORS.gold}
        durationSec={1.7}
        arrowEnd={{ x: 706, y: 158, direction: 'right' }}
      />

      <PixelNodeBox x={708} y={64} width={188} height={88} borderColor={CRIMSON_COLORS.safeEmerald} fill="#160A0D">
        <PixelDatabaseIcon x={718} y={74} size={16} color={CRIMSON_COLORS.safeEmerald} />
        <text x="742" y="87" fill={CRIMSON_COLORS.safeMint} fontSize="11" fontWeight="700" fontFamily={PIXEL_FONT_MONO}>
          LỚP 3: DB PRIVILEGE
        </text>
        <text x="802" y="112" textAnchor="middle" fill={CRIMSON_COLORS.textPrimary} fontSize="11.5" fontWeight="700" fontFamily={PIXEL_FONT_UI}>
          Least Privilege
        </text>
        <text x="802" y="132" textAnchor="middle" fill={CRIMSON_COLORS.textSecondary} fontSize="10" fontFamily={PIXEL_FONT_UI}>
          Chỉ cấp quyền tối thiểu
        </text>
      </PixelNodeBox>

      <AnimatedDataPath
        d="M 802 152 V 178"
        color={CRIMSON_COLORS.gold}
        durationSec={1.4}
        arrowEnd={{ x: 802, y: 178, direction: 'down' }}
      />

      <PixelNodeBox x={708} y={180} width={188} height={82} borderColor={CRIMSON_COLORS.gold} fill="#160A0D">
        <text x="802" y="204" textAnchor="middle" fill={CRIMSON_COLORS.gold} fontSize="11" fontWeight="700" fontFamily={PIXEL_FONT_MONO}>
          LỚP 4: SAFE AUDIT
        </text>
        <text x="802" y="226" textAnchor="middle" fill={CRIMSON_COLORS.textPrimary} fontSize="11" fontFamily={PIXEL_FONT_UI}>
          Ẩn stack trace DB
        </text>
        <text x="802" y="244" textAnchor="middle" fill={CRIMSON_COLORS.textSecondary} fontSize="10" fontFamily={PIXEL_FONT_UI}>
          Ghi log cảnh báo bất thường
        </text>
      </PixelNodeBox>

      <text x="460" y="294" textAnchor="middle" fill={CRIMSON_COLORS.textSecondary} fontSize="11" fontFamily={PIXEL_FONT_UI}>
        Phòng thủ đa tầng: Input không bao giờ nhập chung làn với mã lệnh SQL.
      </text>
    </PixelCanvas>
  );
}

export function ChapterDiagram({ chapterId }: { chapterId: string }) {
  switch (chapterId) {
    case 'ch-1':
      return <Chapter1OverviewDiagram />;
    case 'ch-2':
      return <Chapter2BooleanCircuitDiagram />;
    case 'ch-3':
      return <Chapter3MechanismDiagram />;
    case 'ch-4':
      return <Chapter4TaxonomyDiagram />;
    default:
      return <Chapter5DefenseDiagram />;
  }
}

/* ============================================================================
 * 4. SOURCE -> SINK DIAGRAM (VULNERABILITY ANALYSIS)
 * ============================================================================ */

export function SourceToSinkDiagram() {
  const [focusPath, setFocusPath] = useState<'BOTH' | 'VULN' | 'SAFE'>('BOTH');

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="inline-flex items-center gap-1.5 bg-[#0D0608] p-1 rounded-xl border border-[#7F1D1D]">
          {(
            [
              { id: 'BOTH', label: 'So sánh Source → Sink' },
              { id: 'VULN', label: 'Đường lây nhiễm (Vulnerable)' },
              { id: 'SAFE', label: 'Hàng rào Chặn (Parameterized)' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFocusPath(tab.id)}
              className={`px-3 py-1.5 rounded-lg font-mono text-[11px] font-semibold transition-colors ${
                focusPath === tab.id
                  ? 'bg-red-600/90 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <span className="text-[11px] font-mono text-[#C4A1A6]">
          Taint Tracking: Untrusted Source → Query Sink
        </span>
      </div>

      <PixelCanvas
        viewBox="0 0 920 278"
        ariaLabel="Sơ đồ Source đến Sink vs Hàng rào Parameterized Query"
      >
        <rect x="16" y="10" width="888" height="24" fill="#160A0D" stroke="#7F1D1D" strokeWidth="1.5" shapeRendering="crispEdges" />
        <text x="28" y="26" fill={CRIMSON_COLORS.textPrimary} fontSize="11" fontWeight="700" fontFamily={PIXEL_FONT_TITLE}>
          TAINT FLOW // UNTRUSTED SOURCE → QUERY BUILDER → DATABASE EXECUTION (SINK)
        </text>

        {/* TOP TRACK: UNSAFE SOURCE -> SINK */}
        <g style={{ opacity: focusPath === 'SAFE' ? 0.25 : 1, transition: 'opacity 180ms ease' }}>
          <PixelNodeBox x={24} y={52} width={210} height={84} borderColor={CRIMSON_COLORS.alertRed} fill="#24090E" ledColor={CRIMSON_COLORS.alertRed}>
            <PixelBrowserIcon x={34} y={62} size={16} color="#FDA4AF" />
            <text x="58" y="75" fill={CRIMSON_COLORS.alertRed} fontSize="11" fontWeight="700" fontFamily={PIXEL_FONT_MONO}>
              UNTRUSTED SOURCE
            </text>
            <text x="129" y="99" textAnchor="middle" fill="#FFE4E6" fontSize="11" fontFamily={PIXEL_FONT_MONO}>
              req.body / req.query
            </text>
            <text x="129" y="120" textAnchor="middle" fill="#FDA4AF" fontSize="10" fontFamily={PIXEL_FONT_UI}>
              Tainted Input: "' OR 1=1 --"
            </text>
          </PixelNodeBox>

          <AnimatedDataPath
            d="M 234 94 H 322"
            color={CRIMSON_COLORS.alertRed}
            packetColor={CRIMSON_COLORS.alertRed}
            durationSec={1.7}
            arrowEnd={{ x: 322, y: 94, direction: 'right' }}
          />

          <PixelNodeBox x={324} y={52} width={250} height={84} borderColor={CRIMSON_COLORS.alertRed} fill="#24090E" ledColor={CRIMSON_COLORS.alertRed}>
            <PixelAlertIcon x={334} y={62} size={16} />
            <text x="358" y="75" fill="#FDA4AF" fontSize="11" fontWeight="700" fontFamily={PIXEL_FONT_MONO}>
              STRING CONCAT BUILDER
            </text>
            <text x="449" y="99" textAnchor="middle" fill={CRIMSON_COLORS.gold} fontSize="10.5" fontFamily={PIXEL_FONT_MONO}>
              `... WHERE id = '${'{input}'}'`
            </text>
            <text x="449" y="120" textAnchor="middle" fill="#FDA4AF" fontSize="10" fontFamily={PIXEL_FONT_UI}>
              Không có hàng rào tách tham số
            </text>
          </PixelNodeBox>

          <AnimatedDataPath
            d="M 574 94 H 662"
            color={CRIMSON_COLORS.alertRed}
            packetColor={CRIMSON_COLORS.alertRed}
            durationSec={1.7}
            delaySec={0.25}
            arrowEnd={{ x: 662, y: 94, direction: 'right' }}
          />

          <PixelNodeBox x={664} y={52} width={232} height={84} borderColor={CRIMSON_COLORS.alertRed} fill="#24090E">
            <PixelDatabaseIcon x={674} y={62} size={16} color={CRIMSON_COLORS.alertRed} />
            <text x="698" y="75" fill={CRIMSON_COLORS.alertRed} fontSize="11" fontWeight="700" fontFamily={PIXEL_FONT_MONO}>
              DATABASE SINK (LỖI)
            </text>
            <text x="780" y="100" textAnchor="middle" fill="#FFE4E6" fontSize="11.5" fontWeight="700" fontFamily={PIXEL_FONT_UI}>
              db.prepare(sql).all()
            </text>
            <text x="780" y="120" textAnchor="middle" fill="#FDA4AF" fontSize="10" fontFamily={PIXEL_FONT_UI}>
              Thực thi cả mã lệnh bị chèn
            </text>
          </PixelNodeBox>
        </g>

        {/* BOTTOM TRACK: SAFE WITH PARAMETERIZED BARRIER */}
        <g style={{ opacity: focusPath === 'VULN' ? 0.25 : 1, transition: 'opacity 180ms ease' }}>
          <PixelNodeBox x={24} y={166} width={210} height={86} borderColor={CRIMSON_COLORS.gold} fill="#160A0D">
            <PixelBrowserIcon x={34} y={176} size={16} color={CRIMSON_COLORS.gold} />
            <text x="58" y="189" fill={CRIMSON_COLORS.gold} fontSize="11" fontWeight="700" fontFamily={PIXEL_FONT_MONO}>
              UNTRUSTED SOURCE
            </text>
            <text x="129" y="213" textAnchor="middle" fill={CRIMSON_COLORS.textPrimary} fontSize="11" fontFamily={PIXEL_FONT_MONO}>
              Input + Zod Allowlist
            </text>
            <text x="129" y="234" textAnchor="middle" fill={CRIMSON_COLORS.textSecondary} fontSize="10" fontFamily={PIXEL_FONT_UI}>
              Vẫn coi là dữ liệu chưa tin cậy
            </text>
          </PixelNodeBox>

          <AnimatedDataPath
            d="M 234 209 H 322"
            color={CRIMSON_COLORS.safeEmerald}
            packetColor={CRIMSON_COLORS.safeEmerald}
            durationSec={1.9}
            arrowEnd={{ x: 322, y: 209, direction: 'right' }}
          />

          <PixelNodeBox x={324} y={166} width={250} height={86} borderColor={CRIMSON_COLORS.safeEmerald} fill="#081C15" ledColor={CRIMSON_COLORS.safeEmerald}>
            <PixelShieldIcon x={334} y={176} size={18} color={CRIMSON_COLORS.safeEmerald} />
            <text x="358" y="189" fill={CRIMSON_COLORS.safeMint} fontSize="11" fontWeight="700" fontFamily={PIXEL_FONT_MONO}>
              PARAMETERIZED BARRIER
            </text>
            <text x="449" y="213" textAnchor="middle" fill={CRIMSON_COLORS.textPrimary} fontSize="10.5" fontFamily={PIXEL_FONT_MONO}>
              db.prepare("... = ?").all(val)
            </text>
            <text x="449" y="234" textAnchor="middle" fill={CRIMSON_COLORS.safeMint} fontSize="10" fontFamily={PIXEL_FONT_UI}>
              Khóa thành hằng chuỗi Literal
            </text>
          </PixelNodeBox>

          <AnimatedDataPath
            d="M 574 209 H 662"
            color={CRIMSON_COLORS.safeEmerald}
            packetColor={CRIMSON_COLORS.safeEmerald}
            secondaryPacketColor={CRIMSON_COLORS.gold}
            durationSec={1.9}
            delaySec={0.25}
            arrowEnd={{ x: 662, y: 209, direction: 'right' }}
          />

          <PixelNodeBox x={664} y={166} width={232} height={86} borderColor={CRIMSON_COLORS.safeEmerald} fill="#081C15">
            <PixelDatabaseIcon x={674} y={176} size={16} color={CRIMSON_COLORS.safeEmerald} />
            <text x="698" y="189" fill={CRIMSON_COLORS.safeMint} fontSize="11" fontWeight="700" fontFamily={PIXEL_FONT_MONO}>
              SAFE DATABASE SINK
            </text>
            <text x="780" y="213" textAnchor="middle" fill={CRIMSON_COLORS.textPrimary} fontSize="11.5" fontWeight="700" fontFamily={PIXEL_FONT_UI}>
              Chạy trên AST cố định
            </text>
            <text x="780" y="234" textAnchor="middle" fill={CRIMSON_COLORS.safeMint} fontSize="10" fontFamily={PIXEL_FONT_UI}>
              Miễn nhiễm SQL Injection
            </text>
          </PixelNodeBox>
        </g>
      </PixelCanvas>
    </div>
  );
}
