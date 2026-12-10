// FUNCOES DE FORMATACAO E DE DATA (SEM DEPENDENCIAS EXTERNAS)

const MESES = [
  "janeiro",
  "fevereiro",
  "marco",
  "abril",
  "maio",
  "junho",
  "julho",
  "agosto",
  "setembro",
  "outubro",
  "novembro",
  "dezembro",
];

const MESES_CURTOS = [
  "jan",
  "fev",
  "mar",
  "abr",
  "mai",
  "jun",
  "jul",
  "ago",
  "set",
  "out",
  "nov",
  "dez",
];

export const NOMES_MESES = MESES;

// "julho de 2026" com a primeira letra maiuscula
export function capitalizar(texto) {
  const valor = String(texto ?? "");

  return valor ? valor.charAt(0).toUpperCase() + valor.slice(1) : "";
}

// "julho de 2026"
export function formatarMesAno(data) {
  const d = paraData(data);

  if (!d) {
    return "";
  }

  return `${MESES[d.getMonth()]} de ${d.getFullYear()}`;
}

// "julho"
export function formatarMes(data) {
  const d = paraData(data);

  return d ? MESES[d.getMonth()] : "";
}

// "jul"
export function formatarMesCurto(data) {
  const d = paraData(data);

  return d ? MESES_CURTOS[d.getMonth()] : "";
}

// "jul/26"
export function formatarMesAnoCurto(data) {
  const d = paraData(data);

  if (!d) {
    return "";
  }

  return `${MESES_CURTOS[d.getMonth()]}/${String(d.getFullYear()).slice(2)}`;
}

// "R$ 1.234,56" (ou "-R$ 1.234,56")
export function formatarMoeda(valor) {
  const numero = Number(valor) || 0;

  const negativo = numero < 0;

  const [inteiro, decimal] = Math.abs(numero).toFixed(2).split(".");

  const inteiroFormatado = inteiro.replace(/\B(?=(\d{3})+(?!\d))/g, ".");

  return `${negativo ? "-" : ""}R$ ${inteiroFormatado},${decimal}`;
}

// Valor sem o prefixo "R$": "1.234,56"
export function formatarNumero(valor) {
  return formatarMoeda(valor).replace("-R$ ", "").replace("R$ ", "");
}

// "1.234,56" digitado -> 1234.56
export function parseValor(texto) {
  const limpo = String(texto ?? "").trim();

  if (!limpo) {
    return NaN;
  }

  if (limpo.includes(",")) {
    return Number(limpo.replace(/\./g, "").replace(",", "."));
  }

  return Number(limpo);
}

// Extrai o numero de um texto com digitos (usado no campo de dinheiro)
export function digitosParaNumero(digitos) {
  const apenasDigitos = String(digitos ?? "").replace(/\D/g, "");

  return apenasDigitos ? Number(apenasDigitos) / 100 : 0;
}

// Data curta: "10/07/2026"
export function formatarData(iso) {
  const data = paraData(iso);

  if (!data) {
    return "";
  }

  const dia = String(data.getDate()).padStart(2, "0");
  const mes = String(data.getMonth() + 1).padStart(2, "0");
  const ano = data.getFullYear();

  return `${dia}/${mes}/${ano}`;
}

// "10 jul"
export function formatarDataCurta(iso) {
  const data = paraData(iso);

  if (!data) {
    return "";
  }

  return `${String(data.getDate()).padStart(2, "0")} ${MESES_CURTOS[data.getMonth()]}`;
}

// "10 de julho" ou "10 de julho de 2025" quando nao for o ano atual
export function formatarDataLonga(iso) {
  const data = paraData(iso);

  if (!data) {
    return "";
  }

  const mesmoAno = data.getFullYear() === new Date().getFullYear();

  return `${data.getDate()} de ${MESES[data.getMonth()]}${
    mesmoAno ? "" : ` de ${data.getFullYear()}`
  }`;
}

// Cabecalho de grupo na lista: "Hoje", "Ontem" ou "10 de julho"
export function formatarCabecalhoDia(iso) {
  const data = paraData(iso);

  if (!data) {
    return "";
  }

  const hoje = new Date();
  const diferenca = Math.round(
    (inicioDoDia(hoje).getTime() - inicioDoDia(data).getTime()) / 86400000,
  );

  if (diferenca === 0) {
    return "Hoje";
  }

  if (diferenca === 1) {
    return "Ontem";
  }

  return formatarDataLonga(data);
}

// Chave para agrupar por dia: "2026-07-10"
export function chaveDia(iso) {
  const data = paraData(iso);

  if (!data) {
    return "";
  }

  const mes = String(data.getMonth() + 1).padStart(2, "0");
  const dia = String(data.getDate()).padStart(2, "0");

  return `${data.getFullYear()}-${mes}-${dia}`;
}

// Aplica mascara DD/MM/AAAA enquanto o usuario digita
export function mascararData(texto) {
  const digitos = String(texto ?? "")
    .replace(/\D/g, "")
    .slice(0, 8);

  if (digitos.length <= 2) {
    return digitos;
  }

  if (digitos.length <= 4) {
    return `${digitos.slice(0, 2)}/${digitos.slice(2)}`;
  }

  return `${digitos.slice(0, 2)}/${digitos.slice(2, 4)}/${digitos.slice(4)}`;
}

// "10/07/2026" -> Date (ou null)
export function parseData(texto) {
  const digitos = String(texto ?? "").replace(/\D/g, "");

  if (digitos.length !== 8) {
    return null;
  }

  const dia = Number(digitos.slice(0, 2));
  const mes = Number(digitos.slice(2, 4));
  const ano = Number(digitos.slice(4));

  const data = new Date(ano, mes - 1, dia, 12, 0, 0);

  if (
    data.getFullYear() !== ano ||
    data.getMonth() !== mes - 1 ||
    data.getDate() !== dia
  ) {
    return null;
  }

  return data;
}

// Converte qualquer entrada em Date valida (ou null)
export function paraData(valor) {
  if (!valor) {
    return null;
  }

  if (valor instanceof Date) {
    return Number.isNaN(valor.getTime()) ? null : valor;
  }

  const data = new Date(valor);

  return Number.isNaN(data.getTime()) ? null : data;
}

export function inicioDoDia(data) {
  const d = paraData(data) || new Date();

  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

// Primeiro dia do mes, ao meio-dia (evita problemas de fuso)
export function inicioDoMes(data) {
  const d = paraData(data) || new Date();

  return new Date(d.getFullYear(), d.getMonth(), 1, 12, 0, 0);
}

export function somarMeses(data, quantidade) {
  const d = paraData(data) || new Date();

  return new Date(d.getFullYear(), d.getMonth() + quantidade, 1, 12, 0, 0);
}

// Intervalo ISO [inicio, fim) para consultas no SQLite
export function intervaloDoMes(data) {
  const d = paraData(data) || new Date();
  const inicio = new Date(d.getFullYear(), d.getMonth(), 1, 0, 0, 0, 0);
  const fim = new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59, 999);

  return { inicio: inicio.toISOString(), fim: fim.toISOString() };
}

export function ehMesAtual(data) {
  const d = paraData(data);
  const hoje = new Date();

  return (
    !!d && d.getFullYear() === hoje.getFullYear() && d.getMonth() === hoje.getMonth()
  );
}

// Quantidade de dias no mes
export function diasNoMes(ano, mes) {
  return new Date(ano, mes + 1, 0).getDate();
}
