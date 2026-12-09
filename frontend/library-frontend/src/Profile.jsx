import { useEffect, useState } from "react";
import { api, getToken, getUser, saveSession } from "./api";
import Navbar from "./Navbar";

function ProfilePage() {
  const [fullName, setFullName] = useState("");
  const [emailAddress, setEmailAddress] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const loggedInUser = getUser();

  useEffect(() => {
    if (!getToken()) {
      window.location.href = "/login";
      return;
    }
    api(`/users/${loggedInUser.id || loggedInUser._id}`)
      .then(u => {
        setFullName(u.name);
        setEmailAddress(u.email);
      })
      .catch(err => alert(err.message));
  }, []);

  async function saveProfile(e) {
    e.preventDefault();
    const changes = { name: fullName.trim(), email: emailAddress.trim() };
    if (newPassword) changes.password = newPassword;
    try {
      const savedUser = await api(`/users/${loggedInUser.id || loggedInUser._id}`, {
        method: "PUT",
        body: JSON.stringify(changes)
      });
      saveSession(getToken(), { ...loggedInUser, name: savedUser.name, email: savedUser.email });
      setNewPassword("");
      alert("Profile updated successfully!");
      window.location.reload();
    } catch (err) {
      alert(err.message);
    }
  }

  if (!loggedInUser) return null;

  return (
    <div className="container">
      <Navbar current="/profile" />
      <div className="login-container">
        <h2>My Profile</h2>
        <p>Role: {loggedInUser.role}</p>
        <form onSubmit={saveProfile}>
          <label>Full Name</label>
          <input value={fullName} onChange={e => setFullName(e.target.value)} required />

          <label>Email</label>
          <input type="email" value={emailAddress} onChange={e => setEmailAddress(e.target.value)} required />

          <label>New Password (leave blank to keep current)</label>
          <input
            type="password"
            placeholder="New password"
            value={newPassword}
            onChange={e => setNewPassword(e.target.value)}
          />

          <button type="submit">Save Changes</button>
        </form>
      </div>
    </div>
  );
}

export default ProfilePage;
