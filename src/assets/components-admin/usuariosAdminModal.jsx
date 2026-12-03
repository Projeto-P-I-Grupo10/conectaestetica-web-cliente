import { useEffect, useState } from "react";
import { X } from "lucide-react";
import Swal from "sweetalert2";

function formVazio() {
  return {
    nome: "",
    email: "",
    senha: "",
    telefone: "",
  };
}

export default function AdminModal({
  aberto,
  fecharModal,
  funcionarioSelecionado,
  onSalvar,
}) {
  const editando = !!funcionarioSelecionado;

  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState(formVazio());

  useEffect(() => {
    if (funcionarioSelecionado) {
      setForm({
        nome: funcionarioSelecionado.nome || "",
        email: funcionarioSelecionado.email || "",
        senha: "",
        telefone: funcionarioSelecionado.telefone || "",
      });
      return;
    }

    setForm(formVazio());
  }, [funcionarioSelecionado, aberto]);

  async function handleSalvar() {
    try {
      setLoading(true);

      // TODO: trocar por chamada ao back-end (cadastrarAdmin / editarAdmin)
      await onSalvar?.({
        nome: form.nome,
        email: form.email,
        senha: form.senha,
        telefone: form.telefone,
      });

      Swal.fire({
        icon: "success",
        title: editando ? "Funcionário atualizado" : "Funcionário cadastrado",
        text: editando
          ? "As alterações foram salvas com sucesso."
          : "O funcionário foi cadastrado com sucesso.",
        timer: 1800,
        showConfirmButton: false,
      });

      fecharModal();
    } catch (error) {
      console.error("Erro ao salvar funcionário:", error?.response?.data || error);

      const erros = error?.response?.data;

      const mensagens =
        erros && typeof erros === "object"
          ? Object.values(erros)
          : ["Não foi possível salvar o funcionário."];

      Swal.fire({
        icon: "error",
        title: "Erro ao salvar",
        html: mensagens.join("<br>"),
        confirmButtonColor: "#c9a46c",
      });
    } finally {
      setLoading(false);
    }
  }

  if (!aberto) return null;

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-6">
      <div className="w-full max-w-3xl max-h-[92vh] bg-white rounded-[2.5rem] border border-[#ece7e2] shadow-xl overflow-hidden">
        {/* HEADER */}
        <div className="flex items-center justify-between px-8 py-6 border-b border-[#ece7e2]">
          <div>
            <h2 className="text-3xl font-light text-[#3d2b1f]">
              {editando ? "Editar Funcionário" : "Novo Funcionário"}
            </h2>

            <p className="text-gray-500 mt-1">Dados do funcionário</p>
          </div>

          <button
            onClick={fecharModal}
            className="w-12 h-12 rounded-2xl bg-[#faf8f6] border border-[#ece7e2] flex items-center justify-center text-gray-500 hover:bg-red-50 hover:text-red-500"
          >
            <X size={22} />
          </button>
        </div>

        {/* BODY */}
        <div className="p-8 overflow-y-auto max-h-[65vh]">
          {/* ETAPA 1 - DADOS */}
          {(
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input
                label="Nome"
                value={form.nome}
                onChange={(e) => setForm({ ...form, nome: e.target.value })}
              />

              <Input
                type="email"
                label="E-mail"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />

              <Input
                label="Telefone (somente números)"
                value={form.telefone}
                onChange={(e) => setForm({ ...form, telefone: e.target.value })}
              />

              {!editando && (
                <Input
                  type="password"
                  label="Senha"
                  value={form.senha}
                  onChange={(e) => setForm({ ...form, senha: e.target.value })}
                />
              )}
            </div>
          )}

          {/* FOOTER */}
          <div className="flex justify-between gap-4 mt-10">
            <button
              onClick={fecharModal}
              disabled={loading}
              className="px-6 py-3 rounded-2xl border border-[#ece7e2]"
            >
              Cancelar
            </button>

            <button
              onClick={handleSalvar}
              disabled={loading}
              className="bg-[#c9a46c] text-white px-8 py-4 rounded-2xl"
            >
              {loading ? "Salvando..." : "Salvar Funcionário"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* INPUT */
function Input({ label, value, onChange, type = "text" }) {
  return (
    <div>
      <label className="text-sm text-gray-500 mb-2 block">{label}</label>

      <input
        type={type}
        value={value}
        onChange={onChange}
        className="w-full border border-[#ece7e2] rounded-2xl px-5 py-4"
      />
    </div>
  );
}