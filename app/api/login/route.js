export async function POST(request) {
  try {
    const body = await request.json();
    const username = String(body?.username || "").trim().toLowerCase();
    const password = String(body?.password || "");

    const validUsers = {
      satyam: "satyam@2004",
      sujit: "sadhabhau",
      prem: "narayangaonkar",
      om: "dhobleommumbai",
    };

    const isValid = username in validUsers && validUsers[username] === password;
    if (!isValid) {
      return new Response(JSON.stringify({ ok: false, error: "Invalid credentials" }), {
        status: 401,
        headers: { "content-type": "application/json" },
      });
    }

    const cookie = `sessionUser=${encodeURIComponent(username)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${60 * 60 * 24 * 7}`;
    return new Response(JSON.stringify({ ok: true, user: username }), {
      status: 200,
      headers: {
        "content-type": "application/json",
        "set-cookie": cookie,
      },
    });
  } catch (err) {
    return new Response(JSON.stringify({ ok: false, error: "Bad request" }), {
      status: 400,
      headers: { "content-type": "application/json" },
    });
  }
}


