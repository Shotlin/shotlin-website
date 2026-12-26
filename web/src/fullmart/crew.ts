/** Founders showcase: reveals on scroll, then a light pointer / scroll parallax. Pure decoration; all text is static HTML. */
export function initCrew() {
  const section = document.querySelector<HTMLElement>("[data-crew]");
  const stage = section?.querySelector<HTMLElement>("[data-crew-stage]");
  if (!section || !stage) return;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced) return;
  section.classList.add("is-armed");

  let inView = false;
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    if (inView) section.classList.add("is-in");
  }, { threshold: 0.2 }).observe(section);

  let frame = 0;
  const schedule = (fn: () => void) => { if (!frame) frame = requestAnimationFrame(() => { frame = 0; fn(); }); };

  if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
    stage.addEventListener("pointermove", (event) => {
      const box = stage.getBoundingClientRect();
      const x = ((event.clientX - box.left) / box.width - 0.5) * 2;
      const y = ((event.clientY - box.top) / box.height - 0.5) * 2;
      schedule(() => { stage.style.setProperty("--mx", x.toFixed(3)); stage.style.setProperty("--my", y.toFixed(3)); });
    });
    stage.addEventListener("pointerleave", () => { stage.style.setProperty("--mx", "0"); stage.style.setProperty("--my", "0"); });
  }

  // Scroll parallax (works on touch too): tiles drift gently as the section passes through the screen.
  addEventListener("scroll", () => {
    if (!inView) return;
    schedule(() => {
      const box = stage.getBoundingClientRect();
      const progress = (box.top + box.height / 2 - innerHeight / 2) / innerHeight;
      stage.style.setProperty("--sy", Math.max(-1, Math.min(1, progress)).toFixed(3));
    });
  }, { passive: true });
}
