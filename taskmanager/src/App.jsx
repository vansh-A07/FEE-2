import React, { useEffect, useState } from "react";
import { Routes, Route, Navigate, useNavigate } from "react-router-dom";
import Login from "./Pages/Login";
import Register from "./Pages/Register";
import Admin from "./Pages/Admin";
import Employee from "./Pages/Employee";

function ProtectedRoute({ children, allowedRoles }) {
  const cu = JSON.parse(localStorage.getItem("currentUser") || "null");
  if (!cu) return <Navigate to="/" replace />;
  if (allowedRoles && !allowedRoles.includes(cu.role)) return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  const [user, setUser] = useState(JSON.parse(localStorage.getItem("currentUser") || "null"));
  const navigate = useNavigate();

  useEffect(() => {
    setUser(JSON.parse(localStorage.getItem("currentUser") || "null"));
  }, []);

  return (
    <Routes>
      <Route path="/" element={<Login onLogin={(u)=>{localStorage.setItem('currentUser', JSON.stringify(u)); setUser(u); if(u.role==='admin') navigate('/admin'); else navigate('/employee');}} />} />
      <Route path="/register" element={<Register />} />

      <Route path="/admin" element={
        <ProtectedRoute allowedRoles={['admin']}>
          <Admin />
        </ProtectedRoute>
      } />

      <Route path="/employee" element={
        <ProtectedRoute allowedRoles={['employee']}>
          <Employee />
        </ProtectedRoute>
      } />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
