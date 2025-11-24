import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api";

export default function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const navigate = useNavigate();

  const loginUser = async () => {
    try {
      const res = await api.get(`/users?email=${encodeURIComponent(email)}&password=${encodeURIComponent(pass)}`);
      if (!res.data || res.data.length === 0) {
        alert("Invalid credentials");
        return;
      }
      const user = res.data[0];
      localStorage.setItem("currentUser", JSON.stringify(user));
      if (onLogin) onLogin(user);
      if (user.role === "admin") navigate("/admin"); else navigate("/employee");
    } catch (err) {
      alert("Login failed: " + err.message);
    }
  };

  return (
    <div className="page-bg">
      <div className="auth-wrap card-surf">
        <div className="auth-left">
          <div className="welcome">Welcome back!</div>
          <div className="avatar-circle"></div>
        </div>
        <div className="auth-right">
          <h2>Login</h2>
          <label>Email</label>
          <input id="loginEmail" type="email" placeholder="Enter your Email" value={email} onChange={(e)=>setEmail(e.target.value)} />
          <label>Password</label>
          <input id="loginPass" type="password" placeholder="Enter your Password" value={pass} onChange={(e)=>setPass(e.target.value)} />
          <div className="row">
            <button id="loginBtn" className="btn" onClick={loginUser}>Login</button>
            <a id="toRegister" className="muted-link" onClick={()=>navigate("/register")}>Don't have an account?</a>
          </div>
        </div>
      </div>
    </div>
  );
}
