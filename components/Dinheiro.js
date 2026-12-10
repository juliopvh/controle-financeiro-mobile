// VALOR EM DINHEIRO
// - respeita a opcao global de esconder valores
// - sinal opcional (+ / -)
// - cor opcional (verde/vermelho) para totais
import { Text } from "react-native";

import { useAppContext } from "../contexts/AppContext";
import { formatarMoeda } from "../services/formato";
import { numerosTabulados, tipo as escalas } from "../theme/tokens";

export default function Dinheiro({
  valor = 0,
  sinal = false,
  colorir = false,
  cor,
  variante = "corpoForte",
  esconder,
  style,
  ...rest
}) {
  const { tema, esconderValores } = useAppContext();

  const numero = Number(valor) || 0;
  const ocultar = esconder ?? esconderValores;

  let texto = ocultar ? "R$ ••••" : formatarMoeda(Math.abs(numero));

  if (sinal && !ocultar) {
    texto = `${numero < 0 ? "−" : "+"} ${texto}`;
  } else if (numero < 0 && !ocultar) {
    texto = `− ${texto}`;
  }

  let corFinal = tema.text;

  if (cor) {
    corFinal = tema[cor] ?? cor;
  } else if (colorir) {
    corFinal = numero >= 0 ? tema.receita : tema.despesa;
  }

  return (
    <Text
      style={[
        escalas[variante] || escalas.corpoForte,
        numerosTabulados,
        { color: corFinal },
        style,
      ]}
      {...rest}
    >
      {texto}
    </Text>
  );
}
