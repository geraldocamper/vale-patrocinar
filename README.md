# Vale Patrocinar

Plataforma web que calcula o **valor justo do patrocínio esportivo** pelo que a propriedade entrega
(pessoas impactadas, ações, receitas e a qualidade dessa entrega), e não pelo custo dividido em cotas.

Dois públicos:

- **Detentores de direitos** (atletas, clubes, federações, confederações, projetos sociais, eventos):
  questionário de 142 perguntas → valor justo, custo por pessoa impactada, posicionamento e plano de cotas.
- **Empresas patrocinadoras**: escolhem objetivos e orçamento → ranking de propriedades aderentes.

## Estrutura

| Caminho | Conteúdo |
|---|---|
| `src/motor/` | Motor de valuation v2.0, puro e sem dependências (perguntas, tabelas e cotas em `dados/`) |
| `tests/` | Testes de regressão contra 5 planilhas reais (CBTM 2026, CBBS, CBCricket, CBFA, CBSquash) |
| `src/app/` | Páginas Next.js: início, `/detentor`, `/empresa`, `/metodologia` |
| `docs/metodologia.md` | Fórmulas, divergências entre planilhas e referências |

## Rodar

```bash
npm install
npm test        # testes do motor
npm run dev     # http://localhost:3000
```

Protótipo: as respostas ficam no navegador. A próxima fase adiciona Supabase (contas, propriedades e
histórico de valuations) e o questionário do patrocinador.
