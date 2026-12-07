import { Link } from "react-router-dom";

export const NotFound = () => (
  <div style={{ textAlign: "center", marginTop: "50px" }}>
    <h1>404</h1>
    <h2>Такой страницы не существует</h2>
    <p>Возможно, ссылка устарела или содержит ошибку.</p>
    <Link
      to="/"
      style={{ color: "#4caf50", marginTop: "20px", display: "inline-block" }}
    >
      Вернуться на главную
    </Link>
  </div>
);
