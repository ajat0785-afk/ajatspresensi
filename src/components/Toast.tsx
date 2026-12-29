"use client";

import { CheckCircle2, AlertCircle, X } from "lucide-react";

export interface ToastState {
  id: number;
  message: string;
  tone?: "info" | "error";
}

export function Toast({
  toast,
  onClose,
}: {
  toast: ToastState | null;
  onClose: () => void;
}) {
  if (!toast) return null;

  const isError = toast.tone === "error";

  return (
    <div
      role="status"
      aria-live="polite"
      className={`surface-panel fixed right-4 bottom-4 z-50 flex max-w-sm items-start gap-2.5 rounded-xl px-4 py-3 text-xs sm:text-sm ${
        isError ? "!border-rose-400/60" : "!border-emerald-400/60"
      }`}
    >
      {isError ? (
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
      ) : (
        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
      )}
      <span className="text-theme-primary flex-1 leading-relaxed">
        {toast.message}
      </span>
      <button
        type="button"
        onClick={onClose}
        aria-label="Tutup notifikasi"
        className="text-theme-muted hover:text-theme-primary rounded-md p-0.5"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
