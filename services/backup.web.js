/*
  BACKUP (WEB): escolha e leitura do arquivo .json exportado pelo app.
  No navegador o DocumentPicker entrega um File nativo, que ja sabe ler
  o proprio conteudo.
*/
import * as DocumentPicker from "expo-document-picker";

import { extrairTransacoes } from "./backupFormato";

export async function escolherBackup() {
  const resultado = await DocumentPicker.getDocumentAsync({
    type: "*/*",
    multiple: false,
  });

  if (resultado.canceled || !resultado.assets?.length) {
    return null;
  }

  const arquivo = resultado.assets[0];

  if (!arquivo.file || typeof arquivo.file.text !== "function") {
    throw new Error("BACKUP_INVALIDO");
  }

  return {
    nome: arquivo.name,
    ...extrairTransacoes(await arquivo.file.text()),
  };
}
