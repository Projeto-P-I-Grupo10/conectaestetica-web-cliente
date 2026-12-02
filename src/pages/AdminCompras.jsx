import { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";

import SidebarAdmin from "../assets/components-admin/SidebarAdmin";
import { listarUsuariosQueCompraramCurso } from "../assets/service/usuarios";

const ITENS_POR_PAGINA = 10;
const GRID = "grid-cols-[80px_1.3fr_1.4fr_2fr_1.2fr_170px]";

function iniciais(nome = "") {
  return nome
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((parte) => parte[0].toUpperCase())
    .join("");
}

function formatarData(data) {
  if (!data) return "-";
  const d = new Date(data);
  if (isNaN(d)) return "-";
  return `${d.toLocaleDateString("pt-BR")} às ${d.toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  })}`;
}

export default function AdminCompras() {
  const [compras, setCompras] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [busca, setBusca] = useState("");
  const [pagina, setPagina] = useState(0);

  useEffect(() => {
    async function carregarCompras() {
      const dados = await listarUsuariosQueCompraramCurso();
      setCompras(Array.isArray(dados) ? dados : []);
      setCarregando(false);
    }

    carregarCompras();
  }, []);

  // Filtro por nome, e-mail, curso, área ou professor
  const comprasFiltradas = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    if (!termo) return compras;

    return compras.filter((compra) =>
      [
        compra.nome,
        compra.email,
        compra.curso?.nome,
        compra.curso?.area?.nome,
        compra.curso?.professor?.nome,
      ]
        .filter(Boolean)
        .some((campo) => campo.toLowerCase().includes(termo)),
    );
  }, [compras, busca]);

  const totalPaginas = Math.ceil(comprasFiltradas.length / ITENS_POR_PAGINA);

  const comprasDaPagina = comprasFiltradas.slice(
    pagina * ITENS_POR_PAGINA,
    (pagina + 1) * ITENS_POR_PAGINA,
  );

  return (
    <main className="min-h-screen bg-[#f5f5f5]">
      <SidebarAdmin />

      <div className="ml-72 py-20 px-6">
        <div className="max-w-7xl mx-auto">
          {/* HEADER */}
          <div className="bg-white border border-[#ece7e2] rounded-[2.5rem] p-8 shadow-sm mb-10">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
              <div>
                <h1 className="text-4xl font-light text-[#3d2b1f] mb-3">
                  Compras de Cursos
                </h1>

                <p className="text-gray-500 text-lg">
                  Acompanhe os alunos que compraram cursos com pagamento
                  aprovado.
                </p>
              </div>

              {/* BUSCA */}
              <div className="relative w-full lg:w-96">
                <Search
                  size={20}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  type="text"
                  value={busca}
                  onChange={(e) => {
                    setBusca(e.target.value);
                    setPagina(0);
                  }}
                  placeholder="Buscar por aluno, curso ou professor"
                  className="w-full pl-12 pr-4 py-3 rounded-2xl bg-[#faf8f6] border border-[#ece7e2] text-[#3d2b1f] placeholder:text-gray-400 focus:outline-none focus:border-[#c9a46c] transition"
                />
              </div>
            </div>
          </div>

          {/* TABELA */}
          <div className="bg-white border border-[#ece7e2] rounded-4xl shadow-sm overflow-hidden">
            {/* HEADER */}
            <div
              className={`grid ${GRID} gap-4 px-8 py-5 border-b border-[#ece7e2] bg-[#faf8f6]`}
            >
              <span className="text-sm text-gray-500 font-medium">Perfil</span>
              <span className="text-sm text-gray-500 font-medium">Aluno</span>
              <span className="text-sm text-gray-500 font-medium">E-mail</span>
              <span className="text-sm text-gray-500 font-medium">Curso</span>
              <span className="text-sm text-gray-500 font-medium">
                Professor
              </span>
              <span className="text-sm text-gray-500 font-medium">
                Data da compra
              </span>
            </div>

            {/* LINHAS */}
            <div>
              {carregando ? (
                <div className="p-10 text-center text-gray-500">
                  Carregando compras...
                </div>
              ) : comprasDaPagina.length > 0 ? (
                comprasDaPagina.map((compra) => (
                  <div
                    key={`${compra.email}-${compra.curso?.id}-${compra.dataCompra}`}
                    className={`grid ${GRID} gap-4 items-center px-8 py-6 border-b border-[#f3efea] hover:bg-[#fcfbfa] transition`}
                  >
                    {/* AVATAR */}
                    <div className="w-14 h-14 rounded-2xl bg-[#faf8f6] border border-[#ece7e2] flex items-center justify-center text-[#c9a46c] font-medium">
                      {iniciais(compra.nome)}
                    </div>

                    {/* NOME */}
                    <div>
                      <h3 className="font-medium text-[#3d2b1f]">
                        {compra.nome}
                      </h3>

                      <p className="text-sm text-gray-500 mt-1">Aluno</p>
                    </div>

                    {/* EMAIL */}
                    <span className="text-gray-600 break-all">
                      {compra.email}
                    </span>

                    {/* CURSO */}
                    <div className="flex items-center gap-4">
                      {compra.curso?.imagem ? (
                        <img
                          src={compra.curso.imagem}
                          alt={compra.curso.nome}
                          className="w-14 h-14 rounded-2xl object-cover border border-[#ece7e2]"
                        />
                      ) : (
                        <div className="w-14 h-14 rounded-2xl bg-[#faf8f6] border border-[#ece7e2]" />
                      )}

                      <div>
                        <h3 className="font-medium text-[#3d2b1f]">
                          {compra.curso?.nome}
                        </h3>

                        {compra.curso?.area?.nome && (
                          <span className="inline-block mt-1 px-3 py-1 rounded-full text-xs bg-[#faf8f6] text-[#3d2b1f]">
                            {compra.curso.area.nome}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* PROFESSOR */}
                    <div className="flex items-center gap-3">
                      {compra.curso?.professor?.foto ? (
                        <img
                          src={compra.curso.professor.foto}
                          alt={compra.curso.professor.nome}
                          className="w-10 h-10 rounded-full object-cover border border-[#ece7e2]"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-[#faf8f6] border border-[#ece7e2] flex items-center justify-center text-xs text-[#c9a46c] font-medium">
                          {iniciais(compra.curso?.professor?.nome)}
                        </div>
                      )}

                      <span className="text-gray-600">
                        {compra.curso?.professor?.nome}
                      </span>
                    </div>

                    {/* DATA */}
                    <span className="text-sm text-gray-600">
                      {formatarData(compra.dataCompra)}
                    </span>
                  </div>
                ))
              ) : (
                <div className="p-10 text-center text-gray-500">
                  {busca
                    ? "Nenhuma compra encontrada para essa busca."
                    : "Nenhuma compra com pagamento aprovado."}
                </div>
              )}
            </div>

            {/* PAGINAÇÃO */}
            {totalPaginas > 1 && (
              <div className="flex items-center justify-between px-8 py-5">
                <button
                  onClick={() => setPagina(pagina - 1)}
                  disabled={pagina === 0}
                  className="px-5 py-2.5 rounded-xl bg-[#faf8f6] border border-[#ece7e2] text-[#3d2b1f] disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#f3efea] transition"
                >
                  Anterior
                </button>

                <span className="text-sm text-gray-500">
                  Página {pagina + 1} de {totalPaginas}
                </span>

                <button
                  onClick={() => setPagina(pagina + 1)}
                  disabled={pagina === totalPaginas - 1}
                  className="px-5 py-2.5 rounded-xl bg-[#c9a46c] text-white disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#b89258] transition"
                >
                  Próxima
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}