import { useId, useMemo, useState } from "react";
import { X } from "lucide-react";
import Swal from "sweetalert2";

import { cadastrarTurma, editarTurma } from "../service/turmas";

const COR_PRIMARIA = "#c9a46c";
const LISTA_VAZIA = [];
const CLASSE_CAMPO = "w-full border border-[#ece7e2] rounded-2xl px-5 py-4";
const CLASSE_LABEL = "text-sm text-gray-500 mb-2 block";

const FORM_INICIAL = {
  nome: "",
  cursoAtivo: true,
  dataInicio: "",
  dataEncerramento: "",
  preco: "",
  qtdVagas: "",
  porcentagemLucro: "10",
  cursoId: "",
  enderecoId: "",
};

function somenteDigitos(valor) {
  return String(valor ?? "").replace(/\D/g, "");
}

function formatarMoeda(valor) {
  if (!valor) return "";

  return (Number(somenteDigitos(valor)) / 100).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

function limparMoeda(valor) {
  if (!valor) return 0;

  return Number(somenteDigitos(valor)) / 100;
}

function normalizarLista(dados) {
  if (Array.isArray(dados)) return dados;
  if (Array.isArray(dados?.content)) return dados.content;
  if (Array.isArray(dados?.data)) return dados.data;
  if (Array.isArray(dados?.data?.content)) return dados.data.content;

  return [];
}

function montarFormulario(turma, cursos, enderecos) {
  const cursoId =
    turma.cursoId ||
    cursos.find((curso) => curso.nome === turma.cursoNome)?.id ||
    "";

  const enderecoId =
    turma.enderecoId ||
    enderecos.find(
      (endereco) =>
        endereco.rua === turma.enderecoRua &&
        endereco.numero === turma.enderecoNumero &&
        endereco.cidade === turma.enderecoCidade,
    )?.id ||
    "";

  return {
    nome: turma.nome || "",
    cursoAtivo: turma.cursoAtivo ?? true,
    dataInicio: turma.dataInicio?.slice(0, 16) || "",
    dataEncerramento: turma.dataEncerramento?.slice(0, 16) || "",
    preco: turma.preco ? String(Math.round(Number(turma.preco) * 100)) : "",
    qtdVagas: String(turma.qtdVagas || ""),
    porcentagemLucro: turma.porcentagemLucro
      ? String(Number(turma.porcentagemLucro) * 100)
      : "10",
    cursoId: String(cursoId),
    enderecoId: String(enderecoId),
  };
}

function validarFormulario(form) {
  const regras = [
    [!form.nome.trim(), "Nome obrigatório", "Informe o nome da turma."],
    [!form.cursoId, "Curso obrigatório", "Selecione um curso."],
    [!form.enderecoId, "Endereço obrigatório", "Selecione um endereço."],
    [
      !form.dataInicio,
      "Data de início obrigatória",
      "Informe a data de início.",
    ],
    [
      !form.dataEncerramento,
      "Data de encerramento obrigatória",
      "Informe a data de encerramento.",
    ],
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

function extrairMensagensErro(error) {
  const erros = error?.response?.data;

  if (erros && typeof erros === "object") {
    return Object.values(erros).flat();
  }

  return ["Não foi possível salvar a turma."];
}

export default function TurmaModal({ aberto, turmaSelecionada, ...props }) {
  if (!aberto) return null;

  return (
    <TurmaModalConteudo
      key={turmaSelecionada?.turmaId ?? "nova-turma"}
      turmaSelecionada={turmaSelecionada}
      {...props}
    />
  );
}

function TurmaModalConteudo({
  fecharModal,
  turmaSelecionada,
  onSuccess,
  cursos = LISTA_VAZIA,
  enderecos = LISTA_VAZIA,
}) {
  const editando = Boolean(turmaSelecionada);

  const cursosLista = useMemo(() => normalizarLista(cursos), [cursos]);
  const enderecosLista = useMemo(
    () => normalizarLista(enderecos),
    [enderecos],
  );

  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState(() =>
    turmaSelecionada
      ? montarFormulario(turmaSelecionada, cursosLista, enderecosLista)
      : FORM_INICIAL,
  );

  function atualizarCampo(campo, valor) {
    setForm((atual) => ({ ...atual, [campo]: valor }));
  }

  async function handleSalvar() {
    if (!validarFormulario(form)) return;

    try {
      setLoading(true);

      const payload = {
        nome: form.nome,
        dataInicio: form.dataInicio,
        dataEncerramento: form.dataEncerramento,
        preco: limparMoeda(form.preco),
        qtdVagas: Number(form.qtdVagas || 0),
        cursoAtivo: form.cursoAtivo,
        cursoId: Number(form.cursoId),
        enderecoId: Number(form.enderecoId),
        porcentagemLucro: Number(form.porcentagemLucro || 0) / 100,
      };

      if (editando) {
        await editarTurma(turmaSelecionada.turmaId, payload);
      } else {
        await cadastrarTurma(payload);
      }

      Swal.fire({
        icon: "success",
        title: editando ? "Turma atualizada" : "Turma cadastrada",
        text: editando
          ? "As alterações foram salvas com sucesso."
          : "A turma foi cadastrada com sucesso.",
        timer: 1800,
        showConfirmButton: false,
      });

      onSuccess?.();
      fecharModal();
    } catch (error) {
      console.error("Erro ao salvar turma:", error?.response?.data || error);

      Swal.fire({
        icon: "error",
        title: "Erro ao salvar",
        html: extrairMensagensErro(error).join("<br>"),
        confirmButtonColor: COR_PRIMARIA,
      });
    } finally {
      setLoading(false);
    }
  }

  let textoBotaoSalvar = "Salvar Turma";

  if (loading) {
    textoBotaoSalvar = "Salvando...";
  } else if (editando) {
    textoBotaoSalvar = "Salvar Alterações";
  }

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-6">
      <div className="w-full max-w-5xl max-h-[92vh] bg-white rounded-[2.5rem] border border-[#ece7e2] shadow-xl overflow-hidden">
        {/* HEADER */}
        <div className="flex items-center justify-between px-8 py-6 border-b border-[#ece7e2]">
          <h2 className="text-3xl font-light text-[#3d2b1f]">
            {editando ? "Editar Turma" : "Nova Turma"}
          </h2>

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
              label="Nome da Turma"
              value={form.nome}
              onChange={(e) => atualizarCampo("nome", e.target.value)}
            />

            <Select
              label="Status"
              value={String(form.cursoAtivo)}
              onChange={(e) =>
                atualizarCampo("cursoAtivo", e.target.value === "true")
              }
            >
              <option value="true">Ativo</option>
              <option value="false">Inativo</option>
            </Select>

            <Select
              label="Curso"
              value={form.cursoId}
              onChange={(e) => atualizarCampo("cursoId", e.target.value)}
            >
              <option value="">Selecione um curso</option>
              {cursosLista.map((curso) => (
                <option key={curso.id} value={curso.id}>
                  {curso.nome}
                </option>
              ))}
            </Select>

            <Select
              label="Endereço"
              value={form.enderecoId}
              onChange={(e) => atualizarCampo("enderecoId", e.target.value)}
            >
              <option value="">Selecione um endereço</option>
              {enderecosLista.map((endereco) => (
                <option key={endereco.id} value={endereco.id}>
                  {endereco.rua}, {endereco.numero} - {endereco.cidade}
                </option>
              ))}
            </Select>

            <Input
              type="datetime-local"
              label="Data de Início"
              value={form.dataInicio}
              onChange={(e) => atualizarCampo("dataInicio", e.target.value)}
            />

            <Input
              type="datetime-local"
              label="Data de Encerramento"
              value={form.dataEncerramento}
              onChange={(e) =>
                atualizarCampo("dataEncerramento", e.target.value)
              }
            />

            <Input
              label="Preço"
              value={formatarMoeda(form.preco)}
              onChange={(e) =>
                atualizarCampo("preco", somenteDigitos(e.target.value))
              }
            />

            <Input
              type="number"
              label="Quantidade de Vagas (min 20)"
              value={form.qtdVagas}
              onChange={(e) => atualizarCampo("qtdVagas", e.target.value)}
            />

            <Input
              type="number"
              label="Porcentagem de Lucro (%)"
              value={form.porcentagemLucro}
              onChange={(e) =>
                atualizarCampo("porcentagemLucro", e.target.value)
              }
            />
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
              onClick={handleSalvar}
              disabled={loading}
              className="bg-[#c9a46c] text-white px-8 py-4 rounded-2xl disabled:opacity-50"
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
function Input({ label, value, onChange, type = "text" }) {
  const id = useId();

  return (
    <div>
      <label htmlFor={id} className={CLASSE_LABEL}>
        {label}
      </label>

      <input
        id={id}
        type={type}
        value={value}
        onChange={onChange}
        className={CLASSE_CAMPO}
      />
    </div>
  );
}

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
        className={CLASSE_CAMPO}
      >
        {children}
      </select>
    </div>
  );
}