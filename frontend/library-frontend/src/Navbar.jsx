import { clearSession, getUser } from "./api";

function TopMenu({ current }) {
  const currentUser = getUser();
  const isAdmin = currentUser && (currentUser.role === "admin" || currentUser.role === "librarian");

  function navLink(path, label) {
    return (
      <a href={path} className={current === path ? "active" : ""}>
        {label}
      </a>
    );
  }

  return (
    <header className="navbar">
      <a href="/" className="brand">
        <img src="/logo.png" alt="LibConnect Crew logo" />
        <span>LibConnect</span>
      </a>

      <nav>
        {navLink("/", "Home")}
        {navLink("/books", "Books")}
        {currentUser && navLink("/loans", "Loans")}
        {currentUser && isAdmin && navLink("/users", "Users")}
        {currentUser && navLink("/profile", "My Profile")}
        {!currentUser && navLink("/login", "Sign In")}
        {!currentUser && navLink("/register", "Sign Up")}
        {currentUser && (
          <a href="/login" onClick={() => clearSession()}>
            Sign out
          </a>
        )}
      </nav>

      <div className="location">
        {currentUser ? `${currentUser.name} (${currentUser.role})` : "Not signed in"} | You are on:{" "}
        {current === "/" ? "Home" : current.charAt(1).toUpperCase() + current.slice(2)}
      </div>
    </header>
  );
}

export default TopMenu;
