import { notFound, redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { CATEGORY_IMAGES, categoryImage } from "@/lib/category-images";
import { revalidatePath } from "next/cache";
import Details from "./Details";

export default async function Page({ params }: { params: Promise<{id:string}> }) {
  if (!(await requireAdmin())) redirect("/admin/login/");
  const id = Number((await params).id);
  if (!Number.isSafeInteger(id) || id < 1) notFound();
  const product = await db.product.findFirst({where:{id,deletedAt:null}, include:{category:true, translations:{where:{locale:"fa"}}}});
  if (!product) notFound();
  const categories = await db.productCategory.findMany({where:{deletedAt:null}, include:{translations:{where:{locale:"fa"}}}, orderBy:{sortOrder:"asc"}});

  async function save(form: FormData) {
    "use server";
    if (!(await requireAdmin())) redirect("/admin/login/");
    let imagePath = String(form.get("image") || "") || null;
    const priced = form.has("priced");
    const categoryId = Number(form.get("categoryId"));
    if (!Number.isSafeInteger(categoryId) || !await db.productCategory.findFirst({where:{id:categoryId,deletedAt:null}})) throw new Error("دسته‌بندی معتبر انتخاب کنید");
    const amount = String(form.get("amount") ?? "").trim();
    const priceToman = priced ? Number(amount) : null;
    const priceBasis = priced ? String(form.get("basis")) : null;
    const upload = String(form.get("upload") || "");
    const key = `product.photo.${id}`;
    const imageUrl = `/api/product-images/${id}/`;
    if (upload && (upload.length > 560000 || !/^\/9j\/[A-Za-z0-9+/]*={0,2}$/.test(upload))) throw new Error("تصویر نامعتبر است");
    if (upload) imagePath = imageUrl;
    const isStaticProductImage = imagePath ? /^\/images\/(?:candidates|products)\/[a-z0-9._-]+\.(?:webp|jpe?g|png)$/i.test(imagePath) : false;
    if (imagePath && imagePath !== imageUrl && !Object.values(CATEGORY_IMAGES).includes(imagePath) && !isStaticProductImage) throw new Error("تصویر نامعتبر است");
    if (priced && (!amount || !Number.isInteger(priceToman) || Number(priceToman)<0 || Number(priceToman)>2147483647 || !["kg","ton"].includes(String(priceBasis)))) throw new Error("مبلغ و واحد قیمت لازم است");
    if (upload) await db.setting.upsert({where:{key}, create:{key,value:upload}, update:{value:upload}});
    else if (imagePath !== imageUrl) await db.setting.deleteMany({where:{key}});
    await db.product.update({where:{id,deletedAt:null},data:{imagePath,priceToman,priceBasis,categoryId}});
    revalidatePath("/[locale]", "layout");
    redirect("/admin/products/");
  }
  return <main className="mx-auto max-w-5xl px-4 py-8 sm:px-8"><a href="/admin/products/">محصولات / ویرایش جزئیات</a><h1 className="my-5 text-2xl font-bold">{product.translations[0]?.name ?? product.slug}</h1>
    <Details save={save} image={product.imagePath} fallback={categoryImage(product.category.slug)} amount={product.priceToman} basis={product.priceBasis} categoryId={product.categoryId} categories={categories.map(c=>({id:c.id,name:c.translations[0]?.name??c.slug}))}/></main>;
}
