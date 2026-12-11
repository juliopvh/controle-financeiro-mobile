/*
  BIOMETRIA (ANDROID / iOS)

  Usa a API nativa do sistema (impressao digital, Face ID ou Iris).
  Nada da biometria sai do aparelho: o app so recebe "confirmado" ou
  "nao confirmado".
*/
import * as LocalAuthentication from "expo-local-authentication";

export async function estadoBiometria() {
  try {
    const [temHardware, temCadastro] = await Promise.all([
      LocalAuthentication.hasHardwareAsync(),
      LocalAuthentication.isEnrolledAsync(),
    ]);

    return { disponivel: temHardware && temCadastro };
  } catch (erro) {
    console.error("Erro ao consultar biometria:", erro);
    return { disponivel: false };
  }
}

export async function autenticarBiometria(mensagem) {
  try {
    const resultado = await LocalAuthentication.authenticateAsync({
      promptMessage: mensagem,
      cancelLabel: "Cancelar",
      fallbackLabel: "Usar senha do aparelho",
      disableDeviceFallback: false,
    });

    return resultado.success === true;
  } catch (erro) {
    console.error("Erro na autenticacao biometrica:", erro);
    return false;
  }
}
