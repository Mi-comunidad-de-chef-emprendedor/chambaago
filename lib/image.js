const SIGNATURES = {
  png: (b) => b.length >= 8 && b.subarray(0,8).equals(Buffer.from([0x89,0x50,0x4e,0x47,0x0d,0x0a,0x1a,0x0a])),
  jpeg: (b) => b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff,
  webp: (b) => b.length >= 12 && b.toString("ascii",0,4) === "RIFF" && b.toString("ascii",8,12) === "WEBP",
};

export function validateImageDataUrl(value, maxBytes = 1.8 * 1024 * 1024) {
  if (typeof value !== "string") return { ok: false, error: "Adjunta una imagen válida" };
  const match = /^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(value);
  if (!match) return { ok: false, error: "Formato de imagen no válido. Usa PNG, JPG o WebP" };
  if (match[2].length > Math.ceil(maxBytes / 3) * 4 + 4) return { ok: false, error: "La imagen supera el tamaño permitido" };
  const bytes = Buffer.from(match[2], "base64");
  if (!bytes.length || bytes.length > maxBytes) return { ok: false, error: "La imagen está vacía o supera el tamaño permitido" };
  const canonical = bytes.toString("base64").replace(/=+$/, "");
  if (canonical !== match[2].replace(/=+$/, "")) return { ok: false, error: "El archivo de imagen está dañado" };
  if (!SIGNATURES[match[1]](bytes)) return { ok: false, error: "El contenido del archivo no coincide con su formato de imagen" };
  return { ok: true, dataUrl: value, bytes: bytes.length, mime: match[1] };
}
