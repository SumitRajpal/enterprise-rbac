import type { Metadata } from "next";
import { Open_Sans, Geist_Mono } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/lib/store/StoreProvider";
import { AuthProvider } from "@/lib/auth/AuthProvider";
import { Toaster } from "@/components/ui/sonner";

/**
 * Open Sans — primary UI font
 * Weight scale used across the app:
 *   300 Light      → long-form prose, subtle helper text
 *   400 Regular    → body copy, table cells, descriptions
 *   500 Medium     → captions, badges, secondary labels
 *   600 SemiBold   → nav items, form labels, card sub-headings
 *   700 Bold       → page headings, section titles, card titles
 *   800 ExtraBold  → display headings, hero text, stat numbers
 */
const openSans = Open_Sans({
  variable: "--font-open-sans",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  display: "swap",
});

/** Geist Mono — kept for slugs, API keys, code snippets */
const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "RBAC Admin — Enterprise Permission Management",
  description: "Super Admin portal for managing enterprise roles, permissions, and features",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${openSans.variable} ${geistMono.variable} antialiased bg-slate-50`}
      >
        <StoreProvider>
          <AuthProvider>
            {children}
            <Toaster richColors position="top-right" />
          </AuthProvider>
        </StoreProvider>
      </body>
    </html>
  );
}
