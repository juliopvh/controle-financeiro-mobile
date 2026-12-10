// GRAFICO DE ROSCA (DONUT) EM SVG
import { View } from "react-native";
import Svg, { Circle } from "react-native-svg";

import { useAppContext } from "../contexts/AppContext";

export default function GraficoRosca({
  dados = [],
  tamanho = 180,
  espessura = 20,
  children,
}) {
  const { tema } = useAppContext();

  const centro = tamanho / 2;
  const raio = (tamanho - espessura) / 2;
  const circunferencia = 2 * Math.PI * raio;

  const total = dados.reduce((soma, item) => soma + Math.max(0, item.valor), 0);
  const segmentos = total > 0 ? dados.filter((item) => item.valor > 0) : [];

  // Deslocamento acumulado de cada fatia, calculado sem mutar variaveis.
  // O -C/4 faz o grafico comecar no topo (12 horas) sem usar transform.
  const deslocamentos = segmentos.map((_, indice) => {
    const anteriores = segmentos
      .slice(0, indice)
      .reduce((soma, item) => soma + item.valor, 0);

    return -((anteriores / total) * circunferencia || 0) - circunferencia / 4;
  });

  return (
    <View style={{ width: tamanho, height: tamanho }}>
      <Svg width={tamanho} height={tamanho}>
        <Circle
          cx={centro}
          cy={centro}
          r={raio}
          stroke={tema.progressTrack}
          strokeWidth={espessura}
          fill="none"
        />

        {segmentos.map((segmento, indice) => {
          const fracao = segmento.valor / total;
          const comprimento = fracao * circunferencia;
          const vao = segmentos.length > 1 ? Math.min(3, comprimento * 0.15) : 0;
          const arco = Math.max(comprimento - vao, 0.5);

          return (
            <Circle
              key={`${segmento.rotulo}-${indice}`}
              cx={centro}
              cy={centro}
              r={raio}
              stroke={segmento.cor}
              strokeWidth={espessura}
              fill="none"
              strokeDasharray={`${arco} ${circunferencia - arco}`}
              strokeDashoffset={deslocamentos[indice]}
            />
          );
        })}
      </Svg>

      <View
        pointerEvents="none"
        style={{
          position: "absolute",
          width: tamanho,
          height: tamanho,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {children}
      </View>
    </View>
  );
}
