export function getSupabaseUrl(): string | null {
  const value = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  return value && value.length > 0 ? value : null;
}

export function getSupabaseAnonKey(): string | null {
  const value = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  return value && value.length > 0 ? value : null;
}

export function getSupabaseServiceRoleKey(): string | null {
  const value = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  return value && value.length > 0 ? value : null;
}

export function isSupabaseConfigured(): boolean {
  return Boolean(getSupabaseUrl() && getSupabaseAnonKey());
}

export function getWhatsAppBusinessPhone(): string {
  const configured = process.env.NEXT_PUBLIC_WHATSAPP_PHONE?.trim();
  return configured && configured.length > 0 ? configured : "994500000000";
}

export function getSiteName(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_NAME?.trim();
  return configured && configured.length > 0 ? configured : "AutoOil AZ";
}

const DEV_DEFAULT_ADMIN_USERNAME = "admin";
const DEV_DEFAULT_ADMIN_PASSWORD = "autooil-local-admin";
const DEV_DEFAULT_SESSION_SECRET = "autooil-az-local-dev-session-secret-change-in-prod";

export function getAdminCredentials(): {
  username: string;
  password: string;
  isUsingDevDefault: boolean;
} | null {
  const isProd = process.env.NODE_ENV === "production";
  const envUsername = process.env.ADMIN_USERNAME?.trim();
  const envPassword = process.env.ADMIN_PASSWORD?.trim();

  if (envPassword && envPassword.length > 0) {
    return {
      username: envUsername && envUsername.length > 0 ? envUsername : DEV_DEFAULT_ADMIN_USERNAME,
      password: envPassword,
      isUsingDevDefault: false,
    };
  }

  if (isProd) {
    return null;
  }

  return {
    username: envUsername && envUsername.length > 0 ? envUsername : DEV_DEFAULT_ADMIN_USERNAME,
    password: DEV_DEFAULT_ADMIN_PASSWORD,
    isUsingDevDefault: true,
  };
}

export function getAdminSessionSecret(): string | null {
  const envSecret = process.env.ADMIN_SESSION_SECRET?.trim();
  if (envSecret && envSecret.length > 0) {
    return envSecret;
  }

  if (process.env.NODE_ENV === "production") {
    return null;
  }

  return DEV_DEFAULT_SESSION_SECRET;
}
