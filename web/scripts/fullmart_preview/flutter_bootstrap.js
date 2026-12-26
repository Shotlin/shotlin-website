{{flutter_js}}
{{flutter_build_config}}

// Sharpness: Flutter draws at the screen's real pixel density so text and photos stay crisp on high-resolution
// phones. Only genuinely low-end devices (3 GB of memory or less, or 4 CPU cores or fewer) are capped at 2x, which
// keeps their scrolling at full frame rate. Nothing is capped by screen size alone.
const nativeDpr = Object.getOwnPropertyDescriptor(window, 'devicePixelRatio')?.get?.bind(window);
// Chrome reports memory, so use it with the core count there. Safari reports neither memory nor real core counts
// (iPhones say 4), so elsewhere only 2-core devices count as low-end and iPhones keep full quality.
const cores = navigator.hardwareConcurrency ?? 8;
const lowEnd = navigator.deviceMemory !== undefined ? navigator.deviceMemory <= 3 || cores <= 4 : cores <= 2;
const maxDpr = lowEnd ? 2 : 3;
if (nativeDpr && nativeDpr() > maxDpr) {
  Object.defineProperty(window, 'devicePixelRatio', {
    configurable: true,
    get: () => Math.min(nativeDpr(), maxDpr),
  });
}

// A fixed-size iframe can keep its CSS dimensions when the browser moves
// between displays or changes zoom. Flutter still needs new pixel metrics.
function watchDisplayResolution() {
  const current = matchMedia(`(resolution: ${nativeDpr?.() ?? window.devicePixelRatio}dppx)`);
  current.addEventListener('change', () => {
    watchDisplayResolution();
    requestAnimationFrame(() => {
      (window.visualViewport ?? window).dispatchEvent(new Event('resize'));
    });
  }, { once: true });
}

watchDisplayResolution();
// Stable CanvasKit everywhere: the "chromium" build on Chrome/Edge/Android, the full build on Safari and Firefox.
// Flutter's experimental WebParagraph text engine is deliberately not used and its files are not shipped.
_flutter.loader.load();
