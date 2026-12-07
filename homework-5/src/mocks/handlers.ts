import { http, HttpResponse, delay } from "msw";

export const handlers = [
  http.get("*/skins", async ({ request }) => {
    const url = new URL(request.url);
    const search = url.searchParams.get("search") || "";

    const pageParams =
      typeof window !== "undefined"
        ? new URLSearchParams(window.location.search)
        : new URLSearchParams();

    if (pageParams.has("delay")) {
      await delay(Number(pageParams.get("delay")));
    }

    if (pageParams.has("error")) {
      return new HttpResponse(null, { status: 500 });
    }

    const allSkins = [
      { id: 1, name: "Classic Green", color: "#4caf50" },
      { id: 2, name: "Neon Blue", color: "#2196f3" },
      { id: 3, name: "Fire Red", color: "#f44336" }
    ];

    const filtered = allSkins.filter(s =>
      s.name.toLowerCase().includes(search.toLowerCase())
    );

    return HttpResponse.json(filtered);
  }),

  http.get("*/skins/:id", async ({ params }) => {
    const id = Number(params.id);
    const allSkins = [
      { id: 1, name: "Classic Green", color: "#4caf50" },
      { id: 2, name: "Neon Blue", color: "#2196f3" },
      { id: 3, name: "Fire Red", color: "#f44336" }
    ];
    const skin = allSkins.find(s => s.id === id);

    if (!skin) {
      return new HttpResponse(null, { status: 404 });
    }
    return HttpResponse.json(skin);
  })
];
