import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getNowJakartaInfo } from "@/lib/date";
import { uploadPhotoViaGasBridge } from "@/lib/gas-bridge";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json(
        { success: false, authError: true, message: "Sesi berakhir." },
        { status: 401 }
      );
    }

    const body = (await request.json()) as {
      base64Data?: string;
      mimeType?: string;
      fileName?: string;
      idPegawai?: string;
      tanggal?: string;
    };

    const base64Data = String(body.base64Data || "");
    const mimeType = String(body.mimeType || "image/jpeg");
    const fileName = String(body.fileName || "lampiran.jpg");

    if (!base64Data || !mimeType.startsWith("image/")) {
      return NextResponse.json(
        { success: false, message: "File gambar tidak valid." },
        { status: 400 }
      );
    }

    // Batas aman < 3 MB base64 agar selalu di bawah limit Vercel 4.5 MB
    if (base64Data.length > 3 * 1024 * 1024) {
      return NextResponse.json(
        { success: false, message: "Ukuran gambar melebihi batas aman 2 MB." },
        { status: 413 }
      );
    }

    const now = getNowJakartaInfo();
    const targetPeg =
      user.role === "Admin" && body.idPegawai
        ? String(body.idPegawai)
        : user.id_pegawai;
    const targetTgl =
      user.role === "Admin" && body.tanggal
        ? String(body.tanggal)
        : now.tanggalIso;

    const result = await uploadPhotoViaGasBridge({
      base64Data,
      mimeType,
      fileName,
      idPegawai: targetPeg,
      tanggal: targetTgl,
    });

    if (!result.success || !result.url) {
      return NextResponse.json(
        { success: false, message: result.message || "Gagal upload foto." },
        { status: 502 }
      );
    }

    return NextResponse.json({ success: true, url: result.url });
  } catch (err) {
    return NextResponse.json(
      {
        success: false,
        message:
          err instanceof Error ? err.message : "Gagal memproses upload.",
      },
      { status: 500 }
    );
  }
}
