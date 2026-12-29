"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  CalendarCheck2,
  ClipboardList,
  FileSpreadsheet,
  LogOut,
  Menu,
  RefreshCw,
  Users,
} from "lucide-react";
import { logoutPegawaiAction } from "@/actions/auth";
import {
  getInitialDataAction,
  getRiwayatPresensiAction,
} from "@/actions/presensi";
import { getRekapBulananDataAction } from "@/actions/rekap";
import { DashboardTab } from "@/components/DashboardTab";
import { LoginView } from "@/components/LoginView";
import { PegawaiModal } from "@/components/PegawaiModal";
import { PegawaiTab } from "@/components/PegawaiTab";
import { PhotoPreviewModal } from "@/components/PhotoPreviewModal";
import { RekapTab } from "@/components/RekapTab";
import { RiwayatTab } from "@/components/RiwayatTab";
import { Toast, type ToastState } from "@/components/Toast";
import type {
  PegawaiItem,
  PengaturanMap,
  PresensiRecord,
  RekapResponse,
  SessionUser,
  StatsSummary,
} from "@/types/presensi";

type TabId = "dashboard" | "riwayat" | "rekap" | "pegawai";

interface InitialBundle {
  today: string;
  bulanTahun: string;
  pengaturan: PengaturanMap;
  pegawai: PegawaiItem[];
  stats: StatsSummary;
  myToday: PresensiRecord | null;
}

interface RiwayatSlice {
  items: PresensiRecord[];
  offset: number;
  hasMore: boolean;
}

const RIWAYAT_LIMIT = 15;

export function PresensiApp({
  initialUser,
  initialData,
}: {
  initialUser: SessionUser | null;
  initialData: InitialBundle | null;
}) {
  const [user, setUser] = useState<SessionUser | null>(initialUser);
  const [today, setToday] = useState(initialData?.today ?? "");
  const [bulanTahun, setBulanTahun] = useState(initialData?.bulanTahun ?? "");
  const [pengaturan, setPengaturan] = useState<PengaturanMap | null>(
    initialData?.pengaturan ?? null
  );
  const [pegawai, setPegawai] = useState<PegawaiItem[]>(
    initialData?.pegawai ?? []
  );
  const [stats, setStats] = useState<StatsSummary>(
    initialData?.stats ?? { total: 0, H: 0, S: 0, I: 0, A: 0 }
  );
  const [myToday, setMyToday] = useState<PresensiRecord | null>(
    initialData?.myToday ?? null
  );

  const [activeTab, setActiveTab] = useState<TabId>("dashboard");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  // Riwayat state + in-memory cache by filter key
  const [riwayatItems, setRiwayatItems] = useState<PresensiRecord[]>([]);
  const [riwayatHasMore, setRiwayatHasMore] = useState(false);
  const [riwayatLoading, setRiwayatLoading] = useState(false);
  const riwayatCacheRef = useRef<Record<string, RiwayatSlice>>({});
  const riwayatOffsetRef = useRef<number>(0);

  // Rekap state + in-memory cache by month
  const [rekapData, setRekapData] = useState<RekapResponse | null>(null);
  const [rekapLoading, setRekapLoading] = useState(false);
  const rekapCacheRef = useRef<Record<string, RekapResponse>>({});

  // Modals & Toast
  const [pegawaiModalOpen, setPegawaiModalOpen] = useState(false);
  const [editingPegawai, setEditingPegawai] = useState<PegawaiItem | null>(
    null
  );
  const [photoPreview, setPhotoPreview] = useState<{
    url: string;
    title: string;
  } | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);

  const showToast = useCallback(
    (message: string, tone: "info" | "error" = "info") => {
      const id = Date.now();
      setToast({ id, message, tone });
      setTimeout(() => {
        setToast((prev) => (prev?.id === id ? null : prev));
      }, 3400);
    },
    []
  );

  const handleLogout = useCallback(async () => {
    await logoutPegawaiAction();
    riwayatCacheRef.current = {};
    rekapCacheRef.current = {};
    setRiwayatItems([]);
    setRekapData(null);
    setUser(null);
    setActiveTab("dashboard");
  }, []);

  const loadRiwayat = useCallback(
    async (bulan: string, keyword: string, reset: boolean, force = false) => {
      const cacheKey = `${bulan}::${keyword.trim().toLowerCase()}`;
      if (reset && !force && riwayatCacheRef.current[cacheKey]) {
        const cached = riwayatCacheRef.current[cacheKey];
        setRiwayatItems(cached.items);
        riwayatOffsetRef.current = cached.offset;
        setRiwayatHasMore(cached.hasMore);
        return;
      }

      setRiwayatLoading(true);
      try {
        const nextOffset = reset ? 0 : riwayatOffsetRef.current;
        const res = await getRiwayatPresensiAction({
          filterBulan: bulan,
          keyword,
          limit: RIWAYAT_LIMIT,
          offset: nextOffset,
        });

        if (!res.success) {
          if ("authError" in res && res.authError) void handleLogout();
          return;
        }

        const fetched = res.items ?? [];
        const merged = reset ? fetched : [...riwayatItems, ...fetched];
        const newOffset = nextOffset + fetched.length;
        const hasMore = Boolean(res.hasMore);

        setRiwayatItems(merged);
        riwayatOffsetRef.current = newOffset;
        setRiwayatHasMore(hasMore);
        riwayatCacheRef.current[cacheKey] = {
          items: merged,
          offset: newOffset,
          hasMore,
        };
      } finally {
        setRiwayatLoading(false);
      }
    },
    [handleLogout, riwayatItems]
  );

  const loadInitialBundle = useCallback(
    async (forceRefreshRiwayat = false) => {
      setRefreshing(true);
      try {
        const res = await getInitialDataAction();
        if (!res.success) {
          if ("authError" in res && res.authError) void handleLogout();
          showToast(res.message || "Gagal memuat data.", "error");
          return;
        }

        setToday(res.today!);
        setBulanTahun(res.bulanTahun!);
        setPengaturan(res.pengaturan!);
        setPegawai(res.pegawai ?? []);
        setStats(res.stats!);
        setMyToday(res.myToday ?? null);

        if (forceRefreshRiwayat) {
          riwayatCacheRef.current = {};
          rekapCacheRef.current = {};
        }
        await loadRiwayat(res.bulanTahun!, "", true, forceRefreshRiwayat);
      } finally {
        setRefreshing(false);
      }
    },
    [handleLogout, loadRiwayat, showToast]
  );

  const loadRekap = useCallback(
    async (bulan: string, force = false): Promise<RekapResponse | null> => {
      if (!force && rekapCacheRef.current[bulan]) {
        const cached = rekapCacheRef.current[bulan];
        setRekapData(cached);
        return cached;
      }

      setRekapLoading(true);
      try {
        const res = await getRekapBulananDataAction(bulan);
        if (!res.success) {
          if (res.authError) void handleLogout();
          showToast(res.message || "Gagal memuat rekap.", "error");
          return res;
        }
        rekapCacheRef.current[bulan] = res;
        setRekapData(res);
        return res;
      } finally {
        setRekapLoading(false);
      }
    },
    [handleLogout, showToast]
  );

  // Muat riwayat awal sekali saat user sudah login dari SSR
  useEffect(() => {
    if (user && bulanTahun && riwayatItems.length === 0) {
      void loadRiwayat(bulanTahun, "", true, false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, bulanTahun]);

  function handleSwitchTab(tab: TabId) {
    setActiveTab(tab);
    setMobileMenuOpen(false);
    if (tab === "rekap" && bulanTahun) {
      void loadRekap(bulanTahun, false);
    }
  }

  function handlePresensiSaved(record: PresensiRecord) {
    // Optimistic UI & cache invalidation
    if (record.id_pegawai === user?.id_pegawai && record.tanggal === today) {
      setMyToday(record);
    }
    riwayatCacheRef.current = {};
    rekapCacheRef.current = {};
    setRiwayatItems((prev) => {
      const idx = prev.findIndex((p) => p.id_transaksi === record.id_transaksi);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = record;
        return copy;
      }
      return [record, ...prev];
    });
    void loadInitialBundle(false);
  }

  if (!user) {
    return (
      <>
        <LoginView
          onSuccess={(loggedUser) => {
            setUser(loggedUser);
            void loadInitialBundle(true);
          }}
          showToast={showToast}
        />
        <Toast toast={toast} onClose={() => setToast(null)} />
      </>
    );
  }

  const isAdmin = user.role === "Admin";
  const tabs: { id: TabId; label: string; icon: React.ReactNode; adminOnly?: boolean }[] = [
    {
      id: "dashboard",
      label: "Presensi Harian",
      icon: <CalendarCheck2 className="h-4 w-4" />,
    },
    {
      id: "riwayat",
      label: "Riwayat Presensi",
      icon: <ClipboardList className="h-4 w-4" />,
    },
    {
      id: "rekap",
      label: "Rekap & Export",
      icon: <FileSpreadsheet className="h-4 w-4" />,
      adminOnly: true,
    },
    {
      id: "pegawai",
      label: "Master Pegawai",
      icon: <Users className="h-4 w-4" />,
      adminOnly: true,
    },
  ];
  const visibleTabs = tabs.filter((t) => !t.adminOnly || isAdmin);

  return (
    <div className="mx-auto w-full max-w-6xl px-3 sm:px-5 py-4 sm:py-6">
      {/* Topbar */}
      <header className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#151b26]/90 px-4 py-3.5 shadow-xl backdrop-blur-md">
        <div>
          <div className="inline-flex items-center rounded-full bg-emerald-400/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
            {pengaturan?.Nama_Sekolah || "SD NEGERI 2 CIMAREL"}
          </div>
          <div className="mt-1 text-base sm:text-lg font-bold text-white">
            {user.nama_lengkap}
          </div>
          <div className="text-xs text-slate-400">
            {user.id_pegawai} • {user.guru_kelas_mapel} • Role: {user.role}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={refreshing}
            onClick={() => void loadInitialBundle(true)}
            title="Sinkronkan ulang data"
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-emerald-400/60 hover:text-emerald-300 disabled:opacity-60"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`}
            />
            <span className="hidden sm:inline">Refresh</span>
          </button>
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-rose-400/60 hover:text-rose-300"
          >
            <LogOut className="h-3.5 w-3.5" />
            Keluar
          </button>
        </div>
      </header>

      {/* Navigasi Mobile-Friendly + Overflow Menu */}
      <nav className="relative mb-4 flex items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          {visibleTabs.slice(0, 2).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleSwitchTab(tab.id)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs sm:text-sm font-semibold transition ${
                activeTab === tab.id
                  ? "border-emerald-400 bg-emerald-400/15 text-emerald-300"
                  : "border-white/10 bg-[#151b26] text-slate-400 hover:border-white/25 hover:text-slate-200"
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}

          {visibleTabs.slice(2).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleSwitchTab(tab.id)}
              className={`hidden sm:inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs sm:text-sm font-semibold transition ${
                activeTab === tab.id
                  ? "border-emerald-400 bg-emerald-400/15 text-emerald-300"
                  : "border-white/10 bg-[#151b26] text-slate-400 hover:border-white/25 hover:text-slate-200"
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>

        {isAdmin && (
          <div className="sm:hidden">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Menu lainnya"
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold ${
                activeTab === "rekap" || activeTab === "pegawai"
                  ? "border-emerald-400 bg-emerald-400/15 text-emerald-300"
                  : "border-white/10 bg-[#151b26] text-slate-300"
              }`}
            >
              <Menu className="h-4 w-4" />
              Lainnya
            </button>

            {mobileMenuOpen && (
              <div className="absolute right-0 top-11 z-40 w-48 rounded-xl border border-white/15 bg-[#151b26] p-1.5 shadow-2xl">
                {visibleTabs.slice(2).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => handleSwitchTab(tab.id)}
                    className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-semibold ${
                      activeTab === tab.id
                        ? "bg-emerald-400/15 text-emerald-300"
                        : "text-slate-200 hover:bg-white/5"
                    }`}
                  >
                    {tab.icon}
                    {tab.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </nav>

      {/* Grid Statistik Kompak (2-3 kolom di HP, 5 kolom di desktop) */}
      <div className="mb-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5 sm:gap-3">
        <div className="rounded-2xl border border-white/10 bg-[#151b26]/85 p-3.5 shadow-lg">
          <div className="text-[11px] sm:text-xs text-slate-400">
            Pegawai Aktif
          </div>
          <div className="mt-1 text-xl sm:text-2xl font-bold text-white">
            {stats.total}
          </div>
        </div>
        <div className="rounded-2xl border border-white/10 bg-[#151b26]/85 p-3.5 shadow-lg">
          <div className="text-[11px] sm:text-xs text-slate-400">
            Hadir Hari Ini
          </div>
          <div className="mt-1 text-xl sm:text-2xl font-bold text-emerald-300">
            {stats.H}
          </div>
        </div>
        <div className="rounded-2xl border border-white/10 bg-[#151b26]/85 p-3.5 shadow-lg">
          <div className="text-[11px] sm:text-xs text-slate-400">Sakit (S)</div>
          <div className="mt-1 text-xl sm:text-2xl font-bold text-amber-300">
            {stats.S}
          </div>
        </div>
        <div className="rounded-2xl border border-white/10 bg-[#151b26]/85 p-3.5 shadow-lg">
          <div className="text-[11px] sm:text-xs text-slate-400">Izin (I)</div>
          <div className="mt-1 text-xl sm:text-2xl font-bold text-sky-300">
            {stats.I}
          </div>
        </div>
        <div className="col-span-2 sm:col-span-1 rounded-2xl border border-white/10 bg-[#151b26]/85 p-3.5 shadow-lg">
          <div className="text-[11px] sm:text-xs text-slate-400">Alpa (A)</div>
          <div className="mt-1 text-xl sm:text-2xl font-bold text-rose-300">
            {stats.A}
          </div>
        </div>
      </div>

      {/* Active Tab View */}
      {activeTab === "dashboard" && (
        <DashboardTab
          user={user}
          today={today}
          pegawai={pegawai}
          myToday={myToday}
          onSaved={handlePresensiSaved}
          onAuthError={() => void handleLogout()}
          showToast={showToast}
        />
      )}

      {activeTab === "riwayat" && (
        <RiwayatTab
          defaultBulan={bulanTahun}
          items={riwayatItems}
          hasMore={riwayatHasMore}
          loading={riwayatLoading}
          onFilter={(b, kw) => void loadRiwayat(b, kw, true, false)}
          onLoadMore={(b, kw) => void loadRiwayat(b, kw, false, false)}
          onPreviewPhoto={(url, title) => setPhotoPreview({ url, title })}
        />
      )}

      {activeTab === "rekap" && isAdmin && (
        <RekapTab
          defaultBulan={bulanTahun}
          rekap={rekapData}
          loading={rekapLoading}
          onLoadRekap={loadRekap}
          onAuthError={() => void handleLogout()}
          showToast={showToast}
        />
      )}

      {activeTab === "pegawai" && isAdmin && (
        <PegawaiTab
          pegawai={pegawai}
          onAdd={() => {
            setEditingPegawai(null);
            setPegawaiModalOpen(true);
          }}
          onEdit={(peg) => {
            setEditingPegawai(peg);
            setPegawaiModalOpen(true);
          }}
        />
      )}

      {pegawaiModalOpen && (
        <PegawaiModal
          pegawai={editingPegawai}
          onClose={() => setPegawaiModalOpen(false)}
          onSaved={() => {
            setPegawaiModalOpen(false);
            rekapCacheRef.current = {};
            void loadInitialBundle(true);
          }}
          onAuthError={() => void handleLogout()}
          showToast={showToast}
        />
      )}

      <PhotoPreviewModal
        url={photoPreview?.url ?? null}
        title={photoPreview?.title}
        onClose={() => setPhotoPreview(null)}
      />

      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
