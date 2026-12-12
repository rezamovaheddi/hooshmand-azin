import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";

// Admin dashboard — protected (middleware + server-side check).
// 2026-11-29 redesign: stats + quick actions in the brand shell.

export default async function AdminDashboard() {
  if (!(await requireAdmin())) redirect("/admin/login");

  let products = 0;
  let messages = 0;
  let articles = 0;
  let databaseAvailable = true;
  try {
    const { db } = await import("@/lib/db");
    [products, messages, articles] = await Promise.all([
      db.product.count(),
      db.contactMessage.count(),
      db.article.count(),
    ]);
  } catch (error) {
    databaseAvailable = false;
    console.error("Admin dashboard database unavailable", error);
  }

  const actions = [
    {
      href: "/admin/content",
      title: "متن‌ها و تصاویر",
      desc: "هیرو، معرفی شرکت و اطلاعات تماس در سه زبان + جایگاه تصاویر با آپلود مستقیم",
      icon: (
        <svg viewBox="0 0 20 20" fill="none" className="h-6 w-6">
          <rect x="3" y="4" width="14" height="12" rx="2" stroke="currentColor" strokeWidth="1.5" />
          <path d="M3 13l4-4 3 3 3-3 4 4" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
          <circle cx="13.5" cy="7.5" r="1.2" fill="currentColor" />
        </svg>
      ),
    },
    {
      href: "/admin/products",
      title: "محصولات",
      desc: "نام و معرفی هر کالا در سه زبان + وضعیت انتشار",
      icon: (
        <svg viewBox="0 0 20 20" fill="none" className="h-6 w-6">
          <path d="M10 2.5l6 3v6l-6 3-6-3v-6l6-3z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M4 5.5l6 3 6-3M10 8.5v6.5" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
        </svg>
      ),
    },
    {
      href: "/admin/articles",
      title: "مقالات",
      desc: "عنوان، خلاصه و متن مقالات در سه زبان",
      icon: (
        <svg viewBox="0 0 20 20" fill="none" className="h-6 w-6">
          <rect x="4" y="2.5" width="12" height="15" rx="2" stroke="currentColor" strokeWidth="1.5" />
          <path d="M7 6.5h6M7 9.5h6M7 12.5h4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      ),
    },
    {
      href: "/admin/messages",
      title: "پیام‌های تماس",
      desc: databaseAvailable ? `${messages} پیام دریافتی از فرم تماس سایت` : "پیام‌های دریافتی از فرم تماس سایت",
      icon: (
        <svg viewBox="0 0 20 20" fill="none" className="h-6 w-6">
          <rect x="2.5" y="4" width="15" height="12" rx="2" stroke="currentColor" strokeWidth="1.5" />
          <path d="M3 6l7 5 7-5" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
        </svg>
      ),
    },
  ];

  const stats = [
    { label: "کالاها", value: products },
    { label: "مقالات", value: articles },
    { label: "پیام‌ها", value: messages },
  ];

  return (
    <main className="mx-auto max-w-5xl p-6 lg:p-10">
      <header>
        <h1 className="text-2xl font-extrabold text-[#1d2420]">داشبورد</h1>
        {!databaseAvailable && (
          <p role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
            اتصال پایگاه‌داده برقرار نیست. آمار و بخش‌های مدیریتی تا رفع مشکل در دسترس نیستند.
          </p>
        )}
        <p className="mt-1.5 text-sm leading-6 text-[#5b665e]">
          هر تغییری که ذخیره کنید بلافاصله روی سایت اعمال می‌شود — فقط داده عوض می‌شود و طراحی و
          ریسپانسیو توسط سیستم مدیریت می‌شود.
        </p>
      </header>

      <dl className="mt-7 grid grid-cols-3 gap-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-2xl border border-[#e3e8e3] bg-white p-5 text-center shadow-sm">
            <dt className="text-xs font-semibold text-[#5b665e]">{s.label}</dt>
            <dd className="mt-1 text-2xl font-extrabold text-[#143824]">{databaseAvailable ? s.value.toLocaleString("fa-IR") : "—"}</dd>
          </div>
        ))}
      </dl>

      <h2 className="mt-10 text-sm font-bold uppercase tracking-wide text-[#5b665e]">مدیریت سریع</h2>
      <ul className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
        {actions.map((a) => (
          <li key={a.href}>
            <a
              href={a.href}
              className="group block rounded-2xl border border-[#e3e8e3] bg-white p-5 shadow-sm transition hover:border-[#143824] hover:shadow-md"
            >
              <span className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#143824]/8 text-[#143824] transition group-hover:bg-[#143824] group-hover:text-[#E3C978]">
                  {a.icon}
                </span>
                <span className="font-bold text-[#1d2420]">{a.title}</span>
              </span>
              <span className="mt-2.5 block text-sm leading-6 text-[#5b665e]">{a.desc}</span>
            </a>
          </li>
        ))}
      </ul>
    </main>
  );
}
