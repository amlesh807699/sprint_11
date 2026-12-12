
import { NavLink } from "react-router-dom";
import { Film, Heart, Home, Moon, Sun } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { selectThemeMode, toggleTheme } from "../features/theme/themeSlice";

export default function Navbar() {
  const dispatch = useDispatch();
  const mode = useSelector(selectThemeMode);
  const isDark = mode === "dark";

  return (
    <header className="navbar">
      <NavLink to="/" className="brand">
        <Film size={27} />
        <span>CINE<span className="brand-highlight">STREAM</span></span>
      </NavLink>

      <nav className="nav-links">
        <NavLink to="/" end>
          <Home size={17} />
          Home
        </NavLink>

        <NavLink to="/favorites">
          <Heart size={17} />
          My Favorites
        </NavLink>

        <button
          type="button"
          className="theme-toggle-btn"
          onClick={() => dispatch(toggleTheme())}
          aria-label={`Switch to ${isDark ? "light" : "dark"} theme`}
          title={`Switch to ${isDark ? "light" : "dark"} theme`}
        >
          {isDark ? <Sun size={16} /> : <Moon size={16} />}
          <span>{isDark ? "Light" : "Dark"}</span>
        </button>
      </nav>
    </header>
  );
}
