import { useEffect, type PointerEvent } from "react";
import s from "./software.module.css";

// Only local event names and placements. A configured tag manager can consume these.
export function track(event: string, placement: string) {
  const host = window as Window & { dataLayer?: Array<Record<string, string>> };
  (host.dataLayer ??= []).push({ event: "lndry_" + event, placement });
}

const waves = new WeakMap<HTMLElement, () => void>();
export function wave(event: PointerEvent<HTMLElement>) {
  const host = (event.target as HTMLElement).closest<HTMLElement>(
    "[data-wave]",
  );
  if (
    !host ||
    host.matches(":disabled") ||
    event.currentTarget.dataset.paused === "true" ||
    matchMedia("(prefers-reduced-motion: reduce)").matches
  )
    return;
  const press = event.type === "pointerdown";
  if (
    !press &&
    event.relatedTarget instanceof Node &&
    host.contains(event.relatedTarget)
  )
    return;
  waves.get(host)?.();
  const canvas = document.createElement("canvas"),
    ctx = canvas.getContext("2d");
  if (!ctx) return;
  canvas.className = s.burst;
  canvas.setAttribute("aria-hidden", "true");
  const bounds = host.getBoundingClientRect(),
    w = (canvas.width = host.clientWidth),
    h = (canvas.height = host.clientHeight);
  const cells: { x: number; y: number; delay: number; colour: string }[] = [];
  for (let x = 0; x < w; x += 4)
    for (let y = 0; y < h; y += 4) {
      const delay =
        (Math.hypot(
          x - event.clientX + bounds.left,
          y - event.clientY + bounds.top,
        ) /
          Math.hypot(w, h)) *
          (press ? 170 : 230) +
        Math.random() * (press ? 70 : 100);
      const bright = Math.random() < (press ? 0.3 : 0.11);
      cells.push({
        x,
        y,
        delay,
        colour: bright
          ? Math.random() < 0.5
            ? "#96a9ff"
            : "#4a6af8"
          : "#192249",
      });
    }
  host.appendChild(canvas);
  let frame = 0;
  const clear = () => {
    cancelAnimationFrame(frame);
    canvas.remove();
    waves.delete(host);
  };
  waves.set(host, clear);
  const start = performance.now();
  function draw(now: number) {
    const age = now - start;
    if (age > 590 || !host?.isConnected) {
      clear();
      return;
    }
    ctx!.clearRect(0, 0, w, h);
    for (const cell of cells) {
      const t = (age - cell.delay) / (press ? 190 : 230);
      if (t < 0 || t > 1) continue;
      ctx!.globalAlpha = (1 - t) * 0.88;
      ctx!.fillStyle = cell.colour;
      ctx!.fillRect(cell.x, cell.y, 3.7, 3.7);
    }
    frame = requestAnimationFrame(draw);
  }
  frame = requestAnimationFrame(draw);
}

export function useSoapTrail(paused: boolean) {
  useEffect(() => {
    if (paused) return;
    const fine = matchMedia(
      "(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)",
    );
    let x = 0,
      y = 0,
      last = 0;
    const drops = new Set<HTMLElement>();
    function move(e: globalThis.PointerEvent) {
      if (
        !fine.matches ||
        e.pointerType !== "mouse" ||
        e.timeStamp - last < 38 ||
        Math.hypot(e.clientX - x, e.clientY - y) < 23
      )
        return;
      const target = e.target as Element;
      if (
        !target.closest("." + s.page) ||
        target.closest("input,textarea,video,dialog")
      )
        return;
      x = e.clientX;
      y = e.clientY;
      last = e.timeStamp;
      const bubble = document.createElement("i");
      bubble.className = s.suds;
      bubble.style.width = bubble.style.height = 4 + Math.random() * 5 + "px";
      document.body.append(bubble);
      drops.add(bubble);
      bubble.animate(
        [
          { transform: `translate(${x + 17}px,${y + 18}px)`, opacity: 0.72 },
          {
            transform: `translate(${x + 7 + Math.random() * 20}px,${y - 10}px) scale(.4)`,
            opacity: 0,
          },
        ],
        440,
      ).onfinish = () => {
        drops.delete(bubble);
        bubble.remove();
      };
    }
    window.addEventListener("pointermove", move, { passive: true });
    return () => {
      window.removeEventListener("pointermove", move);
      drops.forEach((drop) => drop.remove());
    };
  }, [paused]);
}
