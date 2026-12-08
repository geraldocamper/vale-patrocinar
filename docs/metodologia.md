# Metodologia de valuation v2.0 (motor da plataforma)

Fonte: planilhas "Vale Patrocinar 2.0 – Detentor de Direitos Esportivos" (jul e out/2025),
"Valuation – CBTM 2026" e BD_VP.xlsx (abas 02_lista, 03_idvp, 06_score_modalidades).
Implementação: `src/motor/`. Testes de regressão: `tests/` (5 planilhas reais, tolerância de R$ 1 por fator).

## Fórmulas

| Etapa | Fórmula |
|---|---|
| Índice de intangível da categoria *c* | I_c = pontos obtidos ÷ pontos máximos (máximo total 291; Geral 131) |
| Preço unitário ajustado | ID_aj = base × (3 × I_geral, quando aplicável) + gatilho_lei × %bônus × base |
| Valor do fator *f* | V_f = Σ (quantidade × ID_aj) × (1 + I_f), só itens tangíveis em pessoas, ações ou R$ |
| Bônus de P&D | s = pontos de 2.01.16–19 ÷ 15; Bônus = 72.000 × s + 72.000 × 3 × I_geral ÷ s (0 se s = 0) |
| Valor justo | Σ V_f + bônus de P&D |
| Custo por pessoa impactada | valor justo ÷ Σ pessoas |
| Cotas | 13 faixas (E a A+++); a primeira faixa com valor < limite define % e nº de marcas por cota |

%bônus = 20 % (ingressos, público, sócios, transmissão em streaming) ou 50 % (ESG, TV aberta e fechada).

## Decisões de 30/11/2026

1. **Bônus de lei de incentivo** acionado por 2.01.27 = "Sim". A planilha CBTM 2026 apontava,
   por erro material, para 2.01.19. Valor corrigido da CBTM: R$ 6.155.850 (planilha: R$ 6.078.352).
   O teste de regressão reproduz a planilha com `ajustesPlanilha` e verifica o valor corrigido à parte.
2. **Fator 2,79** (moradores por domicílio, IBGE, Censo 2022) aplicado às crianças em contraturno
   (2.04.01) na contagem de pessoas, como alcance indireto. Constante `MORADORES_POR_DOMICILIO`;
   atualizar a cada Censo.

## Metodologia v2.1 (aprovada em 30/11/2026)

Vale para novos valuations (`METODOLOGIA_ATUAL`, `src/motor/metodologia-v2-1.ts`). Os valuations
entregues seguem na v2.0, e o sistema mostra o valor entregue mais o recálculo pela v2.1.
Revisão completa: https://claude.ai/artifact/WPUvdYo1duv2v4RkVYyBH5

| Ponto | v2.1 |
|---|---|
| Bônus de P&D | 72.000 × 3 × I_geral × s (`formulaPD: "proporcional"`) |
| Público presente | 2.03.04 conta as pessoas; 2.05.07 vira "desse público, quantos em eventos com venda ou ativação", limitado a 2.03.04 e não recontado (`subconjuntoDe`) |
| Pessoas × impactos | `alcance`: pessoas contadas uma vez (seguidores: a maior base); impactos = todos os contatos; custo por pessoa e CPM |
| Engajamento | limiares por rede = mediana e 2 × mediana (Rival IQ 2025): X 0,015 %, Facebook 0,046 %, Instagram 0,36 %, TikTok 1,73 % |
| Retorno de mídia (AVE) | 2.08.17 inativa; nova 2.08.20 (audiência das reportagens, R$ 0,05 × 3 × I_geral) |
| Cotas | percentuais interpolados dentro da faixa (`cotasContinuas`) |
| Pontuação | 2.04.07 = 4 pts; 2.04.08/09 escala 1–4 → 0–4 pts; posts sem valor; site × 3 × I_geral |
| Qualidade dos dados | alertas: engajamento > 10 × mediana, item > 40 % do valor, Sim/Não incoerente com quantidade, parte maior que o todo |
| Preços | `correcaoPrecos` (IPCA acumulado desde `dataPrecos` = 2025-07), hoje 1 |

### Decisões de 02/12/2026 (v2.1)

1. **Valor = fatores escolhidos.** `apenasFatoresEscolhidos`: o valuation soma só os fatores marcados
   em 2.01.30–32 e os acrescentados na revisão (`extra.fatoresAdicionais`); P&D e Novos Mercados não
   são fatores valorados; sem escolha, todos contam. Nos 5 casos entregues, os únicos fatores com valor
   já eram os escolhidos: nenhum valor muda.
2. **Jornada guiada.** Perguntas dependentes só aparecem quando a resposta anterior abre o caminho
   (`CONDICAO` em `src/jornada/telas.ts`); respostas escondidas e marcadas como "não sei" ficam fora
   do cálculo (`respostasEfetivas`).
3. **Coerência Sim/Não × quantidade** estendida a sócios (2.03.01/02), visitas (2.03.11/12),
   hospitalidade, camarotes e eventos corporativos. Em 3 dos 5 casos entregues, 2.03.01 = "Não" com
   sócios informados em 2.03.02 (CBCricket 1.200, CBFA 4.300, CBSquash 500): a pergunta foi lida como
   "sócio-torcedor"; a jornada a reescreve como "qualquer forma de filiação com cadastro".
4. **Confiabilidade** (`src/jornada/confiabilidade.ts`): parte do valor tangível com fonte informada;
   Alta ≥ 70 %, Média ≥ 40 % (aprovadas em 04/12/2026).
5. **Contrapartidas por cota** (`src/plano/contrapartidas.ts`), regras extraídas dos planos de
   referência e verificadas em `tests/contrapartidas.test.ts`: espaço = % da cota renormalizado entre
   as cotas que recebem o item; contáveis = 1 por marca, da cota mais alta para a mais baixa;
   capacidades = total × % renormalizado; uniforme de passeio 40/33/27 e publiposts 6/3/2/1 fixos
   (convenção de organização adotada por Geraldo, sem fonte externa; confirmado em 04/12/2026).

Valores de referência da v2.1 (`tests/metodologia-v2-1.test.ts`): CBTM 2026 R$ 6.097.421 (−0,9 %),
CBCricket R$ 5.809.912 (−6,8 %), CBFA R$ 623.933 (−58,6 %, respostas conflitantes de público),
CBBS R$ 892.227 (−3,9 %), CBSquash R$ 265.028 (+9,6 %).

Próximos passos: recalibração anual dos preços com fontes primárias; teste do multiplicador 3 e dos
pesos por preços hedônicos contra contratos reais; comprovação das respostas de maior peso.

### Decisões de 07/12/2026: tamanhos de mercado e lado da empresa (aprovadas em 08/12/2026)

1. **Tamanhos de mercado** (`src/lib/mercados.ts`). Cortes do autor, registrados como comentários
   na lista "Abrangência" do questionário de 02/05/2023: Mercados Menores até 250 mil habitantes;
   Médios de 250 mil a 900 mil; Grandes acima de 900 mil ou região metropolitana de metrópole;
   Estadual = vários mercados locais de um estado; Regional = mais de um estado (até 5); Nacional =
   mais de 5 estados de regiões diferentes; Internacional Restrito 2 a 4 países, Regional 5 a 74,
   Amplo 75 ou mais; Global = todos os continentes (o comentário estava vazio; definição aprovada em 08/12/2026).
   IBGE, Censo 2022: 5.454 municípios até 250 mil (58,1 % da população), 100 entre 250 mil e 900 mil
   (21,5 %), 16 acima de 900 mil (20,4 %), dos quais 13 são o centro de uma das 15 metrópoles do
   REGIC 2018; as 15 metrópoles são as 15 praças de audiência de TV da tabela de transmissão.
   Alternativa da literatura urbana: cidades médias de 100 mil a 500 mil (Ipea, Motta e Da Mata, 2009).
2. **Lado da empresa** (`src/empresa/`). Questionário de patrocinador de 2023 (blocos 1.1 a 1.11),
   com a mesma régua de abrangência do detentor para onde a marca atua e onde quer chegar (substitui
   Municipal/Microrregião/Mesorregião; o IBGE trocou meso e microrregiões por regiões geográficas
   intermediárias e imediatas em 2017).
   - Mapa estratégico: coordenadas da aba "Desenho Macro"; marca = média dos fatores (Itaú: 3,875; 6,075).
   - Aderência, na lógica Unimed 2015: estratégia (fatores da marca entregues, pesos ROC pela ordem;
     Barron e Barrett, 1996), valores (atributos em comum), público (gerações e renda desejadas) e
     território (10 no mesmo nível; −2,5 por nível abaixo; −1 por nível acima, mínimo 5).
     Adequação = (2E + V + P + T) ÷ 5 − 0,5 × resistência; Aceitação = média de histórico, costume e
     desejo dos públicos (Sim 1, Em parte 0,5, Não 0) × 10 − resistência. Quadrantes com corte em 5:
     Focar investimentos, Rever estratégia, Repensar, Não investir. Sem dado, o componente sai da média.
   - Investimentos cruzados (`src/empresa/cruzados.ts`): ativos da empresa × públicos do patrocinado,
     em ordem de relevância para os fatores da marca; modelo do slide "Empreendedor Feito de Futuro"
     (Itaú, 2024) e valor compartilhado (Porter e Kramer, 2011).
     Desde 08/12, também pelo porte do mercado onde a empresa atua (local = níveis 1 a 3; estadual ou
     regional = 4 e 5; nacional ou mais = 6 a 10): ideias que pedem escala (cartão com a marca do
     patrocinado, produto licenciado, rede de clubes, tecnologia própria) saem da lista principal de
     empresas locais; o programa em mídia local sai da de empresas nacionais. 48 ideias, em revisão pelo
     autor na planilha de validação.
   - Aprovados pelo autor em 08/12/2026: pesos ROC pela ordem dos fatores, regra de território,
     aceitação por 4 perguntas Sim/Em parte/Não (uma única empresa, no lugar das respostas de 80
     singulares da Unimed), corte 5 dos quadrantes, régua única de 10 níveis nos dois lados e
     Global = todos os continentes.

## Referências

- Barron, F. H.; Barrett, B. E. (1996). Decision quality using ranked attribute weights. *Management Science*, 42(11), 1515–1523.
- Carrillat, F. A.; d'Astous, A.; Davoine, V. (2013). The sponsor-event geographical match as a dimension of event-sponsor fit. *Australasian Marketing Journal*, 21(4), 264–270.
- Cornwell, T. B. (2020). *Sponsorship in Marketing: Effective Partnerships in Sports, Arts and Events* (2ª ed.). Routledge.
- Crompton, J. L. (2004). Conceptualization and alternate operationalizations of the measurement of sponsorship effects on sport. *Leisure Studies*, 23(3), 267–281.
- Meenaghan, T. (1991). The role of sponsorship in the marketing communications mix. *International Journal of Advertising*, 10(1), 35–47.
- IBGE (2023). Censo Demográfico 2022: média de 2,79 moradores por domicílio (3,3 em 2010).
- IBGE (2020). *Regiões de Influência das Cidades 2018*.
- Motta, D.; Da Mata, D. (2009). A importância da cidade média. Ipea, *Desafios do Desenvolvimento*, 47.
- Olson, E. L.; Thjømøe, H. M. (2011). Explaining and articulating the fit construct in sponsorship. *Journal of Advertising*, 40(1), 57–70.
- Porter, M. E.; Kramer, M. R. (2011). Creating shared value. *Harvard Business Review*, 89(1/2), 62–77.
- Rival IQ (2025). Social Media Industry Benchmark Report.
- Rosen, S. (1974). Hedonic prices and implicit markets. *Journal of Political Economy*, 82(1), 34–55.
