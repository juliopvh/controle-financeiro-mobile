// TEXTO PADRONIZADO
// variante: display | titulo | secao | corpo | corpoForte | legenda | legendaForte | micro
// cor: nome de uma cor do tema ("text", "subtitle", "accent", "receita"...) ou hex
import { Text } from "react-native";

import { useAppContext } from "../contexts/AppContext";
import { tipo as escalas } from "../theme/tokens";

export default function Texto({
  variante = "corpo",
  cor,
  style,
  children,
  ...rest
}) {
  const { tema } = useAppContext();

  let corFinal = tema.text;

  if (cor) {
    corFinal = tema[cor] ?? cor;
  }

  return (
    <Text
      style={[escalas[variante] || escalas.corpo, { color: corFinal }, style]}
      {...rest}
    >
      {children}
    </Text>
  );
}
