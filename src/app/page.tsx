import { getCurrentUserAction } from "@/actions/auth";
import { getInitialDataAction } from "@/actions/presensi";
import { PresensiApp } from "@/components/PresensiApp";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const user = await getCurrentUserAction();
  const initialData = user ? await getInitialDataAction() : null;

  return (
    <PresensiApp
      initialUser={user}
      initialData={
        initialData && initialData.success
          ? {
              today: initialData.today!,
              bulanTahun: initialData.bulanTahun!,
              pengaturan: initialData.pengaturan!,
              pegawai: initialData.pegawai ?? [],
              stats: initialData.stats!,
              myToday: initialData.myToday ?? null,
            }
          : null
      }
    />
  );
}
