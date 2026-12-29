"use client";

import { useState } from "react";
import {
  Eye,
  EyeOff,
  KeyRound,
  LogIn,
  Moon,
  School,
  Sun,
  UserCheck,
} from "lucide-react";
import { loginPegawaiAction } from "@/actions/auth";
import type { SessionUser } from "@/types/presensi";

export function LoginView({
  theme,
  onToggleTheme,
  onSuccess,
  showToast,
}: {
  theme: "dark" | "light";
  onToggleTheme: () => void;
  onSuccess: (user: SessionUser) => void;
  showToast: (msg: string, tone?: "info" | "error") => void;
}) {
  const [identifier, setIdentifier] = useState("");
  const [pin, setPin] = useState("");
  const [showPin, setShowPin] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (loading) return;

    setLoading(true);
    try {
      const res = await loginPegawaiAction(identifier, pin);
      if (!res.success || !res.user) {
        showToast(res.message || "Login gagal.", "error");
        return;
      }
      onSuccess(res.user);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Gagal menghubungi server.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-8">
      <div className="surface-panel w-full max-w-md rounded-2xl p-6 sm:p-8">
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="badge-brand inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold tracking-wide">
            <School className="h-3.5 w-3.5" />
            SD NEGERI 2 CIMAREL
          </div>
          <button
            type="button"
            onClick={onToggleTheme}
            title={theme === "dark" ? "Ganti ke Mode Siang" : "Ganti ke Mode Malam"}
            className="btn-outline-theme inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1 text-xs font-medium"
          >
            {theme === "dark" ? (
              <Sun className="h-3.5 w-3.5 text-amber-400" />
            ) : (
              <Moon className="h-3.5 w-3.5 text-indigo-500" />
            )}
            {theme === "dark" ? "Siang" : "Malam"}
          </button>
        </div>

        <h1 className="text-theme-primary text-xl sm:text-2xl font-bold tracking-tight">
          Presensi Guru &amp; Karyawan
        </h1>
        <p className="text-theme-muted mt-1.5 mb-6 text-xs sm:text-sm leading-relaxed">
          Masuk menggunakan Kode Pegawai (contoh:{" "}
          <span className="text-theme-secondary font-mono font-semibold">
            PEG-001
          </span>
          ) atau NIP dan PIN Anda.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="loginId"
              className="text-theme-secondary mb-1.5 block text-xs font-medium"
            >
              ID Pegawai / NIP
            </label>
            <div className="relative">
              <UserCheck className="text-theme-muted pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
              <input
                id="loginId"
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="Contoh: PEG-001"
                autoComplete="username"
                required
                className="input-control w-full rounded-xl py-2.5 pr-3 pl-9 text-sm"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="loginPin"
              className="text-theme-secondary mb-1.5 block text-xs font-medium"
            >
              PIN
            </label>
            <div className="relative">
              <KeyRound className="text-theme-muted pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
              <input
                id="loginPin"
                type={showPin ? "text" : "password"}
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="Default: 123456"
                autoComplete="current-password"
                required
                className="input-control w-full rounded-xl py-2.5 pr-10 pl-9 text-sm"
              />
              <button
                type="button"
                onClick={() => setShowPin((v) => !v)}
                aria-label={showPin ? "Sembunyikan PIN" : "Tampilkan PIN"}
                className="text-theme-muted hover:text-theme-primary absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md p-1"
              >
                {showPin ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-emerald-500/15 hover:bg-emerald-400 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <LogIn className="h-4 w-4" />
            {loading ? "Memverifikasi..." : "Masuk Aplikasi"}
          </button>
        </form>
      </div>
    </div>
  );
}
