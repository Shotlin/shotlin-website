/**
 * True only on genuinely low-end devices (Chrome: 3 GB of memory or less, or 4 CPU cores or fewer; other browsers: 2 cores or fewer).
 * Those get the FullMart app's lighter "performance=mobile" mode (no decorative animations). Every other phone
 * gets the full-quality app with animations, at its real screen sharpness. Screen size alone never downgrades it.
 */
export function lowEndDevice(): boolean {
  const nav = navigator as Navigator & { deviceMemory?: number };
  const cores = nav.hardwareConcurrency ?? 8;
  // Chrome reports memory; Safari reports neither memory nor real core counts (iPhones say 4), so outside Chrome
  // only 2-core devices count as low-end and iPhones keep full quality.
  return nav.deviceMemory !== undefined ? nav.deviceMemory <= 3 || cores <= 4 : cores <= 2;
}
