import { useEffect, useState } from "react";
import { Plus } from "lucide-react";

import SidebarAdmin from "../assets/components-admin/SidebarAdmin";
import UsuariosAdminModal from "../assets/components-admin/usuariosAdminModal";
import {
  cadastrarFuncionario,
  listarFuncionarios,
} from "../assets/service/usuarios";

function iniciais(nome = "") {
  return nome
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((parte) => parte[0].toUpperCase())
    .join("");
}

export default function AdminAdministradores() {
  const [funcionarios, setFuncionarios] = useState([]);
  const [modalAberto, setModalAberto] = useState(false);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  useEffect(() => {
    let ativo = true;

    async function carregarFuncionarios() {
      try {
        setErro("");
        const resposta = await listarFuncionarios();

        if (ativo) {
          setFuncionarios(resposta.content);
        }
      } catch (error) {
        console.error("Erro ao carregar funcionários:", error);

        if (ativo) {
          setErro("Não foi possível carregar os funcionários.");
        }
      } finally {
        if (ativo) {
          setCarregando(false);
        }
      }
    }

    carregarFuncionarios();

    return () => {
      ativo = false;
    };
  }, []);

  async function salvarFuncionario(dados) {
    const funcionario = await cadastrarFuncionario(dados);
    setFuncionarios((atuais) => [...atuais, funcionario]);
  }

  return (
    <main className="min-h-screen bg-[#f5f5f5]">
      <SidebarAdmin />

      <div className="ml-72 px-6 py-20">
        <div className="mx-auto max-w-7xl">
          <div className="mb-10 rounded-[2.5rem] border border-[#ece7e2] bg-white p-8 shadow-sm">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <h1 className="mb-3 text-4xl font-light text-[#3d2b1f]">
                  Gerenciar funcionários
                </h1>
                <p className="text-lg text-gray-500">
                  Cadastre funcionários da plataforma.
                </p>
              </div>

              <button
                onClick={() => setModalAberto(true)}
                className="flex w-fit items-center gap-3 rounded-2xl bg-[#c9a46c] px-6 py-4 text-white shadow-sm transition hover:bg-[#b89258]"
              >
                <Plus size={22} />
                <span className="font-medium">Novo funcionário</span>
              </button>
            </div>
          </div>

          <div className="overflow-hidden rounded-4xl border border-[#ece7e2] bg-white shadow-sm">
            <div className="grid grid-cols-[80px_1.5fr_1.5fr_180px] gap-4 border-b border-[#ece7e2] bg-[#faf8f6] px-8 py-5">
              <span className="text-sm font-medium text-gray-500">Perfil</span>
              <span className="text-sm font-medium text-gray-500">Nome</span>
              <span className="text-sm font-medium text-gray-500">E-mail</span>
              <span className="text-sm font-medium text-gray-500">
                Tipo de usuário
              </span>
            </div>

            {carregando ? (
              <div className="p-10 text-center text-gray-500">
                Carregando funcionários...
              </div>
            ) : erro ? (
              <div className="p-10 text-center text-red-500">{erro}</div>
            ) : funcionarios.length > 0 ? (
              funcionarios.map((funcionario) => (
                <div
                  key={funcionario.id}
                  className="grid grid-cols-[80px_1.5fr_1.5fr_180px] items-center gap-4 border-b border-[#f3efea] px-8 py-6"
                >
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#ece7e2] bg-[#faf8f6] font-medium text-[#c9a46c]">
                    {iniciais(funcionario.nome)}
                  </div>

                  <span className="font-medium text-[#3d2b1f]">
                    {funcionario.nome}
                  </span>

                  <span className="text-gray-600">{funcionario.email}</span>

                  <span className="w-fit rounded-full bg-[#faf8f6] px-4 py-1.5 text-sm text-[#3d2b1f]">
                    {funcionario.tipoUsuario}
                  </span>
                </div>
              ))
            ) : (
              <div className="p-10 text-center text-gray-500">
                Nenhum funcionário cadastrado.
              </div>
            )}
          </div>
        </div>
      </div>

      <UsuariosAdminModal
        aberto={modalAberto}
        fecharModal={() => setModalAberto(false)}
        funcionarioSelecionado={null}
        onSalvar={salvarFuncionario}
      />
    </main>
  );
}