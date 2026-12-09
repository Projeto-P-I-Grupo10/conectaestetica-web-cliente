import { useSyncExternalStore } from "react";

// Sessão do usuário logado: token JWT da plataforma, id e tipo do usuário.
//
// Fica no localStorage, que vale para todas as abas do navegador. Assim o botão
// "Ver meus cursos" do e-mail, que abre uma aba nova, já encontra o usuário logado.
// A sessão termina no "Sair" ou quando o token vence (validade = JWT_VALIDITY da plataforma).
// Leia e grave a sessão só por aqui, nunca direto no localStorage/sessionStorage.

const TOKEN = "token";
const ID_USUARIO = "idUsuario";
const TIPO_USUARIO = "tipoUsuario";
const EMAIL = "email";
// Momento (ms, no relógio deste navegador) em que o token vence
const EXPIRA_EM = "sessaoExpiraEm";
const CHAVES = [TOKEN, ID_USUARIO, TIPO_USUARIO, EXPIRA_EM];
// Chaves que versões anteriores gravavam no sessionStorage
const CHAVES_ANTIGAS = ["email", "nome"];
// Maior espera aceita pelo setTimeout (~24,8 dias)
const ESPERA_MAXIMA_MS = 2 ** 31 - 1;

const ouvintes = new Set();
let timerExpiracao = null;

function lerClaims(token) {
  try {
    const parte = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(atob(parte.padEnd(parte.length + ((4 - (parte.length % 4)) % 4), "=")));
  } catch {
    return null;
  }
}

function calcularExpiracao(token) {
  const claims = lerClaims(token);
  if (typeof claims?.exp !== "number") return null;
  if (typeof claims.iat === "number") return Date.now() + (claims.exp - claims.iat) * 1000;
  return claims.exp * 1000;
}

function agendarExpiracao() {
  clearTimeout(timerExpiracao);
  timerExpiracao = null;
  const expiraEm = Number(localStorage.getItem(EXPIRA_EM));
  if (!localStorage.getItem(TOKEN) || !expiraEm) return;

  const espera = Math.min(Math.max(expiraEm - Date.now(), 0), ESPERA_MAXIMA_MS);
  timerExpiracao = setTimeout(() => {
    if (obterToken() === null) encerrarSessao();
    else agendarExpiracao();
  }, espera);
}

function notificar(avisarTelas = true) {
  agendarExpiracao();
  if (avisarTelas) ouvintes.forEach((ouvinte) => ouvinte());
}

export function salvarSessao({ token, id, tipoUsuario, email }) {
  localStorage.setItem(EMAIL, email);
  localStorage.setItem(TOKEN, token);
  localStorage.setItem(ID_USUARIO, id);
  localStorage.setItem(TIPO_USUARIO, tipoUsuario);
  const expiraEm = calcularExpiracao(token);
  if (expiraEm) localStorage.setItem(EXPIRA_EM, String(expiraEm));
  else localStorage.removeItem(EXPIRA_EM);
  notificar();
}

export function encerrarSessao({ avisarTelas = true } = {}) {
  [...CHAVES, ...CHAVES_ANTIGAS].forEach((chave) => {
    localStorage.removeItem(chave);
    sessionStorage.removeItem(chave);
  });
  notificar(avisarTelas);
}

export function obterToken() {
  const token = localStorage.getItem(TOKEN);
  if (!token) return null;
  const expiraEm = Number(localStorage.getItem(EXPIRA_EM));
  if (expiraEm && Date.now() >= expiraEm) return null;
  return token;
}

export function obterIdUsuario() {
  return obterToken() ? localStorage.getItem(ID_USUARIO) : null;
}

export function obterTipoUsuario() {
  return obterToken() ? localStorage.getItem(TIPO_USUARIO) : null;
}

export function assinarSessao(ouvinte) {
  ouvintes.add(ouvinte);
  return () => ouvintes.delete(ouvinte);
}

export function useSessaoAtiva() {
  return useSyncExternalStore(assinarSessao, obterToken);
}

export function urlDoLogin(caminhoAtual) {
  return `/login?voltarPara=${encodeURIComponent(caminhoAtual)}`;
}

export function destinoAposLogin(valor) {
  if (typeof valor !== "string" || !valor.startsWith("/") || valor.startsWith("//")) return null;
  if (/[\s\\]/.test(valor)) return null;
  if ([...valor].some((caractere) => caractere.charCodeAt(0) < 32 || caractere.charCodeAt(0) === 127)) {
    return null;
  }
  if (/^\/login(?:[/?#]|$)/i.test(valor)) return null;
  return valor;
}

export function configurarAutenticacao(instancia) {
  instancia.interceptors.request.use((config) => {
    const token = obterToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  });

  instancia.interceptors.response.use(
    (resposta) => resposta,
    (erro) => {
      const enviado = erro.config?.headers?.Authorization;
      const ehLogin = String(erro.config?.url ?? "").includes("/usuarios/login");
      const token = obterToken();
      // Só encerra se o token recusado for o da sessão atual (não um de antes de um novo login).
      if (erro.response?.status === 401 && !ehLogin && token && enviado === `Bearer ${token}`) {
        encerrarSessao();
      }
      return Promise.reject(erro);
    }
  );
}

export function prepararSessao() {
  // Sessão aberta antes desta versão ficava no sessionStorage (só valia na aba).
  const tokenAntigo = sessionStorage.getItem(TOKEN);
  const idAntigo = sessionStorage.getItem(ID_USUARIO);
  if (tokenAntigo && idAntigo && !localStorage.getItem(TOKEN)) {
    localStorage.setItem(TOKEN, tokenAntigo);
    localStorage.setItem(ID_USUARIO, idAntigo);
    localStorage.setItem(TIPO_USUARIO, sessionStorage.getItem(TIPO_USUARIO) ?? "");
    const exp = lerClaims(tokenAntigo)?.exp;
    if (typeof exp === "number") localStorage.setItem(EXPIRA_EM, String(exp * 1000));
  }
  [...CHAVES, ...CHAVES_ANTIGAS].forEach((chave) => sessionStorage.removeItem(chave));

  // Venceu com o navegador fechado
  if (localStorage.getItem(TOKEN) && obterToken() === null) {
    encerrarSessao();
  }

  window.addEventListener("storage", (evento) => {
    if (evento.storageArea !== localStorage) return;
    if (evento.key === null || (evento.key === ID_USUARIO && evento.oldValue !== evento.newValue)) {
      window.location.reload();
    } else if (CHAVES.includes(evento.key)) {
      notificar();
    }
  });

  agendarExpiracao();
}
