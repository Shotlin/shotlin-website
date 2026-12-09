{{flutter_js}}
{{flutter_build_config}}

// A fixed-size iframe can keep its CSS dimensions when the browser moves
// between displays or changes zoom. Flutter still needs new pixel metrics.
const compact = new URLSearchParams(location.search).get('performance') === 'mobile';
const nativeDpr = Object.getOwnPropertyDescriptor(window, 'devicePixelRatio')?.get?.bind(window);
if (compact && nativeDpr) {
  Object.defineProperty(window, 'devicePixelRatio', {
    configurable: true,
    get: () => Math.min(nativeDpr(), 1.5),
  });
}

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
_flutter.loader.load({ config: { preferWebParagraph: true } });
