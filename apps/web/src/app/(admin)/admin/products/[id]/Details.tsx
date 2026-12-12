"use client";
import { useState } from "react";
import { useFormStatus } from "react-dom";
import { CATEGORY_IMAGES, categoryAlt } from "@/lib/category-images";

type Props = {
  save: (form: FormData) => Promise<void>;
  image: string | null;
  fallback: string;
  amount: number | null;
  basis: string | null;
  categoryId: number;
  categories: {id:number;name:string}[];
};

function SaveButton({ busy }: { busy: boolean }) {
  const { pending } = useFormStatus();
  return <button disabled={busy || pending} className="rounded-xl bg-[#c92749] px-8 py-3 font-bold text-white disabled:opacity-50">
    {pending ? "در حال ذخیره…" : "ذخیره تغییرات"}
  </button>;
}

async function preparePhoto(file: File) {
  if (!["image/jpeg","image/png","image/webp"].includes(file.type) || file.size > 12 * 1024 * 1024)
    throw new Error("یک عکس JPG، PNG یا WebP تا ۱۲ مگابایت انتخاب کنید.");
  const url = URL.createObjectURL(file);
  try {
    const photo = new Image();
    photo.src = url;
    await photo.decode();
    const scale = Math.min(1, 960 / Math.max(photo.width, photo.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(photo.width * scale));
    canvas.height = Math.max(1, Math.round(photo.height * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("امکان آماده‌سازی عکس وجود ندارد.");
    context.fillStyle = "#fff";
    context.fillRect(0,0,canvas.width,canvas.height);
    context.drawImage(photo,0,0,canvas.width,canvas.height);
    for (const quality of [0.85,0.68,0.48]) {
      const result = canvas.toDataURL("image/jpeg",quality);
      if (result.startsWith("data:image/jpeg;base64,") && result.length < 560000) return result;
    }
    throw new Error("لطفاً عکس کوچک‌تری انتخاب کنید.");
  } finally { URL.revokeObjectURL(url); }
}

export default function Details({save,image,fallback,amount,basis,categoryId,categories}: Props) {
  const [priced,setPriced] = useState(amount !== null);
  const [selected,setSelected] = useState(image ?? "");
  const [upload,setUpload] = useState("");
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState("");
  const card = "rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7";
  const field = "mt-2 block w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5";
  return <form action={save} className="space-y-5 text-slate-800">
    <label className={card + " block font-bold"}>دسته‌بندی محصول
      <select name="categoryId" required defaultValue={categoryId} className={field}>
        {categories.map(category=><option key={category.id} value={category.id}>{category.name}</option>)}
      </select>
    </label>
    <input type="hidden" name="image" value={selected}/>
    <input type="hidden" name="upload" value={upload.split(",")[1] ?? ""}/>
    <div className="grid items-start gap-5 lg:grid-cols-[3fr_2fr]">
      <section className={card}>
        <h2 className="mb-4 text-lg font-bold">تصویر اصلی محصول</h2>
        <img src={upload || selected || fallback} alt="پیش‌نمایش تصویر محصول" className="aspect-video w-full rounded-xl bg-slate-50 object-contain"/>
        <label className="mt-4 flex cursor-pointer justify-center rounded-xl border border-dashed border-rose-300 bg-rose-50 p-4 font-bold text-rose-800 focus-within:ring-2">
          {busy ? "در حال آماده‌سازی…" : "انتخاب عکس از گالری دستگاه"}
          <input type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} className="sr-only" onChange={async e=>{
            const file=e.target.files?.[0];
            e.target.value="";
            if (!file) return;
            setBusy(true); setError("");
            try { setUpload(await preparePhoto(file)); }
            catch(err) { setError(err instanceof Error && !(err instanceof DOMException) ? err.message : "این عکس قابل خواندن نیست."); }
            finally { setBusy(false); }
          }}/>
        </label>
        <p className="mt-2 text-xs text-slate-500">JPG، PNG یا WebP تا ۱۲ مگابایت</p>
        {error && <p role="alert" className="mt-2 text-sm text-red-700">{error}</p>}
        <details className="mt-5 border-t border-slate-100 pt-4"><summary className="cursor-pointer text-sm font-bold">تصاویر آمادهٔ سایت</summary>
          <div className="mt-3 grid grid-cols-3 gap-2">{[["","پیش‌فرض دسته"],...Object.entries(CATEGORY_IMAGES).map(([k,v])=>[v,categoryAlt(k,"fa")])].map(([path,label])=><button type="button" disabled={busy} key={path} aria-label={label} aria-pressed={!upload && selected===path} onClick={()=>{setUpload("");setSelected(path);setError("");}} className="overflow-hidden rounded-lg border-2 border-transparent aria-pressed:border-rose-600"><img className="aspect-video w-full object-cover" src={path||fallback} alt={label}/></button>)}</div>
        </details>
      </section>
      <section className={card}><h2 className="mb-4 text-lg font-bold">قیمت‌گذاری</h2>
        <label className="flex items-center justify-between rounded-xl bg-slate-50 p-3">نمایش قیمت در سایت<input type="checkbox" className="size-5 accent-rose-700" name="priced" checked={priced} onChange={e=>setPriced(e.target.checked)}/></label>
        {priced && <div className="mt-4 space-y-4 text-sm"><label className="block">مبلغ (تومان)<input className={field} required name="amount" type="number" min="0" max="2147483647" step="1" defaultValue={amount??""}/></label>
        <label className="block">واحد قیمت<select name="basis" className={field} required defaultValue={amount!==null ? basis??"ton":""}><option value="">انتخاب کنید</option><option value="kg">کیلوگرم</option><option value="ton">تن</option></select></label></div>}
      </section>
    </div>
    <div className="flex items-center gap-5"><SaveButton busy={busy}/><a href="/admin/products/" className="text-sm text-slate-600">انصراف</a></div>
  </form>;
}
