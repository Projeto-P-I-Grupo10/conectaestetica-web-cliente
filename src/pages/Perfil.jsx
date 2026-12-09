import { useEffect, useState } from "react";

import {
  Pencil,
  BookOpen,
  User,
  Mail,
  Phone,
  Lock,
  Check,
  X,
  MapPin,
} from "lucide-react";

import Navbar from "../assets/components/Navbar";
import Footer from "../assets/components/Footer";
import ModalResetSenha from "../assets/components/ModalResetSenha";

import {
  atualizarUsuario,
  detalharUsuario,
  listarTurmasCompradasPorUsuario,
} from "../assets/service/usuarios";

import ModalResetNovaSenha from "../assets/components/ModalResetNovaSenha";

import ModalEnderecos from "../assets/components/EnderecoModalUsuario";

import ModalDetalhesCurso from "../assets/components/ModalDetalhesCurso";

import { buscarTurmaPorId, listarTurmas } from "../assets/service/turmas";
import { obterIdUsuario } from "../assets/utils/sessao";

import Swal from "sweetalert2";

const LIMITE_CARACTERES = 100;

function mostrarAlerta(icon, texto) {
  return Swal.fire({
    icon,
    text: texto,
    confirmButtonColor: "#c9a46c",
  });
}

export default function PerfilUsuario() {
  const id = obterIdUsuario();

  const [usuario, setUsuario] = useState({});
  const [cursos, setCursos] = useState([]);
  const [editando, setEditando] = useState(false);

  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [telefone, setTelefone] = useState("");

  const [modalSenhaOpen, setModalSenhaOpen] = useState(false);
  const [modalNovaSenhaOpen, setModalNovaSenhaOpen] = useState(false);
  const [modalEnderecoOpen, setModalEnderecoOpen] = useState(false);
  const [cursoDetalhe, setCursoDetalhe] = useState(null);

  useEffect(() => {
    async function carregarUsuario() {
      try {
        const data = await detalharUsuario(id);

        const cursosComprados = await listarTurmasCompradasPorUsuario(id);

        setUsuario(data);
        setCursos(cursosComprados || []);

        setNome(data.nome);
        setEmail(data.email);
        setTelefone(data.telefone);
      } catch (erro) {
        console.error("Erro ao buscar usuario", erro);
      }
    }

    carregarUsuario();
  }, [id]);

  async function salvarAlteracoes() {
    if (!nome || nome.trim() === "") {
      mostrarAlerta("warning", "O nome não pode ser vazio.");
      return;
    }

    if (nome.length > LIMITE_CARACTERES || email.length > LIMITE_CARACTERES) {
      mostrarAlerta(
        "warning",
        `Nome e e-mail devem ter no máximo ${LIMITE_CARACTERES} caracteres.`,
      );
      return;
    }

    const emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    if (!emailValido) {
      mostrarAlerta("warning", "E-mail inválido.");
      return;
    }

    const telefoneLimpo = telefone.replace(/\D/g, "");

    if (telefoneLimpo.length < 10) {
      mostrarAlerta(
        "warning",
        "Telefone inválido. Informe pelo menos 10 dígitos.",
      );
      return;
    }

    const dadosIguais =
      usuario.nome === nome &&
      usuario.email === email &&
      usuario.telefone.replace(/\D/g, "") === telefoneLimpo;

    if (dadosIguais) {
      mostrarAlerta("info", "Nenhuma alteração detectada.");
      setEditando(false);
      return;
    }

    const usuarioAtualizado = {
      ...usuario,
      nome,
      email,
      telefone: telefoneLimpo,
    };

    try {
      const response = await atualizarUsuario(usuarioAtualizado, id);

      if (!response) {
        mostrarAlerta("error", "Não foi possível atualizar os dados.");
        return;
      }

      const dadosNovos = { ...usuarioAtualizado, ...response };

      setUsuario(dadosNovos);
      setNome(dadosNovos.nome);
      setEmail(dadosNovos.email);
      setTelefone(dadosNovos.telefone);

      window.dispatchEvent(new Event("usuarioAtualizado"));

      Swal.fire({
        icon: "success",
        text: "Dados atualizados com sucesso.",
        timer: 1800,
        showConfirmButton: false,
      });
    } catch (erro) {
      console.error("Erro ao atualizar usuário", erro);
    }

    setEditando(false);
  }

  async function abrirDetalhes(curso) {
    const turmaId = curso.turmaId ?? curso.idTurma;

    try {
      let turma;

      if (turmaId) {
        turma = await buscarTurmaPorId(turmaId);
      } else {
        // Alternativa: a lista de cursos comprados não traz o id da turma,
        // então procuramos a turma pelo nome do curso.
        const turmas = await listarTurmas();

        const mesmoCurso = (turmas || []).filter(
          (t) => t.cursoNome === curso.nomeCurso,
        );

        turma =
          mesmoCurso.find((t) => t.turmaNome === curso.nomeTurma) ??
          mesmoCurso[0];
      }

      if (!turma) {
        setCursoDetalhe(curso);
        return;
      }

      // Use este log para conferir os nomes dos campos que a API retorna.
      console.log("Detalhes da turma:", turma);

      setCursoDetalhe({ ...curso, ...turma });
    } catch (erro) {
      console.error("Erro ao buscar detalhes da turma", erro);
      mostrarAlerta("error", "Não foi possível carregar os detalhes do curso.");
    }
  }

  function cancelar() {
    setEditando(false);

    setNome(usuario.nome);
    setEmail(usuario.email);
    setTelefone(usuario.telefone);
  }

  function formatarTelefone(valor) {
    valor = valor.replace(/\D/g, "");
    valor = valor.slice(0, 11);

    if (valor.length <= 10) {
      return valor
        .replace(/(\d{2})(\d)/, "($1) $2")
        .replace(/(\d{4})(\d)/, "$1-$2");
    } else {
      return valor
        .replace(/(\d{2})(\d)/, "($1) $2")
        .replace(/(\d{5})(\d)/, "$1-$2");
    }
  }

  return (
    <main className="min-h-screen bg-[#f5f5f5]">
      <Navbar />

      <section className="pt-36 pb-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div
            className="
              bg-white
              rounded-4xl
              shadow-sm
              border
              border-[#ece7e2]
              p-6
              md:p-10
            "
          >
            {/* HEADER */}
            <div className="mb-12">
              <h1 className="text-4xl font-light text-[#3d2b1f] mb-3">
                Meu perfil
              </h1>

              <p className="text-gray-600">
                Gerencie seus dados pessoais e acompanhe seus cursos.
              </p>
            </div>

            {/* GRID */}
            <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] gap-10">
              {/* CURSOS */}
              <div>
                {/* HEADER CURSOS */}
                <div className="flex items-center gap-4 mb-8">
                  <div
                    className="
                      w-14
                      h-14
                      rounded-2xl
                      bg-[#c9a46c]/15
                      flex
                      items-center
                      justify-center
                      text-[#c9a46c]
                    "
                  >
                    <BookOpen size={26} />
                  </div>

                  <div>
                    <h2 className="text-2xl font-medium text-[#3d2b1f]">
                      Meus cursos
                    </h2>

                    <p className="text-sm text-gray-500">
                      Cursos adquiridos recentemente
                    </p>
                  </div>
                </div>

                {/* LISTA */}
                <div className="space-y-6">
                  {cursos.length > 0 ? (
                    cursos.map((curso, index) => (
                      <div
                        key={index}
                        className="
                          bg-[#faf8f6]
                          border
                          border-[#ece7e2]
                          rounded-3xl
                          overflow-hidden
                          flex
                          flex-col
                          md:flex-row
                          hover:shadow-lg
                          transition-all
                          duration-300
                        "
                      >
                        {/* IMAGEM */}
                        <img
                          src={`img/${curso.imagemCurso}`}
                          alt={curso.nomeCurso}
                          className="
                            w-full
                            md:w-64
                            h-52
                            object-cover
                          "
                        />

                        {/* CONTEUDO */}
                        <div className="flex-1 min-w-0 p-6 flex flex-col justify-between">
                          <div>
                            <h3
                              className="text-2xl font-medium text-[#3d2b1f] mb-3 truncate"
                              title={curso.nomeCurso}
                            >
                              {curso.nomeCurso}
                            </h3>

                            <p className="text-gray-600 leading-relaxed line-clamp-3 wrap-break-word">
                              {curso.descricaoCurso}
                            </p>
                          </div>

                          <div className="mt-6">
                            <button
                              onClick={() => abrirDetalhes(curso)}
                              className="
                                bg-[#c9a46c]
                                hover:bg-[#b89258]
                                transition
                                text-white
                                px-8
                                py-3
                                rounded-full
                                font-medium
                                shadow-sm
                              "
                            >
                              Ver detalhes
                            </button>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div
                      className="
                        bg-[#faf8f6]
                        border
                        border-[#ece7e2]
                        rounded-3xl
                        p-8
                        text-center
                      "
                    >
                      <BookOpen
                        size={40}
                        className="mx-auto mb-4 text-[#c9a46c]"
                      />

                      <h3 className="text-xl font-medium text-[#3d2b1f]">
                        Você ainda não possui cursos
                      </h3>

                      <p className="text-gray-500 mt-2">
                        Os cursos adquiridos aparecerão aqui.
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* PERFIL */}
              <div
                className="
                  bg-[#faf8f6]
                  border
                  border-[#ece7e2]
                  rounded-3xl
                  p-8
                  h-fit
                "
              >
                {/* AVATAR */}
                <div className="flex flex-col items-center text-center mb-10 w-full min-w-0">
                  <div
                    className="
                      w-32
                      h-32
                      rounded-full
                      overflow-hidden
                      bg-[#e7d8c9]
                      flex
                      items-center
                      justify-center
                      text-[#6B4A3A]
                    "
                  >
                    <User size={42} />
                  </div>

                  <h2
                    className="text-2xl font-medium text-[#3d2b1f] mt-5 w-full truncate"
                    title={usuario?.nome}
                  >
                    {usuario?.nome}
                  </h2>

                  <p className="text-gray-500">Aluno da plataforma</p>
                </div>

                {/* DADOS */}
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-xl font-medium text-[#3d2b1f]">
                      Dados pessoais
                    </h3>

                    {!editando ? (
                      <button
                        className="
                          text-[#c9a46c]
                          hover:text-[#b89258]
                          transition
                        "
                        onClick={() => setEditando(true)}
                      >
                        <Pencil size={18} />
                      </button>
                    ) : (
                      <div className="flex gap-3">
                        <button
                          className="
                            text-green-600
                            hover:text-green-800
                            transition
                          "
                          onClick={salvarAlteracoes}
                        >
                          <Check size={20} />
                        </button>

                        <button
                          className="
                            text-red-600
                            hover:text-red-800
                            transition
                          "
                          onClick={cancelar}
                        >
                          <X size={20} />
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="space-y-5">
                    {/* NOME */}
                    <div className="bg-white rounded-2xl p-4 border border-[#ece7e2]">
                      <div className="flex items-center gap-3 mb-2 text-[#c9a46c]">
                        <User size={18} />

                        <span className="text-sm font-medium">
                          Nome completo
                        </span>
                      </div>

                      {editando ? (
                        <input
                          type="text"
                          value={nome}
                          maxLength={LIMITE_CARACTERES}
                          onChange={(e) => setNome(e.target.value)}
                          className="
                            w-full
                            border
                            border-[#ece7e2]
                            rounded-xl
                            px-4
                            py-3
                            outline-none
                            focus:border-[#c9a46c]
                          "
                        />
                      ) : (
                        <p
                          className="text-[#3d2b1f] truncate"
                          title={usuario?.nome}
                        >
                          {usuario?.nome}
                        </p>
                      )}
                    </div>

                    {/* EMAIL */}
                    <div className="bg-white rounded-2xl p-4 border border-[#ece7e2]">
                      <div className="flex items-center gap-3 mb-2 text-[#c9a46c]">
                        <Mail size={18} />

                        <span className="text-sm font-medium">E-mail</span>
                      </div>

                      {editando ? (
                        <input
                          type="text"
                          value={email}
                          maxLength={LIMITE_CARACTERES}
                          onChange={(e) => setEmail(e.target.value)}
                          className="
                            w-full
                            border
                            border-[#ece7e2]
                            rounded-xl
                            px-4
                            py-3
                            outline-none
                            focus:border-[#c9a46c]
                          "
                        />
                      ) : (
                        <p
                          className="text-[#3d2b1f] truncate"
                          title={usuario?.email}
                        >
                          {usuario?.email}
                        </p>
                      )}
                    </div>

                    {/* TELEFONE */}
                    <div className="bg-white rounded-2xl p-4 border border-[#ece7e2]">
                      <div className="flex items-center gap-3 mb-2 text-[#c9a46c]">
                        <Phone size={18} />

                        <span className="text-sm font-medium">Celular</span>
                      </div>

                      {editando ? (
                        <input
                          type="text"
                          value={telefone}
                          onChange={(e) =>
                            setTelefone(formatarTelefone(e.target.value))
                          }
                          className="
                            w-full
                            border
                            border-[#ece7e2]
                            rounded-xl
                            px-4
                            py-3
                            outline-none
                            focus:border-[#c9a46c]
                          "
                        />
                      ) : (
                        <p className="text-[#3d2b1f]">
                          {formatarTelefone(usuario?.telefone || "")}
                        </p>
                      )}
                    </div>

                    {/* SENHA */}
                    <div className="bg-white rounded-2xl p-4 border border-[#ece7e2]">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="flex items-center gap-3 mb-2 text-[#c9a46c]">
                            <Lock size={18} />

                            <span className="text-sm font-medium">Senha</span>
                          </div>

                          <p className="text-[#3d2b1f]">••••••••</p>
                        </div>

                        <button
                          onClick={() => setModalSenhaOpen(true)}
                          className="
                            px-4
                            py-2
                            rounded-full
                            bg-[#c9a46c]
                            hover:bg-[#b89258]
                            transition
                            text-white
                            text-sm
                            font-medium
                          "
                        >
                          Resetar
                        </button>
                      </div>
                    </div>

                    {/* ENDEREÇOS */}
                    <div className="bg-white rounded-2xl p-4 border border-[#ece7e2]">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="flex items-center gap-3 mb-2 text-[#c9a46c]">
                            <MapPin size={18} />

                            <span className="text-sm font-medium">
                              Endereços
                            </span>
                          </div>

                          <p className="text-[#3d2b1f]">
                            Gerencie seus endereços cadastrados
                          </p>
                        </div>

                        <button
                          onClick={() => setModalEnderecoOpen(true)}
                          className="
                            px-4
                            py-2
                            rounded-full
                            bg-[#c9a46c]
                            hover:bg-[#b89258]
                            transition
                            text-white
                            text-sm
                            font-medium
                          "
                        >
                          Gerenciar
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* MODAL RESET SENHA */}
      <ModalResetSenha
        open={modalSenhaOpen}
        onClose={() => setModalSenhaOpen(false)}
        onSuccess={() => {
          setModalSenhaOpen(false);
          setModalNovaSenhaOpen(true);
        }}
      />

      <ModalResetNovaSenha
        open={modalNovaSenhaOpen}
        onClose={() => setModalNovaSenhaOpen(false)}
      />

      <ModalEnderecos
        aberto={modalEnderecoOpen}
        fecharModal={() => setModalEnderecoOpen(false)}
      />

      <ModalDetalhesCurso
        aberto={!!cursoDetalhe}
        fecharModal={() => setCursoDetalhe(null)}
        curso={cursoDetalhe}
      />

      <Footer />
    </main>
  );
}
