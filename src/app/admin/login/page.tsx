import { redirect } from "next/navigation";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import { getAdminSession } from "@/lib/auth/admin-session";
import { getAdminCredentials } from "@/lib/env";

export const dynamic = "force-dynamic";

export default async function AdminLoginPage() {
  const session = await getAdminSession();
  if (session) {
    redirect("/admin");
  }

  const creds = getAdminCredentials();
  const isUsingDevDefault = creds?.isUsingDevDefault ?? false;
  const configuredMissingInProd = creds === null;

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-100 px-4 py-12">
      <AdminLoginForm
        isUsingDevDefault={isUsingDevDefault}
        configuredMissingInProd={configuredMissingInProd}
      />
    </div>
  );
}
