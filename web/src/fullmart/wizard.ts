import { track } from "../track";
import bundledCatalog from "./catalog.json";
import { lowEndDevice } from "./device";
import site from "../../site.config.json";
import { colourNumber, defaultColour, isHexColour, isLogoData, makePalette } from "./brand.mjs";
import { makeLogo, readLogo } from "./logo";
import { observePhoneFit } from "./phone";
import { detectedPhoneCountry, parseWhatsAppNumber, phoneCountry, phoneCountryOptions } from "./phone-country";
import { internationalLines, toUsd } from "./currency.mjs";
import { cachedRegion, getRegion } from "../region";

let catalog = bundledCatalog;

type Plan = "monthly" | "purchase";
type Currency = "INR" | "USD";
type Group = "modules" | "services" | "extras";
type Selection = Record<Group, string[]>;
type Draft = Selection & {
  brand: string;
  logo: string;
  logoMode: "none" | "generated" | "uploaded";
  layout: string;
  colour: string;
  customColour: string;
  sections: string[];
  ideas: string[];
  plan: Plan;
};
type SavedQuote = {
  quoteNumber: string;
  createdAt: string;
  totals: Record<Plan, number>;
  demoPrices: boolean;
  pdf: string;
  apk: string | null;
  demo: string;
  lines: RateLine[];
  /** "USD" when the server already converted the amounts; missing means rupees */
  currency?: Currency;
};
type RateLine = { id: string; name: string; monthly: number; purchase: number; description?: string; requires?: string };
type Action = { group: Group; item: string };

const groups: Group[] = ["modules", "services", "extras"];
const steps = ["Stores", "Design", "Estimate", "Details"];
const storageKey = "shotlin-fullmart-builder-v2";
const sessionKey = "shotlin-fullmart-session-v1";
const sessionLifetime = 10 * 60 * 1000;

type BuilderSession = {
  until: number;
  open: boolean;
  step: number;
  draft: Draft;
  contact: { name: string; phone: string; address: string };
  country: string | null;
  savedPhone: string;
  saved: SavedQuote | null;
  request: { id: string; signature: string } | null;
};

function readSession(): BuilderSession | null {
  try {
    const session = JSON.parse(sessionStorage.getItem(sessionKey) ?? "null") as BuilderSession | null;
    if (session && session.until > Date.now() && Number.isInteger(session.step) && session.step >= 0 && session.step < steps.length) return session;
    sessionStorage.removeItem(sessionKey);
  } catch { /* Storage may be unavailable. */ }
  return null;
}

const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 0, maximumFractionDigits: 2 });
/** Rupees for India, US dollars everywhere else. Decided from the visitor's location (see ../region). */
let currency: Currency = cachedRegion() === "INTL" ? "USD" : "INR";
const priceNote = () => {
  const intl = catalog.international;
  if (currency === "USD") return `Prices are in US dollars.${intl ? " The one-time price includes POS." : ""}`;
  return `Prices exclude 18% GST${intl ? ` and are only for businesses in India. Outside India, the one-time price is US${usd.format(toUsd(intl.first))} for the first store with POS included, and US${usd.format(toUsd(intl.extra))} for each extra store` : ""}.`;
};
const ist = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" });
const text = (value: string) => value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]!);
const asset = (id: string) => `/img/fullmart/tile-${({ restaurant: "food", ecommerce: "shop", pharmacy: "medical" } as Record<string, string>)[id] ?? id}.webp`;
const attr = (value: boolean) => value ? "checked" : "";
/** Format an amount for display. `from` says what the amount is in: the rate card and old servers use rupees. */
const rowPrice = (amount: number, from: Currency = "INR") =>
  currency === "USD" ? usd.format(from === "USD" ? amount : toUsd(amount)) : inr.format(amount);
const lineGroup = { modules: "Main modules", services: "Service add-ons", extras: "Feature add-ons" };
const featureRequirements = () => new Map((catalog.extras as RateLine[]).filter(({ requires }) => requires).map(({ id, requires }) => [id, requires!]));

function readDraft(): Draft {
  const original: Draft = {
    modules: catalog.modules.map(({ id }) => id), services: [], extras: [], brand: "", logo: "", logoMode: "none",
    layout: "original", colour: "original", customColour: defaultColour,
    sections: catalog.sections.map(({ id }) => id), ideas: [], plan: "monthly",
  };
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || "null") as Partial<Draft> | null;
    if (!saved) return original;
    for (const group of groups) {
      const values = saved[group];
      if (Array.isArray(values)) original[group] = catalog[group].filter(({ id }) => values.includes(id)).map(({ id }) => id);
    }
    if (typeof saved.brand === "string") original.brand = saved.brand.slice(0, 40);
    if (catalog.layouts.some(({ id }) => saved.layout === id)) original.layout = saved.layout!;
    if (saved.colour === "custom" || catalog.colours.some(({ id }) => saved.colour === id)) original.colour = saved.colour!;
    if (isHexColour(saved.customColour)) original.customColour = saved.customColour.toLowerCase();
    if (saved.logoMode === "generated") original.logoMode = "generated";
    if (saved.logoMode === "uploaded" && isLogoData(saved.logo)) Object.assign(original, { logo: saved.logo, logoMode: "uploaded" });
    if (saved.plan === "purchase") original.plan = "purchase";
    const sections = saved.sections;
    if (Array.isArray(sections)) original.sections = catalog.sections.filter(({ id }) => sections.includes(id)).map(({ id }) => id);
    if (Array.isArray(saved.ideas)) original.ideas = saved.ideas.filter((idea) => typeof idea === "string").slice(0, 8).map((idea) => idea.slice(0, 300));
  } catch { /* Configuration can still be edited with storage disabled. */ }
  return original;
}

const currentRows = (draft: Draft) => {
  const rows = groups.flatMap((group) => {
    if (group === "services" && !draft.modules.includes("services")) return [];
    return (catalog[group] as RateLine[]).filter(({ id, requires }) => draft[group].includes(id) && (!requires || draft.modules.includes(requires)))
      .map((line) => ({ ...line, group }));
  });
  return currency === "USD" ? internationalLines(rows, catalog) : rows;
};

/** What a main store costs on top of the current selection. Outside India the first store costs more than the rest. */
const storeRate = (item: RateLine, selected: string[]): RateLine => {
  const intl = currency === "USD" ? catalog.international : undefined;
  if (!intl) return item;
  const first = catalog.modules.find(({ id }) => selected.includes(id))?.id ?? item.id;
  return { ...item, monthly: intl.monthly, purchase: item.id === first ? intl.first : intl.extra };
};

export function initFullmartBuilder() {
  const query = <T extends HTMLElement>(selector: string) => document.querySelector<T>(selector)!;
  const dialog = query<HTMLDialogElement>("[data-builder]");
  const slide = query<HTMLDivElement>("[data-slide]");
  const frame = query<HTMLIFrameElement>("[data-frame]");
  const phone = query<HTMLDivElement>("[data-phone]");
  const phoneFit = query<HTMLDivElement>("[data-phone-fit]");
  const loader = query<HTMLDivElement>("[data-frame-status]");
  const back = query<HTMLButtonElement>("[data-back]");
  const next = query<HTMLButtonElement>("[data-next]");
  const mobile = query<HTMLButtonElement>("[data-mobile-preview]");
  const live = query<HTMLElement>("[data-announcement]");
  const media = matchMedia("(max-width: 740px)");
  const session = readSession();
  const draft = session?.draft ?? readDraft();
  const undoStack: Selection[] = [];
  let requirements = featureRequirements();

  observePhoneFit(phoneFit, phone);

  let step = session?.step ?? 0;
  let previewActive = "grocery";
  let previewFocus: string | undefined;
  let frameReady = false;
  let frameLoading = false;
  let frameTimer: number | undefined;
  let showingPhone = false;
  let outgoingFocus: HTMLElement | null = null;
  let pending = false;
  let saved = session?.saved ?? null;
  let request = session?.request ?? null;
  let contact = session?.contact ?? { name: "", phone: "", address: "" };
  let selectedCountry = phoneCountry(session?.country ?? "IN");
  let countryChosen = Boolean(session?.country);
  let pricingNotice = "";
  let savedPhone = session?.savedPhone ?? "";
  let builderContext: Promise<void> | undefined;

  void getRegion().then((region) => {
    const next: Currency = region === "INTL" ? "USD" : "INR";
    if (next === currency) return;
    currency = next;
    if (dialog.open) render();
  });

  function useCatalog(current: typeof bundledCatalog) {
    if (catalog.rateCard === current.rateCard) return;
    catalog = current;
    requirements = featureRequirements();
    for (const group of groups) draft[group] = draft[group].filter((id) => catalog[group].some((entry) => entry.id === id));
    draft.sections = draft.sections.filter((id) => catalog.sections.some((entry) => entry.id === id));
    if (!catalog.layouts.some(({ id }) => id === draft.layout)) draft.layout = "original";
    if (draft.colour !== "custom" && !catalog.colours.some(({ id }) => id === draft.colour)) draft.colour = "original";
    undoStack.length = 0;
    saveDraft();
    configurePreview();
  }

  function fetchBuilderContext() {
    builderContext ??= fetch("/api/fullmart/quotes?builder=1", { signal: AbortSignal.timeout(3500) })
      .then(async (response) => {
        if (!response.ok) return;
        const result = await response.json();
        if (!countryChosen) {
          selectedCountry = detectedPhoneCountry(result.country);
          syncCountryField();
        }
        if (result.catalog && step < 2) {
          const previous = catalog.rateCard;
          useCatalog(result.catalog);
          if (dialog.open && catalog.rateCard !== previous) render();
        }
      }).catch(() => undefined);
  }

  function syncCountryField() {
    const select = slide.querySelector<HTMLSelectElement>("[data-phone-country]");
    if (!select) return;
    select.value = selectedCountry.id;
    const prefix = slide.querySelector<HTMLElement>("[data-phone-prefix]")!;
    prefix.textContent = `${selectedCountry.flag} ${selectedCountry.code}`;
  }
  let logoCache = { key: "", data: "" };
  let logoOperation = 0;

  const tone = () => draft.colour === "custom" ? draft.customColour :
    draft.colour === "original" ? null : catalog.colours.find(({ id }) => id === draft.colour)?.hex;
  const activePalette = () => makePalette(tone());
  function activeLogo() {
    if (draft.logoMode !== "generated") return draft.logo;
    const colour = activePalette()?.action ?? defaultColour;
    const key = JSON.stringify([draft.brand, colour]);
    if (logoCache.key !== key) logoCache = { key, data: makeLogo(draft.brand, colour) };
    return logoCache.data;
  }

  function saveSession() {
    const snapshot: BuilderSession = {
      until: Date.now() + sessionLifetime, open: dialog.open, step, draft, contact,
      country: countryChosen ? selectedCountry.id : null, savedPhone, saved, request,
    };
    try { sessionStorage.setItem(sessionKey, JSON.stringify(snapshot)); } catch { /* Continue without recovery. */ }
  }

  const saveDraft = () => {
    saveSession();
    try { localStorage.setItem(storageKey, JSON.stringify(draft)); } catch { /* The current draft is still available. */ }
  };

  function configurePreview(focus?: string, resetHome = false) {
    if (focus) previewFocus = focus;
    if (!frameReady) return;
    const palette = activePalette();
    frame.contentWindow?.postMessage(JSON.stringify({
      type: "fullmart:configure", modules: draft.modules, brand: draft.brand, layout: draft.layout,
      sections: draft.sections, logo: activeLogo(),
      palette: palette ? Object.fromEntries(Object.entries(palette).map(([role, value]) => [role, colourNumber(value)])) : null,
      features: draft.extras.filter((id) => !requirements.has(id) || draft.modules.includes(requirements.get(id)!)),
      services: draft.modules.includes("services")
        ? catalog.services.filter(({ id }) => draft.services.includes(id)).map(({ name }) => name)
        : [],
      focus: previewFocus, resetHome, standalone: media.matches,
    }), location.origin);
    previewFocus = undefined;
  }

  function updatePreviewVisibility() {
    if (!frameReady) return;
    frame.contentWindow?.postMessage(JSON.stringify({
      type: "fullmart:visibility", visible: dialog.open && (!media.matches || showingPhone) && !document.hidden,
    }), location.origin);
  }

  function loadFrame() {
    if (frameLoading || frameReady) return;
    frameLoading = true;
    loader.hidden = false;
    loader.textContent = "Loading your FullMart app…";
    frame.inert = true;
    frame.src = `/fullmart-preview/index.html${lowEndDevice() ? "?performance=mobile" : ""}`;
    frameTimer = window.setTimeout(() => {
      frameLoading = false;
      loader.replaceChildren(document.createTextNode("The preview is taking longer than usual. "));
      const retry = document.createElement("button");
      retry.type = "button";
      retry.textContent = "Reload preview";
      retry.addEventListener("click", loadFrame, { once: true });
      loader.append(retry);
    }, 12000);
  }

  window.addEventListener("message", (event) => {
    if (event.origin !== location.origin || event.source !== frame.contentWindow || typeof event.data !== "string") return;
    let message: { type?: string; module?: string };
    try { message = JSON.parse(event.data); } catch { return; }
    if (message?.type === "fullmart:ready") {
      clearTimeout(frameTimer);
      frameReady = true;
      frameLoading = false;
      configurePreview();
      updatePreviewVisibility();
    } else if (message?.type === "fullmart:active" && typeof message.module === "string") {
      previewActive = message.module;
      frame.inert = false;
      loader.hidden = true;
    }
  });

  function renderStores() {
    return `
      <h3 tabindex="-1">Choose your stores</h3>
      <p>Choose any combination. They’ll appear together in your app’s navigation.</p>
      <p class="fm-wizard__price-note">${priceNote()}</p>
      <div class="fm-wizard__store-grid">${catalog.modules.map((item) => `
        <label class="fm-wizard__store">
          <img src="${asset(item.id)}" alt="" width="48" height="48" />
          <span><b>${item.name}</b><small>${item.description}</small><small class="fm-wizard__store-price">${rowPrice(storeRate(item, draft.modules).monthly)}/mo · ${rowPrice(storeRate(item, draft.modules).purchase)} once</small></span>
          <input type="checkbox" data-module="${item.id}" ${attr(draft.modules.includes(item.id))} aria-label="Include ${item.name}" />
        </label>`).join("")}</div>
      ${draft.modules.includes("services") ? `<fieldset class="fm-wizard__field">
        <legend>Set up Services</legend>
        <p>Choose the categories to include in your estimate. The demo shows the sample catalogue when none are selected.</p>
        <div class="fm-wizard__chips">${catalog.services.map((item) => `
          <label title="${text(item.description)}"><input type="checkbox" data-service="${item.id}" ${attr(draft.services.includes(item.id))} /> <span>${text(item.name)}<small>${rowPrice(item.monthly)}/mo</small></span></label>`).join("")}</div>
      </fieldset>` : ""}
      ${catalog.modules.filter(({ id }) => draft.modules.includes(id) && [...requirements.values()].includes(id)).map(({ id, name }) => `
        <fieldset class="fm-wizard__field"><legend>${name} add-ons</legend><div class="fm-wizard__chips">${(catalog.extras as RateLine[]).filter(({ requires }) => requires === id).map((item) => `
          <label title="${text(item.description!)}"><input type="checkbox" data-extra="${item.id}" ${attr(draft.extras.includes(item.id))} /> <span>${text(item.name)}<small>${rowPrice(item.monthly)}/mo</small></span></label>`).join("")}</div></fieldset>`).join("")}
      ${draft.modules.length > 1 ? `<div class="fm-wizard__switches" aria-label="Preview a selected store">${catalog.modules.filter(({ id }) => draft.modules.includes(id)).map(({ id, name }) => `
        <button type="button" data-focus-module="${id}">Open ${name}</button>`).join("")}</div>` : ""}
    `;
  }

  function renderDesign() {
    const logo = activeLogo();
    return `
      <h3 tabindex="-1">Make it yours</h3>
      <p>Give your app a name, logo and colours. Try them in every selected store.</p>
      <label class="fm-wizard__input">App name <input name="brand" value="${text(draft.brand)}" maxlength="40" placeholder="e.g. Park Street Market" /></label>
      <fieldset class="fm-wizard__field">
        <legend>Brand logo</legend>
        <div class="fm-wizard__brand">
          <img data-logo-preview src="${logo || "/img/fullmart/tile-grocery.webp"}" width="52" height="52" alt="" />
          <div><label class="fm-wizard__logo-upload">Upload logo <input name="logo" type="file" accept="image/png,image/jpeg,image/webp" /></label>
            <button type="button" class="fm-wizard__link" data-generate-logo>Generate monogram</button>
            <button type="button" class="fm-wizard__link" data-remove-logo ${logo ? "" : "hidden"}>Remove</button></div>
        </div>
        <p role="status" data-logo-status>PNG, JPG or WebP up to 8 MB.</p>
      </fieldset>
      <fieldset class="fm-wizard__field">
        <legend>Brand colours</legend>
        <div class="fm-wizard__swatches">${catalog.colours.map(({ id, name, hex }) => `
          <label style="--tone:${hex}"><input type="radio" name="colour" value="${id}" ${attr(draft.colour === id)} />
            <i aria-hidden="true"></i><span>${name}</span></label>`).join("")}
            <label style="--tone:${draft.customColour}" data-custom-swatch><input type="radio" name="colour" value="custom" ${attr(draft.colour === "custom")} /><i aria-hidden="true"></i><span>Custom</span></label>
        </div>
        <div class="fm-wizard__colour"><label>RGB colour <input name="picker" type="color" value="${draft.customColour}" /></label>
          <label>Hex <input name="hex" type="text" spellcheck="false" maxlength="7" value="${draft.customColour.toUpperCase()}" pattern="#[0-9A-Fa-f]{6}" /></label>
        </div>
        <div class="fm-wizard__palette" data-palette>${renderPalette()}</div>
      </fieldset>
      ${draft.modules.includes("grocery") ? `
      <fieldset class="fm-wizard__field">
        <legend>Grocery layout</legend>
        <div class="fm-wizard__choice-grid">${catalog.layouts.map(({ id, name, description }) => `
          <label class="fm-wizard__choice">
            <span class="fm-layout-art fm-layout-art--${id}" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
            <span><b>${name}</b><small>${description}</small></span>
            <input type="radio" name="layout" value="${id}" ${attr(draft.layout === id)} />
          </label>`).join("")}</div>
      </fieldset>
      <fieldset class="fm-wizard__field">
        <legend>Grocery home sections</legend>
        <div class="fm-wizard__chips">${catalog.sections.map(({ id, name }) => `
          <label><input type="checkbox" data-section="${id}" ${attr(draft.sections.includes(id))} /> ${name}</label>`).join("")}</div>
      </fieldset>` : ""}
    `;
  }

  function renderPalette() {
    const palette = activePalette();
    if (!palette) return "";
    return ([["action", "Buttons"], ["dark", "Selected"], ["highlight", "Highlights"], ["tint", "Panels"], ["surface", "Background"]] as const)
      .map(([role, label]) => `<span><i style="--tone:${palette[role]}" aria-hidden="true"></i>${label}</span>`).join("");
  }

  function refreshBrandControls() {
    const logo = activeLogo();
    query<HTMLImageElement>("[data-logo-preview]").src = logo || "/img/fullmart/tile-grocery.webp";
    query<HTMLButtonElement>("[data-remove-logo]").hidden = !logo;
    query("[data-palette]").innerHTML = renderPalette();
  }

  function pickCustomColour(source: HTMLInputElement | HTMLTextAreaElement) {
    if (!isHexColour(source.value)) return;
    draft.colour = "custom";
    draft.customColour = source.value.toLowerCase();
    query<HTMLInputElement>('input[name="colour"][value="custom"]').checked = true;
    query("[data-custom-swatch]").style.setProperty("--tone", draft.customColour);
    const companion = query<HTMLInputElement>(source.name === "hex" ? '[name="picker"]' : '[name="hex"]');
    companion.value = source.name === "hex" ? draft.customColour : draft.customColour.toUpperCase();
    refreshBrandControls();
    configurePreview();
    saveDraft();
  }

  async function uploadLogo(input: HTMLInputElement) {
    const file = input.files?.[0];
    if (!file) return;
    const sequence = ++logoOperation;
    try {
      const logo = await readLogo(file);
      if (sequence !== logoOperation || step !== 1) return;
      if (!isLogoData(logo)) throw new Error("This image couldn’t be prepared. Try a simpler logo.");
      Object.assign(draft, { logoMode: "uploaded", logo });
      refreshBrandControls();
      saveDraft();
      configurePreview();
      query("[data-logo-status]").textContent = "Logo uploaded.";
    } catch (error) {
      if (sequence === logoOperation && step === 1) query("[data-logo-status]").textContent =
        error instanceof Error ? error.message : "This image couldn’t be opened.";
    } finally {
      input.value = "";
    }
  }

  function renderEstimate() {
    const lines = currentRows(draft);
    const totals = lines.reduce((sum, item) => ({ monthly: sum.monthly + item.monthly, purchase: sum.purchase + item.purchase }), { monthly: 0, purchase: 0 });
    const options = groups.map((group) => {
      const unused = (catalog[group] as RateLine[]).filter(({ id, requires }) => !draft[group].includes(id) ||
        (group === "services" && !draft.modules.includes("services")) || (requires && !draft.modules.includes(requires)));
      if (!unused.length) return "";
      return `<optgroup label="${lineGroup[group]}">${unused.map((item) => {
        const required = group === "services" ? "services" : item.requires;
        const packageItem = required && !draft.modules.includes(required) ? catalog.modules.find(({ id }) => id === required) : undefined;
        const scope = required && packageItem ? ` + ${packageItem.name}` : "";
        const own = group === "modules" ? storeRate(item, draft.modules) : item;
        const extra = packageItem ? storeRate(packageItem, draft.modules)[draft.plan] : 0;
        return `<option value="${group}:${item.id}">${text(item.name + scope)} · ${rowPrice(own[draft.plan] + extra)}${draft.plan === "monthly" ? "/mo" : ""}</option>`;
      }).join("")}</optgroup>`;
    }).join("");
    return `
      <h3 tabindex="-1">Your itemized estimate</h3>
      ${pricingNotice ? `<p class="fm-wizard__pricing-notice" role="status">${pricingNotice}</p>` : ""}
      <p>${currency === "USD" && catalog.international
        ? `Each store is ${rowPrice(catalog.international.monthly)}/month. One time, your first store is ${rowPrice(catalog.international.first)} and each extra store is ${rowPrice(catalog.international.extra)}.`
        : `Each main module starts at ${rowPrice(catalog.modules[0].monthly)}/month or ${rowPrice(catalog.modules[0].purchase)} one time.`} Add-ons are priced individually. ${priceNote()}</p>
      <fieldset class="fm-wizard__field fm-wizard__plans">
        <legend>Choose how you’d like to pay</legend>
        <div class="fm-wizard__choice-grid">
          <label class="fm-wizard__choice"><input name="plan" type="radio" value="monthly" ${attr(draft.plan === "monthly")} /><span><b>Managed monthly</b><strong>${rowPrice(totals.monthly)} <small>/mo</small></strong><small>Hosting and maintenance by Shotlin</small></span></label>
          <label class="fm-wizard__choice"><input name="plan" type="radio" value="purchase" ${attr(draft.plan === "purchase")} /><span><b>One-time purchase</b><strong>${rowPrice(totals.purchase)}</strong><small>Purchase the selected scope</small></span></label>
        </div>
      </fieldset>
      <ul class="fm-wizard__price-list" aria-label="Itemized software prices">
        ${lines.map((line) => `<li><span><b>${text(line.name)}</b><small>${text(line.description ?? lineGroup[line.group])}</small></span>
          <strong>${rowPrice(line[draft.plan])}${draft.plan === "monthly" ? '<small>/mo</small>' : ""}</strong>
          <button type="button" class="fm-wizard__remove" data-remove="${line.group}:${line.id}" aria-label="Remove ${text(line.name)}">×</button></li>`).join("")}
        ${lines.length ? "" : "<li>Add a store to see pricing.</li>"}
      </ul>
      <div class="fm-wizard__quick">
        <label for="fullmart-quick-select">Quick add</label><div><select id="fullmart-quick-select" data-quick-select><option value="">Choose a store, service or extra</option>${options}</select><button type="button" data-quick-add>Add</button></div>
        <button type="button" class="fm-wizard__link" data-undo ${undoStack.length ? "" : "hidden"}>Undo last change</button>
      </div>
      <fieldset class="fm-wizard__field fm-wizard__ideas"><legend>Custom ideas</legend>
        <p>Shotlin will price these with you.</p>
        ${draft.ideas.map((idea, i) => `<div><textarea aria-label="Custom idea ${i + 1}" data-idea="${i}" maxlength="300" rows="2">${text(idea)}</textarea><button type="button" class="fm-wizard__remove" data-remove-idea="${i}" aria-label="Remove idea ${i + 1}">×</button></div>`).join("")}
        ${draft.ideas.length < 8 ? '<button type="button" class="fm-wizard__link" data-add-idea>+ Add my idea</button>' : ""}
      </fieldset>
    `;
  }

  const paymentLabel = () => draft.plan === "monthly" ? "Managed monthly" : "One-time purchase";
  const chosenPrice = (totals: Record<Plan, number>, from: Currency = "INR") => `${rowPrice(totals[draft.plan], from)}${draft.plan === "monthly" ? "/month" : ""}`;

  const shareUrl = (path: string) => new URL(path, location.origin).href;
  const shareableSite = !["localhost", "127.0.0.1", "[::1]"].includes(location.hostname);

  function whatsapp(quote: SavedQuote) {
    const names = (group: Group) => quote.lines
      .filter(({ id }) => catalog[group].some((option) => option.id === id))
      .map(({ name }) => name).join(", ");
    const stores = names("modules");
    const services = names("services");
    const extras = names("extras");
    const hasIdeas = draft.ideas.some((idea) => idea.trim());
    const message = [[
      "Hi Shotlin! I’d like to discuss my FullMart app.",
      `Name: ${contact.name}`,
      `Business: ${draft.brand || "FullMart"}`,
      `WhatsApp: ${savedPhone}`,
    ], [
      `Estimate: ${quote.quoteNumber}`,
      `Plan: ${paymentLabel()} · ${chosenPrice(quote.totals, quote.currency)}${currency === "INR" ? " + 18% GST" : ""}${quote.demoPrices ? " (sample pricing)" : ""}`,
      stores && `Stores: ${stores}`,
      services && `Services: ${services}`,
      extras && `Features: ${extras}`,
      hasIdeas && "Custom requests included in the submission.",
    ], [
      shareableSite && `Web demo: ${shareUrl(quote.demo)}`,
      shareableSite && quote.apk && `Android APK: ${shareUrl(quote.apk)}`,
      shareableSite && `Estimate PDF: ${shareUrl(quote.pdf)}`,
    ]].map((section) => section.filter(Boolean).join("\n")).filter(Boolean).join("\n\n");
    return `https://wa.me/${site.wa}?text=${encodeURIComponent(message)}`;
  }

  function renderDetails() {
    if (saved) return `
      <h3 tabindex="-1">Your estimate is saved</h3>
      <p><b>${saved.quoteNumber}</b> · ${ist.format(new Date(saved.createdAt))} IST</p>
      <div class="fm-wizard__receipt"><b>${text(contact.name)}</b><span>${text(draft.brand || "FullMart")} · <bdi dir="ltr">${text(savedPhone)}</bdi></span><span>${paymentLabel()}</span><strong>${chosenPrice(saved.totals, saved.currency)}</strong>
        <small>${rowPrice(saved.totals.monthly, saved.currency)}/month · ${rowPrice(saved.totals.purchase, saved.currency)} one-time purchase</small>
        <small>${priceNote()}</small>
        ${saved.demoPrices ? "<small>Sample software prices</small>" : ""}</div>
      <section class="fm-wizard__android" aria-labelledby="fullmart-android-title">
        <h4 id="fullmart-android-title">Your branded demo</h4>
        <p>Open your demo in a browser or install it on Android. The web link is available for 30 days.</p>
        <div class="fm-wizard__receipt-actions">
          <a class="fm-button fm-button--dark" href="${saved.demo}" target="_blank" rel="noopener noreferrer">Open web app ↗</a>
          ${saved.apk ? `<a class="fm-button fm-button--outline" href="${saved.apk}" download>Download your Android app (APK)</a>` : '<p>Android downloads are unavailable on this preview.</p>'}
        </div>
      </section>
      <div class="fm-wizard__receipt-actions">
        <a class="fm-button fm-button--outline" href="${saved.pdf}" download="${saved.quoteNumber}.pdf">Download detailed estimate (PDF)</a>
        <button class="fm-button fm-button--outline" type="button" data-edit-estimate>Edit setup</button>
        <a class="fm-button fm-button--outline" href="${whatsapp(saved)}" target="_blank" rel="noopener noreferrer">Open WhatsApp ↗</a>
      </div>
      <ul class="fm-wizard__price-list" aria-label="Saved estimate items">
        ${saved.lines.map((line) => `<li><b>${text(line.name)}</b><strong>${rowPrice(line.monthly, saved?.currency)}<small>/mo</small></strong><strong>${rowPrice(line.purchase, saved?.currency)}</strong></li>`).join("")}
      </ul>`;

    const amount = currentRows(draft).reduce((sum, line) => sum + line[draft.plan], 0);
    return `
      <h3 tabindex="-1">Who is the estimate for?</h3>
      <p>Save your setup and open a ready-to-send WhatsApp message to Shotlin.</p>
      <div class="fm-wizard__receipt"><b>${paymentLabel()}</b><strong>${rowPrice(amount)}${draft.plan === "monthly" ? "/month" : ""}</strong><small>${priceNote()}</small>${catalog.demoPrices ? "<small>Sample software prices</small>" : ""}</div>
      <form id="fullmart-contact" data-contact>
        <label class="fm-wizard__input">Your name <input name="name" required maxlength="100" autocomplete="name" value="${text(contact.name)}" /></label>
        <div class="fm-wizard__input">
          <label for="fullmart-whatsapp">WhatsApp number</label>
          <div class="fm-wizard__phone-field">
            <div class="fm-wizard__dial-code">
              <span data-phone-prefix aria-hidden="true">${selectedCountry.flag} ${selectedCountry.code}</span>
              <select name="country" data-phone-country aria-label="WhatsApp country and dial code" autocomplete="tel-country-code">${phoneCountryOptions}</select>
            </div>
            <input id="fullmart-whatsapp" name="phone" required type="tel" inputmode="tel" maxlength="28" autocomplete="tel-national" placeholder="Phone number" value="${text(contact.phone)}" />
          </div>
        </div>
        <label class="fm-wizard__input">Business name <input name="business" maxlength="40" autocomplete="organization" value="${text(draft.brand)}" /></label>
        <label class="fm-wizard__input">Business address (optional) <input name="address" maxlength="240" autocomplete="street-address" value="${text(contact.address)}" /></label>
        <p class="fm-wizard__note">Shotlin stores these details with your estimate and uses them to follow up. <a href="/privacy" target="_blank" rel="noopener">Privacy policy</a></p>
        <p class="fm-wizard__error" role="alert" data-contact-error hidden></p>
      </form>`;
  }

  function render(focusHeading = false) {
    query("[data-progress]").innerHTML = steps.map((label, index) => `<li ${index === step ? 'aria-current="step"' : ""} class="${index < step ? "is-complete" : ""}"><span>${index + 1}</span><b>${label}</b></li>`).join("");
    slide.innerHTML = [renderStores, renderDesign, renderEstimate, renderDetails][step]();
    syncCountryField();
    back.hidden = step === 0 || Boolean(saved);
    back.disabled = pending;
    next.hidden = Boolean(saved);
    next.disabled = pending || !draft.modules.length;
    next.textContent = step === 2 ? "Get estimate →" : step === 3 ? "Save & open WhatsApp ↗" : "Continue →";
    if (focusHeading) {
      slide.scrollTop = 0;
      slide.querySelector("h3")?.focus({ preventScroll: true });
      if (!media.matches && !matchMedia("(prefers-reduced-motion: reduce)").matches) slide.animate(
        [{ opacity: 0.4, transform: "translateX(12px)" }, { opacity: 1, transform: "translateX(0)" }],
        { duration: 200, easing: "ease-out" },
      );
    }
  }

  function showPhone(show: boolean) {
    showingPhone = show;
    dialog.classList.toggle("fm-wizard--show-phone", show);
    mobile.setAttribute("aria-expanded", String(show));
    mobile.querySelector("[data-mp-label]")!.textContent = show ? "Back to setup" : "Try the live app";
    mobile.classList.toggle("is-back", show);
    if (show) {
      mobile.classList.remove("is-hint");
      markTapped();
      loadFrame();
    }
    updatePreviewVisibility();
  }

  // Phones: make "Try the live app" look tappable, and show a finger tapping it once per visitor.
  const tapKey = "shotlin.fm-tapped";
  const markTapped = () => { try { localStorage.setItem(tapKey, "1"); } catch { /* ignore */ } };
  mobile.innerHTML = `<span class="fm-wizard__mp-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="7" y="2.5" width="10" height="19" rx="2.6"/><path d="M10.5 18.5h3"/></svg><svg class="fm-mp-back" viewBox="0 0 24 24"><path d="M11 5 4 12l7 7M4 12h16"/></svg></span><span class="fm-wizard__mp-text"><b data-mp-label>Try the live app</b><small>Tap here to see your app work like a real phone</small></span><i class="fm-tap-ripple" aria-hidden="true"></i><img class="fm-tap3d" src="/img/fullmart/finger-3d.svg" alt="" width="64" height="83" decoding="async" aria-hidden="true" />`;
  function tapHint() {
    let tapped = false;
    try { tapped = localStorage.getItem(tapKey) === "1"; } catch { /* ignore */ }
    // Until the visitor taps it once, the button pulses and a 3D finger keeps tapping it.
    if (!tapped && !showingPhone) mobile.classList.add("is-hint");
  }

  function changeStep(nextStep: number) {
    step = nextStep;
    if (media.matches && showingPhone) showPhone(false);
    if (step === 1 && draft.modules.includes("grocery")) configurePreview("grocery");
    render(true);
    saveSession();
  }

  function open(select?: string, restoring = false) {
    if (dialog.open) return;
    outgoingFocus = document.activeElement as HTMLElement | null;
    if (!restoring && !readSession()) {
      saved = null;
      request = null;
      savedPhone = "";
      contact = { name: "", phone: "", address: "" };
      step = 0;
    }
    if (select && catalog.modules.some(({ id }) => id === select)) {
      if (!draft.modules.includes(select)) {
        draft.modules = [...draft.modules, select];
        saveDraft();
      }
      saved = null;
      request = null;
      step = 0;
    }
    fetchBuilderContext();
    dialog.showModal();
    document.documentElement.classList.add("fm-builder-open");
    showPhone(false);
    if (select) configurePreview(select);
    if (!media.matches) loadFrame();
    render(true);
    if (!restoring) {
      saveSession();
      track("fullmart_builder_open");
    }
    if (media.matches) tapHint();
  }

  function changeSelection({ group, item }: Action, enable: boolean, focus?: string) {
    undoStack.push({ modules: draft.modules, services: draft.services, extras: draft.extras });
    draft[group] = enable ? [...new Set([...draft[group], item])] : draft[group].filter((id) => id !== item);
    const required = group === "services" ? "services" : group === "extras" ? requirements.get(item) : undefined;
    const addedModule = enable && required && !draft.modules.includes(required) ? required : null;
    if (addedModule) draft.modules = [...draft.modules, addedModule];
    if (!enable && group === "modules") {
      if (item === "services") draft.services = [];
      draft.extras = draft.extras.filter((id) => requirements.get(id) !== item);
    }
    live.textContent = `${catalog[group].find(({ id }) => id === item)?.name} ${enable ? "added" : "removed"}.`;
    saveDraft();
    configurePreview(focus ?? addedModule ?? undefined);
    render();
  }

  function action(value: string): Action | null {
    const [group, item] = value.split(":") as [Group, string];
    return groups.includes(group) && catalog[group].some(({ id }) => id === item) ? { group, item } : null;
  }

  function focusAfter(selector: string) {
    (slide.querySelector<HTMLElement>(selector) ?? slide.querySelector<HTMLElement>("h3"))?.focus({ preventScroll: true });
  }

  async function submitEstimate(event: SubmitEvent) {
    event.preventDefault();
    if (pending) return;
    const form = event.target as HTMLFormElement;
    const details = new FormData(form);
    contact = { name: String(details.get("name") ?? "").trim(), phone: String(details.get("phone") ?? "").trim(), address: String(details.get("address") ?? "").trim() };
    const error = query<HTMLParagraphElement>("[data-contact-error]");
    selectedCountry = phoneCountry(String(details.get("country") ?? selectedCountry.id));
    countryChosen = true;
    const number = parseWhatsAppNumber(contact.phone, selectedCountry.id);
    if (!contact.name || !number) {
      error.textContent = "Enter your name and a valid WhatsApp number.";
      error.hidden = false;
      return;
    }
    const { logoMode: _logoMode, ...design } = draft;
    draft.brand = String(details.get("business") ?? draft.brand).trim();
    saveDraft();
    configurePreview();
    const fields = { ...design, brand: draft.brand, logo: activeLogo(), ...contact, phone: number.number, rateCard: catalog.rateCard, currency, ideas: draft.ideas.filter((idea) => idea.trim()) };
    const signature = JSON.stringify(fields);
    if (request?.signature !== signature) request = { id: crypto.randomUUID(), signature };
    saveSession();
    const destination = window.open("about:blank", "_blank");
    if (destination) destination.opener = null;
    pending = true;
    error.hidden = true;
    back.disabled = true;
    next.disabled = true;
    next.textContent = "Saving…";
    try {
      const response = await fetch("/api/fullmart/quotes", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...fields, requestId: request.id }),
        signal: AbortSignal.timeout(15000),
      });
      const result = await response.json();
      if (response.status === 409 && result.code === "RATE_CARD_CHANGED" && result.catalog) {
        destination?.close();
        useCatalog(result.catalog);
        pricingNotice = "Prices have changed. Review the updated totals below before saving.";
        changeStep(draft.modules.length ? 2 : 0);
        return;
      }
      if (!response.ok) throw new Error(result.error || "We couldn’t save your estimate. Please try again.");
      savedPhone = number.formatInternational();
      pricingNotice = "";
      saved = result;
      saveSession();
      track("generate_lead", { method: "fullmart_estimate", page_path: "/fullmart" });
      live.textContent = "Estimate saved.";
      render(true);
    } catch (err) {
      destination?.close();
      error.textContent = err instanceof Error && err.name !== "SyntaxError" && err.name !== "TimeoutError"
        ? err.message : "We couldn’t save your estimate. Please try again.";
      error.hidden = false;
      error.scrollIntoView({ block: "nearest" });
    } finally {
      pending = false;
      back.disabled = false;
      next.disabled = !draft.modules.length;
      if (step === 3 && !saved) next.textContent = "Save & open WhatsApp ↗";
    }
    if (destination && saved) {
      try { destination.location.replace(whatsapp(saved)); } catch { /* The saved estimate includes an Open WhatsApp link. */ }
    }
  }

  query("[data-module-grid]").innerHTML = catalog.modules.map(({ id, name, description }) => `
    <button type="button" class="fm-module" data-start="${id}">
      <img src="${asset(id)}" width="74" height="74" alt="" /><span><strong>${name}</strong><small>${description}</small></span><i aria-hidden="true">↗</i>
    </button>`).join("");

  document.querySelectorAll<HTMLButtonElement>("[data-start]").forEach((button) => button.addEventListener("click", () => open(button.dataset.start)));
  query("[data-close]").addEventListener("click", () => { if (!pending) dialog.close(); });
  dialog.addEventListener("cancel", (event) => { if (pending) event.preventDefault(); });
  dialog.addEventListener("close", () => {
    document.documentElement.classList.remove("fm-builder-open");
    updatePreviewVisibility();
    outgoingFocus?.focus({ preventScroll: true });
    updatePreviewVisibility();
    saveSession();
  });
  mobile.addEventListener("click", () => showPhone(!showingPhone));
  media.addEventListener("change", () => {
    showPhone(false);
    if (dialog.open && !media.matches) loadFrame();
    configurePreview();
  });
  document.addEventListener("visibilitychange", updatePreviewVisibility);
  query("[data-preview-home]").addEventListener("click", () => configurePreview(draft.modules.includes(previewActive) ? previewActive : draft.modules[0], true));
  back.addEventListener("click", () => changeStep(step - 1));
  next.addEventListener("click", () => {
    if (!draft.modules.length) {
      changeStep(0);
      return;
    }
    if (step === 3) slide.querySelector<HTMLFormElement>("[data-contact]")?.requestSubmit();
    else changeStep(step + 1);
  });
  slide.addEventListener("submit", submitEstimate);
  slide.addEventListener("input", (event) => {
    const input = event.target as HTMLInputElement | HTMLTextAreaElement;
    if (input.name === "name" || input.name === "phone" || input.name === "address") {
      contact[input.name] = input.value;
      if (input.name === "phone") {
        countryChosen = true;
        if (/^\s*(?:\+|00)/.test(input.value)) {
          const typed = parseWhatsAppNumber(input.value, selectedCountry.id);
          if (typed?.country) {
            selectedCountry = phoneCountry(typed.country);
            syncCountryField();
          }
        }
      }
      saveSession();
      return;
    }
    if (input.name === "business") {
      draft.brand = input.value;
      saveDraft();
      configurePreview();
      return;
    }
    if (input.name === "brand") {
      draft.brand = input.value;
      refreshBrandControls();
      configurePreview();
    } else if (input.name === "hex" || input.name === "picker") {
      pickCustomColour(input);
      return;
    } else if (input.dataset.idea !== undefined) {
      draft.ideas[Number(input.dataset.idea)] = input.value;
    } else return;
    saveDraft();
  });
  slide.addEventListener("change", (event) => {
    const input = event.target as HTMLInputElement;
    const { module, service, extra, section } = input.dataset;
    if (input.name === "country") {
      countryChosen = true;
      selectedCountry = phoneCountry(input.value);
      syncCountryField();
      saveSession();
      return;
    }
    if (input.name === "logo") {
      void uploadLogo(input);
      return;
    }
    if (module || service || extra) {
      const group = module ? "modules" : service ? "services" : "extras";
      const item = (module ?? service ?? extra)!;
      changeSelection({ group, item }, input.checked,
        input.checked ? module ?? (service ? "services" : requirements.get(item)) : undefined);
      focusAfter(`[data-${module ? "module" : service ? "service" : "extra"}="${item}"]`);
      return;
    }
    if (section) draft.sections = input.checked ? [...draft.sections, section] : draft.sections.filter((id) => id !== section);
    else if (input.name === "layout") draft.layout = input.value;
    else if (input.name === "colour") {
      draft.colour = input.value;
      refreshBrandControls();
    }
    else if (input.name === "plan") {
      draft.plan = input.value === "purchase" ? "purchase" : "monthly";
      render();
      focusAfter(`input[name="plan"][value="${draft.plan}"]`);
    } else return;
    saveDraft();
    configurePreview();
  });
  slide.addEventListener("click", (event) => {
    const button = (event.target as HTMLElement).closest<HTMLButtonElement>("button");
    if (!button) return;
    const data = button.dataset;
    if (data.editEstimate !== undefined) {
      saved = null;
      request = null;
      changeStep(1);
    } else if (data.focusModule) {
      configurePreview(data.focusModule);
      if (media.matches) showPhone(true);
    } else if (data.generateLogo !== undefined || data.removeLogo !== undefined) {
      ++logoOperation;
      Object.assign(draft, { logoMode: data.generateLogo !== undefined ? "generated" : "none", logo: "" });
      refreshBrandControls();
      saveDraft();
      configurePreview();
      query("[data-logo-status]").textContent = draft.logoMode === "generated" ? "Monogram generated." : "Logo removed.";
    } else if (data.quickAdd !== undefined || data.remove) {
      const target = action(data.remove ?? query<HTMLSelectElement>("[data-quick-select]").value);
      if (!target) return;
      changeSelection(target, !data.remove, !data.remove && target.group === "modules" ? target.item : undefined);
      focusAfter(data.remove ? "[data-undo]" : "[data-quick-select]");
    } else if (data.undo !== undefined) {
      const previous = undoStack.pop();
      if (!previous) return;
      Object.assign(draft, previous);
      saveDraft();
      configurePreview();
      live.textContent = "Last change undone.";
      render();
      focusAfter(undoStack.length ? "[data-undo]" : "[data-quick-select]");
    } else if (data.addIdea !== undefined && draft.ideas.length < 8) {
      draft.ideas.push("");
      saveDraft();
      render();
      focusAfter(`[data-idea="${draft.ideas.length - 1}"]`);
    } else if (data.removeIdea !== undefined) {
      draft.ideas.splice(Number(data.removeIdea), 1);
      saveDraft();
      render();
      focusAfter("[data-add-idea]");
    }
  });
  if (session?.open) open(undefined, true);
}
