import "./App.css";
import Home from "./Home";
import Login from "./Login";
import Register from "./Register";
import Books from "./Books";
import Users from "./Users";
import Profile from "./Profile";
import Loans from "./Loans";

function App() {
  const path = window.location.pathname;

  if (path === "/login") return <Login />;
  if (path === "/register") return <Register />;
  if (path === "/books") return <Books />;
  if (path === "/users") return <Users />;
  if (path === "/profile") return <Profile />;
  if (path === "/loans") return <Loans />;

  return <Home />;
}

export default App;
