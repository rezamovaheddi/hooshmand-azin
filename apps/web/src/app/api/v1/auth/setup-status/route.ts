import { apiError, apiOk, requestId } from "@/lib/api";
import { hasSystemAdmin } from "@/lib/api-auth";

export async function GET(request: Request) {
  const id = requestId(request);
  try {
    return apiOk({ configured: Boolean(process.env.ADMIN_SETUP_TOKEN), initialized: await hasSystemAdmin() }, 200, id);
  } catch {
    return apiError(500, "وضعیت راه‌اندازی قابل خواندن نیست", "SETUP_STATUS_FAILED", {}, id);
  }
}
