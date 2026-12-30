interface UploadBridgeParams {
  base64Data: string;
  mimeType: string;
  fileName: string;
  idPegawai: string;
  tanggal: string;
}

interface UploadBridgeResult {
  success: boolean;
  url?: string;
  message?: string;
}

function getBridgeConfig(): { url: string; secret: string } | null {
  const url = process.env.GAS_BRIDGE_URL;
  const secret = process.env.GAS_BRIDGE_SECRET;
  if (!url || !secret) return null;
  return { url, secret };
}

export async function uploadPhotoViaGasBridge(
  params: UploadBridgeParams
): Promise<UploadBridgeResult> {
  const cfg = getBridgeConfig();
  if (!cfg) {
    return {
      success: false,
      message: "Konfigurasi Google Drive Bridge belum tersedia.",
    };
  }

  try {
    const res = await fetch(cfg.url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        secret: cfg.secret,
        action: "upload",
        base64Data: params.base64Data,
        mimeType: params.mimeType,
        fileName: params.fileName,
        idPegawai: params.idPegawai,
        tanggal: params.tanggal,
      }),
      redirect: "follow",
    });

    const text = await res.text();
    let parsed: { success?: boolean; url?: string; message?: string } | null =
      null;
    try {
      parsed = JSON.parse(text);
    } catch {
      return {
        success: false,
        message:
          "Apps Script Bridge perlu izin Drive atau mengembalikan respons non-JSON.",
      };
    }

    if (!parsed?.success || !parsed.url) {
      return {
        success: false,
        message: parsed?.message || "Gagal mengunggah foto ke Google Drive.",
      };
    }

    return { success: true, url: parsed.url };
  } catch (err) {
    return {
      success: false,
      message:
        err instanceof Error ? err.message : "Koneksi ke GAS Bridge gagal.",
    };
  }
}

export async function backupToSheetViaGasBridge(
  action: "backup_presensi" | "backup_pegawai" | "delete_presensi",
  payload: Record<string, unknown>
): Promise<void> {
  const cfg = getBridgeConfig();
  if (!cfg) return;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    await fetch(cfg.url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        secret: cfg.secret,
        action,
        payload,
      }),
      redirect: "follow",
      signal: controller.signal,
    });
    clearTimeout(timer);
  } catch {
    // Non-blocking backup: database Neon tetap menjadi sumber kebenaran utama
  }
}
