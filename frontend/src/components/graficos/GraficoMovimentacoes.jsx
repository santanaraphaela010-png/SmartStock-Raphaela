import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { numero } from "../../utils/formatadores";
import { useCoresTema } from "../../hooks/useCoresTema";
import { useMovimentoReduzido } from "../../hooks/useMovimentoReduzido";

const SERIES = [
  { chave: "entradas", rotulo: "Entradas", cor: "var(--serie-1)", token: "serie-1" },
  { chave: "saidas", rotulo: "Saídas", cor: "var(--serie-2)", token: "serie-2" },
];

function Dica({ active, payload, ocultas }) {
  if (!active || !payload?.length) return null;
  const linha = payload[0].payload;
  return (
    <div className="tooltip-grafico">
      <b>{linha.mesAno}</b>
      {SERIES.filter((s) => !ocultas[s.chave]).map((s) => (
        <div key={s.chave}>
          <i style={{ background: s.cor }} />
          {s.rotulo}: {numero(linha[s.chave])} un.
        </div>
      ))}
      {!ocultas.entradas && !ocultas.saidas && (
        <div className="tooltip-saldo">
          Saldo do mês: {linha.entradas - linha.saidas >= 0 ? "+" : "−"}
          {numero(Math.abs(linha.entradas - linha.saidas))} un.
        </div>
      )}
    </div>
  );
}

/**
 * Barras agrupadas de unidades de entrada x saída por mês.
 * Animação: as barras crescem a partir do eixo (entradas primeiro, saídas logo depois)
 * e a coluna sob o mouse fica destacada. Respeita "reduzir movimento".
 */
export function GraficoMovimentacoes({ dados, altura = 260, ocultas = {} }) {
  const cores = useCoresTema();
  const reduzido = useMovimentoReduzido();
  const resumo = dados.map((d) => `${d.mesAno}: ${d.entradas} entradas e ${d.saidas} saídas`).join("; ");
  return (
    <div className="grafico-animado" role="img" aria-label={`Gráfico de unidades de entrada e saída por mês. ${resumo}`}>
      <ResponsiveContainer width="100%" height={altura}>
        <BarChart data={dados} barGap={2} barCategoryGap="28%" margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke={cores["grade-grafico"]} />
          <XAxis dataKey="mes" tickLine={false} axisLine={{ stroke: cores["borda-forte"] }} tick={{ fill: cores["texto-2"], fontSize: 12 }} />
          <YAxis tickLine={false} axisLine={false} width={48} tick={{ fill: cores["texto-2"], fontSize: 12 }} tickFormatter={numero} />
          <Tooltip content={<Dica ocultas={ocultas} />} cursor={{ fill: cores["grade-grafico"], opacity: 0.7, radius: 6 }} animationDuration={150} />
          {SERIES.map((s, i) => (
            <Bar
              key={s.chave}
              dataKey={s.chave}
              name={s.rotulo}
              hide={Boolean(ocultas[s.chave])}
              fill={cores[s.token]}
              fillOpacity={0.88}
              activeBar={{ fillOpacity: 1, stroke: cores[s.token], strokeWidth: 2 }}
              radius={[4, 4, 0, 0]}
              maxBarSize={26}
              isAnimationActive={!reduzido}
              animationBegin={i * 220}
              animationDuration={900}
              animationEasing="ease-out"
            />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

/** Legenda clicável: mostra ou esconde cada série (pelo menos uma fica visível). */
export function LegendaMovimentacoes({ ocultas = {}, aoAlternar }) {
  return (
    <div className="legenda legenda-interativa" role="group" aria-label="Séries do gráfico">
      {SERIES.map((s) => {
        const visivel = !ocultas[s.chave];
        const unicaVisivel = visivel && SERIES.filter((x) => !ocultas[x.chave]).length === 1;
        return (
          <button
            key={s.chave}
            type="button"
            aria-pressed={visivel}
            disabled={unicaVisivel}
            title={unicaVisivel ? "Pelo menos uma série fica visível" : visivel ? `Ocultar ${s.rotulo}` : `Mostrar ${s.rotulo}`}
            onClick={() => aoAlternar?.(s.chave)}
          >
            <i style={{ background: s.cor }} />
            {s.rotulo}
          </button>
        );
      })}
    </div>
  );
}
