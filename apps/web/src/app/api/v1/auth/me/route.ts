import { apiError, apiOk, requestId } from "@/lib/api";
import { currentUser } from "@/lib/api-auth";

export async function GET(request: Request) {
  const id = requestId(request);
  const user = await currentUser();
  if (!user) return apiError(401, "نیاز به ورود دارید", "UNAUTHORIZED", {}, id);
  return apiOk({ user: { id: user.id, username: user.username, email: user.email, name: user.name, role: user.role.name, permissions: [...user.permissions], mustChangePassword: user.mustChangePassword, lastLoginAt: user.lastLoginAt } }, 200, id);
}
