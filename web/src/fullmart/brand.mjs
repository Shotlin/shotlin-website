export const defaultColour = "#2460d8";
export const logoPrefix = "data:image/png;base64,";

const rgb = (hex) => [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16));
const hex = (channels) => "#" + channels.map((value) => Math.round(value).toString(16).padStart(2, "0")).join("");
const blend = (a, b, mix) => a.map((value, channel) => value + (b[channel] - value) * mix);
const white = [255, 255, 255];
const black = [0, 0, 0];
const luminance = (channels) => channels.map((value) => value / 255)
  .map((value) => value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4)
  .reduce((sum, value, index) => sum + value * [.2126, .7152, .0722][index], 0);

export function isHexColour(value) {
  return typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value);
}

export function isLogoData(value) {
  return typeof value === "string" && value.length <= 95000 && /^data:image\/png;base64,iVBORw0KGgo[A-Za-z0-9+/]+={0,2}$/.test(value);
}

export function makePalette(value) {
  if (!isHexColour(value)) return null;
  const seed = rgb(value);
  let action = seed;
  while ((1.05 / (luminance(action.map(Math.round)) + .05)) < 4.62) action = blend(action, black, .08);
  let highlight = seed;
  while ((luminance(highlight.map(Math.round)) + .05) / (luminance([17, 19, 24]) + .05) < 5) {
    highlight = blend(highlight, white, .12);
  }
  return {
    seed: hex(seed),
    action: hex(action),
    dark: hex(blend(action, black, .26)),
    tint: hex(blend(seed, white, .84)),
    soft: hex(blend(seed, white, .92)),
    border: hex(blend(seed, white, .70)),
    line: hex(blend(seed, white, .9)),
    surface: hex(blend(seed, white, .97)),
    highlight: hex(highlight)
  };
}

export function colourNumber(value) {
  return 0xff000000 + parseInt(value.slice(1), 16);
}
