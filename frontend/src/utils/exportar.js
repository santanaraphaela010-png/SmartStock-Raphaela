// Exportação de tabelas para CSV (abre no Excel em português: separador ";" e BOM UTF-8).
const celula = (valor) => {
  const texto = String(valor ?? "");
  return /[";\n]/.test(texto) ? `"${texto.replace(/"/g, '""')}"` : texto;
};

export function gerarCSV(cabecalho, linhas) {
  return [cabecalho, ...linhas].map((linha) => linha.map(celula).join(";")).join("\r\n");
}

export function baixarCSV(nomeArquivo, cabecalho, linhas) {
  const blob = new Blob(["﻿" + gerarCSV(cabecalho, linhas)], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = nomeArquivo;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
