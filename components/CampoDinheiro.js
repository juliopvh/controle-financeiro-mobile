// CAMPO DE DINHEIRO (DIGITACAO GUIADA POR CENTAVOS)
// O valor e controlado pelo componente pai; aqui apenas formatamos
// e convertemos os digitos digitados em numero.
import { TextInput, View } from "react-native";

import { useAppContext } from "../contexts/AppContext";
import { digitosParaNumero, formatarNumero } from "../services/formato";
import { espaco, fonte, raio } from "../theme/tokens";
import Texto from "./Texto";

export default function CampoDinheiro({
  valor,
  aoAlterar,
  grande = false,
  autoFoco = false,
  style,
  ...rest
}) {
  const { tema } = useAppContext();

  const numero = Number(valor) || 0;
  const texto = numero > 0 ? formatarNumero(numero) : "";

  const alterar = (novoTexto) => {
    const digitos = String(novoTexto ?? "")
      .replace(/\D/g, "")
      .slice(0, 12);

    aoAlterar?.(digitos ? digitosParaNumero(digitos) : 0);
  };

  return (
    <View
      style={[
        {
          flexDirection: "row",
          alignItems: "center",
          gap: espaco.sm,
          backgroundColor: tema.inputBackground,
          borderWidth: 1,
          borderColor: tema.border,
          borderRadius: raio.md,
          paddingHorizontal: espaco.lg,
          paddingVertical: grande ? espaco.md : espaco.sm,
        },
        style,
      ]}
    >
      <Texto
        variante={grande ? "titulo" : "corpoForte"}
        cor="subtitle"
        style={{ fontFamily: grande ? fonte.bold : fonte.semibold }}
      >
        R$
      </Texto>

      <TextInput
        value={texto}
        onChangeText={alterar}
        placeholder="0,00"
        placeholderTextColor={tema.textMuted}
        keyboardType="number-pad"
        inputMode="numeric"
        autoFocus={autoFoco}
        accessibilityLabel="Valor"
        style={{
          flex: 1,
          color: tema.text,
          fontFamily: grande ? fonte.extra : fonte.semibold,
          fontSize: grande ? 34 : 15,
          letterSpacing: grande ? -1 : 0,
          fontVariant: ["tabular-nums"],
          paddingVertical: 0,
        }}
        {...rest}
      />
    </View>
  );
}
