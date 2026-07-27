import { NavLink } from "react-router-dom";
import { NAV } from "../data/nav";
import "./Nav.css";

export function Nav() {
  return (
    <header className="site-nav">
      <div className="site-nav-inner">
        <NavLink to="/" className="brand">
          <span className="brand-mark" aria-hidden />
          <span className="brand-text">
            Open <em>vSwitch</em>
          </span>
        </NavLink>
        <nav className="nav-links" aria-label="Sections">
          {NAV.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/"}
              className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}
            >
              <span className="nav-short">{item.short}</span>
              <span className="nav-full">{item.label}</span>
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  );
}
