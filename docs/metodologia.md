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

Valores de referência da v2.1 (`tests/metodologia-v2-1.test.ts`): CBTM 2026 R$ 6.097.421 (−0,9 %),
CBCricket R$ 5.809.912 (−6,8 %), CBFA R$ 623.933 (−58,6 %, respostas conflitantes de público),
CBBS R$ 892.227 (−3,9 %), CBSquash R$ 265.028 (+9,6 %).

Próximos passos: recalibração anual dos preços com fontes primárias; teste do multiplicador 3 e dos
pesos por preços hedônicos contra contratos reais; comprovação das respostas de maior peso.

## Referências

- Cornwell, T. B. (2020). *Sponsorship in Marketing: Effective Partnerships in Sports, Arts and Events* (2ª ed.). Routledge.
- Crompton, J. L. (2004). Conceptualization and alternate operationalizations of the measurement of sponsorship effects on sport. *Leisure Studies*, 23(3), 267–281.
- Meenaghan, T. (1991). The role of sponsorship in the marketing communications mix. *International Journal of Advertising*, 10(1), 35–47.
- IBGE (2023). Censo Demográfico 2022: média de 2,79 moradores por domicílio (3,3 em 2010).
- Rival IQ (2025). Social Media Industry Benchmark Report.
- Rosen, S. (1974). Hedonic prices and implicit markets. *Journal of Political Economy*, 82(1), 34–55.
