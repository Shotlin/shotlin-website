const logoSize = 128;

function canvasForLogo() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = logoSize;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Your browser can’t create a logo.");
  return { canvas, context };
}

export function makeLogo(name: string, colour: string) {
  const { canvas, context } = canvasForLogo();
  const words = name.trim().split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  const initials = words.length > 1
    ? words.slice(0, 2).map((word) => [...word][0]).join("")
    : [...(words[0] || "FM")].slice(0, 2).join("");
  const gradient = context.createLinearGradient(0, 0, logoSize, logoSize);
  gradient.addColorStop(0, colour);
  gradient.addColorStop(1, "#141925");
  context.fillStyle = gradient;
  context.fillRect(0, 0, logoSize, logoSize);
  context.fillStyle = "#fff";
  context.font = "800 50px system-ui";
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText(initials.toUpperCase(), logoSize / 2, logoSize / 2 + 2, 95);
  return canvas.toDataURL("image/png");
}

export async function readLogo(file: File) {
  if (!["image/png", "image/jpeg", "image/webp"].includes(file.type) || file.size > 8_000_000) {
    throw new Error("Choose a PNG, JPG or WebP image up to 8 MB.");
  }
  const image = await createImageBitmap(file);
  try {
    const { canvas, context } = canvasForLogo();
    const scale = logoSize / Math.max(image.width, image.height);
    const width = image.width * scale;
    const height = image.height * scale;
    context.imageSmoothingQuality = "high";
    context.drawImage(image, (logoSize - width) / 2, (logoSize - height) / 2, width, height);
    return canvas.toDataURL("image/png");
  } finally {
    image.close();
  }
}
