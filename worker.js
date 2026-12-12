export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/check") {
      if (request.method !== "GET") {
        return Response.json({ error: "Method not allowed" }, { status: 405 });
      }

      const username = url.searchParams.get("username") || "";

      if (!/^[a-zA-Z0-9]{4}$/.test(username)) {
        return Response.json({ error: "Invalid username" }, { status: 400 });
      }

      try {
        const robloxUrl =
          "https://auth.roblox.com/v1/usernames/validate?request.username=" +
          encodeURIComponent(username) +
          "&request.birthday=2000-01-01T00%3A00%3A00.000Z&request.context=UsernameChange";

        const response = await fetch(robloxUrl, {
          headers: { Accept: "application/json" }
        });

        if (!response.ok) {
          return Response.json(
            { error: "Roblox returned HTTP " + response.status },
            { status: 502 }
          );
        }

        const data = await response.json();

        return Response.json({
          code: data.code,
          available: data.code === 0,
          username
        });
      } catch {
        return Response.json(
          { error: "Could not reach Roblox" },
          { status: 502 }
        );
      }
    }

    return env.ASSETS.fetch(request);
  }
};
