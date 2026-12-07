import type { Metadata } from "next";
import LoginForm from "./LoginForm";

export const metadata: Metadata = {
  title: "ورود به پنل مدیریت — هوشمند آذین",
  robots: { index: false, follow: false },
};

// MFA field shows only when ADMIN_MFA_PIN is set; dynamic so env changes apply
// without a rebuild.
export const dynamic = "force-dynamic";

export default function AdminLoginPage() {
  const hasMfa = Boolean(process.env.ADMIN_MFA_PIN);
  return (
    <main
      className="flex min-h-screen items-center justify-center p-6"
      style={{ background: "linear-gradient(160deg, #143824 0%, #0e2a1b 55%, #0b2015 100%)" }}
    >
      <div className="w-full max-w-sm">
        <div className="mb-7 text-center">
          <span
            className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-white/10 ring-1 ring-white/25"
            aria-hidden="true"
          >
            <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none">
              <path
                d="M12 3v18M12 12c0-4 3-7 7-7 0 4-3 7-7 7Zm0 0c0-4-3-7-7-7 0 4 3 7 7 7Z"
                stroke="#E3C978"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <h1 className="mt-4 text-xl font-extrabold text-white">هوشمند آذین</h1>
          <p className="mt-1 text-xs text-white/60">پنل مدیریت محتوا</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white p-7 shadow-2xl">
          <p className="text-sm leading-6 text-[#5b665e]">
            دسترسی فقط برای مدیران مجاز — همه ورودها ثبت می‌شود.
          </p>
          <div className="mt-5">
            <LoginForm hasMfa={hasMfa} />
          </div>
        </div>
        <p className="mt-5 text-center text-[11px] text-white/40">
          <a href="/fa/" className="underline-offset-2 hover:underline">بازگشت به سایت</a>
        </p>
      </div>
    </main>
  );
}
