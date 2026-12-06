import { Navigate, useLocation } from "react-router-dom";
import { urlDoLogin, useSessaoAtiva } from "../utils/sessao";

export default function RequireLogin({ children }) {
  const location = useLocation();
  const token = useSessaoAtiva();

  if (!token) {
    return <Navigate to={urlDoLogin(location.pathname + location.search)} replace />;
  }

  return children;
}
