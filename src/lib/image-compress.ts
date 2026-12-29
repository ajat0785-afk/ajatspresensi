export interface CompressedImageResult {
  base64Data: string;
  mimeType: string;
  fileName: string;
  previewUrl: string;
}

/**
 * Mengompresi gambar di browser agar selalu di bawah ~1.5 MB sebelum dikirim ke Vercel/GAS Bridge
 */
export async function compressImageInBrowser(
  file: File,
  maxWidth = 1280,
  quality = 0.8
): Promise<CompressedImageResult> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Gagal membaca file gambar."));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error("Format gambar tidak dapat dibaca."));
    el.src = dataUrl;
  });

  let width = img.naturalWidth || img.width;
  let height = img.naturalHeight || img.height;
  if (width > maxWidth) {
    height = Math.round((height * maxWidth) / width);
    width = maxWidth;
  }

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Canvas browser tidak tersedia.");
  }
  ctx.drawImage(img, 0, 0, width, height);

  let q = quality;
  let outUrl = canvas.toDataURL("image/jpeg", q);
  // Turunkan kualitas jika hasil masih > 1.5 MB
  while (outUrl.length > 2_000_000 && q > 0.4) {
    q -= 0.15;
    outUrl = canvas.toDataURL("image/jpeg", q);
  }

  const commaIdx = outUrl.indexOf(",");
  const base64Data = commaIdx >= 0 ? outUrl.slice(commaIdx + 1) : outUrl;
  const cleanBaseName = file.name.replace(/\.[^.]+$/, "") || "lampiran";

  return {
    base64Data,
    mimeType: "image/jpeg",
    fileName: `${cleanBaseName}.jpg`,
    previewUrl: outUrl,
  };
}
