/*
  POLITICA DE PRIVACIDADE
  Tela publica: fica fora da protecao de sessao no layout (src/app/_layout.js),
  entao pode ser aberta mesmo sem conta. Na versao web ela responde em
  /privacidade e e a URL usada na Play Store (politica de privacidade e
  exclusao de dados).
*/
import { ScrollView, View } from "react-native";

import Cabecalho from "../../components/Cabecalho";
import Cartao from "../../components/Cartao";
import Texto from "../../components/Texto";
import { useAppContext } from "../../contexts/AppContext";
import { espaco } from "../../theme/tokens";

// TROQUE pelo e-mail real de contato antes de publicar. Ele aparece na
// politica e no campo "E-mail de contato" da listagem da Play Store.
const EMAIL_CONTATO = "seu-email-de-contato@exemplo.com";
const ULTIMA_ATUALIZACAO = "dezembro de 2026";

function Secao({ titulo, children }) {
  return (
    <Cartao>
      <Texto variante="secao" style={{ marginBottom: espaco.sm }}>
        {titulo}
      </Texto>
      {children}
    </Cartao>
  );
}

function Paragrafo({ children }) {
  return (
    <Texto variante="corpo" cor="subtitle" style={{ marginBottom: espaco.sm }}>
      {children}
    </Texto>
  );
}

function Item({ children }) {
  return (
    <Texto variante="corpo" cor="subtitle" style={{ marginBottom: espaco.xs }}>
      {"• "}
      {children}
    </Texto>
  );
}

export default function PrivacidadeScreen() {
  const { tema } = useAppContext();

  return (
    <View style={{ flex: 1, backgroundColor: tema.background }}>
      <Cabecalho
        voltar
        titulo="Política de privacidade"
        subtitulo={`Meu Dinheiro · atualizada em ${ULTIMA_ATUALIZACAO}`}
      />

      <ScrollView
        contentContainerStyle={{
          padding: espaco.xl,
          paddingBottom: espaco.xxxl,
          gap: espaco.lg,
        }}
      >
        <Cartao semBorda>
          <Texto variante="corpoForte">
            Em uma frase: o Meu Dinheiro guarda todos os seus dados apenas
            neste aparelho. Nada é enviado para servidores, não há anúncios e
            não há rastreamento.
          </Texto>
        </Cartao>

        <Secao titulo="1. Quais dados o app guarda (e onde)">
          <Paragrafo>
            Todos os dados ficam no armazenamento local do aparelho (banco
            SQLite e cofre protegido do sistema). Nunca saem daqui:
          </Paragrafo>
          <Item>
            <Texto variante="corpoForte">Conta local: </Texto>
            nome, e-mail e uma senha protegida por hash (nunca guardamos a
            senha em texto puro).
          </Item>
          <Item>
            <Texto variante="corpoForte">Lançamentos: </Texto>
            descrição, valor, tipo, categoria, data e anotações das suas
            transações.
          </Item>
          <Item>
            <Texto variante="corpoForte">Preferências: </Texto>
            tema escolhido, opção de esconder valores e orçamento mensal.
          </Item>
          <Item>
            <Texto variante="corpoForte">Biometria: </Texto>
            quando ativada, guardamos apenas uma marca no cofre seguro do
            aparelho. A leitura da digital/rosto é feita pelo sistema
            operacional — o app nunca vê nem armazena sua biometria.
          </Item>
        </Secao>

        <Secao titulo="2. O que não fazemos">
          <Item>Não coletamos, transmitimos nem vendemos dados pessoais.</Item>
          <Item>Não exibimos anúncios nem usamos rastreadores.</Item>
          <Item>
            Não pedimos permissões além da biometria, usada para desbloquear
            sua conta.
          </Item>
          <Item>
            Não temos servidores, contas em nuvem nem sincronização: se você
            desinstalar o app, os dados vão embora com ele (por isso
            recomendamos exportar um backup).
          </Item>
        </Secao>

        <Secao titulo="3. Backup dos seus dados">
          <Paragrafo>
            A exportação é feita por você, quando quiser, em Ajustes →
            Dados → Exportar transações (.json). O arquivo só sai do aparelho
            se você escolher compartilhá-lo ou enviá-lo a algum lugar. Importar
            um backup adiciona as transações dele à conta conectada.
          </Paragrafo>
        </Secao>

        <Secao titulo="4. Como excluir seus dados">
          <Paragrafo>
            <Texto variante="corpoForte">Excluir tudo agora: </Texto>
            abra Ajustes → Conta → Excluir conta e confirme. A conta, todos os
            lançamentos e o atalho biométrico são apagados do aparelho na hora,
            sem cópia em nenhum outro lugar.
          </Paragrafo>
          <Paragrafo>
            <Texto variante="corpoForte">Excluir apagando o app: </Texto>
            desinstalar o Meu Dinheiro também remove todos os dados guardados
            por ele neste aparelho.
          </Paragrafo>
          <Paragrafo>
            Como os dados existem apenas no seu aparelho, não há nada para
            excluir em servidores — e não é possível recuperá-los depois da
            exclusão. Se precisar de ajuda, escreva para {EMAIL_CONTATO}.
          </Paragrafo>
        </Secao>

        <Secao titulo="5. Crianças e adolescentes">
          <Paragrafo>
            O Meu Dinheiro não é direcionado a menores de 13 anos e não coleta
            dados de crianças.
          </Paragrafo>
        </Secao>

        <Secao titulo="6. Contato">
          <Paragrafo>
            Dúvidas sobre esta política ou sobre os seus dados:{" "}
            <Texto variante="corpoForte">{EMAIL_CONTATO}</Texto>
          </Paragrafo>
        </Secao>

        <Secao titulo="7. Mudanças nesta política">
          <Paragrafo>
            Se um dia o app passar a ter recursos que mudem esta política
            (ex.: sincronização em nuvem), esta página será atualizada e a data
            no topo mudará, e o app pedirá novo consentimento quando necessário.
          </Paragrafo>
        </Secao>
      </ScrollView>
    </View>
  );
}
