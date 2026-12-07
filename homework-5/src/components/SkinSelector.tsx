import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { useSettingsStore } from "../store/useSettingsStore";

const MockSkinSchema = z.object({
  id: z.number(),
  name: z.string(),
  color: z.string()
});
const MockSkinsArraySchema = z.array(MockSkinSchema);

const RealProductSchema = z.object({
  id: z.number(),
  title: z.string()
});
const RealProductsResponseSchema = z.object({
  products: z.array(RealProductSchema)
});

interface Skin {
  id: number;
  name: string;
  color: string;
}

const fetchAndValidateSkins = async (
  search: string,
  isAll = false
): Promise<Skin[]> => {
  const isMock = import.meta.env.VITE_USE_MOCK === "true";
  const useMock = import.meta.env.PROD ? false : isMock;

  const endpoint = useMock
    ? `${import.meta.env.VITE_API_URL}/skins?search=${search}`
    : isAll
      ? `https://dummyjson.com/products?limit=100`
      : `https://dummyjson.com/products/search?q=${search}&limit=5`;

  const res = await fetch(endpoint);
  if (!res.ok) throw new Error("Ошибка сети");

  const rawData = await res.json();

  if (useMock) {
    const parsed = MockSkinsArraySchema.safeParse(rawData);
    if (!parsed.success) {
      console.warn("API вернул неверный формат данных (мок)");
      throw new Error("Неверный формат данных");
    }
    return parsed.data;
  } else {
    const parsed = RealProductsResponseSchema.safeParse(rawData);
    if (!parsed.success) {
      console.warn("API вернул неверный формат данных (реальный сервер)");
      throw new Error("Неверный формат данных");
    }

    const colors = ["#4caf50", "#2196f3", "#f44336", "#ff9800", "#9c27b0"];
    return parsed.data.products.map((p, idx) => ({
      id: p.id,
      name: isAll ? p.title : p.title.substring(0, 15) + "...",
      color: colors[idx % colors.length]
    }));
  }
};

export const SkinSelector = () => {
  const [search, setSearch] = useState("");
  const { selectedSkinId, selectedSkinColor, setSkin } = useSettingsStore();

  const {
    data: displayedSkins,
    isLoading,
    isError,
    refetch
  } = useQuery<Skin[]>({
    queryKey: ["skins", search],
    queryFn: () => fetchAndValidateSkins(search, false),
    staleTime: 500,
    retry: false
  });

  const { data: allSkins } = useQuery<Skin[]>({
    queryKey: ["skins", "all"],
    queryFn: () => fetchAndValidateSkins("", true),
    staleTime: Infinity,
    retry: false
  });

  useEffect(() => {
    if (allSkins && selectedSkinId !== null) {
      const actualSkin = allSkins.find(s => s.id === selectedSkinId);
      if (actualSkin) {
        if (actualSkin.color !== selectedSkinColor) {
          setSkin(actualSkin.id, actualSkin.color);
        }
      } else {
        setSkin(null);
      }
    }
  }, [allSkins, selectedSkinId, selectedSkinColor, setSkin]);

  return (
    <div className="skin-selector">
      <h3>Выбор скина</h3>
      <input
        type="text"
        placeholder="Поиск скина..."
        value={search}
        onChange={e => setSearch(e.target.value)}
        className="skin-search"
      />

      <div className="skin-list-container">
        {isLoading && <p style={{ textAlign: "center" }}>⏳ Загрузка...</p>}

        {isError && (
          <div className="error-message" style={{ textAlign: "center" }}>
            <p>❌ Не удалось загрузить</p>
            <button onClick={() => refetch()}>Повторить</button>
          </div>
        )}

        {displayedSkins && displayedSkins.length === 0 && (
          <p style={{ textAlign: "center" }}>Ничего не найдено</p>
        )}

        {displayedSkins && displayedSkins.length > 0 && (
          <ul className="skin-list">
            {displayedSkins.map(skin => (
              <li
                key={skin.id}
                onClick={() => setSkin(skin.id, skin.color)}
                className={`skin-item ${selectedSkinId === skin.id ? "selected" : ""}`}
              >
                <span
                  className="skin-color"
                  style={{ backgroundColor: skin.color }}
                ></span>
                {skin.name}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};
