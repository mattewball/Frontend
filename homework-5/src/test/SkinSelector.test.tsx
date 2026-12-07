import { describe, it, expect } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { SkinSelector } from "../components/SkinSelector";
import { http, HttpResponse, delay } from "msw";
import { server } from "../mocks/node";

const createTestQueryClient = () =>
  new QueryClient({
    defaultOptions: { queries: { retry: false } }
  });

const renderWithClient = (ui: React.ReactElement) => {
  return render(
    <QueryClientProvider client={createTestQueryClient()}>
      {ui}
    </QueryClientProvider>
  );
};

describe("SkinSelector", () => {
  it("успешно загружает скины", async () => {
    renderWithClient(<SkinSelector />);

    expect(screen.getByText(/Загрузка/i)).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText("Classic Green")).toBeInTheDocument();
    });
  });

  it("обрабатывает ошибку и позволяет повторить (п.1 ТЗ)", async () => {
    const user = userEvent.setup();
    let requestCount = 0;

    server.use(
      http.get("*/skins", () => {
        requestCount++;

        if (requestCount === 1) {
          return new HttpResponse(null, { status: 500 });
        }

        return HttpResponse.json([
          { id: 1, name: "Classic Green", color: "#4caf50" }
        ]);
      })
    );

    renderWithClient(<SkinSelector />);

    await waitFor(() => {
      expect(screen.getByText(/Не удалось загрузить/i)).toBeInTheDocument();
    });

    const retryButton = screen.getByText("Повторить");
    expect(retryButton).toBeInTheDocument();
    await user.click(retryButton);

    await waitFor(() => {
      expect(screen.getByText("Classic Green")).toBeInTheDocument();
    });
  });

  it("решает баг-репорт: показывает данные текущего фильтра (п.2 ТЗ)", async () => {
    const user = userEvent.setup();

    server.use(
      http.get("*/skins", async ({ request }) => {
        const url = new URL(request.url);
        const search = url.searchParams.get("search");

        if (search === "n") {
          await delay(500);
          return HttpResponse.json([
            { id: 1, name: "Старые данные", color: "#000" }
          ]);
        }

        if (search === "neon") {
          return HttpResponse.json([
            { id: 2, name: "Neon Blue", color: "#2196f3" }
          ]);
        }

        return HttpResponse.json([]);
      })
    );

    renderWithClient(<SkinSelector />);

    const input = screen.getByPlaceholderText("Поиск скина...");

    await user.type(input, "n");
    await user.type(input, "eon");

    await waitFor(
      () => {
        expect(screen.getByText("Neon Blue")).toBeInTheDocument();
      },
      { timeout: 2000 }
    );

    expect(screen.queryByText("Старые данные")).not.toBeInTheDocument();
  });

  it("не сбрасывает выбранный скин, если он просто скрыт фильтром (п.3 ТЗ)", async () => {
    const user = userEvent.setup();

    server.use(
      http.get("*/skins", ({ request }) => {
        const url = new URL(request.url);
        const search = url.searchParams.get("search") || "";

        const all = [
          { id: 1, name: "Fire Red", color: "#f44336" },
          { id: 2, name: "Neon Blue", color: "#2196f3" }
        ];

        if (search === "Blue") {
          return HttpResponse.json(all.filter(s => s.name.includes("Blue")));
        }
        return HttpResponse.json(all);
      })
    );

    renderWithClient(<SkinSelector />);

    await waitFor(() =>
      expect(screen.getByText("Fire Red")).toBeInTheDocument()
    );
    await user.click(screen.getByText("Fire Red"));

    expect(screen.getByText("Fire Red").className).toContain("selected");

    const input = screen.getByPlaceholderText("Поиск скина...");
    await user.type(input, "Blue");

    await waitFor(() => {
      expect(screen.queryByText("Fire Red")).not.toBeInTheDocument();
      expect(screen.getByText("Neon Blue")).toBeInTheDocument();
    });

    await user.clear(input);

    await waitFor(() => {
      const fireRedItem = screen.getByText("Fire Red");
      expect(fireRedItem.className).toContain("selected");
    });
  });

  it("не падает при неверном формате ответа от API (п.1 ТЗ)", async () => {
    server.use(
      http.get("*/skins", () => {
        return HttpResponse.json([null]);
      })
    );

    renderWithClient(<SkinSelector />);

    await waitFor(() => {
      expect(screen.getByText(/Не удалось загрузить/i)).toBeInTheDocument();
    });

    expect(screen.getByText("Повторить")).toBeInTheDocument();
  });
});
