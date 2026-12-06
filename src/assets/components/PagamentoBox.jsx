import { useEffect, useRef, useState } from "react";
import {
  consultarStatusPix,
  dispararPagamentoPix,
  aguardarQrCode,
  carregarQrCodeAtivo,
} from "../service/pagamento";
import { exibirCursoDetalheId } from "../service/cursos";
import { listarTurmasCompradasPorUsuario } from "../service/usuarios";
import { segundosAte } from "../utils/dataHora";
import { obterIdUsuario } from "../utils/sessao";
import { Link, useNavigate } from "react-router-dom";
import Swal from "sweetalert2";

const INTERVALO_CONSULTA_MS = 5000;
const STATUS_ENCERRADOS = ["expired", "cancelled"];
const REDIRECIONAR_PERFIL_MS = 4000;

function turmaJaComprada(comprados, idTurma) {
  return (comprados || []).some(
    (comprado) => Number(comprado.turmaId ?? comprado.idTurma) === Number(idTurma)
  );
}

export default function PagamentoBox({ id }) {
  const [metodo, setMetodo] = useState(null);
  const [curso, setCurso] = useState({});
  const [pagamento, setPagamento] = useState(null);
  const [tempoRestante, setTempoRestante] = useState(null);
  const [gerandoPix, setGerandoPix] = useState(false);
  const [aprovado, setAprovado] = useState(null);

  const countdownRef = useRef(null);
  const pollingRef = useRef(null);
  const consultaAtivaRef = useRef(null);
  const montadoRef = useRef(false);

  const navigate = useNavigate();
  const idCurso = Number(id);
  const idUsuario = Number(obterIdUsuario());

  useEffect(() => {
    async function carregarCurso() {
      try {
        const data = await exibirCursoDetalheId(id);
        setCurso(data);
      } catch (erro) {
        console.error("Erro ao buscar cursos", erro);
      }
    }
    carregarCurso();
  }, [id]);

  // Reexibição do QR após reload / reabertura da página.
  // Se já existir um PIX com QR ativo (dataExpiracao futura), reexibe com o
  // tempo restante e retoma o polling de status, em vez de gerar um novo.
  useEffect(() => {
    if (!idCurso || !idUsuario) return;

    let cancelado = false;

    (async () => {
      const comprados = await listarTurmasCompradasPorUsuario(idUsuario);
      if (cancelado) return;
      if (turmaJaComprada(comprados, idCurso)) {
        setAprovado("antes");
        return;
      }

      const ativo = await carregarQrCodeAtivo(idCurso, idUsuario);
      if (cancelado || !ativo) return;

      let status = null;
      try {
        const resposta = await consultarStatusPix(idCurso, idUsuario);
        status = resposta?.status?.toLowerCase();
      } catch (erro) {
        console.error("Erro ao consultar status:", erro);
      }
      if (cancelado) return;

      if (status === "approved") {
        setAprovado("antes");
        return;
      }
      if (STATUS_ENCERRADOS.includes(status)) return;

      setMetodo("pix");
      exibirQr(ativo);
      iniciarCountdown(ativo.dataExpiracao);
      iniciarPollingStatus();
    })();

    return () => {
      cancelado = true;
      limparTimers();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idCurso, idUsuario]);

  // Limpa os timers ao desmontar o componente.
  useEffect(() => {
    montadoRef.current = true;
    return () => {
      montadoRef.current = false;
      limparTimers();
    };
  }, []);

  function limparTimers() {
    if (countdownRef.current) {
      clearInterval(countdownRef.current);
      countdownRef.current = null;
    }
    if (pollingRef.current) {
      clearTimeout(pollingRef.current);
      pollingRef.current = null;
    }
    consultaAtivaRef.current = null;
  }

  function exibirQr(data) {
    setPagamento(data);
    setGerandoPix(false);
  }

  function iniciarCountdown(dataExpiracao) {
    if (countdownRef.current) clearInterval(countdownRef.current);
    countdownRef.current = null;

    if (segundosAte(dataExpiracao) === null) {
      setTempoRestante(null);
      return;
    }

    const atualizar = () => {
      const restante = segundosAte(dataExpiracao) ?? 0;
      setTempoRestante(restante);
      if (restante <= 0) {
        clearInterval(countdownRef.current);
        countdownRef.current = null;
      }
    };

    atualizar();
    countdownRef.current = setInterval(atualizar, 1000);
  }

  function iniciarPollingStatus() {
    if (pollingRef.current) clearTimeout(pollingRef.current);

    const consulta = {};
    consultaAtivaRef.current = consulta;
    const ativa = () => consultaAtivaRef.current === consulta;

    const consultar = async () => {
      pollingRef.current = null;

      let status;
      try {
        const statusResponse = await consultarStatusPix(idCurso, idUsuario);
        status = statusResponse?.status?.toLowerCase();
      } catch (error) {
        if (!ativa()) return;
        console.error("Erro ao consultar status:", error);
        limparTimers();

        Swal.fire({
          title: "Erro",
          text: "Falha ao verificar pagamento",
          icon: "error",
        });
        return;
      }

      if (!ativa()) return;

      if (status === "approved") {
        limparTimers();
        setTempoRestante(null);
        setAprovado("agora");

        await Swal.fire({
          title: "Pagamento aprovado!",
          text: "Seu curso foi liberado 🎉 Você será levado para Meu perfil.",
          icon: "success",
          confirmButtonText: "Ver meus cursos",
          timer: REDIRECIONAR_PERFIL_MS,
          timerProgressBar: true,
        });
        if (montadoRef.current) navigate("/perfil");
        return;
      }

      if (STATUS_ENCERRADOS.includes(status)) {
        limparTimers();
        setTempoRestante(null);
        setPagamento(null);

        Swal.fire({
          title: "Tempo esgotado",
          text: "O PIX expirou, gere outro pagamento",
          icon: "warning",
        });
        return;
      }

      pollingRef.current = setTimeout(consultar, INTERVALO_CONSULTA_MS);
    };

    pollingRef.current = setTimeout(consultar, INTERVALO_CONSULTA_MS);
  }

  function limitarTexto(texto, limite = 20) {
    if (!texto) return "";
    return texto.length > limite ? texto.slice(0, limite) + "..." : texto;
  }

  function copiarPix() {
    if (!pagamento?.qrCode) return;

    navigator.clipboard
      .writeText(pagamento?.qrCode)
      .then(() => {
        Swal.fire({
          title: "Copiado!",
          text: "Código PIX copiado com sucesso",
          icon: "success",
          timer: 1500,
          showConfirmButton: false,
        });
      })
      .catch(() => {
        Swal.fire({
          title: "Erro",
          text: "Não foi possível copiar o código",
          icon: "error",
        });
      });
  }

  async function handlePagamento(tipo, cursoData) {
    if (tipo !== "pix") return;

    var email = sessionStorage.getItem(email);
    
    const dadosPag = {
      metodoPagamento: tipo,
      idTurma: idCurso,
      idUsuario,
      email,
      valor: parseFloat(cursoData?.turmaPreco),
    };

    setGerandoPix(true);
    setPagamento(null);

    try {
      await dispararPagamentoPix(dadosPag);

      const data = await aguardarQrCode(idCurso, idUsuario);
      exibirQr(data);

      iniciarCountdown(data?.dataExpiracao);
      iniciarPollingStatus();
    } catch (e) {
      setGerandoPix(false);

      if (e.response?.status === 409) {
        setMetodo(null);
        setAprovado("antes");
      } else {
        console.error(e);

        Swal.fire({
          title: "Erro",
          text: "Não foi possível gerar o pagamento",
          icon: "error",
        });
      }
    }
  }

  function formatarTempo(segundos) {
    const min = String(Math.floor(segundos / 60)).padStart(2, "0");
    const sec = String(segundos % 60).padStart(2, "0");
    return `${min}:${sec}`;
  }

  if (aprovado) {
    return (
      <div className="bg-white p-6 rounded-xl shadow-md w-[320px] flex flex-col gap-3 items-center text-center">
        <p className="text-green-700 font-semibold text-lg">
          {aprovado === "antes" ? "Curso já comprado" : "Pagamento aprovado"}
        </p>
        <p className="text-sm text-gray-600">
          {aprovado === "antes"
            ? "Este curso já está liberado para você."
            : "Redirecionando para Meu perfil..."}
        </p>
        <Link
          to="/perfil"
          className="bg-[#c49a6c] text-white px-4 py-2 rounded-md"
        >
          Ver em Meu perfil
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-xl shadow-md w-[320px] flex flex-col gap-4">
      {/* PIX */}
      <div
        onClick={() => {
          if (gerandoPix) return;
          const jaSelecionado = metodo === "pix";
          setMetodo("pix");
          // Só dispara um novo PIX se ainda não houver um QR ativo.
          if (!jaSelecionado && !pagamento?.qrCode) {
            handlePagamento("pix", curso);
          }
        }}
        className={`border rounded-md p-3 cursor-pointer ${
          metodo === "pix" ? "border-blue-500" : ""
        }`}
      >
        <div className="flex items-center gap-2">
          <input type="radio" checked={metodo === "pix"} readOnly />
          <span>Pix</span>
        </div>

        {metodo === "pix" && (
          <div className="mt-4 flex flex-col items-center gap-3">
            {gerandoPix && (
              <p className="text-gray-600 text-sm text-center">
                Gerando QR Code, aguarde...
              </p>
            )}

            {!gerandoPix && pagamento?.qrCodeImage && (
              <>
                <img
                  src={`data:image/png;base64,${pagamento.qrCodeImage}`}
                  alt="QR Code do PIX"
                />

                <div className="flex flex-col items-center gap-2">
                  <button className="bg-[#c49a6c] text-white px-4 py-2 rounded-md">
                    {limitarTexto(pagamento?.qrCode)}
                  </button>

                  <button
                    onClick={copiarPix}
                    className="text-sm text-blue-600 underline"
                  >
                    Copiar código PIX
                  </button>
                </div>

                {tempoRestante !== null && (
                  <p className="text-red-600 font-bold">
                    Expira em: {formatarTempo(tempoRestante)}
                  </p>
                )}
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
