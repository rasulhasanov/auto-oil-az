"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { ArrowLeft, Droplets, Info, Lock } from "lucide-react";

interface AdminLoginFormProps {
  isUsingDevDefault: boolean;
  configuredMissingInProd: boolean;
}

export function AdminLoginForm({
  isUsingDevDefault,
  configuredMissingInProd,
}: AdminLoginFormProps) {
  const router = useRouter();
  const [username, setUsername] = useState(isUsingDevDefault ? "admin" : "");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? "Giriş uğursuz oldu.");
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Serverlə əlaqə yaradıla bilmədi.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-950 text-amber-400">
          <Droplets className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-slate-950">Admin Girişi</h1>
          <p className="text-xs text-slate-500">AutoOil AZ — İdarəetmə Paneli</p>
        </div>
      </div>

      {configuredMissingInProd && (
        <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-800">
          Production mühitində <code>ADMIN_PASSWORD</code> və{" "}
          <code>ADMIN_SESSION_SECRET</code> təyin edilməyib.
        </div>
      )}

      {isUsingDevDefault && (
        <div className="mt-5 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <div>
            <p className="font-semibold">Lokal sınaq giriş məlumatları:</p>
            <p className="mt-1 font-mono text-[11px]">
              İstifadəçi: <strong>admin</strong> · Şifrə:{" "}
              <strong>autooil-local-admin</strong>
            </p>
            <p className="mt-1 text-[11px] text-amber-800">
              Dəyişmək üçün <code>.env.local</code> faylında{" "}
              <code>ADMIN_USERNAME</code> və <code>ADMIN_PASSWORD</code> təyin edin.
            </p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold text-slate-700">
            İstifadəçi adı
          </span>
          <input
            type="text"
            required
            autoComplete="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
          />
        </label>

        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold text-slate-700">
            Şifrə
          </span>
          <input
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
          />
        </label>

        {error && (
          <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading || configuredMissingInProd}
          className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-slate-950 px-4 text-sm font-bold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Lock className="h-4 w-4 text-amber-400" />
          {loading ? "Yoxlanılır..." : "Daxil ol"}
        </button>
      </form>

      <div className="mt-5 text-center">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-950"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Sayta qayıt
        </Link>
      </div>
    </div>
  );
}
