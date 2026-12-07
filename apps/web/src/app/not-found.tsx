import Link from "next/link";

// Global 404 — catches all unmatched routes outside /fa/ and /en/.
export default function GlobalNotFound() {
  return (
    <html lang="fa" dir="rtl">
      <body style={{ margin: 0, fontFamily: "Tahoma, sans-serif" }}>
        <main className="flex min-h-screen flex-col items-center justify-center bg-[#143824] text-center text-white">
          <p className="text-7xl font-extrabold text-[#c49227]">404</p>
          <h1 className="mt-4 text-2xl font-bold">صفحه پیدا نشد</h1>
          <p className="mt-2 text-white/70">آدرس مورد نظر وجود ندارد یا تغییر کرده است.</p>
          <Link
            href="/fa/"
            className="mt-6 inline-block rounded-full bg-[#c49227] px-8 py-3 font-bold text-[#143824] transition hover:opacity-90"
          >
            بازگشت به خانه
          </Link>
          <p className="mt-4 text-sm text-white/50">
            <Link href="/en/" className="underline">English</Link>
          </p>
        </main>
      </body>
    </html>
  );
}
