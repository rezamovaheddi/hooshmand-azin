import { apiOk, requestId } from "@/lib/api";
import { db } from "@/lib/db";

export async function GET(request: Request) {
  const id = requestId(request);
  const rows = await db.setting.findMany({ where: { OR: [{ key: { startsWith: "site.content." } }, { key: { startsWith: "site.image." } }] } });
  const settings = Object.fromEntries(rows.map((row) => [row.key, JSON.parse(row.value)]));
  const contents = await db.siteContent.findMany({ where: { status: "PUBLISHED" } });
  return apiOk({ settings, contents }, 200, id);
}
