import { motion } from 'motion/react';
import { fmt } from '../../lib/format';
import { pct, type Story } from '../story';
import { EASE, Reveal, Slide, Stat, Takeaway } from '../ui';

export default function Munoz({ s }: { s: Story }) {
  const e = s.el;
  const max = Math.max(...e.opiniones.map((o) => o.n));
  const [top, second] = e.temasPropios;
  const f = e.favorablesX;
  return (
    <Slide
      headline="¿Qué se dice de Andrés Felipe Muñoz?"
      lead="Exconcejal de Yumbo. Inscribió «Mi Yumbo Primero» para buscar la Alcaldía por firmas."
    >
      <div className="grid items-center gap-8 md:grid-cols-[minmax(0,0.6fr)_minmax(0,1.5fr)] md:gap-14">
        <Reveal className="flex flex-col gap-6">
          <Stat value={e.total} size="xl" tone="red" label="publicaciones son suyas o hablan de él" />
          <p className="max-w-[32ch] text-[15px] leading-snug text-ink-muted">
            <b className="font-semibold text-navy-900">{fmt(e.propias)}</b> salen de sus cuentas y <b className="font-semibold text-navy-900">{fmt(e.otros)}</b> de otros: {fmt(e.medios)} de medios y {fmt(e.personas)} de personas.
          </p>
        </Reveal>
        <Reveal>
          <ul className="space-y-[clamp(0.75rem,2.4vh,1.35rem)]">
            {e.opiniones.map((o, i) => (
              <li key={o.key} className="grid grid-cols-[4.5rem_minmax(0,1fr)] items-center gap-x-4 gap-y-1">
                <span className="figure-num text-[clamp(2rem,min(1.5rem+1.8vw,6vh),3rem)]" style={{ color: o.key === 'crit' ? '#C8102E' : '#0B1F3A' }}>
                  {fmt(o.n)}
                </span>
                <div className="min-w-0">
                  <p className="flex items-baseline justify-between gap-3 text-[15px] font-semibold text-navy-900">
                    {o.label}
                    <span className="text-[12.5px] font-medium text-ink-faint">{Math.round(pct(o.n, e.personas))} %</span>
                  </p>
                  <div className="my-1.5 h-[7px] overflow-hidden rounded-full bg-navy-50">
                    <motion.div className="h-full rounded-full" style={{ background: o.color }} initial={{ width: 0 }} animate={{ width: `${(o.n / max) * 100}%` }} transition={{ duration: 0.8, ease: EASE, delay: 0.3 + i * 0.08 }} />
                  </div>
                  <p className="text-[14px] leading-snug text-ink-muted">{o.frase}</p>
                </div>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
      <div className="mt-6">
        <Takeaway>
          Sus {fmt(e.propias)} publicaciones hablan sobre todo de {top.label.toLowerCase()} ({fmt(top.n)}) y {second.label.toLowerCase()} ({fmt(second.n)}); solo {fmt(e.campana)} de su camino a la Alcaldía. {f.cuentaTop} de {f.mensajes} mensajes favorables en X son de una sola cuenta.
        </Takeaway>
      </div>
    </Slide>
  );
}
