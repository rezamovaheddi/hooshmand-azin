import { apiError, apiOk, requestId } from "@/lib/api";
import { currentUser, setSessionCookie } from "@/lib/api-auth";
import { cookies } from "next/headers";
import { db } from "@/lib/db";

export async function POST(request: Request) {
  const id = requestId(request);
  const user = await currentUser();
  if (!user) return apiError(401, "نشست منقضی شده است", "UNAUTHORIZED", {}, id);
  const store = await cookies();
  const raw = store.get("azin_session")?.value;
  if (!raw) return apiError(401, "نشست منقضی شده است", "UNAUTHORIZED", {}, id);
  await db.userSession.update({ where: { id: user.sessionId }, data: { expiresAt: new Date(Date.now() + 8 * 60 * 60 * 1000) } });
  await setSessionCookie(raw);
  return apiOk({ refreshed: true }, 200, id);
}
