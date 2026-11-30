import { useId, type ReactNode } from 'react';
import { useReducedMotion } from 'framer-motion';

export const PIXEL_FONT_TITLE =
  "'Pixelify Sans', 'Chakra Petch', 'JetBrains Mono', ui-monospace, sans-serif";
export const PIXEL_FONT_UI =
  "'Chakra Petch', 'JetBrains Mono', 'Inter', system-ui, sans-serif";
export const PIXEL_FONT_MONO =
  "'JetBrains Mono', 'Fira Code', Consolas, ui-monospace, monospace";

export const CRIMSON_COLORS = {
  canvasBg: '#0D0608',
  gridDot: '#2A0E14',
  nodeBg: '#160A0D',
  nodeHeaderBg: '#210F14',
  shadow: '#050203',
  shadowDeep: '#450A0A',
  borderDim: '#7F1D1D',
  borderRed: '#EF4444',
  alertRed: '#FF2A4B',
  safeEmerald: '#10B981',
  safeMint: '#34D399',
  gold: '#FBBF24',
  goldDeep: '#F59E0B',
  fkCoral: '#FB7185',
  conduitTrack: '#3B1119',
  textPrimary: '#FDECEC',
  textSecondary: '#C4A1A6',
} as const;

export function useSafeSvgId(prefix: string): string {
  const raw = useId();
  return `${prefix}-${raw.replace(/[^a-zA-Z0-9_-]/g, '')}`;
}

export function PixelCanvas({
  viewBox,
  ariaLabel,
  children,
}: {
  viewBox: string;
  ariaLabel: string;
  children: ReactNode;
}) {
  const gridId = useSafeSvgId('pixel-grid');

  return (
    <svg
      viewBox={viewBox}
      className="w-full h-auto rounded-xl bg-[#0D0608] border-2 border-[#7F1D1D] shadow-[4px_4px_0_#050203] select-none block"
      role="img"
      aria-label={ariaLabel}
    >
      <defs>
        <pattern
          id={gridId}
          width="16"
          height="16"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M 16 0 L 0 0 0 16"
            fill="none"
            stroke="#2A0E14"
            strokeWidth="1"
            opacity="0.45"
            shapeRendering="crispEdges"
          />
          <rect
            x="0"
            y="0"
            width="2"
            height="2"
            fill="#450A0A"
            opacity="0.5"
            shapeRendering="crispEdges"
          />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="#0D0608" />
      <rect width="100%" height="100%" fill={`url(#${gridId})`} />
      {children}
    </svg>
  );
}

interface PixelNodeBoxProps {
  x: number;
  y: number;
  width: number;
  height: number;
  borderColor?: string;
  fill?: string;
  shadowColor?: string;
  dimmed?: boolean;
  highlighted?: boolean;
  ledColor?: string;
  ledSlow?: boolean;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
  onClick?: () => void;
  children?: ReactNode;
}

export function PixelNodeBox({
  x,
  y,
  width,
  height,
  borderColor = CRIMSON_COLORS.borderRed,
  fill = CRIMSON_COLORS.nodeBg,
  shadowColor = CRIMSON_COLORS.shadow,
  dimmed = false,
  highlighted = false,
  ledColor,
  ledSlow = false,
  onMouseEnter,
  onMouseLeave,
  onClick,
  children,
}: PixelNodeBoxProps) {
  return (
    <g
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      onClick={onClick}
      style={{
        opacity: dimmed ? 0.35 : 1,
        transition: 'opacity 160ms ease',
        cursor: onClick || onMouseEnter ? 'pointer' : 'default',
      }}
    >
      {/* Hard pixel offset shadow */}
      <rect
        x={x + 4}
        y={y + 4}
        width={width}
        height={height}
        fill={shadowColor}
        shapeRendering="crispEdges"
      />
      {/* Highlight outer pixel rim when active */}
      {highlighted && (
        <rect
          x={x - 2}
          y={y - 2}
          width={width + 4}
          height={height + 4}
          fill="none"
          stroke="#FDECEC"
          strokeWidth="1.5"
          strokeDasharray="4 4"
          shapeRendering="crispEdges"
        />
      )}
      {/* Node body */}
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        fill={fill}
        stroke={borderColor}
        strokeWidth="2"
        shapeRendering="crispEdges"
      />
      {/* Corner pixel notches for retro frame */}
      <rect
        x={x}
        y={y}
        width="4"
        height="4"
        fill={borderColor}
        shapeRendering="crispEdges"
      />
      <rect
        x={x + width - 4}
        y={y + height - 4}
        width="4"
        height="4"
        fill={borderColor}
        shapeRendering="crispEdges"
      />
      {ledColor && (
        <rect
          x={x + width - 10}
          y={y + 6}
          width="4"
          height="4"
          fill={ledColor}
          className={ledSlow ? 'pixel-led-blink-slow' : 'pixel-led-blink'}
          shapeRendering="crispEdges"
        />
      )}
      {children}
    </g>
  );
}

export function PixelArrowHead({
  x,
  y,
  direction = 'right',
  color = CRIMSON_COLORS.borderRed,
}: {
  x: number;
  y: number;
  direction?: 'right' | 'left' | 'down' | 'up';
  color?: string;
}) {
  // 8-bit stepped pyramid arrowhead drawn with integer pixel rects
  if (direction === 'right') {
    return (
      <g shapeRendering="crispEdges" fill={color}>
        <rect x={x - 8} y={y - 6} width="3" height="12" />
        <rect x={x - 5} y={y - 4} width="3" height="8" />
        <rect x={x - 2} y={y - 2} width="3" height="4" />
      </g>
    );
  }
  if (direction === 'left') {
    return (
      <g shapeRendering="crispEdges" fill={color}>
        <rect x={x + 5} y={y - 6} width="3" height="12" />
        <rect x={x + 2} y={y - 4} width="3" height="8" />
        <rect x={x - 1} y={y - 2} width="3" height="4" />
      </g>
    );
  }
  if (direction === 'down') {
    return (
      <g shapeRendering="crispEdges" fill={color}>
        <rect x={x - 6} y={y - 8} width="12" height="3" />
        <rect x={x - 4} y={y - 5} width="8" height="3" />
        <rect x={x - 2} y={y - 2} width="4" height="3" />
      </g>
    );
  }
  return (
    <g shapeRendering="crispEdges" fill={color}>
      <rect x={x - 6} y={y + 5} width="12" height="3" />
      <rect x={x - 4} y={y + 2} width="8" height="3" />
      <rect x={x - 2} y={y - 1} width="4" height="3" />
    </g>
  );
}

export function PixelCrowsFoot({
  x,
  y,
  side = 'left',
  color = CRIMSON_COLORS.fkCoral,
}: {
  x: number;
  y: number;
  side?: 'left' | 'right';
  color?: string;
}) {
  // Crisp stepped pixel Crow's Foot N-side marker
  if (side === 'left') {
    return (
      <g shapeRendering="crispEdges" fill={color}>
        <rect x={x - 10} y={y - 6} width="2" height="12" />
        <rect x={x - 8} y={y - 1} width="8" height="2" />
        <rect x={x - 6} y={y - 6} width="6" height="2" />
        <rect x={x - 6} y={y + 4} width="6" height="2" />
      </g>
    );
  }
  return (
    <g shapeRendering="crispEdges" fill={color}>
      <rect x={x + 8} y={y - 6} width="2" height="12" />
      <rect x={x} y={y - 1} width="8" height="2" />
      <rect x={x} y={y - 6} width="6" height="2" />
      <rect x={x} y={y + 4} width="6" height="2" />
    </g>
  );
}

interface AnimatedDataPathProps {
  d: string;
  color: string;
  trackColor?: string;
  durationSec?: number;
  delaySec?: number;
  dashed?: boolean;
  dimmed?: boolean;
  highlighted?: boolean;
  packetColor?: string;
  secondaryPacketColor?: string;
  arrowEnd?: { x: number; y: number; direction: 'right' | 'left' | 'down' | 'up' };
  crowsFootEnd?: { x: number; y: number; side: 'left' | 'right' };
}

export function AnimatedDataPath({
  d,
  color,
  trackColor = CRIMSON_COLORS.conduitTrack,
  durationSec = 2.6,
  delaySec = 0,
  dashed = true,
  dimmed = false,
  highlighted = false,
  packetColor,
  secondaryPacketColor,
  arrowEnd,
  crowsFootEnd,
}: AnimatedDataPathProps) {
  const pathId = useSafeSvgId('conduit');
  const prefersReducedMotion = useReducedMotion();
  const leadPacketColor = packetColor ?? color;

  return (
    <g
      style={{
        opacity: dimmed ? 0.25 : 1,
        transition: 'opacity 160ms ease',
      }}
    >
      {/* Layer 1: Static recessed conduit */}
      <path
        id={pathId}
        d={d}
        fill="none"
        stroke={trackColor}
        strokeWidth={highlighted ? 4 : 3}
        strokeLinecap="square"
        strokeLinejoin="miter"
        shapeRendering="crispEdges"
      />

      {/* Layer 2: Flowing square dashed energy stream */}
      <path
        d={d}
        fill="none"
        stroke={color}
        strokeWidth={highlighted ? 2.5 : 2}
        strokeDasharray={dashed ? '6 6' : undefined}
        strokeLinecap="square"
        strokeLinejoin="miter"
        className={dashed ? 'pixel-flow-dash' : undefined}
        shapeRendering="crispEdges"
      />

      {/* Layer 3: Moving 3-square pixel comet packet via SMIL animateMotion */}
      {!prefersReducedMotion && (
        <g className="pixel-packet-motion" shapeRendering="crispEdges">
          <rect
            x="-4"
            y="-4"
            width="8"
            height="8"
            fill={leadPacketColor}
            stroke="#0D0608"
            strokeWidth="1"
          >
            <animateMotion
              dur={`${durationSec}s`}
              begin={`${delaySec}s`}
              repeatCount="indefinite"
            >
              <mpath href={`#${pathId}`} />
            </animateMotion>
          </rect>
          <rect
            x="-3"
            y="-3"
            width="6"
            height="6"
            fill={leadPacketColor}
            opacity="0.45"
          >
            <animateMotion
              dur={`${durationSec}s`}
              begin={`${delaySec + 0.08}s`}
              repeatCount="indefinite"
            >
              <mpath href={`#${pathId}`} />
            </animateMotion>
          </rect>
          {secondaryPacketColor && (
            <rect
              x="-4"
              y="-4"
              width="7"
              height="7"
              fill={secondaryPacketColor}
              stroke="#0D0608"
              strokeWidth="1"
            >
              <animateMotion
                dur={`${durationSec}s`}
                begin={`${delaySec + durationSec / 2}s`}
                repeatCount="indefinite"
              >
                <mpath href={`#${pathId}`} />
              </animateMotion>
            </rect>
          )}
        </g>
      )}

      {arrowEnd && (
        <PixelArrowHead
          x={arrowEnd.x}
          y={arrowEnd.y}
          direction={arrowEnd.direction}
          color={color}
        />
      )}
      {crowsFootEnd && (
        <PixelCrowsFoot
          x={crowsFootEnd.x}
          y={crowsFootEnd.y}
          side={crowsFootEnd.side}
          color={color}
        />
      )}
    </g>
  );
}

/* ==================== 8-BIT PIXEL ICON SPRITES (16x16 grid scaled cleanly) ==================== */

export function PixelBrowserIcon({
  x,
  y,
  size = 18,
  color = '#FDECEC',
}: {
  x: number;
  y: number;
  size?: number;
  color?: string;
}) {
  return (
    <g
      transform={`translate(${x}, ${y}) scale(${size / 16})`}
      shapeRendering="crispEdges"
    >
      {/* Monitor frame */}
      <rect x="1" y="1" width="14" height="10" fill="#210F14" stroke={color} strokeWidth="1.5" />
      <rect x="3" y="3" width="10" height="6" fill="#0D0608" />
      {/* Mini address/code pixel bars */}
      <rect x="4" y="4" width="6" height="1.5" fill="#FBBF24" />
      <rect x="4" y="6.5" width="4" height="1.5" fill="#EF4444" />
      {/* Stand */}
      <rect x="6" y="11" width="4" height="2" fill={color} />
      <rect x="4" y="13" width="8" height="2" fill={color} />
    </g>
  );
}

export function PixelServerIcon({
  x,
  y,
  size = 18,
  color = '#FDECEC',
  ledColor = '#10B981',
}: {
  x: number;
  y: number;
  size?: number;
  color?: string;
  ledColor?: string;
}) {
  return (
    <g
      transform={`translate(${x}, ${y}) scale(${size / 16})`}
      shapeRendering="crispEdges"
    >
      <rect x="2" y="1" width="12" height="6" fill="#210F14" stroke={color} strokeWidth="1.5" />
      <rect x="4" y="3" width="4" height="2" fill="#C4A1A6" />
      <rect x="10" y="3" width="2" height="2" fill={ledColor} className="pixel-led-blink" />
      <rect x="2" y="9" width="12" height="6" fill="#210F14" stroke={color} strokeWidth="1.5" />
      <rect x="4" y="11" width="4" height="2" fill="#C4A1A6" />
      <rect x="10" y="11" width="2" height="2" fill="#FBBF24" className="pixel-led-blink-slow" />
    </g>
  );
}

export function PixelDatabaseIcon({
  x,
  y,
  size = 18,
  color = '#FBBF24',
}: {
  x: number;
  y: number;
  size?: number;
  color?: string;
}) {
  return (
    <g
      transform={`translate(${x}, ${y}) scale(${size / 16})`}
      shapeRendering="crispEdges"
    >
      <rect x="2" y="1" width="12" height="4" fill="#210F14" stroke={color} strokeWidth="1.5" />
      <rect x="2" y="6" width="12" height="4" fill="#210F14" stroke={color} strokeWidth="1.5" />
      <rect x="2" y="11" width="12" height="4" fill="#210F14" stroke={color} strokeWidth="1.5" />
      <rect x="4" y="2.5" width="3" height="1" fill={color} />
      <rect x="4" y="7.5" width="3" height="1" fill={color} />
      <rect x="4" y="12.5" width="3" height="1" fill={color} />
    </g>
  );
}

export function PixelShieldIcon({
  x,
  y,
  size = 18,
  color = '#10B981',
}: {
  x: number;
  y: number;
  size?: number;
  color?: string;
}) {
  return (
    <g
      transform={`translate(${x}, ${y}) scale(${size / 16})`}
      shapeRendering="crispEdges"
    >
      <rect x="2" y="1" width="12" height="7" fill="#064E3B" stroke={color} strokeWidth="1.5" />
      <rect x="4" y="8" width="8" height="4" fill="#064E3B" stroke={color} strokeWidth="1.5" />
      <rect x="6" y="12" width="4" height="3" fill={color} />
      {/* Inner pixel checkmark */}
      <rect x="5" y="6" width="2" height="2" fill="#34D399" />
      <rect x="7" y="7" width="2" height="2" fill="#34D399" />
      <rect x="9" y="5" width="2" height="2" fill="#34D399" />
      <rect x="11" y="3" width="2" height="2" fill="#34D399" />
    </g>
  );
}

export function PixelKeyIcon({
  x,
  y,
  size = 12,
  variant = 'pk',
}: {
  x: number;
  y: number;
  size?: number;
  variant?: 'pk' | 'fk';
}) {
  const fill =
    variant === 'pk' ? CRIMSON_COLORS.gold : CRIMSON_COLORS.fkCoral;
  return (
    <g
      transform={`translate(${x}, ${y}) scale(${size / 12})`}
      shapeRendering="crispEdges"
      fill={fill}
    >
      {/* Bow of pixel key */}
      <rect x="0" y="2" width="5" height="6" />
      <rect x="1.5" y="3.5" width="2" height="3" fill="#160A0D" />
      {/* Shaft & teeth */}
      <rect x="5" y="4" width="7" height="2" />
      <rect x="8" y="6" width="1.5" height="2" />
      <rect x="10.5" y="6" width="1.5" height="2.5" />
    </g>
  );
}

export function PixelAlertIcon({
  x,
  y,
  size = 16,
  blink = true,
}: {
  x: number;
  y: number;
  size?: number;
  blink?: boolean;
}) {
  return (
    <g
      transform={`translate(${x}, ${y}) scale(${size / 16})`}
      shapeRendering="crispEdges"
      className={blink ? 'pixel-led-blink' : undefined}
    >
      <rect x="6" y="1" width="4" height="3" fill="#FF2A4B" />
      <rect x="4" y="4" width="8" height="4" fill="#FF2A4B" />
      <rect x="2" y="8" width="12" height="5" fill="#FF2A4B" />
      <rect x="1" y="13" width="14" height="2" fill="#EF4444" />
      {/* Exclamation mark */}
      <rect x="7" y="4" width="2" height="5" fill="#0D0608" />
      <rect x="7" y="11" width="2" height="2" fill="#0D0608" />
    </g>
  );
}

export function PixelHourglassIcon({
  x,
  y,
  size = 14,
}: {
  x: number;
  y: number;
  size?: number;
}) {
  return (
    <g
      transform={`translate(${x}, ${y}) scale(${size / 14})`}
      shapeRendering="crispEdges"
    >
      <rect x="1" y="0" width="12" height="2" fill="#FBBF24" />
      <rect x="2" y="2" width="10" height="3" fill="#F59E0B" />
      <rect x="4" y="5" width="6" height="2" fill="#FBBF24" />
      <rect x="6" y="7" width="2" height="1" fill="#FDECEC" className="pixel-led-blink" />
      <rect x="4" y="8" width="6" height="2" fill="#F59E0B" />
      <rect x="2" y="10" width="10" height="2" fill="#FBBF24" />
      <rect x="1" y="12" width="12" height="2" fill="#FBBF24" />
    </g>
  );
}

export function PixelLockIcon({
  x,
  y,
  size = 14,
  color = '#10B981',
}: {
  x: number;
  y: number;
  size?: number;
  color?: string;
}) {
  return (
    <g
      transform={`translate(${x}, ${y}) scale(${size / 14})`}
      shapeRendering="crispEdges"
    >
      <rect x="4" y="1" width="6" height="2" fill={color} />
      <rect x="3" y="3" width="2" height="3" fill={color} />
      <rect x="9" y="3" width="2" height="3" fill={color} />
      <rect x="2" y="6" width="10" height="7" fill="#064E3B" stroke={color} strokeWidth="1.5" />
      <rect x="6" y="8" width="2" height="3" fill="#34D399" />
    </g>
  );
}

export function PixelTableIcon({
  x,
  y,
  size = 14,
  color = '#FDECEC',
}: {
  x: number;
  y: number;
  size?: number;
  color?: string;
}) {
  return (
    <g
      transform={`translate(${x}, ${y}) scale(${size / 14})`}
      shapeRendering="crispEdges"
    >
      <rect x="1" y="1" width="12" height="12" fill="none" stroke={color} strokeWidth="1.5" />
      <rect x="2" y="2" width="10" height="3" fill="#EF4444" />
      <rect x="6" y="5" width="1.5" height="7" fill={color} />
      <rect x="2" y="8" width="10" height="1" fill={color} />
    </g>
  );
}
