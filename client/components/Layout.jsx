import { Link, NavLink, useNavigate } from "react-router-dom";
import { profile } from "../src/data/portfolio.js";
import { useAuth } from "../src/lib/AuthContext.jsx";

const navigation = [
  { to: "/", label: "Home" },
  { to: "/about", label: "About Me" },
  { to: "/project", label: "Projects" },
  { to: "/education", label: "Education" },
  { to: "/services", label: "Services" },
  { to: "/contact", label: "Contact Me" },
];

const linkClass = ({ isActive }) => (isActive ? "nav-link active" : "nav-link");

export default function Layout() {
  const { user, isSignedIn, isAdmin, signOut } = useAuth();
  const navigate = useNavigate();

  async function handleSignOut() {
    await signOut();
    navigate("/");
  }

  return (
    <>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <header className="site-header">
        <Link to="/" className="brand" aria-label="Jihyun Kim — Home">
          {/* Original initials mark: no third-party company logo is used. */}
          <span className="brand-mark" aria-hidden="true">{profile.initials}</span>
          <span className="brand-name">{profile.name}<small>SOFTWARE &amp; DATA</small></span>
        </Link>
        <nav aria-label="Main navigation">
          {navigation.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.to === "/"} className={linkClass}>
              {item.label}
            </NavLink>
          ))}
          <span className="nav-divider" aria-hidden="true" />
          {isAdmin && <NavLink to="/admin/messages" className={linkClass}>Messages</NavLink>}
          {isSignedIn ? (
            <>
              <span className="nav-user" title={user.email}>
                {user.name}{isAdmin && <span className="role-badge">Admin</span>}
              </span>
              <button type="button" className="nav-link nav-button" onClick={handleSignOut}>Sign Out</button>
            </>
          ) : (
            <>
              <NavLink to="/signin" className={linkClass}>Sign In</NavLink>
              <NavLink to="/signup" className={linkClass}>Sign Up</NavLink>
            </>
          )}
        </nav>
      </header>
    </>
  );
}
