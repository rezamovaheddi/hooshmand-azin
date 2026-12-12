import { apiOk, requestId } from "@/lib/api";
import { db } from "@/lib/db";

export async function GET(request: Request) {
  const id = requestId(request);
  const rows = await db.setting.findMany({ where: { OR: [{ key: { startsWith: "site.content." } }, { key: { startsWith: "site.image." } }] } });
  const settings = Object.fromEntries(rows.map((row) => [row.key, JSON.parse(row.value)]));
  return apiOk({ settings }, 200, id);
}
