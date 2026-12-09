export const defaultColour: string;
export const logoPrefix: string;
export type Palette = Record<"seed" | "action" | "dark" | "tint" | "soft" | "border" | "line" | "surface" | "highlight", string>;
export function isHexColour(value: unknown): value is string;
export function isLogoData(value: unknown): value is string;
export function makePalette(value: unknown): Palette | null;
export function colourNumber(value: string): number;
