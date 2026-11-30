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

## Divergências entre planilhas (decisão pendente)

1. **Gatilho do bônus de lei de incentivo.** Em CBBS, CBCricket, CBFA e CBSquash a fórmula aponta
   para a resposta "É possível deduzir imposto?" (2.01.27) ou para a lei escolhida (2.01.28).
   Na CBTM 2026 aponta, por deslocamento da tabela dinâmica, para 2.01.19 (equipe multidisciplinar).
   O motor usa 2.01.27 = "Sim". Efeito na CBTM: R$ 6.078.352 (planilha) → R$ 6.155.850 (motor).
   O teste reproduz o valor da planilha aplicando o ajuste só àquele caso (`ajustesPlanilha`).
2. **Multiplicador 2,79.** As planilhas de out/2025 multiplicam 2.04.01 (crianças em contraturno)
   por 2,79 apenas na contagem de pessoas. O número coincide com a média de moradores por domicílio
   do Censo 2022 (IBGE). Parâmetro `multiplicadorPessoas`, desligado por padrão.

## Pontos a revisar (não alterados, para preservar a comparabilidade)

- O bônus de P&D divide por *s*: quanto menor a abertura para P&D, maior a segunda parcela.
  Para s = 1/15 ela é 15 vezes maior que para s = 1. Provável inversão.
- 2.04.07 vale 5 pontos, mas o máximo declarado na planilha é 4.
- Visitantes do site (R$ 0,50) e posts (R$ 1) não recebem o multiplicador 3 × I_geral.
- Os preços de referência (aba 03_idvp) misturam fontes primárias e blogs; recomenda-se calibrar
  com dados de mercado auditáveis antes de uso comercial.

## Referências

- Cornwell, T. B. (2020). *Sponsorship in Marketing: Effective Partnerships in Sports, Arts and Events* (2ª ed.). Routledge.
- Crompton, J. L. (2004). Conceptualization and alternate operationalizations of the measurement of sponsorship effects on sport. *Leisure Studies*, 23(3), 267–281.
- Meenaghan, T. (1991). The role of sponsorship in the marketing communications mix. *International Journal of Advertising*, 10(1), 35–47.
- IBGE (2023). Censo Demográfico 2022: média de moradores por domicílio.
