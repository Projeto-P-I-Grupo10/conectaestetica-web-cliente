import { useEffect, useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import Swal from "sweetalert2";

import SidebarAdmin from "../assets/components-admin/SidebarAdmin";
import DeleteModal from "../assets/components-admin/DeleteModal";
import {
  excluirCliente,
  listarClientes,
} from "../assets/service/usuarios";

function iniciais(nome = "") {
  return nome
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((parte) => parte[0].toUpperCase())
    .join("");
}

export default function AdminAlunos() {
  const [alunos, setAlunos] = useState([]);
  const [pagina, setPagina] = useState(0);
  const [totalPaginas, setTotalPaginas] = useState(0);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  const [deleteModalAberto, setDeleteModalAberto] = useState(false);
  const [alunoExcluir, setAlunoExcluir] = useState(null);

  useEffect(() => {
    let ativo = true;

    async function carregarAlunos() {
      setCarregando(true);
      setErro("");

      try {
        const response = await listarClientes(pagina, 20);

        if (ativo) {
          setAlunos(response.content);
          setTotalPaginas(response.totalPages);
        }
      } catch (error) {
        console.error("Erro ao carregar clientes:", error);

        if (ativo) {
          setErro("Não foi possível carregar os alunos.");
        }
      } finally {
        if (ativo) {
          setCarregando(false);
        }
      }
    }

    carregarAlunos();

    return () => {
      ativo = false;
    };
  }, [pagina]);

  async function confirmarExclusao() {
    if (!alunoExcluir) return;

    try {
      await excluirCliente(alunoExcluir.id);

      setAlunos((atuais) =>
        atuais.filter((aluno) => aluno.id !== alunoExcluir.id),
      );
      setDeleteModalAberto(false);
      setAlunoExcluir(null);

      await Swal.fire({
        icon: "success",
        title: "Aluno excluído",
        text: "O aluno foi removido com sucesso.",
        timer: 1800,
        showConfirmButton: false,
      });
    } catch (error) {
      console.error("Erro ao excluir aluno:", error);

      await Swal.fire({
        icon: "error",
        title: "Erro ao excluir",
        text:
          error?.response?.data?.message ||
          "Não foi possível excluir o aluno.",
      });
    }
  }

  return (
    <main className="min-h-screen bg-[#f5f5f5]">
      <SidebarAdmin />

      <div className="ml-72 px-6 py-20">
        <div className="mx-auto max-w-7xl">
          <div className="mb-10 rounded-[2.5rem] border border-[#ece7e2] bg-white p-8 shadow-sm">
            <h1 className="mb-3 text-4xl font-light text-[#3d2b1f]">
              Gerenciar Alunos
            </h1>
            <p className="text-lg text-gray-500">
              Consulte e gerencie os alunos cadastrados na plataforma.
            </p>
          </div>

          <div className="overflow-hidden rounded-4xl border border-[#ece7e2] bg-white shadow-sm">
            <div className="grid grid-cols-[80px_1.5fr_1.5fr_180px_120px] gap-4 border-b border-[#ece7e2] bg-[#faf8f6] px-8 py-5">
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
                Carregando alunos...
              </div>
            ) : erro ? (
              <div className="p-10 text-center text-red-500">{erro}</div>
            ) : alunos.length > 0 ? (
              alunos.map((aluno) => (
                <div
                  key={aluno.id}
                  className="grid grid-cols-[80px_1.5fr_1.5fr_180px_120px] items-center gap-4 border-b border-[#f3efea] px-8 py-6 hover:bg-[#fcfbfa]"
                >
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#ece7e2] bg-[#faf8f6] font-medium text-[#c9a46c]">
                    {iniciais(aluno.nome)}
                  </div>

                  <div>
                    <h3 className="font-medium text-[#3d2b1f]">
                      {aluno.nome}
                    </h3>
                    <p className="mt-1 text-sm text-gray-500">Aluno</p>
                  </div>

                  <span className="text-gray-600">{aluno.email}</span>

                  <span className="w-fit rounded-full bg-[#faf8f6] px-4 py-1.5 text-sm text-[#3d2b1f]">
                    {aluno.tipoUsuario}
                  </span>

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      aria-label={`Editar ${aluno.nome}`}
                      className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#ece7e2] bg-[#faf8f6] text-[#c9a46c]"
                    >
                      <Pencil size={20} />
                    </button>

                    <button
                      type="button"
                      aria-label={`Excluir ${aluno.nome}`}
                      onClick={() => {
                        setAlunoExcluir(aluno);
                        setDeleteModalAberto(true);
                      }}
                      className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#ece7e2] bg-[#faf8f6] text-red-500"
                    >
                      <Trash2 size={20} />
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-10 text-center text-gray-500">
                Nenhum aluno encontrado.
              </div>
            )}

            {!carregando && !erro && totalPaginas > 0 && (
              <div className="flex items-center justify-between px-8 py-5">
                <button
                  onClick={() => setPagina((atual) => atual - 1)}
                  disabled={pagina === 0}
                  className="rounded-xl border border-[#ece7e2] bg-[#faf8f6] px-5 py-2.5 text-[#3d2b1f] transition hover:bg-[#f3efea] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Anterior
                </button>

                <span className="text-sm text-gray-500">
                  Página {pagina + 1} de {totalPaginas}
                </span>

                <button
                  onClick={() => setPagina((atual) => atual + 1)}
                  disabled={pagina >= totalPaginas - 1}
                  className="rounded-xl bg-[#c9a46c] px-5 py-2.5 text-white transition hover:bg-[#b89258] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Próxima
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <DeleteModal
        aberto={deleteModalAberto}
        fecharModal={() => {
          setDeleteModalAberto(false);
          setAlunoExcluir(null);
        }}
        titulo="Excluir aluno"
        descricao={`Tem certeza que deseja excluir o aluno "${alunoExcluir?.nome}"?`}
        onConfirmar={confirmarExclusao}
      />
    </main>
  );
}