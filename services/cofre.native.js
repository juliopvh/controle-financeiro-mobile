/*
  COFRE: armazenamento protegido do aparelho

  - iOS: Keychain
  - Android: SharedPreferences cifrado com a chave do Keystore

  Uma chave salva com `exigirBiometria` só pode ser lida depois que o
  sistema confirma a biometria do dono do aparelho.
*/
import * as SecureStore from "expo-secure-store";

function opcoes({ exigirBiometria = false, prompt } = {}) {
  if (!exigirBiometria) {
    return {};
  }

  return {
    requireAuthentication: true,
    authenticationPrompt: prompt || "Confirme sua identidade",
  };
}

export async function lerChave(chave, opcoesLeitura) {
  return SecureStore.getItemAsync(chave, opcoes(opcoesLeitura));
}

export async function salvarChave(chave, valor, opcoesEscrita) {
  await SecureStore.setItemAsync(chave, valor, opcoes(opcoesEscrita));
}

export async function apagarChave(chave) {
  await SecureStore.deleteItemAsync(chave);
}

// Indica se o aparelho consegue proteger uma chave com biometria.
export async function cofreSuportaBiometria() {
  try {
    return SecureStore.canUseBiometricAuthentication();
  } catch {
    return false;
  }
}
