import { fetchUpload } from "@/features/blog/wordpress";

export async function GET(request: Request, { params }: { params: Promise<{ path: string[] }> }) {
  return fetchUpload(request, (await params).path);
}
