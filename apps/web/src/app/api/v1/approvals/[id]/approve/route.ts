import { POST as review } from "@/app/api/v1/approvals/[id]/route";
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) { return review(new Request(request.url.replace(/\/approve\/?$/, "/"), { method: "POST", headers: request.headers, body: JSON.stringify({}) }), { params }); }
