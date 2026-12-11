/*
  BACKUP (ANDROID/IOS): escolha e leitura do arquivo .json exportado.

  O expo-document-picker copia o arquivo escolhido para o cache do app;
  o expo-file-system le o texto dessa copia. A validacao do conteudo fica
  em backupFormato. A versao web fica em backup.web.js.
*/
import * as DocumentPicker from "expo-document-picker";
import { File } from "expo-file-system";

import { extrairTransacoes } from "./backupFormato";

// Devolve null quando a pessoa cancela a escolha do arquivo.
export async function escolherBackup() {
  const resultado = await DocumentPicker.getDocumentAsync({
    type: "*/*",
    copyToCacheDirectory: true,
    multiple: false,
  });

  if (resultado.canceled || !resultado.assets?.length) {
    return null;
  }

  const arquivo = resultado.assets[0];
  const texto = await new File(arquivo.uri).text();

  return {
    nome: arquivo.name,
    ...extrairTransacoes(texto),
  };
}
