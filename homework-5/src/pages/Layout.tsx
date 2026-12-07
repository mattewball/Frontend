import { NavLink, Outlet } from "react-router-dom";
import { useSettingsStore } from "../store/useSettingsStore";

export const Layout = () => {
  const { theme, toggleTheme } = useSettingsStore();

  return (
    <div className={`app-container ${theme}`}>
      <header
        style={{
          display: "flex",
          gap: "20px",
          marginBottom: "20px",
          alignItems: "center"
        }}
      >
        <nav style={{ display: "flex", gap: "15px", fontSize: "18px" }}>
          <NavLink
            to="/"
            style={({ isActive }) => ({
              color: isActive ? "#4caf50" : "inherit"
            })}
          >
            Игра
          </NavLink>
          <NavLink
            to="/skins"
            style={({ isActive }) => ({
              color: isActive ? "#4caf50" : "inherit"
            })}
          >
            Скины
          </NavLink>
          <NavLink
            to="/logs"
            style={({ isActive }) => ({
              color: isActive ? "#4caf50" : "inherit"
            })}
          >
            Логи
          </NavLink>
        </nav>
        <button onClick={toggleTheme} style={{ marginLeft: "auto" }}>
          {theme === "dark" ? "☀️" : "🌙"}
        </button>
      </header>
      <main
        style={{
          width: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center"
        }}
      >
        <Outlet />
      </main>
    </div>
  );
};
