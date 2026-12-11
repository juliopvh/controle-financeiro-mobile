/*
  COFRE (WEB): fallback para o navegador

  O navegador nao oferece Keychain/Keystore. No web usamos o
  AsyncStorage e a biometria fica indisponivel, para o app continuar
  funcionando sem prometer uma protecao que nao existe.
*/
import AsyncStorage from "@react-native-async-storage/async-storage";

export async function lerChave(chave) {
  return AsyncStorage.getItem(chave);
}

export async function salvarChave(chave, valor) {
  await AsyncStorage.setItem(chave, valor);
}

export async function apagarChave(chave) {
  await AsyncStorage.removeItem(chave);
}

export async function cofreSuportaBiometria() {
  return false;
}
