import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [role, setRole] = useState("employee");
  const navigate = useNavigate();

  const createAccount = async () => {
    if (!name || !email || !pass) {
      alert("Fill all fields");
      return;
    }
    try {
      const check = await api.get(`/users?email=${encodeURIComponent(email)}`);
      if (check.data.length > 0) {
        alert("Email already used");
        return;
      }
      const newUser = { id: Date.now().toString(36), name, email, password: pass, role };
      await api.post("/users", newUser);
      localStorage.setItem("currentUser", JSON.stringify(newUser));
      if (role === "admin") navigate("/admin"); else navigate("/employee");
    } catch (err) {
      alert("Register failed: " + err.message);
    }
  };

  return (
    <div className="page-bg">
      <div className="auth-wrap card-surf">
        <div className="auth-left">
          <div className="welcome">Register here</div>
        </div>
        <div className="auth-right">
          <h2>Create account</h2>
          <label>Fullname</label>
          <input id="regName" placeholder="Enter Your Name" value={name} onChange={(e)=>setName(e.target.value)} />
          <label>Email</label>
          <input id="regEmail" type="email" placeholder="Enter your Email" value={email} onChange={(e)=>setEmail(e.target.value)} />
          <label>Password</label>
          <input id="regPass" type="password" placeholder="Enter password" value={pass} onChange={(e)=>setPass(e.target.value)} />
          <label>Role</label>
          <select id="regRole" value={role} onChange={(e)=>setRole(e.target.value)}>
            <option value="employee">employee</option>
            <option value="admin">admin</option>
          </select>
          <div className="row">
            <button id="createBtn" className="btn" onClick={createAccount}>Signin</button>
            <a id="toLogin" className="muted-link" onClick={()=>navigate("/")}>Already have an account?</a>
          </div>
        </div>
      </div>
    </div>
  );
}
