import { createBrowserRouter } from "react-router-dom";
import Cadastro from "../pages/Cadastro";
import Login from "../pages/Login";
import EsqueciSenha from "../pages/EsqueciSenha";
import RedefinirSenha from "../pages/RedefinirSenha";
import CursosPage from "../pages/CursosPages";
import CursoDetalhe from "../pages/CursoDetalhe";
import Pagamento from "../pages/Pagamento";
import Home from "../pages/Home";
import Perfil from "../pages/Perfil";
import Matricula from "../pages/Matricula";
import Formulario from "../pages/Formulario";

// Admin
import AdminDashboard from "../pages/AdminDashboard";
import AdminCursos from "../pages/AdminCursos";
import AdminProfessor from "../pages/AdminProfessor";
import AdminTurmas from "../pages/AdminTurmas";
import AdminEnderecos from "../pages/AdminEnderecos";
import AdminAreas from "../pages/AdminAreas";
import AdminAdministradores from "../pages/AdminAdministradores";
import AdminAlunos from "../pages/AdminAlunos";
import AdminCompras from "../pages/AdminCompras";
import RequireRole from "../assets/components/RequireRole";
import RequireLogin from "../assets/components/RequireLogin";

export const router = createBrowserRouter([
  {
    path: "/cadastro",
    element: <Cadastro />,
  },
  {
    path: "/login",
    element: <Login />,
  },
  {
    path: "/esqueci-senha",
    element: <EsqueciSenha />,
  },
  {
    // o link do e-mail abre aqui: /redefinir-senha?token=...
    path: "/redefinir-senha",
    element: <RedefinirSenha />,
  },
  {
    path: "/",
    element: <Home />,
  },
  {
    path: "/cursos",
    element: <CursosPage />,
  },
  {
    path: "/curso/:id",
    element: <CursoDetalhe />,
  },
  {
    path: "/pagamentos/:id",
    element: (
      <RequireLogin>
        <Pagamento />
      </RequireLogin>
    ),
  },
  {
    path: "/perfil",
    element: (
      <RequireLogin>
        <Perfil />
      </RequireLogin>
    ),
  },
  {
    path: "/matricula",
    element: <Matricula />,
  },
  {
    path: "/formulario",
    element: <Formulario />,
  },

  // Area de admin
  // Área administrativa e operacional
  {
    path: "Admin/Usuariosadmin",
    element: (
      <RequireRole roles={["ADMIN"]}>
        <AdminAdministradores />
      </RequireRole>
    ),
  },
  {
    path: "Admin/UsuariosAlunos",
    element: (
      <RequireRole roles={["ADMIN", "FUNCIONARIO"]}>
        <AdminAlunos />
      </RequireRole>
    ),
  },
  {
    path: "Admin/Dashboard",
    element: (
      <RequireRole roles={["ADMIN"]}>
        <AdminDashboard />
      </RequireRole>
    ),
  },
  {
    path: "Admin/Cursos",
    element: (
      <RequireRole roles={["ADMIN", "FUNCIONARIO"]}>
        <AdminCursos />
      </RequireRole>
    ),
  },
  {
    path: "Admin/Professor",
    element: (
      <RequireRole roles={["ADMIN", "FUNCIONARIO"]}>
        <AdminProfessor />
      </RequireRole>
    ),
  },
  {
    path: "Admin/Turmas",
    element: (
      <RequireRole roles={["ADMIN", "FUNCIONARIO"]}>
        <AdminTurmas />
      </RequireRole>
    ),
  },
  {
    path: "Admin/Endereco",
    element: (
      <RequireRole roles={["ADMIN", "FUNCIONARIO"]}>
        <AdminEnderecos />
      </RequireRole>
    ),
  },
  {
    path: "Admin/Areas",
    element: (
      <RequireRole roles={["ADMIN", "FUNCIONARIO"]}>
        <AdminAreas />
      </RequireRole>
    ),
  },
  {
    path: "Admin/Compras",
    element: (
      <RequireRole roles={["ADMIN", "FUNCIONARIO"]}>
        <AdminCompras />
      </RequireRole>
    ),
  },

  {
    // Caso o caminho esteja errado

    path: "*",
    element: <div>Página não encontrada</div>,
  },
]);
