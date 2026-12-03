import { useEffect, useId, useState } from "react";
import { X } from "lucide-react";
import Swal from "sweetalert2";

import { listarProfessores } from "../service/professor";
import { listarAreas } from "../service/area";
import { cadastrarCursos, editarCursos } from "../service/cursos";

const COR_PRIMARIA = "#c9a46c";
const CLASSE_LABEL = "text-sm text-gray-500 mb-2 block";
const CLASSE_CAMPO = "w-full border border-[#ece7e2] rounded-2xl px-5 py-4";
const CLASSE_SELECT = `${CLASSE_CAMPO} bg-[#faf8f6]`;

const FORM_INICIAL = {
  nome: "",
  professor: "",
  area: "",
  descricao: "",
  imagem: "",
};

function extrairLista(dados, chave) {
  if (Array.isArray(dados)) return dados;

  return dados?.[chave] || [];
}

function montarFormulario(curso) {
  return {
    nome: curso.nome || "",
    professor: String(curso.professorId || ""),
    area: String(curso.areaId || ""),
    descricao: curso.descricao || "",
    imagem: curso.imagem || "",
  };
}

function validarFormulario(form) {
  const regras = [
    [!form.nome.trim(), "Nome obrigatório", "Informe o nome do curso."],
    [!form.professor, "Professor obrigatório", "Selecione um professor."],
    [!form.area, "Área obrigatória", "Selecione uma área."],
  ];

  const [, title, text] = regras.find(([invalido]) => invalido) ?? [];

  if (!title) return true;

  Swal.fire({
    icon: "warning",
    title,
    text,
    confirmButtonColor: COR_PRIMARIA,
  });

  return false;
}

export default function CursoModal({
  aberto,
  fecharModal,
  cursoSelecionado,
  onSuccess,
}) {
  const [professores, setProfessores] = useState([]);
  const [areas, setAreas] = useState([]);

  useEffect(() => {
    let ativo = true;

    async function carregarDados() {
      try {
        const [professoresData, areasData] = await Promise.all([
          listarProfessores(),
          listarAreas(),
        ]);

        if (!ativo) return;

        setProfessores(extrairLista(professoresData, "professores"));
        setAreas(extrairLista(areasData, "areas"));
      } catch (error) {
        console.error(error);

        Swal.fire({
          icon: "error",
          title: "Erro ao carregar dados",
          text: "Não foi possível carregar professores e áreas.",
          confirmButtonColor: COR_PRIMARIA,
        });
      }
    }

    carregarDados();

    return () => {
      ativo = false;
    };
  }, []);

  if (!aberto) return null;

  return (
    <CursoModalConteudo
      key={cursoSelecionado?.id ?? "novo-curso"}
      fecharModal={fecharModal}
      cursoSelecionado={cursoSelecionado}
      onSuccess={onSuccess}
      professores={professores}
      areas={areas}
    />
  );
}

function CursoModalConteudo({
  fecharModal,
  cursoSelecionado,
  onSuccess,
  professores,
  areas,
}) {
  const editando = Boolean(cursoSelecionado);

  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState(() =>
    cursoSelecionado ? montarFormulario(cursoSelecionado) : FORM_INICIAL,
  );

  function atualizarCampo(campo, valor) {
    setForm((atual) => ({ ...atual, [campo]: valor }));
  }

  async function handleSalvarCurso() {
    if (!validarFormulario(form)) return;

    try {
      setLoading(true);

      const payload = {
        nome: form.nome,
        descricao: form.descricao,
        imagem: form.imagem,
        areaCursoId: Number(form.area),
        professorId: Number(form.professor),
      };

      if (editando) {
        await editarCursos(cursoSelecionado.id, payload);
      } else {
        await cadastrarCursos(payload);
      }

      Swal.fire({
        icon: "success",
        title: editando ? "Curso atualizado" : "Curso cadastrado",
        text: editando
          ? "As alterações foram salvas com sucesso."
          : "Curso cadastrado com sucesso.",
        timer: 1800,
        showConfirmButton: false,
      });

      onSuccess?.();
      fecharModal();
    } catch (error) {
      console.error(error);

      Swal.fire({
        icon: "error",
        title: "Erro ao salvar",
        text:
          error?.response?.data?.message ||
          error?.response?.data?.erro ||
          "Não foi possível salvar o curso.",
        confirmButtonColor: COR_PRIMARIA,
      });
    } finally {
      setLoading(false);
    }
  }

  let textoBotaoSalvar = "Salvar curso";

  if (loading) {
    textoBotaoSalvar = "Salvando...";
  } else if (editando) {
    textoBotaoSalvar = "Salvar alterações";
  }

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-6">
      <div className="w-full max-w-5xl max-h-[92vh] bg-white rounded-[2.5rem] border border-[#ece7e2] shadow-xl overflow-hidden">
        {/* HEADER */}
        <div className="flex items-center justify-between px-8 py-6 border-b border-[#ece7e2]">
          <div>
            <h2 className="text-3xl font-light text-[#3d2b1f]">
              {editando ? "Editar Curso" : "Novo Curso"}
            </h2>

            <p className="text-gray-500 mt-1">
              {editando
                ? "Atualize as informações do curso"
                : "Preencha as informações do curso"}
            </p>
          </div>

          <button
            type="button"
            onClick={fecharModal}
            aria-label="Fechar modal"
            className="w-12 h-12 rounded-2xl bg-[#faf8f6] border border-[#ece7e2] flex items-center justify-center text-gray-500 hover:bg-red-50 hover:text-red-500"
          >
            <X size={22} />
          </button>
        </div>

        {/* BODY */}
        <div className="p-8 overflow-y-auto max-h-[75vh]">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Input
              label="Nome do curso"
              value={form.nome}
              onChange={(e) => atualizarCampo("nome", e.target.value)}
            />

            <Select
              label="Professor"
              value={form.professor}
              onChange={(e) => atualizarCampo("professor", e.target.value)}
            >
              <option value="">Selecione um professor</option>
              {professores.map((professor) => (
                <option key={professor.id} value={professor.id}>
                  {professor.nome}
                </option>
              ))}
            </Select>

            <Select
              label="Área"
              value={form.area}
              onChange={(e) => atualizarCampo("area", e.target.value)}
            >
              <option value="">Selecione uma área</option>
              {areas.map((area) => (
                <option key={area.id} value={area.id}>
                  {area.nome}
                </option>
              ))}
            </Select>

            <div className="md:col-span-2">
              <Input
                label="Imagem do curso"
                value={form.imagem}
                placeholder="ex: botox.png"
                onChange={(e) => atualizarCampo("imagem", e.target.value)}
              />

              {form.imagem && (
                <img
                  src={`/img/${form.imagem}`}
                  alt="Pré-visualização da imagem do curso"
                  className="mt-4 w-full h-64 object-cover rounded-2xl"
                />
              )}
            </div>

            <div className="md:col-span-2">
              <Textarea
                label="Descrição"
                value={form.descricao}
                onChange={(e) => atualizarCampo("descricao", e.target.value)}
              />
            </div>
          </div>

          {/* FOOTER */}
          <div className="flex justify-end gap-4 mt-10">
            <button
              type="button"
              onClick={fecharModal}
              className="px-6 py-3 rounded-2xl border border-[#ece7e2]"
            >
              Cancelar
            </button>

            <button
              type="button"
              onClick={handleSalvarCurso}
              disabled={loading}
              className="bg-[#c9a46c] hover:bg-[#b89258] text-white px-8 py-4 rounded-2xl transition"
            >
              {textoBotaoSalvar}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* INPUT */
function Input({ label, value, onChange, placeholder }) {
  const id = useId();

  return (
    <div>
      <label htmlFor={id} className={CLASSE_LABEL}>
        {label}
      </label>

      <input
        id={id}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className={CLASSE_CAMPO}
      />
    </div>
  );
}

/* SELECT */
function Select({ label, value, onChange, children }) {
  const id = useId();

  return (
    <div>
      <label htmlFor={id} className={CLASSE_LABEL}>
        {label}
      </label>

      <select
        id={id}
        value={value}
        onChange={onChange}
        className={CLASSE_SELECT}
      >
        {children}
      </select>
    </div>
  );
}

/* TEXTAREA */
function Textarea({ label, value, onChange }) {
  const id = useId();

  return (
    <div>
      <label htmlFor={id} className={CLASSE_LABEL}>
        {label}
      </label>

      <textarea
        id={id}
        value={value}
        onChange={onChange}
        className={`${CLASSE_CAMPO} min-h-36`}
      />
    </div>
  );
}
