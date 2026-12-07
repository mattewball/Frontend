import { useParams, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";

interface Skin {
  id: number;
  name: string;
  color: string;
}

export const SkinDetailPage = () => {
  const { id } = useParams<{ id: string }>();

  const { data, isLoading, isError, refetch } = useQuery<Skin>({
    queryKey: ["skin", id],
    queryFn: async () => {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/skins/${id}`);
      if (res.status === 404) throw new Error("NOT_FOUND");
      if (!res.ok) throw new Error("NETWORK_ERROR");
      return res.json();
    },
    retry: false
  });

  if (isLoading) return <p>⏳ Загрузка объекта...</p>;

  if (isError) {
    return (
      <div style={{ textAlign: "center", marginTop: "50px" }}>
        <h2 style={{ color: "red" }}>Этот скин больше недоступен</h2>
        <p>Партнёр удалил его из каталога.</p>

        <button
          onClick={() => refetch()}
          style={{ marginTop: "10px", marginBottom: "10px" }}
        >
          Попробовать снова
        </button>

        <br />
        <Link
          to="/skins"
          style={{
            color: "#4caf50",
            marginTop: "20px",
            display: "inline-block"
          }}
        >
          ← Вернуться к каталогу
        </Link>
      </div>
    );
  }

  return (
    <div style={{ textAlign: "center", marginTop: "30px" }}>
      <h1>{data?.name}</h1>
      <div
        style={{
          width: "150px",
          height: "150px",
          backgroundColor: data?.color,
          margin: "30px auto",
          borderRadius: "50%",
          boxShadow: "0 0 20px rgba(0,0,0,0.5)"
        }}
      />
      <Link to="/skins" style={{ fontSize: "18px", color: "#4caf50" }}>
        ← Назад к скинам
      </Link>
    </div>
  );
};
