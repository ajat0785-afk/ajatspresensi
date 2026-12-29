"use client";

import Image from "next/image";
import { ExternalLink, X } from "lucide-react";

export function PhotoPreviewModal({
  url,
  title,
  onClose,
}: {
  url: string | null;
  title?: string;
  onClose: () => void;
}) {
  if (!url) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-white/10 bg-[#151b26] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
          <h3 className="text-sm font-semibold text-slate-100">
            {title || "Lampiran Foto Presensi"}
          </h3>
          <div className="flex items-center gap-2">
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-lg border border-white/10 px-2.5 py-1 text-xs font-medium text-slate-300 hover:border-emerald-400/50 hover:text-emerald-300"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Buka Drive
            </a>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup pratinjau"
              className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
        <div className="relative flex min-h-[260px] max-h-[75vh] items-center justify-center bg-[#0b0f19] p-3">
          <Image
            src={url}
            alt={title || "Foto lampiran presensi"}
            width={900}
            height={700}
            unoptimized
            className="max-h-[68vh] w-auto rounded-lg object-contain"
          />
        </div>
      </div>
    </div>
  );
}
