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

## Revisão proposta (aguardando decisão)

Documento completo: https://claude.ai/artifact/WPUvdYo1duv2v4RkVYyBH5. Parâmetros já disponíveis no
motor, desligados por padrão:

- `formulaPD: "proporcional"` → bônus de P&D = 72.000 × 3 × I_geral × s (hoje divide por s).
- `regra.limites` nas perguntas de engajamento → limiares por rede (medianas Rival IQ 2025).

## Referências

- Cornwell, T. B. (2020). *Sponsorship in Marketing: Effective Partnerships in Sports, Arts and Events* (2ª ed.). Routledge.
- Crompton, J. L. (2004). Conceptualization and alternate operationalizations of the measurement of sponsorship effects on sport. *Leisure Studies*, 23(3), 267–281.
- Meenaghan, T. (1991). The role of sponsorship in the marketing communications mix. *International Journal of Advertising*, 10(1), 35–47.
- IBGE (2023). Censo Demográfico 2022: média de 2,79 moradores por domicílio (3,3 em 2010).
- Rival IQ (2025). Social Media Industry Benchmark Report.
- Rosen, S. (1974). Hedonic prices and implicit markets. *Journal of Political Economy*, 82(1), 34–55.
