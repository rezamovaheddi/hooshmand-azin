import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { getSiteContent, getSiteImages } from "@/lib/content";
import ContentEditor from "./ContentEditor";

// Admin content editor — protected. Edits texts/image paths only; the design
// system consumes them through the same components (no markup changes).
export default async function AdminContentPage() {
  if (!(await requireAdmin())) redirect("/admin/login");

  const [fa, en, ru, images] = await Promise.all([
    getSiteContent("fa"),
    getSiteContent("en"),
    getSiteContent("ru"),
    getSiteImages(),
  ]);
  const categories = await db.productCategory.findMany({
    orderBy: { sortOrder: "asc" },
    select: { slug: true, translations: { where: { locale: "fa" }, select: { name: true } } },
  });

  return (
    <main className="mx-auto max-w-5xl p-6 lg:p-10">
      <header>
        <h1 className="text-2xl font-extrabold text-[#1d2420]">متن‌ها و تصاویر</h1>
        <p className="mt-1.5 text-sm leading-6 text-[#5b665e]">
          زبان را انتخاب کنید، متن‌ها را ویرایش کنید و تصاویر را مستقیم آپلود کنید — ذخیره که
          بزنید همان لحظه روی سایت اعمال می‌شود.
        </p>
      </header>
      <div className="mt-6">
        <ContentEditor
          initial={{ fa, en, ru, images }}
          categories={categories.map((c) => ({ slug: c.slug, name: c.translations[0]?.name ?? c.slug }))}
        />
      </div>
    </main>
  );
}
