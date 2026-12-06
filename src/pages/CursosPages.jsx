import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, MapPin } from "lucide-react";

import Navbar from "../assets/components/Navbar";
import Footer from "../assets/components/Footer";
import FiltroCursos from "../assets/components/FiltrosCursos";
import CursoCard from "../assets/components/CursoCard";

import { listarCurso } from "../assets/service/cursos";
import api from "../assets/service/api";
import { obterIdUsuario } from "../assets/utils/sessao";

export default function CursosPage() {
  const [cursos, setCursos] = useState([]);
  const [pesquisa, setPesquisa] = useState("");
  const [cursosProximos, setCursosProximos] = useState(null);
  const [loadingProximos, setLoadingProximos] = useState(false);
  const [erroProximos, setErroProximos] = useState(null);
  const [areaSelecionada, setAreaSelecionada] = useState("");
  const [ordenacao, setOrdenacao] = useState("");
  const [distancia, setDistancia] = useState(10);

  const navigate = useNavigate();

  useEffect(() => {
    async function carregarCursos() {
      try {
        const data = await listarCurso();
        if (Array.isArray(data) && data.length > 0) {
          setCursos(data);
        } else {
          setCursos([
            { cursoId: 1, cursoNome: "Skin Care Profissional", turmaPreco: 299.9, cursoImagem: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?q=80&w=1200&auto=format&fit=crop" },
            { cursoId: 2, cursoNome: "Botox Avançado", turmaPreco: 499.9, cursoImagem: "https://images.unsplash.com/photo-1515377905703-c4788e51af15?q=80&w=1200&auto=format&fit=crop" },
            { cursoId: 3, cursoNome: "Massoterapia Relaxante", turmaPreco: 199.9, cursoImagem: "https://images.unsplash.com/photo-1519823551278-64ac92734fb1?q=80&w=1200&auto=format&fit=crop" },
            { cursoId: 4, cursoNome: "Harmonização Facial", turmaPreco: 799.9, cursoImagem: "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?q=80&w=1200&auto=format&fit=crop" },
            { cursoId: 5, cursoNome: "Limpeza de Pele", turmaPreco: 149.9, cursoImagem: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=1200&auto=format&fit=crop" },
            { cursoId: 6, cursoNome: "Estética Corporal", turmaPreco: 349.9, cursoImagem: "https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?q=80&w=1200&auto=format&fit=crop" },
          ]);
        }
      } catch (erro) {
        console.error("Erro ao buscar cursos", erro);
        setCursos([
          { cursoId: 1, cursoNome: "Skin Care Profissional", turmaPreco: 299.9, cursoImagem: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?q=80&w=1200&auto=format&fit=crop" },
          { cursoId: 2, cursoNome: "Botox Avançado", turmaPreco: 499.9, cursoImagem: "https://images.unsplash.com/photo-1515377905703-c4788e51af15?q=80&w=1200&auto=format&fit=crop" },
          { cursoId: 3, cursoNome: "Massoterapia Relaxante", turmaPreco: 199.9, cursoImagem: "https://images.unsplash.com/photo-1519823551278-64ac92734fb1?q=80&w=1200&auto=format&fit=crop" },
        ]);
      }
    }
    carregarCursos();
  }, []);

  async function buscarCursosProximos() {
    setErroProximos(null);
    setLoadingProximos(true);
    setCursosProximos(null);

    try {
      const idUsuario = Number(obterIdUsuario());

      const resEnderecos = await api.get(`/historicos-endereco/usuario/${idUsuario}`);
      const enderecos = resEnderecos.data;

      const enderecoAtual = enderecos.find((e) => e.enderecoAtual === true);

      if (!enderecoAtual) {
        setErroProximos("Você não possui um endereço atual cadastrado.");
        return;
      }

      const enderecoFormatado = `${enderecoAtual.rua}, ${enderecoAtual.numero}, ${enderecoAtual.cidade}`;

      const resProximos = await fetch(
        `http://100.51.219.135:8082/api-geolocalizacao/cursos-proximos?endereco=${encodeURIComponent(enderecoFormatado)}&distancia=${distancia}`
      );
      const data = await resProximos.json();

      if (data.erro) {
        setErroProximos(data.erro);
        return;
      }

      setCursosProximos(data);
    } catch (erro) {
      console.error("Erro ao buscar cursos próximos", erro);
      setErroProximos("Erro ao buscar cursos próximos. Tente novamente.");
    } finally {
      setLoadingProximos(false);
    }
  }

  function limparCursosProximos() {
    setCursosProximos(null);
    setErroProximos(null);
  }

  const cursosFiltrados = useMemo(() => {
    let resultado = [...cursos];

    if (pesquisa.trim()) {
      resultado = resultado.filter((curso) =>
        curso?.cursoNome?.toLowerCase().includes(pesquisa.toLowerCase())
      );
    }

    if (areaSelecionada) {
      resultado = resultado.filter(
        (curso) => curso?.areaNome?.toLowerCase() === areaSelecionada.toLowerCase()
      );
    }

    switch (ordenacao) {
      case "preco":
        resultado.sort((a, b) => Number(a.turmaPreco || 0) - Number(b.turmaPreco || 0));
        break;
      case "recentes":
        resultado.sort((a, b) => new Date(b.turmaDataInicio) - new Date(a.turmaDataInicio));
        break;
      case "avaliacao":
        resultado.sort((a, b) => Number(b.avaliacaoCurso || 0) - Number(a.avaliacaoCurso || 0));
        break;
      default:
        break;
    }

    return resultado;
  }, [cursos, pesquisa, areaSelecionada, ordenacao]);

  return (
    <div className="flex flex-col min-h-screen bg-[#f5f5f5]">
      <Navbar />

      <main className="flex-1 flex justify-center py-10 mt-32">
        <div className="w-full max-w-7xl px-6 flex flex-col lg:flex-row gap-10">
          <FiltroCursos
            areaSelecionada={areaSelecionada}
            setAreaSelecionada={setAreaSelecionada}
            ordenacao={ordenacao}
            setOrdenacao={setOrdenacao}
          />

          <div className="flex-1">
            <div className="mb-10">
              <h1 className="text-4xl font-light text-[#3d2b1f] mb-3">
                Explore cursos
              </h1>

              <p className="text-gray-600 mb-8">
                Descubra cursos de estética desenvolvidos pelos melhores profissionais da área.
              </p>

              {/* BARRA PESQUISA */}
              <div className="flex gap-3 items-center mb-4">
                <div className="flex-1 bg-white border border-[#ece7e2] rounded-full px-5 py-4 flex items-center gap-4 shadow-sm focus-within:border-[#c9a46c] transition">
                  <Search size={20} className="text-[#c9a46c]" />
                  <input
                    type="text"
                    placeholder="Pesquisar cursos..."
                    value={pesquisa}
                    onChange={(e) => setPesquisa(e.target.value)}
                    className="w-full bg-transparent outline-none text-[#3d2b1f] placeholder:text-gray-400"
                  />
                </div>
              </div>

              {/* SLIDER DE DISTÂNCIA */}
              <div className="bg-white border border-[#ece7e2] rounded-3xl px-6 py-5 shadow-sm mb-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2 text-[#3d2b1f] font-medium">
                    <MapPin size={18} className="text-[#c9a46c]" />
                    <span>Cursos próximos</span>
                  </div>
                  <span className="text-[#c9a46c] font-semibold">{distancia} km</span>
                </div>

                <input
                  type="range"
                  min={1}
                  max={50}
                  value={distancia}
                  onChange={(e) => {
                    setDistancia(Number(e.target.value));
                    limparCursosProximos();
                  }}
                  className="w-full accent-[#c9a46c] cursor-pointer"
                />

                <div className="flex justify-between text-xs text-gray-400 mt-1">
                  <span>1 km</span>
                  <span>50 km</span>
                </div>

                <button
                  onClick={buscarCursosProximos}
                  disabled={loadingProximos}
                  className="mt-4 w-full bg-[#c9a46c] hover:bg-[#b8935b] text-white rounded-full py-3 transition disabled:opacity-50 font-medium"
                >
                  {loadingProximos ? "Buscando..." : "Buscar cursos nessa distância"}
                </button>

                {cursosProximos && (
                  <button
                    onClick={limparCursosProximos}
                    className="mt-2 w-full text-sm text-gray-400 hover:text-[#3d2b1f] transition"
                  >
                    Ver todos os cursos
                  </button>
                )}
              </div>

              {/* ERRO */}
              {erroProximos && (
                <p className="text-red-500 text-sm mt-2">{erroProximos}</p>
              )}
            </div>

            {/* GRID */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-10">
              {cursosProximos ? (
                cursosProximos.length > 0 ? (
                  cursosProximos.map((curso, index) => (
                    <CursoCard
                      key={`proximo-${curso.turmaId}`}
                      titulo={curso.nome}
                      preco={null}
                      avaliacao={Number(curso?.avaliacaoCurso || 0).toFixed(1)}
                      imagem={curso?.imagem}
                      distancia={curso.distancia}
                      onClick={() => navigate(`/curso/${curso.turmaId}`)}
                    />
                  ))
                ) : (
                  <div className="col-span-full bg-white border border-[#ece7e2] rounded-3xl p-10 text-center">
                    <h2 className="text-2xl text-[#3d2b1f] mb-2">Nenhum curso próximo encontrado</h2>
                    <p className="text-gray-500">Tente aumentar o raio de distância.</p>
                  </div>
                )
              ) : Array.isArray(cursosFiltrados) && cursosFiltrados.length > 0 ? (
                cursosFiltrados.map((curso) => (
                  <CursoCard
                    key={`${curso?.turmaId}-${curso?.cursoId}`}
                    titulo={curso?.cursoNome}
                    preco={curso?.turmaPreco}
                    avaliacao={Number(curso?.avaliacaoCurso || 0).toFixed(1)}
                    imagem={curso?.cursoImagem}
                    onClick={() => navigate(`/curso/${curso?.turmaId}`)}
                  />
                ))
              ) : (
                <div className="col-span-full bg-white border border-[#ece7e2] rounded-3xl p-10 text-center">
                  <h2 className="text-2xl text-[#3d2b1f] mb-2">Nenhum curso encontrado</h2>
                  <p className="text-gray-500">Tente pesquisar outro nome de curso.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}