import { motion } from 'motion/react';
import { fmt } from '../../lib/format';
import { pct, type Story } from '../story';
import { EASE, Reveal, Slide, Takeaway } from '../ui';

const RX_COLOR = { a: '#2E6BB0', c: '#C8102E', b: '#13315C', o: '#B8C2D0' } as const;

export default function Temas({ s }: { s: Story }) {
  const max = Math.max(...s.topics.map((t) => t.n));
  const { reacciones, total } = s.letrero;
  return (
    <Slide headline="Detrás de las bromas por el letrero hay reclamos concretos">
      <Reveal className="mb-[clamp(1.25rem,3.5vh,2.25rem)]">
        <p className="mb-2 text-[14px] font-semibold text-navy-900">Así reaccionó la gente al letrero ({fmt(total)} comentarios)</p>
        <div className="flex h-[12px] w-full overflow-hidden rounded-full bg-navy-50" role="img" aria-label={reacciones.map((r) => `${r.label}: ${fmt(r.n)}`).join('; ')}>
          {reacciones.map((r, i) => (
            <motion.div key={r.key} className="h-full" style={{ background: RX_COLOR[r.key], marginRight: i < reacciones.length - 1 ? 2 : 0 }} initial={{ width: 0 }} animate={{ width: `${pct(r.n, total)}%` }} transition={{ duration: 0.9, ease: EASE, delay: 0.25 + i * 0.08 }} />
          ))}
        </div>
        <ul className="mt-2 flex flex-wrap gap-x-6 gap-y-1 text-[13px] text-ink-muted">
          {reacciones.map((r) => (
            <li key={r.key} className="inline-flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-[3px]" style={{ background: RX_COLOR[r.key] }} />
              <b className="font-semibold text-navy-900">{fmt(r.n)}</b> {r.label.toLowerCase()}
            </li>
          ))}
        </ul>
      </Reveal>
      <Reveal>
        <ol className="grid gap-x-12 gap-y-[clamp(1rem,3vh,2rem)] md:grid-cols-2">
          {s.topics.map((t, i) => (
            <li key={t.id} className="border-t border-line pt-3">
              <div className="flex items-baseline gap-4">
                <span className={`figure-num text-[clamp(2.6rem,min(2rem+2.6vw,9vh),4.6rem)] ${i === 0 ? 'text-accent' : 'text-navy-900'}`}>{fmt(t.n)}</span>
                <h3 className="text-[clamp(1.02rem,0.95rem+0.4vw,1.25rem)] font-semibold leading-tight text-navy-900">{t.label}</h3>
              </div>
              <div className="my-2 h-[5px] overflow-hidden rounded-full bg-navy-50">
                <motion.div className="h-full rounded-full" style={{ background: i === 0 ? '#C8102E' : '#13315C' }} initial={{ width: 0 }} animate={{ width: `${(t.n / max) * 100}%` }} transition={{ duration: 0.9, ease: EASE, delay: 0.4 + i * 0.1 }} />
              </div>
              <p className="max-w-[44ch] text-[clamp(0.95rem,0.9rem+0.2vw,1.05rem)] leading-snug text-ink-muted">{t.frase}</p>
            </li>
          ))}
        </ol>
      </Reveal>
      <div className="mt-5">
        <Takeaway>
          {fmt(s.conAsunto)} de {fmt(s.gente)} publicaciones de personas plantean un asunto concreto. Son opiniones de usuarios, no hechos comprobados.
        </Takeaway>
      </div>
    </Slide>
  );
}
