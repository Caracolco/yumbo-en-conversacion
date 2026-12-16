import { motion } from 'motion/react';
import { fmt, fmtDate } from '../../lib/format';
import { pct, type Story } from '../story';
import { EASE, Reveal, Slide, Takeaway } from '../ui';

function Compare({ label, n, d, delay, tone }: { label: string; n: number; d: number; delay: number; tone: 'navy' | 'red' }) {
  const share = pct(n, d);
  return (
    <div>
      <p className="flex items-baseline gap-3">
        <span className={`figure-num text-[clamp(3rem,min(2.2rem+3.4vw,11vh),5.4rem)] ${tone === 'red' ? 'text-accent' : 'text-navy-900'}`}>{fmt(n)}</span>
        <span className="text-[clamp(1.1rem,1rem+0.4vw,1.35rem)] text-ink-muted">de {fmt(d)}</span>
      </p>
      <div className="my-2 h-[8px] overflow-hidden rounded-full bg-navy-50">
        <motion.div className="h-full rounded-full" style={{ background: tone === 'red' ? '#C8102E' : '#13315C' }} initial={{ width: 0 }} animate={{ width: `${Math.max(share, 1.5)}%` }} transition={{ duration: 0.9, ease: EASE, delay }} />
      </div>
      <p className="max-w-[34ch] text-[15px] leading-snug text-ink-muted">{label}</p>
    </div>
  );
}

export default function Medios({ s }: { s: Story }) {
  const m = s.medios;
  const hitos = m.hitos.filter((h) => h.n > 0);
  return (
    <Slide headline="Los medios lo nombran como el exconcejal del letrero; la gente casi no">
      <div className="grid items-start gap-10 md:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] md:gap-14">
        <Reveal className="flex flex-col gap-[clamp(1.5rem,4vh,2.5rem)]">
          <Compare n={m.letreroNombran} d={m.letreroPiezas} delay={0.3} tone="navy" label="notas de medios sobre el letrero que mencionan a Andrés Felipe Muñoz" />
          <Compare n={m.comentariosNombran} d={m.comentarios} delay={0.45} tone="red" label="comentarios de la gente sobre el letrero que lo nombran" />
        </Reveal>
        <Reveal>
          <ol className="divide-y divide-line border-y border-line">
            {hitos.map((h) => (
              <li key={h.fecha} className="grid grid-cols-[5.5rem_minmax(0,1fr)_2.5rem] items-baseline gap-x-4 py-[clamp(0.45rem,1.4vh,0.85rem)]">
                <span className="text-[13px] font-semibold text-navy-700">{fmtDate(h.fecha).replace(/ 2026$/, '')}</span>
                <span className="text-[clamp(0.95rem,0.9rem+0.2vw,1.05rem)] leading-snug text-navy-900">{h.titulo}</span>
                <span className="figure-num text-right text-[1.5rem] text-navy-900" title="publicaciones de medios">
                  {fmt(h.n)}
                </span>
              </li>
            ))}
          </ol>
          <p className="mt-2 text-[12.5px] text-ink-faint">Publicaciones de medios y cuentas de noticias que lo nombran.</p>
        </Reveal>
      </div>
      <div className="mt-6">
        <Takeaway>
          Hasta noviembre, {fmt(m.hastaDiciembreLetrero)} de {fmt(m.hastaDiciembre)} publicaciones de medios sobre él trataban del letrero. Su aspiración llega a Semana el 4 de diciembre.
        </Takeaway>
      </div>
    </Slide>
  );
}
