import { db } from "@/lib/db";

export async function GET(_: Request, { params }: { params: Promise<{id:string}> }) {
  const { id } = await params;
  if (!/^[1-9]\d{0,9}$/.test(id)) return new Response(null, {status:404});
  const image = await db.setting.findUnique({where:{key:`product.photo.${id}`}});
  if (!image) return new Response(null, {status:404});
  return new Response(new Uint8Array(Buffer.from(image.value, "base64")), {
    headers: {"Content-Type":"image/jpeg", "Cache-Control":"no-cache", "X-Content-Type-Options":"nosniff"},
  });
}
