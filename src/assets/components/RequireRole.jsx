import { Navigate } from "react-router-dom";

export default function RequireRole({ roles, children }) {
  const token = sessionStorage.getItem("token");
  const tipoUsuario = sessionStorage.getItem("tipoUsuario");

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (!roles.includes(tipoUsuario)) {
    return <Navigate to="/cursos" replace />;
  }

  return children;
}