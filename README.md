# Vale Patrocinar

Plataforma web que calcula o **valor justo do patrocínio esportivo** pelo que a propriedade entrega
(pessoas impactadas, ações, receitas e a qualidade dessa entrega), e não pelo custo dividido em cotas.

Dois públicos:

- **Detentores de direitos** (atletas, clubes, federações, confederações, projetos sociais, eventos):
  jornada guiada, uma pergunta por tela, ramificada pelos fatores que a entidade escolhe → valor justo,
  custo por pessoa alcançada e plano de patrocínio com cotas e contrapartidas, em PDF.
- **Empresas patrocinadoras**: escolhem objetivos e orçamento → ranking de propriedades aderentes.

## Estrutura

| Caminho | Conteúdo |
|---|---|
| `src/motor/` | Motor de valuation (v2.0 para os entregues, v2.1 para novos), puro e sem dependências |
| `src/jornada/` | Telas, ramificação, textos em linguagem simples e rascunho no navegador |
| `src/plano/` | Dados do plano, rateio de contrapartidas por cota e PDF (`@react-pdf/renderer`) |
| `tests/` | Testes de regressão contra 5 planilhas reais (CBTM 2026, CBBS, CBCricket, CBFA, CBSquash) |
| `src/app/` | Páginas: início, `/detentor` (jornada), `/detentor/plano`, `/detentor/avancado` (todas as perguntas), `/empresa`, `/metodologia` |
| `docs/metodologia.md` | Fórmulas, divergências entre planilhas e referências |

## Rodar

```bash
npm install
npm test        # testes do motor
npm run dev     # http://localhost:3000
```

Protótipo: as respostas ficam no navegador. A próxima fase adiciona Supabase (contas, propriedades e
histórico de valuations) e o questionário do patrocinador.
