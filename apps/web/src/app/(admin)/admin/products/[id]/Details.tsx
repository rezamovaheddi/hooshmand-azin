"use client";
import { useState } from "react";
import { CATEGORY_IMAGES, categoryAlt } from "@/lib/category-images";

export default function Details({save,image,fallback,amount,basis}:{save:(form:FormData)=>Promise<void>;image:string|null;fallback:string;amount:number|null;basis:string|null}) {
  const [priced,setPriced]=useState(amount!==null);
  return <form action={save} className="space-y-6 rounded-2xl bg-white p-6 shadow-sm">
    <fieldset><legend className="mb-3 font-bold">انتخاب عکس محصول</legend><div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
    {[["","تصویر پیش‌فرض دسته"],...Object.entries(CATEGORY_IMAGES).map(([key,path])=>[path,categoryAlt(key,"fa")])].map(([path,label])=><label key={path} className="cursor-pointer rounded-xl border p-2 text-xs has-checked:border-green-800"><img src={path||fallback} alt="" className="mb-2 aspect-video w-full rounded-lg object-cover"/><input type="radio" name="image" value={path} defaultChecked={path===(image??"")}/> {label}</label>)}</div></fieldset>
    <label className="block font-bold"><input type="checkbox" name="priced" checked={priced} onChange={e=>setPriced(e.target.checked)}/> نمایش قیمت</label>
    {priced && <div className="flex flex-wrap gap-4"><label>مبلغ (تومان) <input className="rounded border p-2" required name="amount" type="number" min="0" max="2147483647" step="1" defaultValue={amount??""}/></label>
    <label>واحد قیمت <select name="basis" className="rounded border p-2" required defaultValue={amount!==null ? basis??"ton":""}><option value="">انتخاب کنید</option><option value="kg">کیلوگرم</option><option value="ton">تن</option></select></label></div>}
    <button className="rounded-xl bg-green-900 px-6 py-2 text-white">ذخیره جزئیات</button></form>;
}
