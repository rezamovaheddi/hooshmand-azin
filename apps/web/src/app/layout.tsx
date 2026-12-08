// Root layout — required by Next.js for global not-found.tsx.
// The actual page layouts live under (site)/[locale] and (admin)/admin;
// this root layout only provides the <html>/<body> shell for routes that
// resolve here (e.g. the global 404) without a more specific layout.
import type { ReactNode } from "react";
import "./globals.css";

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fa" dir="rtl">
      <body style={{ margin: 0, fontFamily: "Tahoma, sans-serif" }}>{children}</body>
    </html>
  );
}
