import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import AsyncStorage from "@react-native-async-storage/async-storage";
import { useColorScheme } from "react-native";

import { colors, LISTA_TEMAS, NOMES_TEMAS } from "../colors";
import { inicioDoMes, ehMesAtual, somarMeses } from "../services/formato";
import { espaco, raio, tipo } from "../theme/tokens";

// CHAVES PERSISTIDAS NO DISPOSITIVO
const CHAVE_TEMA = "tema";
const CHAVE_ESCONDER = "esconderValores";
const CHAVE_ORCAMENTO = "orcamento";

// TEMAS DISPONIVEIS NO APP
export const TEMAS = LISTA_TEMAS;

export { NOMES_TEMAS };

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const esquemaSistema = useColorScheme();

  // TEMA ESCOLHIDO ("sistema" segue o aparelho)
  const [temaAtual, setTemaAtual] = useState("sistema");

  // PRIVACIDADE: ESCONDER VALORES
  const [esconderValores, setEsconderValores] = useState(false);

  // MES VISUALIZADO (sempre o dia 1, ao meio-dia)
  const [mes, setMes] = useState(() => inicioDoMes(new Date()));

  // ORCAMENTO MENSAL DE DESPESAS (opcional)
  const [orcamento, setOrcamento] = useState(0);

  // NOME DO USUARIO (mantido para compatibilidade)
  const [nomeUsuario, setNomeUsuario] = useState("");

  // CARREGA AS PREFERENCIAS SALVAS
  useEffect(() => {
    const carregarPreferencias = async () => {
      try {
        const valores = await AsyncStorage.multiGet([
          CHAVE_TEMA,
          CHAVE_ESCONDER,
          CHAVE_ORCAMENTO,
        ]);

        const mapa = Object.fromEntries(valores);
        const temaSalvo = mapa[CHAVE_TEMA];

        if (temaSalvo && TEMAS.includes(temaSalvo)) {
          setTemaAtual(temaSalvo);
        }

        if (mapa[CHAVE_ESCONDER] === "true") {
          setEsconderValores(true);
        }

        const orcamentoSalvo = Number(mapa[CHAVE_ORCAMENTO]);

        if (Number.isFinite(orcamentoSalvo) && orcamentoSalvo > 0) {
          setOrcamento(orcamentoSalvo);
        }
      } catch (erro) {
        console.error("Erro ao carregar preferencias:", erro);
      }
    };

    carregarPreferencias();
  }, []);

  // TEMA RESOLVIDO: "sistema" usa a preferencia do aparelho
  const temaResolvido =
    temaAtual === "sistema"
      ? esquemaSistema === "dark"
        ? "dark"
        : "light"
      : temaAtual;

  const tema = useMemo(
    () => ({
      ...colors[temaResolvido],
      nome: temaResolvido,
      tipo,
      espaco,
      raio,
    }),
    [temaResolvido],
  );

  const definirTema = useCallback((novoTema) => {
    if (!TEMAS.includes(novoTema)) {
      return;
    }

    setTemaAtual(novoTema);
    AsyncStorage.setItem(CHAVE_TEMA, novoTema).catch((erro) =>
      console.error("Erro ao salvar o tema:", erro),
    );
  }, []);

  // MANTIDO: alterna para a proxima opcao (usado em versoes anteriores)
  const trocarTema = useCallback(() => {
    const indice = TEMAS.indexOf(temaAtual);
    const proximo = TEMAS[(indice + 1) % TEMAS.length];

    definirTema(proximo);
  }, [temaAtual, definirTema]);

  const alternarValores = useCallback(() => {
    setEsconderValores((atual) => {
      const proximo = !atual;

      AsyncStorage.setItem(CHAVE_ESCONDER, String(proximo)).catch((erro) =>
        console.error("Erro ao salvar a preferencia de valores:", erro),
      );

      return proximo;
    });
  }, []);

  const definirOrcamento = useCallback((valor) => {
    const numero = Number(valor) || 0;

    setOrcamento(numero);
    AsyncStorage.setItem(CHAVE_ORCAMENTO, String(numero)).catch((erro) =>
      console.error("Erro ao salvar o orcamento:", erro),
    );
  }, []);

  const mudarMes = useCallback((quantidade) => {
    setMes((atual) => somarMeses(atual, quantidade));
  }, []);

  const definirMes = useCallback((data) => {
    setMes(inicioDoMes(data));
  }, []);

  const irParaMesAtual = useCallback(() => {
    setMes(inicioDoMes(new Date()));
  }, []);

  const mesAtual = ehMesAtual(mes);

  const valor = useMemo(
    () => ({
      temaAtual,
      temaResolvido,
      tema,
      definirTema,
      trocarTema,
      proximoTema: TEMAS[(TEMAS.indexOf(temaAtual) + 1) % TEMAS.length],
      esconderValores,
      alternarValores,
      mes,
      mesAtual,
      definirMes,
      mudarMes,
      irParaMesAtual,
      orcamento,
      definirOrcamento,
      nomeUsuario,
      setNomeUsuario,
    }),
    [
      temaAtual,
      temaResolvido,
      tema,
      definirTema,
      trocarTema,
      esconderValores,
      alternarValores,
      mes,
      mesAtual,
      definirMes,
      mudarMes,
      irParaMesAtual,
      orcamento,
      definirOrcamento,
      nomeUsuario,
    ],
  );

  return <AppContext.Provider value={valor}>{children}</AppContext.Provider>;
}

export function useAppContext() {
  const contexto = useContext(AppContext);

  if (!contexto) {
    throw new Error("useAppContext precisa estar dentro de AppProvider");
  }

  return contexto;
}
