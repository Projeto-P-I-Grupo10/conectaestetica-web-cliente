import { X, CheckCircle, MapPin } from "lucide-react";

function formatarDataHora(valor) {
  if (!valor) return "-";

  const data = new Date(valor);

  if (Number.isNaN(data.getTime())) return "-";

  const dia = data.toLocaleDateString("pt-BR");
  const hora = data.toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  });

  return `${dia} às ${hora}`;
}

function formatarValor(valor) {
  if (valor === undefined || valor === null || valor === "") return "-";

  return Number(valor).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

function montarLocal(curso) {
  const local = curso.local ?? curso.enderecoCurso ?? curso.endereco;

  if (typeof local === "string") return local;

  const origem = local && typeof local === "object" ? local : curso;

  const rua = origem.rua ?? origem.logradouro;
  const numero = origem.numero;
  const bairro = origem.bairro;
  const cidade = origem.cidade;
  const uf = origem.uf ?? origem.estado;

  const ruaNumero = [rua, numero].filter(Boolean).join(", ");
  const cidadeUf = [cidade, uf].filter(Boolean).join(" - ");

  return [ruaNumero, bairro, cidadeUf].filter(Boolean).join(" - ");
}

export default function ModalDetalhesCurso({ aberto, fecharModal, curso }) {
  if (!aberto || !curso) return null;

  const local = montarLocal(curso);

  const linhas = [
    { titulo: "Curso", valor: curso.nomeCurso || "-" },
    { titulo: "Turma", valor: curso.nomeTurma ?? curso.turmaNome ?? "-" },
    {
      titulo: "Valor pago",
      valor: formatarValor(
        curso.valorPago ?? curso.valor ?? curso.turmaPreco ?? curso.preco,
      ),
    },
    {
      titulo: "Aprovado em",
      valor: formatarDataHora(
        curso.dataAprovacao ??
          curso.aprovadoEm ??
          curso.dataPagamento ??
          curso.dataCompra,
      ),
    },
    {
      titulo: "Início",
      valor: formatarDataHora(curso.dataInicio ?? curso.turmaDataInicio),
    },
    {
      titulo: "Encerramento",
      valor: formatarDataHora(
        curso.dataEncerramento ?? curso.turmaDataEncerramento,
      ),
    },
  ];

  return (
    <div
      className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-6"
      onClick={fecharModal}
    >
      <div
        className="w-full max-w-lg bg-white rounded-4xl shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* HEADER */}
        <div className="flex items-start justify-between gap-4 px-8 py-6 border-b border-[#ece7e2]">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-green-50 flex items-center justify-center text-green-600 shrink-0">
              <CheckCircle size={24} />
            </div>

            <div>
              <h2 className="text-2xl font-light text-[#3d2b1f]">
                Pagamento confirmado
              </h2>

              <p className="text-sm text-gray-500 mt-1">
                Confirmamos o pagamento da sua inscrição.
              </p>
            </div>
          </div>

          <button
            onClick={fecharModal}
            className="
              w-10 h-10
              rounded-xl
              bg-[#faf8f6]
              border border-[#ece7e2]
              flex items-center justify-center
              text-gray-500
              hover:bg-red-50
              hover:text-red-500
              transition-all
              shrink-0
            "
          >
            <X size={20} />
          </button>
        </div>

        {/* DETALHES */}
        <div className="px-8 py-6 space-y-3 max-h-[60vh] overflow-y-auto">
          {linhas.map((linha) => (
            <div
              key={linha.titulo}
              className="flex items-start justify-between gap-6 bg-[#faf8f6] border border-[#ece7e2] rounded-2xl px-5 py-4"
            >
              <span className="text-sm text-gray-500 shrink-0">
                {linha.titulo}
              </span>

              <span className="text-[#3d2b1f] font-medium text-right wrap-break-word min-w-0">
                {linha.valor}
              </span>
            </div>
          ))}

          <div className="flex items-start justify-between gap-6 bg-[#faf8f6] border border-[#ece7e2] rounded-2xl px-5 py-4">
            <span className="text-sm text-gray-500 shrink-0">Local</span>

            {local ? (
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(local)}`}
                target="_blank"
                rel="noreferrer"
                className="text-[#c9a46c] hover:text-[#b89258] font-medium text-right wrap-break-word min-w-0 flex items-start gap-2 justify-end"
              >
                <MapPin size={16} className="mt-1 shrink-0" />
                <span className="underline">{local}</span>
              </a>
            ) : (
              <span className="text-[#3d2b1f] font-medium">-</span>
            )}
          </div>
        </div>

        {/* RODAPÉ */}
        <div className="px-8 pb-8">
          <button
            onClick={fecharModal}
            className="
              w-full
              bg-[#c9a46c]
              hover:bg-[#b89258]
              transition
              text-white
              py-3
              rounded-full
              font-medium
              shadow-sm
            "
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
}
