import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import ProductAdmin from "./ProductAdmin";

// Admin products editor — protected.
export default async function AdminProductsPage() {
  if (!(await requireAdmin())) redirect("/admin/login");

  const [products, categories] = await Promise.all([
    db.product.findMany({
      where: { deletedAt: null },
      orderBy: { slug: "asc" },
      include: { translations: {}, category: { include: { translations: { where: { locale: "fa" } } } } },
    }),
    db.productCategory.findMany({
      where: { deletedAt: null },
      orderBy: { sortOrder: "asc" },
      select: { slug: true, translations: { where: { locale: "fa" }, select: { name: true } } },
    }),
  ]);

  const rows = products.map((p) => ({
    id: p.id,
    slug: p.slug,
    nameFa: p.translations.find((t) => t.locale === "fa")?.name ?? p.slug,
    nameEn: p.translations.find((t) => t.locale === "en")?.name ?? p.slug,
    nameRu: p.translations.find((t) => t.locale === "ru")?.name ?? p.slug,
    introFa: p.translations.find((t) => t.locale === "fa")?.shortIntro ?? "",
    introEn: p.translations.find((t) => t.locale === "en")?.shortIntro ?? "",
    introRu: p.translations.find((t) => t.locale === "ru")?.shortIntro ?? "",
    status: p.status,
    isDemo: p.isDemo,
    priceToman: p.priceToman,
    category: p.category.translations[0]?.name ?? p.category.slug,
  }));

  const catOptions = categories.map((c) => ({ slug: c.slug, name: c.translations[0]?.name ?? c.slug }));

  return (
    <main className="mx-auto max-w-5xl p-6 lg:p-10">
      <header>
        <h1 className="text-2xl font-extrabold text-[#1d2420]">محصولات</h1>
        <p className="mt-1.5 text-sm leading-6 text-[#5b665e]">
          نام و معرفی هر کالا در سه زبان + وضعیت انتشار. همه کالاهای DEMO تا تغییر وضعیت از انتشار
          عمومی قفل‌اند.
        </p>
      </header>
      <div className="mt-6">
        <ProductAdmin rows={rows} categories={catOptions} />
      </div>
    </main>
  );
}
