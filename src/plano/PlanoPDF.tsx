import { Document, Font, Image, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import { NOME_COTA } from "@/motor";
import { inteiro, mesAno, nomeFaixa, percentual, reais, reaisCentavos } from "@/lib/formato";
import { formatarCelula, GRUPOS, NOME_GRUPO } from "./contrapartidas";
import type { DadosPlano, FatorPlano } from "./dados";

/**
 * Plano de patrocínio em PDF (A4 paisagem, no formato de apresentação comercial).
 * Fonte Helvetica (padrão do PDF): cobre os acentos do português; evitar símbolos
 * fora do WinAnsi, como setas e "maior ou igual".
 */

// Sem hifenização automática (quebrava "Estratégico" no cabeçalho das tabelas).
Font.registerHyphenationCallback((palavra) => [palavra]);

const VERDE = "#059669";
const VERDE_CLARO = "#d1fae5";
const ESCURO = "#171717";
const CINZA = "#525252";
const LINHA = "#e5e5e5";

const s = StyleSheet.create({
  pagina: { padding: 40, paddingBottom: 56, fontFamily: "Helvetica", fontSize: 11, color: ESCURO },
  rodape: {
    position: "absolute",
    left: 40,
    right: 40,
    bottom: 24,
    flexDirection: "row",
    justifyContent: "space-between",
    fontSize: 8,
    color: CINZA,
  },
  sobretitulo: {
    fontSize: 10,
    color: VERDE,
    fontFamily: "Helvetica-Bold",
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 6,
  },
  titulo: { fontSize: 26, fontFamily: "Helvetica-Bold", marginBottom: 16 },
  texto: { fontSize: 11, lineHeight: 1.45, color: CINZA },
  linha: { flexDirection: "row", gap: 12 },
  caixa: { flex: 1, borderWidth: 1, borderColor: LINHA, borderRadius: 6, padding: 14 },
  caixaVerde: { flex: 1, backgroundColor: VERDE, borderRadius: 6, padding: 14, color: "white" },
  rotulo: { fontSize: 8, textTransform: "uppercase", letterSpacing: 0.5, color: CINZA, marginBottom: 4 },
  numero: { fontSize: 20, fontFamily: "Helvetica-Bold" },
  negrito: { fontFamily: "Helvetica-Bold" },
  tabela: { borderTopWidth: 1, borderColor: LINHA },
  tr: { flexDirection: "row", borderBottomWidth: 1, borderColor: LINHA },
  th: { fontFamily: "Helvetica-Bold", fontSize: 9, padding: 6, backgroundColor: "#f5f5f5" },
  td: { fontSize: 9, padding: 6 },
  barra: { height: 6, backgroundColor: LINHA, borderRadius: 3, overflow: "hidden" },
});

function Rodape({ nome, versao }: { nome: string; versao: string }) {
  return (
    <View style={s.rodape} fixed>
      <Text>{nome} · Plano de patrocínio</Text>
      <Text
        render={({ pageNumber, totalPages }) => `Vale Patrocinar · metodologia ${versao} · ${pageNumber}/${totalPages}`}
      />
    </View>
  );
}

function Indicador({
  rotulo,
  valor,
  nota,
  destaque,
}: {
  rotulo: string;
  valor: string;
  nota?: string;
  destaque?: boolean;
}) {
  return (
    <View style={destaque ? s.caixaVerde : s.caixa}>
      <Text style={[s.rotulo, destaque ? { color: VERDE_CLARO } : {}]}>{rotulo}</Text>
      <Text style={s.numero}>{valor}</Text>
      {nota ? <Text style={{ fontSize: 8, marginTop: 4, color: destaque ? VERDE_CLARO : CINZA }}>{nota}</Text> : null}
    </View>
  );
}

function Barra({ fracao }: { fracao: number }) {
  return (
    <View style={s.barra}>
      <View
        style={{ width: `${Math.round(Math.min(1, Math.max(0, fracao)) * 100)}%`, height: 6, backgroundColor: VERDE }}
      />
    </View>
  );
}

function Fato({ rotulo, valor }: { rotulo: string; valor: string }) {
  if (!valor) return null;
  return (
    <View style={{ width: "50%", paddingRight: 12, marginBottom: 10 }}>
      <Text style={s.rotulo}>{rotulo}</Text>
      <Text>{valor}</Text>
    </View>
  );
}

const SEM_PESSOAS =
  "O público deste fator já está contado em outro fator do plano: aqui a marca ganha novas formas de se relacionar com as mesmas pessoas.";

function PaginaFator({ f, nome, versao }: { f: FatorPlano; nome: string; versao: string }) {
  return (
    <Page size="A4" orientation="landscape" style={s.pagina}>
      <Text style={s.sobretitulo}>Fator em destaque</Text>
      <Text style={s.titulo}>{f.titulo}</Text>
      <Text style={[s.texto, { marginBottom: 6 }]}>{f.frase}</Text>
      <Text style={[s.texto, { marginBottom: 18 }]}>
        <Text style={s.negrito}>Para a marca, serve para: </Text>
        {f.uso}
      </Text>
      <View style={[s.linha, { marginBottom: 20 }]}>
        <Indicador
          rotulo="Valor no plano"
          valor={reais(f.valor)}
          nota={`${percentual(f.participacao)} do valor justo`}
          destaque
        />
        {f.pessoas > 0 ? (
          <>
            <Indicador rotulo="Pessoas alcançadas" valor={inteiro(f.pessoas)} />
            <Indicador rotulo="Impactos" valor={inteiro(f.impactos)} />
            <Indicador rotulo="Custo por pessoa" valor={reaisCentavos(f.custoPorPessoa)} />
          </>
        ) : (
          <View style={[s.caixa, { flex: 3, justifyContent: "center" }]}>
            <Text style={s.texto}>{SEM_PESSOAS}</Text>
          </View>
        )}
      </View>
      {f.oportunidades.length > 0 && (
        <View style={{ marginBottom: 16 }}>
          <Text style={[s.negrito, { marginBottom: 8 }]}>O que a entidade entrega neste fator</Text>
          <View style={s.tabela}>
            <View style={s.tr}>
              <Text style={[s.th, { flex: 3 }]}>Entrega</Text>
              <Text style={[s.th, { flex: 1, textAlign: "right" }]}>Quantidade</Text>
              <Text style={[s.th, { flex: 1, textAlign: "right" }]}>Valor</Text>
            </View>
            {f.oportunidades.map((o) => (
              <View key={o.codigo} style={s.tr}>
                <Text style={[s.td, { flex: 3 }]}>{o.rotulo}</Text>
                <Text style={[s.td, { flex: 1, textAlign: "right" }]}>{inteiro(o.quantidade)}</Text>
                <Text style={[s.td, { flex: 1, textAlign: "right" }]}>{reais(o.valor)}</Text>
              </View>
            ))}
          </View>
        </View>
      )}
      <Text style={s.texto}>
        <Text style={s.negrito}>Exemplos de ativação: </Text>
        {f.exemplos.join("; ")}.
      </Text>
      <Rodape nome={nome} versao={versao} />
    </Page>
  );
}

export function PlanoPDF({ dados: d, data }: { dados: DadosPlano; data: string }) {
  const nome = d.perfil.nome || "Sua entidade";
  const r = d.resultado;
  const q = d.quemSomos;
  const contato = [d.perfil.responsavel, d.perfil.email, d.perfil.telefone, d.perfil.site].filter((x) => x.trim());
  return (
    <Document title={`Plano de patrocínio - ${nome}`} author={nome} creator="Vale Patrocinar" language="pt-BR">
      {/* Capa */}
      <Page size="A4" orientation="landscape" style={[s.pagina, { padding: 0 }]}>
        <View style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 18, backgroundColor: VERDE }} />
        <View style={{ flexDirection: "row", flexGrow: 1 }}>
          <View style={{ flex: 1, padding: 56, paddingLeft: 74, justifyContent: "space-between" }}>
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" }}>
              <Text style={s.sobretitulo}>Plano de patrocínio</Text>
              {d.perfil.logo ? (
                // eslint-disable-next-line jsx-a11y/alt-text -- Image do react-pdf não tem alt
                <Image src={d.perfil.logo} style={{ maxWidth: 160, maxHeight: 90, objectFit: "contain" }} />
              ) : null}
            </View>
            <View>
              <Text style={{ fontSize: 40, fontFamily: "Helvetica-Bold", marginBottom: 14 }}>{nome}</Text>
              {q.descricao ? <Text style={[s.texto, { fontSize: 14, maxWidth: 520 }]}>{q.descricao}</Text> : null}
            </View>
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end" }}>
              <View>
                <Text style={s.rotulo}>Valor justo anual</Text>
                <Text style={{ fontSize: 24, fontFamily: "Helvetica-Bold", color: VERDE }}>{reais(r.valorJusto)}</Text>
              </View>
              <Text style={{ fontSize: 10, color: CINZA }}>{data}</Text>
            </View>
          </View>
        </View>
      </Page>

      {/* Por quanto vale */}
      <Page size="A4" orientation="landscape" style={s.pagina}>
        <Text style={s.sobretitulo}>Por quanto vale</Text>
        <Text style={s.titulo}>Patrocínio pelo que a propriedade vale e entrega</Text>
        <View style={[s.linha, { marginBottom: 20 }]}>
          <Indicador rotulo="Valor justo anual" valor={reais(r.valorJusto)} nota={nomeFaixa(r.faixa)} destaque />
          <Indicador rotulo="Pessoas alcançadas" valor={inteiro(r.pessoas)} nota="contadas uma vez" />
          <Indicador rotulo="Impactos" valor={inteiro(r.impactos)} nota="todos os contatos com a marca" />
          <Indicador
            rotulo="Custo por pessoa"
            valor={r.pessoas ? reaisCentavos(r.custoPerCapita) : "-"}
            nota={`CPM ${reaisCentavos(r.cpm)}`}
          />
        </View>
        <View style={{ borderWidth: 1, borderColor: LINHA, borderRadius: 6, padding: 14, marginBottom: 20 }}>
          <Text style={[s.negrito, { marginBottom: 6 }]}>Confiabilidade das informações: {d.confiabilidade.nivel}</Text>
          <Barra fracao={d.confiabilidade.indice} />
          <Text style={[s.texto, { fontSize: 9, marginTop: 6 }]}>
            {percentual(d.confiabilidade.indice)} do valor está apoiado em números com fonte informada pela entidade.
          </Text>
        </View>
        <Text style={[s.negrito, { marginBottom: 8 }]}>De onde vem o valor</Text>
        {d.fatores.map((f) => (
          <View key={f.fator} style={{ flexDirection: "row", alignItems: "center", marginBottom: 8 }}>
            <Text style={{ width: 180 }}>{f.titulo}</Text>
            <View style={{ flex: 1, marginRight: 12 }}>
              <Barra fracao={f.participacao} />
            </View>
            <Text style={{ width: 110, textAlign: "right" }}>{reais(f.valor)}</Text>
          </View>
        ))}
        {r.bonusPD > 0 && (
          <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 8 }}>
            <Text style={{ width: 180 }}>Bônus de inovação (P&D)</Text>
            <View style={{ flex: 1, marginRight: 12 }}>
              <Barra fracao={r.valorJusto ? r.bonusPD / r.valorJusto : 0} />
            </View>
            <Text style={{ width: 110, textAlign: "right" }}>{reais(r.bonusPD)}</Text>
          </View>
        )}
        <Rodape nome={nome} versao={d.versao} />
      </Page>

      {/* Quem somos */}
      <Page size="A4" orientation="landscape" style={s.pagina}>
        <Text style={s.sobretitulo}>Quem somos</Text>
        <Text style={s.titulo}>{nome}</Text>
        {q.descricao ? <Text style={[s.texto, { fontSize: 13, marginBottom: 18 }]}>{q.descricao}</Text> : null}
        <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
          <Fato rotulo="Tipo de entidade" valor={q.propriedade} />
          <Fato rotulo="Modalidade" valor={q.modalidade} />
          <Fato rotulo="Abrangência" valor={q.abrangencia} />
          <Fato rotulo="Temporadas seguidas" valor={q.anos ? `${inteiro(q.anos)} anos` : ""} />
          <Fato rotulo="Referência em" valor={[q.referencia, q.porQue].filter(Boolean).join(": ")} />
          <Fato rotulo="Equipe" valor={q.pessoasNaEquipe ? `${inteiro(q.pessoasNaEquipe)} pessoas` : ""} />
          <Fato rotulo="Gerações do público" valor={q.geracoes.join("; ")} />
          <Fato rotulo="Renda do público" valor={q.renda.map((x) => x.split(" (")[0]).join(", ")} />
          <Fato rotulo="Valores" valor={q.valores.join(", ")} />
        </View>
        <Rodape nome={nome} versao={d.versao} />
      </Page>

      {/* Fatores em destaque */}
      <Page size="A4" orientation="landscape" style={s.pagina}>
        <Text style={s.sobretitulo}>Fatores em destaque</Text>
        <Text style={s.titulo}>O que entregamos para as marcas</Text>
        <View style={s.linha}>
          {d.fatores.map((f, i) => (
            <View key={f.fator} style={s.caixa}>
              <Text style={{ fontSize: 9, color: VERDE, fontFamily: "Helvetica-Bold", marginBottom: 4 }}>{i + 1}</Text>
              <Text style={{ fontSize: 15, fontFamily: "Helvetica-Bold", marginBottom: 8 }}>{f.titulo}</Text>
              <Text style={[s.texto, { fontSize: 10, marginBottom: 12 }]}>{f.frase}</Text>
              <Text style={s.rotulo}>Valor</Text>
              <Text style={[s.negrito, { marginBottom: 6 }]}>{reais(f.valor)}</Text>
              {f.pessoas > 0 ? (
                <>
                  <Text style={s.rotulo}>Pessoas alcançadas</Text>
                  <Text style={s.negrito}>{inteiro(f.pessoas)}</Text>
                </>
              ) : null}
            </View>
          ))}
        </View>
        <Rodape nome={nome} versao={d.versao} />
      </Page>

      {d.fatores.map((f) => (
        <PaginaFator key={f.fator} f={f} nome={nome} versao={d.versao} />
      ))}

      {/* Cotas */}
      <Page size="A4" orientation="landscape" style={s.pagina}>
        <Text style={s.sobretitulo}>Cotas de patrocínio</Text>
        <Text style={s.titulo}>Investimento anual por cota</Text>
        <View style={s.tabela}>
          <View style={s.tr}>
            <Text style={[s.th, { flex: 2 }]}>Cota</Text>
            <Text style={[s.th, { flex: 1, textAlign: "right" }]}>Marcas</Text>
            <Text style={[s.th, { flex: 2, textAlign: "right" }]}>Investimento por marca</Text>
            <Text style={[s.th, { flex: 2, textAlign: "right" }]}>Total da cota</Text>
            <Text style={[s.th, { flex: 1, textAlign: "right" }]}>% do plano</Text>
          </View>
          {d.cotas.map((c) => (
            <View key={c.cota} style={s.tr}>
              <Text style={[s.td, { flex: 2, fontFamily: "Helvetica-Bold" }]}>{NOME_COTA[c.cota]}</Text>
              <Text style={[s.td, { flex: 1, textAlign: "right" }]}>{c.marcas}</Text>
              <Text style={[s.td, { flex: 2, textAlign: "right" }]}>{reais(c.valorPorMarca ?? c.valor)}</Text>
              <Text style={[s.td, { flex: 2, textAlign: "right" }]}>{reais(c.valor)}</Text>
              <Text style={[s.td, { flex: 1, textAlign: "right" }]}>{percentual(c.percentual)}</Text>
            </View>
          ))}
        </View>
        <Text style={[s.texto, { fontSize: 9, marginTop: 12 }]}>
          A soma das cotas é o valor justo anual. As contrapartidas de cada cota estão nas próximas páginas.
        </Text>
        <Rodape nome={nome} versao={d.versao} />
      </Page>

      {/* Contrapartidas */}
      <Page size="A4" orientation="landscape" style={s.pagina}>
        <Text style={s.sobretitulo}>Contrapartidas</Text>
        <Text style={s.titulo}>O que cada cota recebe</Text>
        <View style={s.tabela}>
          <View style={s.tr} fixed>
            <Text style={[s.th, { flex: 4 }]}>Entrega</Text>
            {d.cotas.map((c) => (
              <Text key={c.cota} style={[s.th, { flex: 1.3, textAlign: "center" }]}>
                {NOME_COTA[c.cota]}
              </Text>
            ))}
          </View>
          {GRUPOS.map((g) => {
            const linhas = d.contrapartidas.filter((l) => l.grupo === g);
            if (!linhas.length) return null;
            return (
              <View key={g}>
                <View style={[s.tr, { backgroundColor: VERDE_CLARO }]} wrap={false}>
                  <Text style={[s.td, { fontFamily: "Helvetica-Bold" }]}>{NOME_GRUPO[g]}</Text>
                </View>
                {linhas.map((l) => (
                  <View key={l.id} style={s.tr} wrap={false}>
                    <Text style={[s.td, { flex: 4 }]}>
                      {l.nome}
                      {l.nota ? <Text style={{ color: CINZA }}> ({l.nota})</Text> : null}
                    </Text>
                    {d.cotas.map((c) => (
                      <Text key={c.cota} style={[s.td, { flex: 1.3, textAlign: "center" }]}>
                        {formatarCelula(l.valores[c.cota], l.unidade) || "-"}
                      </Text>
                    ))}
                  </View>
                ))}
              </View>
            );
          })}
        </View>
        <Text style={[s.texto, { fontSize: 8, marginTop: 10 }]}>
          Percentuais indicam a participação da marca no espaço; números indicam unidades. Valores sujeitos a ajuste na
          negociação.
        </Text>
        <Rodape nome={nome} versao={d.versao} />
      </Page>

      {/* Lei de incentivo */}
      {d.lei && (
        <Page size="A4" orientation="landscape" style={s.pagina}>
          <Text style={s.sobretitulo}>Lei de incentivo</Text>
          <Text style={s.titulo}>Patrocínio com dedução de imposto</Text>
          <Text style={[s.texto, { marginBottom: 16, maxWidth: 620 }]}>
            O projeto está aprovado em lei de incentivo ao esporte. A empresa pode destinar ao projeto parte do imposto
            que pagaria de qualquer forma, dentro dos limites de cada lei. O custo líquido depende do regime tributário
            da empresa e deve ser confirmado com a área fiscal dela.
          </Text>
          <View style={[s.linha, { marginBottom: 16 }]}>
            {d.lei.captacao > 0 && (
              <Indicador rotulo="Valor aprovado para captação" valor={reais(d.lei.captacao)} destaque />
            )}
          </View>
          {d.lei.leis.length > 0 && (
            <View>
              <Text style={[s.negrito, { marginBottom: 6 }]}>Leis em que o projeto está aprovado</Text>
              {d.lei.leis.map((l) => (
                <Text key={l} style={[s.texto, { marginBottom: 2 }]}>
                  - {l}
                </Text>
              ))}
            </View>
          )}
          <Rodape nome={nome} versao={d.versao} />
        </Page>
      )}

      {/* Metodologia e contato */}
      <Page size="A4" orientation="landscape" style={s.pagina}>
        <Text style={s.sobretitulo}>Como calculamos</Text>
        <Text style={s.titulo}>Metodologia Vale Patrocinar {d.versao}</Text>
        <View style={s.linha}>
          <View style={{ flex: 3, paddingRight: 24 }}>
            <Text style={[s.texto, { marginBottom: 8 }]}>
              O valor justo soma o valor de cada fator em destaque. Em cada fator, a quantidade que a entidade entrega
              (pessoas, ações, receitas) é multiplicada por um preço de referência por unidade, ajustado pelo índice de
              estrutura da entidade. A esse total soma-se o bônus de inovação (P&D), quando houver.
            </Text>
            <Text style={[s.texto, { marginBottom: 8 }]}>
              Pessoas alcançadas são contadas uma vez; impactos somam todos os contatos (visualizações, interações,
              audiências). O custo por pessoa é o valor justo dividido pelas pessoas alcançadas.
            </Text>
            <Text style={s.texto}>
              Preços de referência de {mesAno(d.dataPrecos)}. Plano emitido em {data}, válido por 12 meses. Os números
              foram informados pela entidade; a confiabilidade indica a parte do valor com fonte informada.
            </Text>
          </View>
          <View style={[s.caixa, { flex: 2 }]}>
            <Text style={s.rotulo}>Contato</Text>
            <Text style={{ fontSize: 15, fontFamily: "Helvetica-Bold", marginBottom: 8 }}>{nome}</Text>
            {contato.length ? (
              contato.map((c) => (
                <Text key={c} style={{ marginBottom: 3 }}>
                  {c}
                </Text>
              ))
            ) : (
              <Text style={s.texto}>Informe os dados de contato na tela do plano.</Text>
            )}
            {d.perfil.cnpj ? <Text style={[s.texto, { marginTop: 6, fontSize: 9 }]}>CNPJ {d.perfil.cnpj}</Text> : null}
          </View>
        </View>
        <Rodape nome={nome} versao={d.versao} />
      </Page>
    </Document>
  );
}
