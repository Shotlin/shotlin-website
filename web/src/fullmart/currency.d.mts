export const USD_PER_INR: number;
export const GST_RATE: number;
export function toUsd(inr: number): number;
export function internationalLines<Line extends { id: string; monthly: number; purchase: number }>(
  lines: Line[], catalog: { modules: { id: string }[]; international?: { monthly: number; first: number; extra: number } }): Line[];
