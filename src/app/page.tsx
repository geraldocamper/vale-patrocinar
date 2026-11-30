import Link from "next/link";

export default function Inicio() {
  return (
    <div className="space-y-16">
      <section className="space-y-5">
        <h1 className="max-w-3xl text-4xl font-semibold leading-tight sm:text-5xl">
          Patrocínio pelo que a propriedade <span className="text-emerald-600">entrega</span>, não pelo que ela custa.
        </h1>
        <p className="max-w-2xl text-lg text-neutral-600 dark:text-neutral-400">
          O Vale Patrocinar calcula o valor justo de uma propriedade esportiva a partir das pessoas que ela alcança, das
          ações que realiza e da qualidade dessa entrega. As marcas investem na proporção do retorno.
        </p>
      </section>

      <section className="grid gap-6 md:grid-cols-2">
        <Cartao
          href="/detentor"
          titulo="Sou detentor de direitos"
          texto="Atleta, clube, federação, confederação, projeto social ou evento. Responda ao questionário e receba o valor justo, o custo por pessoa impactada e um plano de cotas."
          acao="Calcular meu valuation"
        />
        <Cartao
          href="/empresa"
          titulo="Sou empresa patrocinadora"
          texto="Informe seus objetivos estratégicos e o orçamento. Veja as propriedades que mais entregam naquilo que importa para a sua marca."
          acao="Encontrar propriedades"
        />
      </section>

      <section className="grid gap-8 sm:grid-cols-3">
        <Passo n={1} titulo="Tangível">
          Pessoas impactadas, ações e receitas, cada uma com um preço de referência de mercado.
        </Passo>
        <Passo n={2} titulo="Intangível">
          142 perguntas medem a qualidade da entrega em sete fatores, de visibilidade a ESG.
        </Passo>
        <Passo n={3} titulo="Valor justo">
          O tangível é ajustado pelos índices de intangível e distribuído em cotas por faixa de valor.
        </Passo>
      </section>

      <p className="text-sm text-neutral-500">
        Entenda <Link href="/metodologia" className="underline">a metodologia e suas fontes</Link>. Quer ver um resultado
        pronto?{" "}
        <Link href="/casos" className="underline">
          Veja os casos de confederações brasileiras
        </Link>
        .
      </p>
    </div>
  );
}

function Cartao({ href, titulo, texto, acao }: { href: string; titulo: string; texto: string; acao: string }) {
  return (
    <Link
      href={href}
      className="group flex flex-col gap-3 rounded-2xl border border-neutral-200 p-6 transition hover:border-emerald-600 dark:border-neutral-800"
    >
      <h2 className="text-xl font-semibold">{titulo}</h2>
      <p className="flex-1 text-neutral-600 dark:text-neutral-400">{texto}</p>
      <span className="font-medium text-emerald-600 group-hover:underline">{acao} →</span>
    </Link>
  );
}

function Passo({ n, titulo, children }: { n: number; titulo: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="text-sm font-mono text-emerald-600">0{n}</div>
      <h3 className="mt-1 font-semibold">{titulo}</h3>
      <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">{children}</p>
    </div>
  );
}
