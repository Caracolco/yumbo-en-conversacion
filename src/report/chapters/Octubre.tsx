import { motion } from 'motion/react';
import { fmt, fmtDate } from '../../lib/format';
import type { Evidencia } from '../../lib/types';
import { pct, type Story } from '../story';
import { EASE, PlatformIcon, Reveal, Slide, SourceLink, Stat, Takeaway } from '../ui';

const PUNTO: Record<NonNullable<Evidencia['tono']>, string> = { favorable: '#2E6BB0', critico: '#C8102E', neutral: '#8A94A6', mixto: '#13315C' };

export default function Octubre({ s }: { s: Story }) {
  const o = s.octubre;
  const max = Math.max(...o.categorias.map((c) => c.n));
  const [fav, dud, par] = o.categorias;
  return (
    <Slide
      headline={`La carta de ${o.aspirante} al Pacto Histórico encendió octubre`}
      lead="Abogado y exgerente de la Contraloría del Valle. Pidió ser candidato a la Alcaldía de Yumbo en 2027, según Diario Occidente."
    >
      <div className="grid items-center gap-8 md:grid-cols-[minmax(0,0.6fr)_minmax(0,1.5fr)] md:gap-14">
        <Reveal>
          <Stat value={o.comentarios} size="xl" label={`comentarios a la nota que contó la carta; ${fmt(o.sinValoracion)} sin postura clara`} />
        </Reveal>
        <Reveal>
          <ul className="space-y-[clamp(0.6rem,2vh,1.2rem)]">
            {o.categorias.map((c, i) => (
              <li key={c.key} className="grid grid-cols-[4.5rem_minmax(0,1fr)] items-center gap-x-4">
                <span className="figure-num text-[clamp(2rem,min(1.5rem+1.8vw,6vh),3rem)] text-navy-900">{fmt(c.n)}</span>
                <div className="min-w-0">
                  <p className="flex items-baseline justify-between gap-3 text-[15px] font-semibold text-navy-900">
                    {c.label}
                    <span className="text-[12.5px] font-medium text-ink-faint">{Math.round(pct(c.n, o.comentarios))} %</span>
                  </p>
                  <div className="my-1.5 h-[7px] overflow-hidden rounded-full bg-navy-50">
                    <motion.div className="h-full rounded-full" style={{ background: c.color }} initial={{ width: 0 }} animate={{ width: `${(c.n / max) * 100}%` }} transition={{ duration: 0.8, ease: EASE, delay: 0.3 + i * 0.08 }} />
                  </div>
                  <p className="text-[14px] leading-snug text-ink-muted">{c.frase}</p>
                </div>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
      <Reveal className="short-hide mt-5 grid gap-x-8 gap-y-3 md:grid-cols-3">
        {o.voces.map((e) => (
          <figure key={e.fila} className="min-w-0 border-l-2 border-line pl-4">
            <blockquote className="text-[14px] leading-snug text-ink">«{e.texto}»</blockquote>
            <figcaption className="mt-1.5 flex items-center justify-between gap-2 text-[12px] text-ink-faint">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full" style={{ background: PUNTO[e.tono ?? 'neutral'] }} aria-hidden />
                <PlatformIcon p={e.plataforma} size={12} /> {fmtDate(e.fecha)}
              </span>
              <SourceLink href={e.url} />
            </figcaption>
          </figure>
        ))}
      </Reveal>
      <div className="mt-5">
        <Takeaway>
          {fmt(dud.n)} comentarios dudan o critican, {fmt(par.n)} discuten al partido y {fmt(fav.n)} lo respaldan. {o.nombranAMunoz === 0 ? 'Ninguno menciona a Andrés Felipe Muñoz.' : `Solo ${fmt(o.nombranAMunoz)} mencionan a Andrés Felipe Muñoz.`}
        </Takeaway>
      </div>
    </Slide>
  );
}
