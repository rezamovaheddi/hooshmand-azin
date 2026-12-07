import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import ArticleAdmin from "./ArticleAdmin";

// Admin articles editor — protected.
export default async function AdminArticlesPage() {
  if (!(await requireAdmin())) redirect("/admin/login");

  const articles = await db.article.findMany({
    where: { deletedAt: null },
    orderBy: { publishedAt: "desc" },
    include: { translations: {} },
  });

  const rows = articles.map((a) => ({
    id: a.id,
    slug: a.slug,
    titleFa: a.translations.find((t) => t.locale === "fa")?.title ?? "",
    titleEn: a.translations.find((t) => t.locale === "en")?.title ?? "",
    titleRu: a.translations.find((t) => t.locale === "ru")?.title ?? "",
    excerptFa: a.translations.find((t) => t.locale === "fa")?.excerpt ?? "",
    excerptEn: a.translations.find((t) => t.locale === "en")?.excerpt ?? "",
    excerptRu: a.translations.find((t) => t.locale === "ru")?.excerpt ?? "",
    bodyFa: a.translations.find((t) => t.locale === "fa")?.body ?? "",
    bodyEn: a.translations.find((t) => t.locale === "en")?.body ?? "",
    bodyRu: a.translations.find((t) => t.locale === "ru")?.body ?? "",
    status: a.translations.find((t) => t.locale === "fa")?.status ?? "Draft",
  }));

  return (
    <main className="mx-auto max-w-5xl p-6 lg:p-10">
      <header>
        <h1 className="text-2xl font-extrabold text-[#1d2420]">مقالات</h1>
        <p className="mt-1.5 text-sm leading-6 text-[#5b665e]">
          عنوان/متن هر مقاله در سه زبان — متن نهایی پیش از انتشار نیازمند بازبینی ویرایشی و حقوقی
          است.
        </p>
      </header>
      <div className="mt-6">
        <ArticleAdmin rows={rows} />
      </div>
    </main>
  );
}
