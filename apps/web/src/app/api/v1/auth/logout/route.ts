import { apiOk, requestId } from "@/lib/api";
import { revokeCurrentSession } from "@/lib/api-auth";

export async function POST(request: Request) {
  const id = requestId(request);
  await revokeCurrentSession();
  return apiOk({ loggedOut: true }, 200, id);
}
