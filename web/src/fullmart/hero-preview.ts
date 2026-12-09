import catalog from "./catalog.json";
import { lowEndDevice } from "./device";
import { observePhoneFit } from "./phone";

const idleMs = 12_000;
const tour = catalog.modules.flatMap(({ id, name }) => [
  { action: "home", module: id, delay: id === "grocery" ? 2200 : 1900, label: name },
  ...(id === "grocery" ? [{ action: "swipe", module: id, delay: 1800, label: name }] : []),
  { action: "detail", module: id, delay: 2800, label: name },
  { action: "back", module: id, delay: 1300, label: name },
  ...(id === "grocery" ? [{ action: "founders", module: id, delay: 4400, label: "Shotlin founders" }] : []),
]);

export function initHeroPreview() {
  const stage = document.querySelector<HTMLElement>("[data-hero-preview]")!;
  const frame = stage.querySelector<HTMLIFrameElement>("[data-hero-frame]")!;
  const toggle = stage.querySelector<HTMLButtonElement>("[data-tour-toggle]")!;
  const launch = stage.querySelector<HTMLButtonElement>("[data-hero-launch]")!;
  const poster = stage.querySelector<HTMLImageElement>("[data-hero-poster]")!;
  const mobile = matchMedia("(max-width: 740px)");
  const loader = stage.querySelector<HTMLElement>("[data-hero-loading]")!;
  const founders = stage.querySelector<HTMLButtonElement>("[data-hero-founders]")!;
  const status = stage.querySelector<HTMLElement>("[data-tour-status]")!;
  const builder = document.querySelector<HTMLDialogElement>("[data-builder]")!;
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  observePhoneFit(stage.querySelector<HTMLElement>("[data-hero-fit]")!, stage.querySelector<HTMLElement>("[data-hero-phone]")!);

  let ready = false;
  let visible = false;
  let enabled = !reducedMotion.matches && !mobile.matches;
  let resumeAt = 0;
  let timer = 0;
  let loadTimeout = 0;
  let index = 0;
  let editing = false;
  let pressing = false;

  function send(message: object) {
    frame.contentWindow?.postMessage(JSON.stringify(message), location.origin);
  }

  function updateVisibility() {
    if (ready) send({ type: "fullmart:visibility", visible: visible && !builder.open && !document.hidden });
  }

  function schedule(delay = 0) {
    clearTimeout(timer);
    if (!ready || !visible || document.hidden || builder.open || !enabled || editing || pressing) return;
    timer = window.setTimeout(() => {
      if (!visible || document.hidden || builder.open || !enabled || editing || pressing) return;
      const remaining = resumeAt - Date.now();
      if (remaining > 0) {
        schedule(remaining);
        return;
      }
      const step = tour[index];
      index = (index + 1) % tour.length;
      resumeAt = 0;
      send({ type: "fullmart:tour", action: step.action, module: step.module });
      status.textContent = `Auto tour · ${step.label}`;
      schedule(step.delay);
    }, delay);
  }

  function takeControl() {
    const wasInControl = resumeAt > Date.now();
    index = 0;
    resumeAt = Date.now() + idleMs;
    if (!wasInControl) {
      send({ type: "fullmart:tour", action: "interrupt" });
      status.textContent = "You’re in control";
    }
    schedule(idleMs);
  }

  function keyboardIsOpen() {
    let focus = frame.contentDocument?.activeElement;
    while (focus?.shadowRoot?.activeElement) focus = focus.shadowRoot.activeElement;
    return !!focus?.matches("textarea, [contenteditable=true], input:not([type=checkbox]):not([type=radio])");
  }

  function releasePointer() {
    if (!pressing) return;
    pressing = false;
    takeControl();
  }

  frame.addEventListener("load", () => {
    const doc = frame.contentDocument;
    if (!doc) return;
    doc.addEventListener("pointerdown", () => { pressing = true; takeControl(); }, true);
    for (const event of ["pointerup", "pointercancel"]) {
      doc.defaultView?.addEventListener(event, releasePointer, true);
    }
    doc.defaultView?.addEventListener("blur", () => {
      pressing = false;
      editing = false;
      schedule();
    });
    for (const event of ["wheel", "keydown", "click", "input"]) doc.addEventListener(event, takeControl, { capture: true, passive: true });
    for (const event of ["focusin", "focusout"]) {
      doc.addEventListener(event, () => {
        queueMicrotask(() => {
          if (!resumeAt) return;
          editing = keyboardIsOpen();
          schedule();
        });
      });
    }
  });
  window.addEventListener("pointerup", releasePointer, true);
  founders.addEventListener("click", () => {
    takeControl();
    send({ type: "fullmart:tour", action: "show-founders", module: "grocery" });
  });

  function load() {
    if (builder.open) return;
    launch.hidden = true;
    loader.hidden = false;
    frame.hidden = false;
    loader.textContent = "Loading the live app…";
    frame.src = `/fullmart-preview/index.html?view=walkthrough${lowEndDevice() ? "&performance=mobile" : ""}`;
    loadTimeout = window.setTimeout(() => {
      const retry = document.createElement("button");
      retry.textContent = "Reload the live app";
      retry.addEventListener("click", load, { once: true });
      loader.replaceChildren(retry);
    }, 18000);
  }

  window.addEventListener("message", (event) => {
    if (event.origin !== location.origin || event.source !== frame.contentWindow || typeof event.data !== "string") return;
    let message;
    try { message = JSON.parse(event.data); } catch { return; }
    if (message?.type !== "fullmart:ready") return;
    clearTimeout(loadTimeout);
    send({
      type: "fullmart:configure", modules: catalog.modules.map(({ id }) => id),
      focus: "grocery", brand: "", layout: "original", sections: catalog.sections.map(({ id }) => id), services: [],
    });
    ready = true;
    frame.hidden = false;
    frame.inert = false;
    poster.hidden = true;
    loader.hidden = true;
    toggle.hidden = false;
    founders.hidden = false;
    refreshToggle();
    updateVisibility();
    schedule(1000);
  });

  function refreshToggle() {
    toggle.textContent = enabled ? "Pause tour" : "Play tour";
    if (!enabled) status.textContent = "Explore the app";
  }

  toggle.addEventListener("click", () => {
    enabled = !enabled;
    if (!enabled) send({ type: "fullmart:tour", action: "interrupt" });
    else { index = 0; resumeAt = 0; }
    refreshToggle();
    schedule();
  });
  reducedMotion.addEventListener("change", () => {
    enabled = !reducedMotion.matches && !mobile.matches;
    if (!enabled) send({ type: "fullmart:tour", action: "interrupt" });
    refreshToggle();
    schedule();
  });
  function requestPreview() {
    if (!frame.hasAttribute("src")) load();
    else if (ready) takeControl();
  }

  launch.hidden = !mobile.matches;
  launch.addEventListener("click", requestPreview);
  document.querySelector("[data-hero-try]")!.addEventListener("click", requestPreview);
  document.addEventListener("visibilitychange", () => { updateVisibility(); schedule(); });
  new MutationObserver(() => {
    if (builder.open) {
      if (mobile.matches && frame.hasAttribute("src")) {
        clearTimeout(loadTimeout);
        ready = false;
        frame.inert = true;
        frame.hidden = true;
        frame.removeAttribute("src");
        loader.hidden = true;
        poster.hidden = false;
        launch.hidden = false;
        toggle.hidden = true;
        founders.hidden = true;
      } else if (ready) {
        send({ type: "fullmart:tour", action: "interrupt" });
      }
    } else if (!mobile.matches && visible && !frame.hasAttribute("src")) {
      load();
    }
    updateVisibility();
    schedule();
  }).observe(builder, { attributes: true, attributeFilter: ["open"] });
  new IntersectionObserver(([entry]) => {
    visible = entry.intersectionRatio >= .25;
    if (visible && !mobile.matches && !builder.open && !frame.hasAttribute("src")) load();
    updateVisibility();
    schedule();
  }, { threshold: [0, .25] }).observe(stage);
}
