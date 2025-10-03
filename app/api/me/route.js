import { cookies } from "next/headers";

export async function GET() {
  const store = await cookies();
  const user = store.get("sessionUser")?.value || "";
  return new Response(JSON.stringify({ user }), {
    status: 200,
    headers: { "content-type": "application/json" },
  });
}


