import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext.jsx";

export default function Navbar() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const logout = () => {
    signOut();
    navigate("/login");
  };

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <Link to="/" className="brand">
          <span className="brand-mark" aria-hidden="true" />
          minihub
        </Link>
        {user ? (
          <nav>
            <NavLink to="/dashboard">My repositories</NavLink>
            <NavLink to="/explore">Explore</NavLink>
            <span className="who">{user.username}</span>
            <button className="btn small" onClick={logout}>Sign out</button>
          </nav>
        ) : (
          <nav>
            <NavLink to="/login">Sign in</NavLink>
            <NavLink to="/register">Create account</NavLink>
          </nav>
        )}
      </div>
    </header>
  );
}
