import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

// Contact messages — admin-only, read-only list (newest first).
export default async function AdminMessagesPage() {
  if (!(await requireAdmin())) redirect("/admin/login");

  const messages = await db.contactMessage.findMany({
    where: { deletedAt: null },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return (
    <main className="mx-auto max-w-5xl p-6 lg:p-10">
      <header>
        <h1 className="text-2xl font-extrabold text-[#1d2420]">پیام‌های تماس</h1>
        <p className="mt-1.5 text-sm leading-6 text-[#5b665e]">
          {messages.length.toLocaleString("fa-IR")} پیام — داده‌ها فقط برای پاسخ‌گویی جمع‌آوری
          شده‌اند؛ برای پاسخ روی ایمیل/تلفن کلیک کنید.
        </p>
      </header>
      <ul className="mt-6 space-y-3">
        {messages.map((m) => (
          <li key={m.id} className="rounded-sm border border-[#e3e8e3] bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-bold text-[#1d2420]">
                نام: {m.name} · نام خانوادگی: {m.lastName || "ثبت نشده"}
              </span>
              <span className="rounded-sm bg-[#eef1ee] px-3 py-1 text-xs font-semibold text-[#5b665e]">
                {formatDate(m.createdAt)}
              </span>
            </div>
            <p className="mt-1.5 text-sm text-[#41504a]" dir="ltr">
              {m.email && <><a href={`mailto:${m.email}`} className="text-[#143824] underline-offset-2 hover:underline">{m.email}</a>{" · "}</>}تلفن:{" "}
              <span className={m.phone ? "text-[#143824]" : "text-[#8a958d]"}>
                {m.phone ? (
                  <a href={`tel:${m.phone.replace(/\s/g, "")}`} className="underline-offset-2 hover:underline" dir="ltr">{m.phone}</a>
                ) : ("—")}
              </span>
            </p>
            {(
              <p className="mt-1.5 text-sm text-[#41504a]">
                <span className="font-bold text-[#1d2420]">آدرس: </span>
                {m.address || "ثبت نشده"}
              </p>
            )}
            {m.message && <p className="mt-2.5 whitespace-pre-line border-t border-[#eef1ee] pt-2.5 text-sm leading-6 text-[#1d2420]">{m.message}</p>}
          </li>
        ))}
        {messages.length === 0 && (
          <li className="rounded-sm border border-dashed border-[#cfd6cf] bg-white p-8 text-center text-sm text-[#5b665e]">
            هنوز پیامی دریافت نشده است.
          </li>
        )}
      </ul>
    </main>
  );
}

function formatDate(d: Date): string {
  // simple Jalali display for the admin panel
  const gy = d.getFullYear();
  const gm = d.getMonth() + 1;
  const gd = d.getDate();
  const g_d_m = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
  let jy = gy <= 1600 ? 0 : 979;
  const gy2 = gy <= 1600 ? gy - 621 : gy - 1600;
  const gy3 = gm > 2 ? gy2 + 1 : gy2;
  let days =
    365 * gy2 + Math.floor((gy3 + 3) / 4) - Math.floor((gy3 + 99) / 100) +
    Math.floor((gy3 + 399) / 400) - 80 + gd + g_d_m[gm - 1];
  jy += 33 * Math.floor(days / 12053);
  days %= 12053;
  jy += 4 * Math.floor(days / 1461);
  days %= 1461;
  if (days > 365) {
    jy += Math.floor((days - 1) / 365);
    days = (days - 1) % 365;
  }
  const jm = days < 186 ? 1 + Math.floor(days / 31) : 7 + Math.floor((days - 186) / 30);
  const jd = 1 + (days < 186 ? days % 31 : (days - 186) % 30);
  const fa = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];
  const s = `${jy}/${String(jm).padStart(2, "0")}/${String(jd).padStart(2, "0")}`;
  return s.replace(/\d/g, (x) => fa[Number(x)]);
}
