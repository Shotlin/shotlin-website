import catalog from "../src/fullmart/catalog.json" with { type: "json" };
import { colourNumber, makePalette } from "../src/fullmart/brand.mjs";

export function fullmartPalette(design) {
  return makePalette(design.colour === "custom" ? design.customColour :
    design.colour === "original" ? null : catalog.colours.find(({ id }) => id === design.colour)?.hex);
}

export function fullmartConfiguration(quote) {
  const design = quote.design;
  const palette = fullmartPalette(design);
  return {
    type: "fullmart:configure",
    modules: quote.modules,
    services: quote.serviceNames ?? catalog.services.filter(({ id }) => quote.services.includes(id)).map(({ name }) => name),
    features: ["fullmart-in-v2", catalog.rateCard].includes(quote.rateCard) ? quote.extras.filter((id) => catalog.extras.some((item) => item.id === id && item.requires)) : null,
    brand: design.brand,
    logo: design.logo || "",
    palette: palette && Object.fromEntries(Object.entries(palette).map(([role, value]) => [role, colourNumber(value)])),
    layout: design.layout,
    sections: design.sections,
    standalone: true,
  };
}
