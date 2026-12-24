import type { Metadata } from "next";
import "./globals.css";
import { getDictionary } from "@/i18n";

const dict = getDictionary("az");

export const metadata: Metadata = {
  title: `${dict.brand} — Dəqiq OEM uyğun mühərrik yağları`,
  description: dict.tagline,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="az">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
