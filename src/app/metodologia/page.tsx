import type { Metadata } from "next";
import { MEDIANAS_ENGAJAMENTO, METODOLOGIA_ATUAL, MORADORES_POR_DOMICILIO } from "@/motor";
import { mesAno } from "@/lib/formato";

export const metadata: Metadata = { title: "Metodologia" };

const pct = (x: number) => `${(x * 100).toLocaleString("pt-BR", { maximumFractionDigits: 3 })}%`;

const MUDANCAS: [string, string, string, string][] = [
  [
    "Fatores do valor",
    "Soma dos sete fatores, escolhidos ou não",
    "Soma só dos fatores escolhidos como destaque (2.01.30 a 2.01.32), com opção de acrescentar outros",
    "O plano vende o que a entidade entrega de melhor. Nos cinco valuations já entregues, os únicos fatores com valor já eram os escolhidos: nenhum valor muda (02/12/2026).",
  ],
  [
    "Bônus de P&D",
    "72.000·s + 72.000·3·I ÷ s: quem oferecia menos abertura recebia mais",
    "72.000 × 3 × I_geral × s",
    "O bônus passa a crescer com a abertura para inovação, como todo item do modelo.",
  ],
  [
    "Público presente",
    "Mesma pergunta em Comunidade e em Novas Receitas, contada duas vezes",
    "Uma contagem (2.03.04); Novas Receitas usa a parte do público em eventos com venda ou ativação",
    "Cada pessoa conta uma vez; o valor comercial continua atribuído aos dois fatores.",
  ],
  [
    "Pessoas × impactos",
    "Engajamentos, visualizações e audiências somados como pessoas",
    "Pessoas alcançadas (contadas uma vez) e impactos (todos os contatos), com custo por pessoa e CPM",
    "Planejamento de mídia distingue alcance de impactos brutos (Sissors e Baron, 2010).",
  ],
  [
    "Engajamento",
    "0,5 % e 1 % por post em todas as redes",
    `Mediana de cada rede e o dobro: X ${pct(MEDIANAS_ENGAJAMENTO.x)}, Facebook ${pct(MEDIANAS_ENGAJAMENTO.facebook)}, Instagram ${pct(MEDIANAS_ENGAJAMENTO.instagram)}, TikTok ${pct(MEDIANAS_ENGAJAMENTO.tiktok)}`,
    "As medianas variam mais de 100 vezes entre redes (Rival IQ, 2025).",
  ],
  [
    "Retorno de mídia",
    "2 % do valor por equivalência publicitária (AVE)",
    "Audiência das reportagens, a R$ 0,05 por contato × 3 × I_geral",
    "AVE não mede o valor da comunicação (Princípios de Barcelona, AMEC).",
  ],
  [
    "Cotas",
    "Percentual da cota principal caía ao mudar de faixa",
    "Percentuais interpolados dentro de cada faixa",
    "O preço de nenhuma cota cai quando o valor justo sobe.",
  ],
  [
    "Ajustes de pontuação",
    "Governança 5 pts (máx. 4); sustentabilidade 1 pt para \"nenhuma solução\"; posts a R$ 1; site sem multiplicador",
    "Governança 4 pts; escala de sustentabilidade de 0 a 4; posts só como ritmo; site × 3 × I_geral",
    "Coerência com o máximo declarado e com a memória de cálculo de cada preço.",
  ],
  [
    "Qualidade dos dados",
    "Sem checagem",
    "Alertas para engajamento acima de 10 vezes a mediana, item acima de 40 % do valor e respostas incoerentes",
    "Valor justo só é justo se as entradas forem confiáveis.",
  ],
];

export default function Metodologia() {
  return (
    <article className="max-w-3xl space-y-10 leading-relaxed">
      <header className="space-y-3">
        <h1 className="text-3xl font-semibold">Metodologia</h1>
        <p className="text-lg text-neutral-600 dark:text-neutral-400">
          O valor justo de um patrocínio é o valor de mercado do que a propriedade esportiva entrega à marca, e não o custo
          da propriedade dividido em cotas. Versão em uso: {METODOLOGIA_ATUAL.versao}.
        </p>
      </header>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold">O conceito</h2>
        <p>
          Patrocínio é um investimento, em dinheiro ou em espécie, em troca do acesso ao potencial comercial associado a
          uma atividade (Meenaghan, 1991). Se a marca compra acesso, o preço deve refletir o que esse acesso entrega:
          pessoas, contatos, experiências e associação de imagem. Orçamentos baseados em custo invertem essa lógica e
          tornam propriedades diferentes incomparáveis.
        </p>
        <p>
          A literatura distingue a exposição (quantos viram) dos efeitos (o que a associação produz para a marca) e
          recomenda medir os dois (Crompton, 2004; Cornwell, 2020). O modelo segue essa separação: a parte tangível mede
          a entrega em quantidades; a parte intangível mede a qualidade da entrega e ajusta o preço.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold">Como o valor é calculado</h2>
        <ol className="list-decimal space-y-2 pl-5">
          <li>
            <strong>Entrega tangível.</strong> Pessoas, ações e receitas declaradas, cada uma com um preço de referência de
            mercado (preços de {mesAno(METODOLOGIA_ATUAL.dataPrecos)}).
          </li>
          <li>
            <strong>Qualidade intangível.</strong> 142 perguntas somam até 291 pontos em oito dimensões. O índice de cada
            dimensão é a fração dos pontos possíveis.
          </li>
          <li>
            <strong>Preço ajustado.</strong> Preço de referência × 3 × índice Geral; mais 20 % ou 50 % do preço quando o
            aporte pode vir de lei de incentivo, porque parte do investimento sai de imposto devido e não do caixa da marca.
          </li>
          <li>
            <strong>Valor por fator.</strong> Soma de quantidade × preço ajustado, multiplicada por (1 + índice do fator).
          </li>
          <li>
            <strong>Valor justo.</strong> Soma dos fatores que a entidade escolhe como destaque (até três, mais os que
            acrescentar na revisão) e do bônus de P&amp;D, distribuída em até cinco cotas conforme a faixa de valor.
          </li>
        </ol>
        <p className="text-sm text-neutral-600 dark:text-neutral-400">
          Pessoas alcançadas contam cada pessoa uma vez: sócios, público presente, visitantes, beneficiários de ações
          sociais, crianças em contraturno × {MORADORES_POR_DOMICILIO.toLocaleString("pt-BR")} (média de moradores por
          domicílio, IBGE, Censo 2022) e a maior base de seguidores entre as redes. Impactos somam todos os contatos.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold">O que mudou na v2.1</h2>
        <p>
          Revisão aprovada em 30/11/2026. Vale para novos valuations; os valuations entregues continuam na v2.0.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-neutral-500">
              <tr>
                <th className="py-1 pr-3 font-normal">Ponto</th>
                <th className="py-1 pr-3 font-normal">v2.0</th>
                <th className="py-1 pr-3 font-normal">v2.1</th>
                <th className="py-1 font-normal">Por quê</th>
              </tr>
            </thead>
            <tbody>
              {MUDANCAS.map(([ponto, antes, depois, motivo]) => (
                <tr key={ponto} className="border-t border-neutral-200 align-top dark:border-neutral-800">
                  <td className="py-2 pr-3 font-medium">{ponto}</td>
                  <td className="py-2 pr-3">{antes}</td>
                  <td className="py-2 pr-3">{depois}</td>
                  <td className="py-2">{motivo}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold">Do valor ao plano de patrocínio</h2>
        <ul className="list-disc space-y-2 pl-5">
          <li>
            <strong>Confiabilidade das informações.</strong> Parte do valor tangível apoiada em números com fonte
            informada (link ou documento): Alta a partir de 70 %, Média a partir de 40 %.
            Respostas marcadas como “não sei” e perguntas fora da ramificação escolhida não entram no valor.
          </li>
          <li>
            <strong>Contrapartidas por cota.</strong> Espaços compartilhados (backdrop, site, materiais) são divididos na
            proporção do percentual de cada cota; itens contáveis (placas, marcas no uniforme) vão um por marca, da cota
            mais alta para a mais baixa, enquanto houver estoque; capacidades (ingressos, hospitalidade, diárias) são
            repartidas na proporção da cota. Uniformes de passeio (40/33/27 %) e publiposts (6, 3, 2 e 1 por ano) seguem
            pesos fixos, convenção de organização do método. O detentor pode ajustar qualquer célula antes de baixar o
            plano.
          </li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold">Limites conhecidos e próximos passos</h2>
        <ul className="list-disc space-y-2 pl-5">
          <li>
            Os preços de referência serão recalibrados anualmente com fontes primárias (audiência de TV, investimento
            publicitário por meio, CPMs das plataformas) e corrigidos pelo IPCA.
          </li>
          <li>
            O multiplicador 3 do índice Geral e os pesos das perguntas serão testados contra contratos reais por preços
            hedônicos (Rosen, 1974), e a consistência do questionário por alfa de Cronbach (Nunnally e Bernstein, 1994),
            quando houver base de valuations suficiente.
          </li>
          <li>As respostas que mais pesam no valor passarão a exigir comprovação ou integração com as plataformas.</li>
        </ul>
      </section>

      <section className="space-y-2 text-sm">
        <h2 className="text-xl font-semibold">Referências</h2>
        <ul className="space-y-1 text-neutral-700 dark:text-neutral-300">
          <li>AMEC (2020). Barcelona Principles 3.0. International Association for the Measurement and Evaluation of Communication.</li>
          <li>Brasil. Lei nº 11.438, de 29 de dezembro de 2006 (Lei de Incentivo ao Esporte).</li>
          <li>Cornwell, T. B. (2020). Sponsorship in Marketing: Effective Partnerships in Sports, Arts and Events (2ª ed.). Routledge.</li>
          <li>Crompton, J. L. (2004). Conceptualization and alternate operationalizations of the measurement of sponsorship effects on sport. Leisure Studies, 23(3), 267–281.</li>
          <li>IBGE (2023). Censo Demográfico 2022.</li>
          <li>Meenaghan, T. (1991). The role of sponsorship in the marketing communications mix. International Journal of Advertising, 10(1), 35–47.</li>
          <li>Nunnally, J. C.; Bernstein, I. H. (1994). Psychometric Theory (3ª ed.). McGraw-Hill.</li>
          <li>Rival IQ (2025). Social Media Industry Benchmark Report.</li>
          <li>Rosen, S. (1974). Hedonic prices and implicit markets. Journal of Political Economy, 82(1), 34–55.</li>
          <li>Sissors, J. Z.; Baron, R. B. (2010). Advertising Media Planning (7ª ed.). McGraw-Hill.</li>
        </ul>
      </section>
    </article>
  );
}
