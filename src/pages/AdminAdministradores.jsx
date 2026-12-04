import { useEffect, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import Swal from "sweetalert2";

import SidebarAdmin from "../assets/components-admin/SidebarAdmin";
import DeleteModal from "../assets/components-admin/DeleteModal";
import UsuariosAdminModal from "../assets/components-admin/usuariosAdminModal";
import {
  atualizarFuncionario,
  cadastrarFuncionario,
  excluirFuncionario,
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
  const [funcionarioSelecionado, setFuncionarioSelecionado] = useState(null);
  const [deleteModalAberto, setDeleteModalAberto] = useState(false);
  const [funcionarioExcluir, setFuncionarioExcluir] = useState(null);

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
    if (funcionarioSelecionado) {
      const atualizado = await atualizarFuncionario(
        funcionarioSelecionado.id,
        dados,
      );

      setFuncionarios((atuais) =>
        atuais.map((item) =>
          item.id === atualizado.id ? atualizado : item,
        ),
      );
      return;
    }

    const criado = await cadastrarFuncionario(dados);
    setFuncionarios((atuais) => [...atuais, criado]);
  }

  async function confirmarExclusao() {
    if (!funcionarioExcluir) return;

    try {
      await excluirFuncionario(funcionarioExcluir.id);

      setFuncionarios((atuais) =>
        atuais.filter((item) => item.id !== funcionarioExcluir.id),
      );
      setDeleteModalAberto(false);
      setFuncionarioExcluir(null);

      await Swal.fire({
        icon: "success",
        title: "Funcionário excluído",
        timer: 1800,
        showConfirmButton: false,
      });
    } catch (error) {
      console.error("Erro ao excluir funcionário:", error);

      await Swal.fire({
        icon: "error",
        title: "Erro ao excluir",
        text:
          error?.response?.data?.message ||
          "Não foi possível excluir o funcionário.",
      });
    }
  }

  function fecharModalFuncionario() {
    setModalAberto(false);
    setFuncionarioSelecionado(null);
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
                  Cadastre e gerencie os funcionários da plataforma.
                </p>
              </div>

              <button
                onClick={() => {
                  setFuncionarioSelecionado(null);
                  setModalAberto(true);
                }}
                className="flex w-fit items-center gap-3 rounded-2xl bg-[#c9a46c] px-6 py-4 text-white shadow-sm transition hover:bg-[#b89258]"
              >
                <Plus size={22} />
                <span className="font-medium">Novo funcionário</span>
              </button>
            </div>
          </div>

          <div className="overflow-hidden rounded-4xl border border-[#ece7e2] bg-white shadow-sm">
            <div className="grid grid-cols-[80px_1.2fr_1.2fr_180px_120px] gap-4 border-b border-[#ece7e2] bg-[#faf8f6] px-8 py-5">
              <span className="text-sm font-medium text-gray-500">Perfil</span>
              <span className="text-sm font-medium text-gray-500">Nome</span>
              <span className="text-sm font-medium text-gray-500">E-mail</span>
              <span className="text-sm font-medium text-gray-500">
                Tipo de usuário
              </span>
              <span className="text-sm font-medium text-gray-500">Ações</span>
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
                  className="grid grid-cols-[80px_1.2fr_1.2fr_180px_120px] items-center gap-4 border-b border-[#f3efea] px-8 py-6"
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

                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => {
                        setFuncionarioSelecionado(funcionario);
                        setModalAberto(true);
                      }}
                      aria-label={`Editar ${funcionario.nome}`}
                      className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#ece7e2] bg-[#faf8f6] text-[#c9a46c] transition hover:bg-[#c9a46c] hover:text-white"
                    >
                      <Pencil size={20} />
                    </button>

                    <button
                      onClick={() => {
                        setFuncionarioExcluir(funcionario);
                        setDeleteModalAberto(true);
                      }}
                      aria-label={`Excluir ${funcionario.nome}`}
                      className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#ece7e2] bg-[#faf8f6] text-red-500 transition hover:bg-red-500 hover:text-white"
                    >
                      <Trash2 size={20} />
                    </button>
                  </div>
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
        fecharModal={fecharModalFuncionario}
        funcionarioSelecionado={funcionarioSelecionado}
        onSalvar={salvarFuncionario}
      />

      <DeleteModal
        aberto={deleteModalAberto}
        fecharModal={() => {
          setDeleteModalAberto(false);
          setFuncionarioExcluir(null);
        }}
        titulo="Excluir funcionário"
        descricao={`Tem certeza que deseja excluir o funcionário "${funcionarioExcluir?.nome}"?`}
        onConfirmar={confirmarExclusao}
      />
    </main>
  );
}