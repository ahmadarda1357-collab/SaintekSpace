import { revalidatePath } from "next/cache";

export function revalidateAppRoutes() {
  revalidatePath("/");
  revalidatePath("/katalog");
  revalidatePath("/ajukan");
  revalidatePath("/dashboard");
  revalidatePath("/kalender");
  revalidatePath("/riwayat");
  revalidatePath("/admin");
  revalidatePath("/laporan");
}
