import { revalidatePath, revalidateTag } from "next/cache";
import { adminFromRequest } from "@/lib/server/admin-auth";

export const dynamic = "force-dynamic";

/**
 * Called by the admin panel after every save. Clears the cached catalogue
 * (tag "catalog") and every page, so the next visitor anywhere sees the change.
 */
export async function POST(req: Request) {
  if (!(await adminFromRequest(req))) return Response.json({ ok: false }, { status: 401 });
  revalidateTag("catalog", { expire: 0 });
  revalidatePath("/", "layout");
  return Response.json({ ok: true });
}
