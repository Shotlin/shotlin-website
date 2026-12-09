import "./phone.css";
import "./shared-demo.css";
import { isLogoData } from "./brand.mjs";
import { observePhoneFit } from "./phone";

const frame = document.querySelector<HTMLIFrameElement>("[data-frame]")!;
const device = document.querySelector<HTMLDivElement>("[data-phone-fit]")!;
const phone = document.querySelector<HTMLDivElement>("[data-phone]")!;
const status = document.querySelector<HTMLElement>("[data-status]")!;
const heading = document.querySelector<HTMLElement>("[data-heading]")!;
const message = document.querySelector<HTMLElement>("[data-message]")!;
const back = document.querySelector<HTMLAnchorElement>("[data-return]")!;
const unlock = document.querySelector<HTMLFormElement>("[data-unlock]")!;
const unlockButton = unlock.querySelector<HTMLButtonElement>("button")!;
const fullScreen = matchMedia("(max-width: 599px), (pointer: coarse) and (max-height: 479px)");

observePhoneFit(device, phone);

function fail(detail: string) {
  unlock.hidden = true;
  device.hidden = true;
  status.hidden = false;
  heading.textContent = "This demo is unavailable";
  message.textContent = detail;
  back.hidden = false;
}

async function boot(password?: string) {
  const token = new URL(location.href).searchParams.get("id");
  const business = location.pathname.match(/^\/fullmart\/demo\/([a-z0-9]+(?:-[a-z0-9]+)*)\/?$/)?.[1];
  if (!business && (!token || !/^[a-f0-9]{48}$/.test(token))) {
    fail("Open the demo link from a saved estimate.");
    return;
  }

  try {
    const query = business ? `business=${business}` : `demo=${token}`;
    const headers = password ? { "X-FullMart-Demo-Password": password } : undefined;
    const response = await fetch(`/api/fullmart/quotes?${query}`, { headers, signal: AbortSignal.timeout(12000) });
    if (response.status === 401 && business) {
      heading.textContent = "Open your FullMart demo";
      message.textContent = password ? "That password didn’t match. Try again." : "Enter the password shared with this demo.";
      unlock.hidden = false;
      return;
    }
    if (!response.ok) {
      fail(response.status === 404 ? "This link has expired or could not be found." : "Try opening the link again in a moment.");
      return;
    }
    const config = await response.json();
    unlock.hidden = true;
    unlock.reset();
    heading.textContent = "Opening your app";
    message.textContent = "Loading the FullMart demo…";
    const brand = typeof config.brand === "string" && config.brand.trim() ? config.brand : "FullMart";
    document.title = `${brand} · Shotlin Demo`;
    frame.title = `${brand} customer app`;
    if (isLogoData(config.logo)) document.querySelector<HTMLLinkElement>('link[rel="icon"]')!.href = config.logo;

    let frameReady = false;
    const configurePreview = () => {
      if (!frameReady || device.hidden) return;
      frame.contentWindow?.postMessage(JSON.stringify({ ...config, standalone: fullScreen.matches }), location.origin);
    };
    fullScreen.addEventListener("change", configurePreview);

    const timeout = window.setTimeout(() => fail("Reload this page to try loading your app again."), 15000);
    window.addEventListener("message", (event) => {
      if (event.origin !== location.origin || event.source !== frame.contentWindow || typeof event.data !== "string") return;
      let data: { type?: string };
      try { data = JSON.parse(event.data); } catch { return; }
      if (data?.type === "fullmart:ready") {
        frameReady = true;
        configurePreview();
      } else if (data?.type === "fullmart:active" && !device.hidden) {
        clearTimeout(timeout);
        status.hidden = true;
        device.inert = false;
        device.classList.add("is-ready");
      }
    });
    device.hidden = false;
    frame.src = "/fullmart-preview/index.html";
  } catch {
    fail("Reload this page to try again.");
  }
}

unlock.addEventListener("submit", async (event) => {
  event.preventDefault();
  unlockButton.disabled = true;
  try { await boot(String(new FormData(unlock).get("password") || "").trim()); }
  finally { unlockButton.disabled = false; }
});
void boot();
