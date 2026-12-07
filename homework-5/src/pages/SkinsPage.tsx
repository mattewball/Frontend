import { useSearchParams, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useSettingsStore } from "../store/useSettingsStore";

interface Skin {
  id: number;
  name: string;
  color: string;
}

export const SkinsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.get("search") || "";
  const { selectedSkinId, setSkin } = useSettingsStore();

  const { data, isLoading, isError, refetch } = useQuery<Skin[]>({
    queryKey: ["skins", search],
    queryFn: async () => {
      const res = await fetch(
        `${import.meta.env.VITE_API_URL}/skins?search=${search}`
      );
      if (!res.ok) throw new Error("Ошибка");
      return res.json();
    }
  });

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.value) setSearchParams({ search: e.target.value });
    else setSearchParams({});
  };

  return (
    <div style={{ width: "100%", maxWidth: "600px" }}>
      <h2>Скины партнёра</h2>
      <input
        type="text"
        placeholder="Поиск скина..."
        value={search}
        onChange={handleSearch}
        style={{ width: "100%", marginBottom: "20px", padding: "10px" }}
      />

      {isLoading && <p>⏳ Загрузка...</p>}

      {isError && (
        <div>
          <p>❌ Ошибка загрузки</p>
          <button onClick={() => refetch()}>Повторить</button>
        </div>
      )}

      <ul style={{ listStyle: "none", padding: 0 }}>
        {data?.map(skin => (
          <li
            key={skin.id}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              padding: "15px",
              border: "1px solid #444",
              marginBottom: "10px",
              borderRadius: "8px"
            }}
          >
            <span
              style={{
                width: "20px",
                height: "20px",
                backgroundColor: skin.color,
                borderRadius: "50%"
              }}
            />

            <Link
              to={`/skins/${skin.id}`}
              style={{ flexGrow: 1, color: "inherit", fontSize: "18px" }}
            >
              {skin.name}
            </Link>

            <button onClick={() => setSkin(skin.id, skin.color)}>
              {selectedSkinId === skin.id ? "✅ Выбран" : "Выбрать"}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
};
