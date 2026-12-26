export function observePhoneFit(stage: HTMLElement, phone: HTMLElement) {
  new ResizeObserver(([{ contentRect }]) => {
    const { offsetWidth, offsetHeight } = phone;
    if (!contentRect.width || !contentRect.height || !offsetWidth || !offsetHeight) return;
    // Scale the hardware and the screen together. The embedded app keeps its logical viewport.
    const scale = Math.min(1, contentRect.width / offsetWidth, contentRect.height / offsetHeight);
    phone.style.setProperty("--phone-scale", String(scale));
  }).observe(stage);
}
