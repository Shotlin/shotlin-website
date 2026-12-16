import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/geist";
import "@fontsource-variable/geist-mono";
import "@fontsource/instrument-serif/400-italic.css";
import "../style.css";
import "../seo.css";
import { initAnalytics } from "../track";
import "../fullmart.css";
import "../fullmart/wizard.css";
import { initFullmartBuilder } from "../fullmart/wizard";

import { initHeroPreview } from "../fullmart/hero-preview";
import { initCrew } from "../fullmart/crew";
import { initWhatsApp } from "../wa-float";

initAnalytics();
initFullmartBuilder();
initHeroPreview();
initCrew();
initWhatsApp();
