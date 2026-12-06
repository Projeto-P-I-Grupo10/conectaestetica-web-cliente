// Data/hora vinda da API: ISO 8601 com fuso explícito ("Z" ou "±hh:mm"),
// por exemplo "2026-12-06T03:30:00.123Z".
const ISO_COM_FUSO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2})$/;

export function instanteEmMs(valor) {
  if (typeof valor !== "string" || !ISO_COM_FUSO.test(valor)) {
    console.error("Data sem fuso horário explícito recebida da API:", valor);
    return null;
  }
  const ms = Date.parse(valor);
  return Number.isNaN(ms) ? null : ms;
}

export function segundosAte(valor) {
  const ms = instanteEmMs(valor);
  if (ms === null) return null;
  return Math.max(0, Math.floor((ms - Date.now()) / 1000));
}

const FUSO_BRASILIA = "America/Sao_Paulo";

export function dataEmBrasilia(instanteMs = Date.now()) {
  const partes = new Intl.DateTimeFormat("en-US", {
    timeZone: FUSO_BRASILIA,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date(instanteMs));
  const valor = (tipo) => partes.find((p) => p.type === tipo).value;
  return `${valor("year")}-${valor("month")}-${valor("day")}`;
}
