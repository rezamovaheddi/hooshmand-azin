import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";

export type FieldErrors = Record<string, string[]>;

export function requestId(request?: Request): string {
  return request?.headers.get("x-request-id") || randomUUID();
}

export function apiOk<T>(data: T, status = 200, id: string = randomUUID()): NextResponse {
  return NextResponse.json({ success: true, data, requestId: id }, { status, headers: { "x-request-id": id } });
}

export function apiError(
  status: number,
  message: string,
  errorCode: string,
  errors: FieldErrors = {},
  id: string = randomUUID(),
): NextResponse {
  return NextResponse.json({ success: false, message, errorCode, errors, requestId: id }, { status, headers: { "x-request-id": id } });
}

export function zodErrors(error: { issues?: Array<{ path: readonly PropertyKey[]; message: string }> }): FieldErrors {
  const out: FieldErrors = {};
  for (const issue of error.issues ?? []) {
    const key = issue.path.map(String).join(".") || "_form";
    (out[key] ??= []).push(issue.message);
  }
  return out;
}

export async function jsonBody(request: Request): Promise<unknown> {
  try { return await request.json(); } catch { return null; }
}

export function noStore(response: NextResponse): NextResponse {
  response.headers.set("Cache-Control", "no-store");
  return response;
}
