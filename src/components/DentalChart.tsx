'use client';

import { useState } from 'react';
import {
  TOOTH_CONDITIONS,
  getConditionInfo,
  getToothParts,
  normalizeToothCode,
} from '@/lib/dental';

type ChartEntry = {
  id: string;
  tooth: number;
  condition: string;
  notes: string | null;
};

type DentalChartProps = {
  entries: ChartEntry[];
  onToothClick: (tooth: number) => void;
  readOnly?: boolean;
};

// Quadrant tooth codes in left-to-right visual order (patient's Right on left, patient's Left on right)
const UPPER_RIGHT = [108, 107, 106, 105, 104, 103, 102, 101]; // 8..1
const UPPER_LEFT = [201, 202, 203, 204, 205, 206, 207, 208];  // 1..8
const LOWER_RIGHT = [308, 307, 306, 305, 304, 303, 302, 301]; // 8..1
const LOWER_LEFT = [401, 402, 403, 404, 405, 406, 407, 408];  // 1..8

export default function DentalChart({ entries, onToothClick, readOnly = false }: DentalChartProps) {
  const [hoveredTooth, setHoveredTooth] = useState<number | null>(null);

  const getEntry = (toothCode: number) =>
    entries.find((e) => normalizeToothCode(e.tooth) === toothCode);

  const renderTooth = (toothCode: number, x: number, y: number, isUpper: boolean) => {
    const entry = getEntry(toothCode);
    const conditionKey = entry?.condition || 'HEALTHY';
    const condInfo = getConditionInfo(conditionKey);
    const { quadrantLabel, number: displayNum } = getToothParts(toothCode);
    const isHovered = hoveredTooth === toothCode;

    const width = 42;
    const height = 54;
    const rx = 8;

    return (
      <g
        key={toothCode}
        transform={`translate(${x}, ${y})`}
        onClick={() => !readOnly && onToothClick(toothCode)}
        onMouseEnter={() => setHoveredTooth(toothCode)}
        onMouseLeave={() => setHoveredTooth(null)}
        style={{ cursor: readOnly ? 'default' : 'pointer' }}
      >
        <rect
          x={-width / 2}
          y={-height / 2}
          width={width}
          height={height}
          rx={rx}
          fill={condInfo.color}
          stroke={isHovered ? '#111827' : '#e5e7eb'}
          strokeWidth={isHovered ? 2.5 : 1.5}
          opacity={isHovered ? 0.92 : 1}
          style={{ transition: 'all 0.15s ease' }}
        />
        <text
          y={-2}
          textAnchor="middle"
          fill="white"
          fontSize="15"
          fontWeight="bold"
          style={{ pointerEvents: 'none' }}
        >
          {displayNum}
        </text>
        <text
          y={15}
          textAnchor="middle"
          fill="white"
          fontSize="8.5"
          fontWeight="600"
          opacity={0.95}
          style={{ pointerEvents: 'none' }}
        >
          {conditionKey === 'HEALTHY' ? '' : condInfo.short}
        </text>
        {isHovered && (
          <g transform={`translate(0, ${isUpper ? height / 2 + 12 : -height / 2 - 34})`}>
            <rect x={-76} y={0} width={152} height={26} rx={6} fill="#111827" />
            <text y={17} textAnchor="middle" fill="white" fontSize="10.5" fontWeight="500">
              {quadrantLabel} {displayNum}: {condInfo.label}
            </text>
          </g>
        )}
      </g>
    );
  };

  const spacing = 50;
  const leftStartX = 48;
  const gapAtMidline = 22;
  const midlineX = leftStartX + spacing * 7 + spacing / 2 + gapAtMidline / 2;
  const rightStartX = midlineX + gapAtMidline / 2 + spacing / 2;
  const upperY = 82;
  const archLineY = 138;
  const lowerY = 194;

  return (
    <div className="w-full space-y-5">
      <div className="w-full overflow-x-auto">
        <svg viewBox="0 0 880 265" className="w-full max-w-4xl mx-auto" style={{ minWidth: '720px' }}>
          <rect x="0" y="0" width="880" height="265" rx="12" fill="#f9fafb" />

          <text x="440" y="26" textAnchor="middle" fill="#1f2937" fontSize="15" fontWeight="600">
            Dental Chart — Quadrant Numbering (1–8 Upper &amp; Lower, Right &amp; Left)
          </text>

          {/* Quadrant Labels */}
          <text x="24" y="48" fill="#4b5563" fontSize="12" fontWeight="600">
            Upper Right (UR)
          </text>
          <text x="856" y="48" textAnchor="end" fill="#4b5563" fontSize="12" fontWeight="600">
            Upper Left (UL)
          </text>
          <text x="24" y="248" fill="#4b5563" fontSize="12" fontWeight="600">
            Lower Right (LR)
          </text>
          <text x="856" y="248" textAnchor="end" fill="#4b5563" fontSize="12" fontWeight="600">
            Lower Left (LL)
          </text>

          {/* Palmer Crosshair Dividers */}
          <line
            x1={midlineX}
            y1={42}
            x2={midlineX}
            y2={236}
            stroke="#9ca3af"
            strokeWidth={1.75}
            strokeDasharray="6,4"
          />
          <line
            x1={24}
            y1={archLineY}
            x2={856}
            y2={archLineY}
            stroke="#cbd5e1"
            strokeWidth={1.5}
          />
          <text x={midlineX} y="254" textAnchor="middle" fill="#6b7280" fontSize="10" fontWeight="500">
            Midline
          </text>

          {/* Upper Right: 8..1 */}
          {UPPER_RIGHT.map((code, i) => renderTooth(code, leftStartX + i * spacing, upperY, true))}
          {/* Upper Left: 1..8 */}
          {UPPER_LEFT.map((code, i) => renderTooth(code, rightStartX + i * spacing, upperY, true))}

          {/* Lower Right: 8..1 */}
          {LOWER_RIGHT.map((code, i) => renderTooth(code, leftStartX + i * spacing, lowerY, false))}
          {/* Lower Left: 1..8 */}
          {LOWER_LEFT.map((code, i) => renderTooth(code, rightStartX + i * spacing, lowerY, false))}
        </svg>
      </div>

      {/* Color Indication Legend */}
      <div className="bg-gray-50 border border-gray-200 rounded-xl p-4">
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
          Tooth Condition Color Guide
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-2.5">
          {TOOTH_CONDITIONS.map((cond) => (
            <div key={cond.key} className="flex items-center gap-2 text-xs text-gray-700">
              <span
                className="w-3.5 h-3.5 rounded-sm shrink-0 border border-black/10"
                style={{ backgroundColor: cond.color }}
              />
              <span className="truncate font-medium">{cond.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
