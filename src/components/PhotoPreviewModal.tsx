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
        className="surface-panel w-full max-w-lg overflow-hidden rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="flex items-center justify-between px-4 py-3"
          style={{ borderBottom: "1px solid var(--border-subtle)" }}
        >
          <h3 className="text-theme-primary text-sm font-semibold">
            {title || "Lampiran Foto Presensi"}
          </h3>
          <div className="flex items-center gap-2">
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-outline-theme inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Buka Drive
            </a>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup pratinjau"
              className="text-theme-muted hover:text-theme-primary rounded-lg p-1.5"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
        <div className="surface-sub relative flex min-h-[260px] max-h-[75vh] items-center justify-center p-3">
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
