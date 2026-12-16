import { motion } from 'motion/react';
import { fmt } from '../../lib/format';
import { mesLargo, type Story } from '../story';
import { niceTicks, useWidth, Legend } from '../chart';
import { EASE, Reveal, Slide, Stat, Takeaway } from '../ui';

const H = 270;
const PAD = { t: 30, b: 30, l: 34, r: 6 };
const COLOR = { propia: '#0B1F3A', otros: '#C8102E', letrero: '#2F5B94', carrera: '#9DB3D1' } as const;

/** Publicaciones por mes, apiladas según de qué trata cada una. */
function MonthlyBars({ s }: { s: Story }) {
  const [ref, w] = useWidth<HTMLDivElement>();
  const max = Math.max(...s.months.map((x) => x.total));
  const ticks = niceTicks(max, 3);
  const top = ticks[ticks.length - 1];
  const inner = Math.max(0, w - PAD.l - PAD.r);
  const slot = inner / s.months.length;
  const bw = Math.max(10, slot * 0.66);
  const y = (n: number) => PAD.t + (1 - n / top) * (H - PAD.t - PAD.b);
  const isPeak = (m: string) => s.peaks.some((p) => p.month === m);

  return (
    <figure ref={ref} className="w-full">
      {w > 0 && (
        <svg width={w} height={H} role="img" aria-label={`Publicaciones por mes. ${s.peaks.map((p) => `${mesLargo(p.month)}: ${fmt(p.total)}`).join('; ')}.`}>
          {ticks.map((t) => (
            <g key={t}>
              <line x1={PAD.l} x2={w - PAD.r} y1={y(t)} y2={y(t)} stroke="#E3E8EF" strokeWidth={1} />
              <text x={PAD.l - 8} y={y(t) + 4} textAnchor="end" className="fill-ink-faint text-[11px]">
                {fmt(t)}
              </text>
            </g>
          ))}
          {s.months.map((m, i) => {
            const x0 = PAD.l + i * slot + (slot - bw) / 2;
            let acc = 0;
            const parts = (['propia', 'otros', 'letrero', 'carrera'] as const).map((k) => {
              const n = m[k];
              const seg = { k, n, y: y(acc + n), h: y(acc) - y(acc + n) };
              acc += n;
              return seg;
            });
            return (
              <g key={m.month}>
                {parts.map((seg) =>
                  seg.n > 0 ? (
                    <motion.rect
                      key={seg.k}
                      x={x0}
                      width={bw}
                      y={seg.y}
                      height={seg.h}
                      fill={COLOR[seg.k]}
                      style={{ transformBox: 'fill-box', transformOrigin: 'bottom' }}
                      initial={{ scaleY: 0 }}
                      animate={{ scaleY: 1 }}
                      transition={{ duration: 0.8, ease: EASE, delay: 0.25 + i * 0.05 }}
                    >
                      <title>{`${mesLargo(m.month)}: ${fmt(seg.n)} publicaciones`}</title>
                    </motion.rect>
                  ) : null,
                )}
                {isPeak(m.month) && (
                  <motion.text initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.1, duration: 0.5 }} x={x0 + bw / 2} y={y(m.total) - 9} textAnchor="middle" className="figure-num fill-accent text-[19px]">
                    {fmt(m.total)}
                  </motion.text>
                )}
                <text x={x0 + bw / 2} y={H - 9} textAnchor="middle" className="fill-ink-muted text-[12px]">
                  {mesLargo(m.month).slice(0, 3)}
                </text>
              </g>
            );
          })}
        </svg>
      )}
      <Legend
        items={[
          { label: 'De sus cuentas', color: COLOR.propia },
          { label: 'De otros sobre él', color: COLOR.otros },
          { label: 'Sobre el letrero de Yumbo', color: COLOR.letrero },
          { label: 'Sobre otros aspirantes', color: COLOR.carrera },
        ]}
      />
    </figure>
  );
}

export default function Yumbo({ s }: { s: Story }) {
  const dic = s.months.find((m) => m.month === '2026-12');
  const [a, b] = s.peaks;
  return (
    <Slide headline={`La conversación se enciende dos veces: por el letrero de Yumbo en julio y por la carta de ${s.octubre.aspirante} en octubre`}>
      <div className="grid items-center gap-8 md:grid-cols-[minmax(0,0.7fr)_minmax(0,2fr)] md:gap-12">
        <Reveal>
          <Stat value={s.total} size="xl" label="publicaciones sobre Yumbo y su política en 2026, en redes y medios" />
        </Reveal>
        <Reveal className="min-w-0">
          <MonthlyBars s={s} />
        </Reveal>
      </div>
      <div className="mt-6">
        <Takeaway>
          {mesLargo(a.month).replace(/^./, (c) => c.toUpperCase())} ({fmt(a.total)}) y {mesLargo(b.month)} ({fmt(b.total)}) reúnen {Math.round(s.picosShare)} % de todo lo publicado, y ninguno de los dos picos trata de su candidatura.
          {dic ? ` El anuncio de su camino por firmas, en diciembre, suma ${fmt(dic.el)} publicaciones.` : ''}
        </Takeaway>
      </div>
    </Slide>
  );
}
