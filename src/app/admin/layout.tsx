import type { Metadata } from "next";
import { Cormorant_Garamond, IBM_Plex_Sans_Arabic, Manrope } from "next/font/google";
import "../globals.css";
import { ToastProvider } from "@/components/admin/toast";

export const dynamic = "force-dynamic";

const display = Cormorant_Garamond({ subsets: ["latin"], weight: ["600"], variable: "--font-cormorant", display: "swap" });
const sans = Manrope({ subsets: ["latin"], variable: "--font-manrope", display: "swap" });
const arabic = IBM_Plex_Sans_Arabic({ subsets: ["arabic"], weight: ["400", "600"], variable: "--font-plex-arabic", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s · Hopeland Admin" },
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" dir="ltr" className={`${display.variable} ${sans.variable} ${arabic.variable}`}>
      <body className="min-h-dvh bg-[#f4f3ef]">
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
