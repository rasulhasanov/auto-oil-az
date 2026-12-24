import { redirect } from "next/navigation";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { getAdminSession } from "@/lib/auth/admin-session";
import { getCatalog, listOrderRequests } from "@/lib/data/repository";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const [catalog, orders] = await Promise.all([
    getCatalog(),
    listOrderRequests(),
  ]);

  return (
    <AdminDashboard
      username={session.username}
      source={catalog.source}
      initialVehicles={catalog.vehicles}
      initialEngines={catalog.engines}
      initialOils={catalog.oils}
      initialOrders={orders}
    />
  );
}
