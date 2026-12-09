{{flutter_js}}
{{flutter_build_config}}

// A fixed-size iframe can keep its CSS dimensions when the browser moves
// between displays or changes zoom. Flutter still needs new pixel metrics.
function watchDisplayResolution() {
  const current = matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`);
  current.addEventListener('change', () => {
    watchDisplayResolution();
    requestAnimationFrame(() => {
      (window.visualViewport ?? window).dispatchEvent(new Event('resize'));
    });
  }, { once: true });
}

watchDisplayResolution();
_flutter.loader.load({ config: { canvasKitVariant: 'full' } });
