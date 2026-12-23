import type { StatusLevel } from '../types/irrigation';

export function roundTo(value: number, decimals = 4): number {
  if (!Number.isFinite(value)) return 0;
  const factor = Math.pow(10, decimals);
  return Math.round((value + Number.EPSILON) * factor) / factor;
}

export function fmt(value: number, decimals = 2): string {
  if (!Number.isFinite(value)) return '—';
  return roundTo(value, decimals).toFixed(decimals);
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

const STATUS_PRIORITY: Record<StatusLevel, number> = {
  optimo: 0,
  alerta: 1,
  critico: 2,
};

export function worstStatus(...statuses: StatusLevel[]): StatusLevel {
  let worst: StatusLevel = 'optimo';
  for (const s of statuses) {
    if (STATUS_PRIORITY[s] > STATUS_PRIORITY[worst]) {
      worst = s;
    }
  }
  return worst;
}

/**
 * 1D linear interpolation with clamping at table bounds.
 */
export function linearInterpolate(xs: number[], ys: number[], x: number): number {
  if (xs.length === 0 || xs.length !== ys.length) {
    throw new Error('Los arreglos de interpolación lineal deben tener igual longitud y no estar vacíos.');
  }
  if (x <= xs[0]) return ys[0];
  const last = xs.length - 1;
  if (x >= xs[last]) return ys[last];

  for (let i = 0; i < last; i++) {
    if (x >= xs[i] && x <= xs[i + 1]) {
      const span = xs[i + 1] - xs[i];
      if (span === 0) return ys[i];
      const t = (x - xs[i]) / span;
      return ys[i] + t * (ys[i + 1] - ys[i]);
    }
  }
  return ys[last];
}

/**
 * 2D bilinear interpolation on a grid matrix[rowIdx][colIdx] with clamping at table bounds.
 */
export function bilinearInterpolate(
  rowKeys: number[],
  colKeys: number[],
  matrix: number[][],
  rowVal: number,
  colVal: number
): number {
  const clampIndex = (keys: number[], val: number): [number, number, number] => {
    if (val <= keys[0]) return [0, 0, 0];
    const last = keys.length - 1;
    if (val >= keys[last]) return [last, last, 0];
    for (let i = 0; i < last; i++) {
      if (val >= keys[i] && val <= keys[i + 1]) {
        const span = keys[i + 1] - keys[i];
        return [i, i + 1, span === 0 ? 0 : (val - keys[i]) / span];
      }
    }
    return [last, last, 0];
  };

  const [r0, r1, tr] = clampIndex(rowKeys, rowVal);
  const [c0, c1, tc] = clampIndex(colKeys, colVal);

  const q00 = matrix[r0][c0];
  const q01 = matrix[r0][c1];
  const q10 = matrix[r1][c0];
  const q11 = matrix[r1][c1];

  const top = q00 + tc * (q01 - q00);
  const bottom = q10 + tc * (q11 - q10);
  return top + tr * (bottom - top);
}
