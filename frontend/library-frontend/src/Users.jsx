import { useEffect, useState } from "react";
import { api, getToken, getUser } from "./api";
import Navbar from "./Navbar";

const blankUser = { name: "", email: "", password: "", role: "member" };

function UserPage() {
  const [userList, setUserList] = useState([]);
  const [newUser, setNewUser] = useState(blankUser);
  const [editUser, setEditUser] = useState(null);
  const loggedInUser = getUser();
  const isAdminUser = loggedInUser && loggedInUser.role === "admin";

  function getUsers() {
    api("/users")
      .then(data => setUserList(data))
      .catch(err => alert(err.message));
  }

  useEffect(() => {
    if (!getToken()) {
      window.location.href = "/login";
      return;
    }
    getUsers();
  }, []);

  async function createUser(e) {
    e.preventDefault();
    try {
      await api("/users", { method: "POST", body: JSON.stringify(newUser) });
      setNewUser(blankUser);
      getUsers();
    } catch (err) {
      alert(err.message);
    }
  }

  async function saveUser(e) {
    e.preventDefault();
    try {
      await api(`/users/${editUser._id}`, {
        method: "PUT",
        body: JSON.stringify({ name: editUser.name, email: editUser.email, role: editUser.role })
      });
      setEditUser(null);
      getUsers();
    } catch (err) {
      alert(err.message);
    }
  }

  async function removeUser(id) {
    if (!window.confirm("Delete this user?")) return;
    try {
      await api(`/users/${id}`, { method: "DELETE" });
      getUsers();
    } catch (err) {
      alert(err.message);
    }
  }

  return (
    <div className="container">
      <Navbar current="/users" />
      <div className="books-container">
        <h2>Users</h2>
        {!isAdminUser && <p>Only an admin can view and manage users.</p>}

        {isAdminUser && (
          <>
            <h3>Add a New User</h3>
            <form onSubmit={createUser} className="add-book-form">
              <input placeholder="Full name" value={newUser.name} onChange={e => setNewUser({ ...newUser, name: e.target.value })} />
              <input placeholder="Email" autoComplete="off" value={newUser.email} onChange={e => setNewUser({ ...newUser, email: e.target.value })} />
              <input type="password" placeholder="Password" autoComplete="new-password" value={newUser.password} onChange={e => setNewUser({ ...newUser, password: e.target.value })} />
              <select value={newUser.role} onChange={e => setNewUser({ ...newUser, role: e.target.value })}>
                <option value="member">member</option>
                <option value="librarian">librarian</option>
                <option value="admin">admin</option>
              </select>
              <button type="submit">Add User</button>
            </form>

            {editUser && (
              <div className="edit-book-form">
                <h3>Edit User</h3>
                <form onSubmit={saveUser} className="add-book-form">
                  <input value={editUser.name} onChange={e => setEditUser({ ...editUser, name: e.target.value })} />
                  <input value={editUser.email} onChange={e => setEditUser({ ...editUser, email: e.target.value })} />
                  <select value={editUser.role} onChange={e => setEditUser({ ...editUser, role: e.target.value })}>
                    <option value="member">member</option>
                    <option value="librarian">librarian</option>
                    <option value="admin">admin</option>
                  </select>
                  <button type="submit">Save Changes</button>
                  <button type="button" onClick={() => setEditUser(null)}>Cancel</button>
                </form>
              </div>
            )}

            <div className="book-list">
              {userList.map(u => (
                <div className="book-card" key={u._id}>
                  <h3>{u.name}</h3>
                  <p>{u.email}</p>
                  <p>Role: {u.role}</p>
                  <button onClick={() => setEditUser({ ...u })}>Edit User</button>
                  {u._id !== (loggedInUser.id || loggedInUser._id) && (
                    <button className="delete-button" onClick={() => removeUser(u._id)}>Delete User</button>
                  )}
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default UserPage;
