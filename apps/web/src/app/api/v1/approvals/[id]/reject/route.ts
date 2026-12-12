import { POST as review } from "@/app/api/v1/approvals/[id]/route";
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) { return review(new Request(`${request.url.replace(/\/reject\/?$/, "/")}?action=reject`, { method: "POST", headers: request.headers, body: await request.text() }), { params }); }
