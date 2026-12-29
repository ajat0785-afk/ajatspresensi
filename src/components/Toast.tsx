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
      className={`fixed right-4 bottom-4 z-50 flex max-w-sm items-start gap-2.5 rounded-xl border px-4 py-3 text-xs sm:text-sm shadow-2xl backdrop-blur-md transition-all ${
        isError
          ? "border-rose-400/50 bg-[#18131d]/95 text-rose-100"
          : "border-emerald-400/50 bg-[#111923]/95 text-slate-100"
      }`}
    >
      {isError ? (
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
      ) : (
        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
      )}
      <span className="flex-1 leading-relaxed">{toast.message}</span>
      <button
        type="button"
        onClick={onClose}
        aria-label="Tutup notifikasi"
        className="rounded-md p-0.5 text-slate-400 hover:bg-white/10 hover:text-white"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
