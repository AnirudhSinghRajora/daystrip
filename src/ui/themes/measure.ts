// Only used by tests, to measure whether colours can be read.

/** What WCAG AA asks of normal text. */
export const READABLE = 4.5;

export const channels = (color: string) => {
  if (!/^#[0-9A-F]{6}$/.test(color)) throw new Error(`${color} should look like #1A2B3C`);
  return [1, 3, 5].map((at) => Number.parseInt(color.slice(at, at + 2), 16) / 255);
};
const luminance = (rgb: number[]) => {
  const [r = 0, g = 0, b = 0] = rgb.map((c) =>
    c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4,
  );
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export function contrast(one: number[], other: number[]) {
  const [light = 0, dark = 0] = [luminance(one), luminance(other)].sort((a, b) => b - a);
  return (light + 0.05) / (dark + 0.05);
}
export const between = (from: number[], to: number[], share: number) =>
  from.map((value, index) => value + ((to[index] ?? 0) - value) * share);
