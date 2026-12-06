import { Navigate, useLocation } from "react-router-dom";
import { obterTipoUsuario, urlDoLogin, useSessaoAtiva } from "../utils/sessao";

export default function RequireRole({ roles, children }) {
  const location = useLocation();
  const token = useSessaoAtiva();
  const tipoUsuario = obterTipoUsuario();

  if (!token) {
    return <Navigate to={urlDoLogin(location.pathname + location.search)} replace />;
  }

  if (!roles.includes(tipoUsuario)) {
    return <Navigate to="/cursos" replace />;
  }

  return children;
}
