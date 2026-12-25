import { useState } from "react";
import Students from "./Students";

export default function App() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [token, setToken] = useState(localStorage.getItem("token"));

  async function submit(path) {
    try {
      const res = await fetch(`http://localhost:5000/${path}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) return alert(data.error);
      localStorage.setItem("token", data.token);
      setToken(data.token);
    } catch {
      alert("Server check karo");
    }
  }

  function logout() {
    localStorage.removeItem("token");
    setToken(null);
    setPassword("");
  }

  if (token) {
    return (
      <div>
        <h1>Dashboard</h1>
        <button onClick={logout}>Logout</button>
        <Students />
      </div>
    );
  }

  return (
    <form onSubmit={(e) => { e.preventDefault(); submit("login"); }}>
      <h1>Coaching Manager</h1>
      <input type="email" placeholder="Email" value={email}
        onChange={(e) => setEmail(e.target.value)} required />
      <input type="password" placeholder="Password" value={password}
        onChange={(e) => setPassword(e.target.value)} required />
      <button>Login</button>
      <button type="button" onClick={() => submit("register")}>Register</button>
    </form>
  );
}