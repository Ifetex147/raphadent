export type ToothConditionInfo = {
  key: string;
  label: string;
  short: string;
  color: string;
  badgeClass: string;
};

export const TOOTH_CONDITIONS: ToothConditionInfo[] = [
  { key: 'HEALTHY', label: 'Healthy', short: '', color: '#22c55e', badgeClass: 'bg-green-100 text-green-800' },
  { key: 'CARIES', label: 'Caries', short: 'CAR', color: '#e11d48', badgeClass: 'bg-rose-100 text-rose-800' },
  { key: 'DECAYED', label: 'Decayed', short: 'DEC', color: '#ef4444', badgeClass: 'bg-red-100 text-red-800' },
  { key: 'DISCOLORED', label: 'Discolored', short: 'DIS', color: '#d97706', badgeClass: 'bg-amber-100 text-amber-800' },
  { key: 'BROKEN', label: 'Broken', short: 'BRK', color: '#b91c1c', badgeClass: 'bg-red-200 text-red-900' },
  { key: 'RESORPTION', label: 'Resorption', short: 'RES', color: '#db2777', badgeClass: 'bg-pink-100 text-pink-800' },
  { key: 'CRACKED', label: 'Cracked', short: 'CRK', color: '#ca8a04', badgeClass: 'bg-yellow-100 text-yellow-800' },
  { key: 'FILLED', label: 'Filled', short: 'FIL', color: '#3b82f6', badgeClass: 'bg-blue-100 text-blue-800' },
  { key: 'ROOT_CANAL', label: 'Root Canal', short: 'RCT', color: '#f97316', badgeClass: 'bg-orange-100 text-orange-800' },
  { key: 'CROWN', label: 'Crown', short: 'CRN', color: '#8b5cf6', badgeClass: 'bg-purple-100 text-purple-800' },
  { key: 'BRIDGE', label: 'Bridge', short: 'BRG', color: '#6366f1', badgeClass: 'bg-indigo-100 text-indigo-800' },
  { key: 'IMPLANT', label: 'Implant', short: 'IMP', color: '#14b8a6', badgeClass: 'bg-teal-100 text-teal-800' },
  { key: 'MISSING', label: 'Missing', short: 'MIS', color: '#9ca3af', badgeClass: 'bg-gray-100 text-gray-800' },
  { key: 'EXTRACTED', label: 'Extracted', short: 'EXT', color: '#4b5563', badgeClass: 'bg-gray-200 text-gray-800' },
  { key: 'ABSCESS', label: 'Abscess', short: 'ABS', color: '#991b1b', badgeClass: 'bg-red-100 text-red-900' },
  { key: 'WEAR', label: 'Wear', short: 'WER', color: '#a16207', badgeClass: 'bg-amber-100 text-amber-900' },
  { key: 'IMPACTED', label: 'Impacted', short: 'ICD', color: '#7c3aed', badgeClass: 'bg-violet-100 text-violet-800' },
  { key: 'SENSITIVE', label: 'Sensitive', short: 'SEN', color: '#0ea5e9', badgeClass: 'bg-sky-100 text-sky-800' },
  { key: 'CALCULUS', label: 'Calculus', short: 'CAL', color: '#65a30d', badgeClass: 'bg-lime-100 text-lime-800' },
  { key: 'MOBILITY', label: 'Mobility', short: 'MOB', color: '#ea580c', badgeClass: 'bg-orange-200 text-orange-900' },
];

export const TOOTH_CONDITION_MAP: Record<string, ToothConditionInfo> = Object.fromEntries(
  TOOTH_CONDITIONS.map((c) => [c.key, c])
);

export function getConditionInfo(condition: string): ToothConditionInfo {
  return (
    TOOTH_CONDITION_MAP[condition] || {
      key: condition,
      label: condition.replace(/_/g, ' '),
      short: condition.slice(0, 3),
      color: '#6b7280',
      badgeClass: 'bg-gray-100 text-gray-800',
    }
  );
}

/**
 * Quadrant encoding stored in DentalChart.tooth (Int):
 * - 101..108 = Upper Right (UR 1..8)
 * - 201..208 = Upper Left  (UL 1..8)
 * - 301..308 = Lower Right (LR 1..8)
 * - 401..408 = Lower Left  (LL 1..8)
 *
 * Legacy Universal 1..32 codes are automatically mapped to their quadrant equivalent.
 */
export const QUADRANTS = {
  1: { code: 'UR', label: 'Upper Right' },
  2: { code: 'UL', label: 'Upper Left' },
  3: { code: 'LR', label: 'Lower Right' },
  4: { code: 'LL', label: 'Lower Left' },
} as const;

export function normalizeToothCode(tooth: number): number {
  if (tooth >= 101 && tooth <= 408) return tooth;
  // Map legacy Universal 1..32 to quadrant code
  if (tooth >= 1 && tooth <= 8) return 100 + (9 - tooth);
  if (tooth >= 9 && tooth <= 16) return 200 + (tooth - 8);
  if (tooth >= 17 && tooth <= 24) return 400 + (25 - tooth);
  if (tooth >= 25 && tooth <= 32) return 300 + (33 - tooth);
  return tooth;
}

export function getToothParts(tooth: number): {
  quadrantCode: string;
  quadrantLabel: string;
  number: number;
} {
  const normalized = normalizeToothCode(tooth);
  const q = Math.floor(normalized / 100) as 1 | 2 | 3 | 4;
  const num = normalized % 100;
  const info = QUADRANTS[q];
  if (info && num >= 1 && num <= 8) {
    return {
      quadrantCode: info.code,
      quadrantLabel: info.label,
      number: num,
    };
  }
  return {
    quadrantCode: 'T',
    quadrantLabel: 'Tooth',
    number: tooth,
  };
}

export function formatToothLabel(tooth: number): string {
  const { quadrantCode, number } = getToothParts(tooth);
  return `${quadrantCode} ${number}`;
}

export function formatToothFullLabel(tooth: number): string {
  const { quadrantLabel, number } = getToothParts(tooth);
  return `${quadrantLabel} — Tooth ${number}`;
}
