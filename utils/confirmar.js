// CONFIRMACAO CROSS-PLATFORM
// No nativo usa Alert; na web usa window.confirm (o Alert do react-native-web
// nao executa os botoes).
import { Alert, Platform } from "react-native";

// AVISO SIMPLES CROSS-PLATFORM
export function avisar({ titulo, mensagem }) {
  if (Platform.OS === "web") {
    if (typeof window !== "undefined") {
      window.alert(`${titulo}\n\n${mensagem}`);
    }

    return;
  }

  Alert.alert(titulo, mensagem, [{ text: "OK" }]);
}

export function confirmar({
  titulo,
  mensagem,
  textoConfirmar = "Confirmar",
  destrutivo = false,
  aoConfirmar,
}) {
  if (Platform.OS === "web") {
    const aceitou =
      typeof window !== "undefined" && window.confirm(`${titulo}\n\n${mensagem}`);

    if (aceitou) {
      aoConfirmar?.();
    }

    return;
  }

  Alert.alert(titulo, mensagem, [
    { text: "Cancelar", style: "cancel" },
    {
      text: textoConfirmar,
      style: destrutivo ? "destructive" : "default",
      onPress: () => aoConfirmar?.(),
    },
  ]);
}
