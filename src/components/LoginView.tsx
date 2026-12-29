"use client";

import { useState } from "react";
import { Eye, EyeOff, KeyRound, LogIn, School, UserCheck } from "lucide-react";
import { loginPegawaiAction } from "@/actions/auth";
import type { SessionUser } from "@/types/presensi";

export function LoginView({
  onSuccess,
  showToast,
}: {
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
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#151b26]/90 p-6 sm:p-8 shadow-2xl backdrop-blur-xl">
        <div className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-emerald-400/15 px-3 py-1 text-xs font-semibold tracking-wide text-emerald-300">
          <School className="h-3.5 w-3.5" />
          SD NEGERI 2 CIMAREL
        </div>

        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
          Presensi Guru & Karyawan
        </h1>
        <p className="mt-1.5 mb-6 text-xs sm:text-sm leading-relaxed text-slate-400">
          Masuk menggunakan Kode Pegawai (contoh: <span className="font-mono text-slate-300">PEG-001</span>) atau NIP dan PIN Anda.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="loginId"
              className="mb-1.5 block text-xs font-medium text-slate-300"
            >
              ID Pegawai / NIP
            </label>
            <div className="relative">
              <UserCheck className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                id="loginId"
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="Contoh: PEG-001"
                autoComplete="username"
                required
                className="w-full rounded-xl border border-white/10 bg-[#0d1320] py-2.5 pr-3 pl-9 text-sm text-slate-100 placeholder:text-slate-500 outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="loginPin"
              className="mb-1.5 block text-xs font-medium text-slate-300"
            >
              PIN
            </label>
            <div className="relative">
              <KeyRound className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                id="loginPin"
                type={showPin ? "text" : "password"}
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="Default: 123456"
                autoComplete="current-password"
                required
                className="w-full rounded-xl border border-white/10 bg-[#0d1320] py-2.5 pr-10 pl-9 text-sm text-slate-100 placeholder:text-slate-500 outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20"
              />
              <button
                type="button"
                onClick={() => setShowPin((v) => !v)}
                aria-label={showPin ? "Sembunyikan PIN" : "Tampilkan PIN"}
                className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:text-slate-200"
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
            className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-400 px-4 py-2.5 text-sm font-semibold text-slate-950 shadow-lg shadow-emerald-500/10 hover:bg-emerald-300 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <LogIn className="h-4 w-4" />
            {loading ? "Memverifikasi..." : "Masuk Aplikasi"}
          </button>
        </form>
      </div>
    </div>
  );
}
