import type { Metadata } from "next";
import "../../globals.css";
import AdminChrome from "./AdminChrome";

// Admin panel — always noindex (12.2-8), separate root layout from the site.
// 2026-11-29 redesign: brand shell (sidebar chrome) wraps every admin page.
export const metadata: Metadata = {
  title: "پنل مدیریت — هوشمند آذین",
  robots: { index: false, follow: false, nocache: true },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fa" dir="rtl">
      <body className="bg-[#f4f6f4] text-[#1d2420]">
        <AdminChrome>{children}</AdminChrome>
      </body>
    </html>
  );
}
