import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { POST as createRequest } from "@/app/api/v1/products/route";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  if (!Number.isSafeInteger(id) || id < 1) return NextResponse.json({ success: false, message: "شناسه معتبر نیست", errorCode: "INVALID_ID", errors: {}, requestId: randomUUID() }, { status: 400 });
  const body = await request.json().catch(() => ({}));
  return createRequest(new Request(request.url, { method: "POST", headers: request.headers, body: JSON.stringify({ ...(body as object), productId: id }) }));
}
