import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { fmt } from '../../lib/format';
import { diaLargo, mesLargo, type Story } from '../story';
import { EASE, rise, stagger } from '../ui';

const COLS = 8;
const CELL = 10;
const GAP = 2;

/** Cada punto es una publicación, apilada en su mes; los rojos son de Andrés Felipe Muñoz o lo mencionan. */
function DotCalendar({ s }: { s: Story }) {
  const [hover, setHover] = useState<string | null>(null);
  const layout = useMemo(() => {
    let col = 0;
    return s.months.map((m) => {
      const band = { ...m, x0: col };
      col += COLS + GAP;
      return band;
    });
  }, [s.months]);
  const rows = Math.max(...s.months.map((m) => Math.ceil(m.total / COLS)));
  const width = layout.length * (COLS + GAP) - GAP;
  const height = rows * CELL;
  const shown = layout.find((b) => b.month === hover);

  return (
    <figure className="w-full">
      <div className="relative">
        <svg
          viewBox={`-8 -8 ${width * CELL + 16} ${height + 52}`}
          className="block h-auto max-h-[40vh] w-full lg:max-h-[56vh]"
          role="img"
          aria-label={`${fmt(s.total)} publicaciones entre ${mesLargo(s.months[0].month)} y ${mesLargo(s.months[s.months.length - 1].month)}; ${fmt(s.el.total)} son de Andrés Felipe Muñoz o hablan de él.`}
        >
          {layout.map((b) =>
            Array.from({ length: b.total }, (_, i) => {
              const isFocus = i >= b.total - b.el;
              const c = b.x0 + (i % COLS);
              const r = rows - 1 - Math.floor(i / COLS);
              const delay = b.x0 * 0.008 + Math.floor(i / COLS) * 0.01;
              return (
                <circle
                  key={`${b.month}-${i}`}
                  className={isFocus ? 'dot-focus' : 'dot'}
                  style={{ animationDelay: `${isFocus ? delay + 0.7 : delay}s` }}
                  cx={c * CELL + CELL / 2}
                  cy={r * CELL + CELL / 2}
                  r={isFocus ? 3.9 : 3.5}
                  fill={isFocus ? '#C8102E' : '#0B1F3A'}
                  opacity={hover && hover !== b.month ? 0.18 : isFocus ? 1 : 0.86}
                />
              );
            }),
          )}
          {layout.map((b) => (
            <g key={b.month}>
              <text x={(b.x0 + COLS / 2) * CELL} y={height + 30} textAnchor="middle" className="fill-ink-muted" fontSize={24}>
                {mesLargo(b.month).slice(0, 3)}
              </text>
              <rect x={b.x0 * CELL - CELL / 2} y={-2} width={(COLS + 1) * CELL} height={height + 44} fill="transparent" onPointerEnter={() => setHover(b.month)} onPointerLeave={() => setHover(null)}>
                <title>{`${mesLargo(b.month)}: ${fmt(b.total)} publicaciones, ${fmt(b.el)} de él o sobre él`}</title>
              </rect>
            </g>
          ))}
        </svg>
        {shown && (
          <div className="pointer-events-none absolute -top-9 left-0 rounded-md bg-navy-900 px-2.5 py-1 text-[12.5px] text-white shadow-lg">
            {mesLargo(shown.month)}: <b>{fmt(shown.total)}</b> publicaciones{shown.el ? `, ${fmt(shown.el)} de él o sobre él` : ''}
          </div>
        )}
      </div>
      <figcaption className="mt-4 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 text-[13.5px] leading-snug text-ink-muted">
        <span>Cada punto es una publicación, en el mes en que salió.</span>
        <span className="font-semibold text-accent">En rojo, las de Andrés Felipe Muñoz o que hablan de él: {fmt(s.el.total)}.</span>
      </figcaption>
    </figure>
  );
}

export default function Portada({ s, onStart }: { s: Story; onStart: () => void }) {
  return (
    <motion.div variants={stagger} initial="hidden" animate="show" className="mx-auto grid min-h-full w-full max-w-[1240px] content-center items-center gap-10 px-5 py-10 md:px-10 lg:grid-cols-[1fr_1.1fr] xl:gap-14 xl:px-14">
      <div>
        <motion.h1 variants={rise} className="display text-[clamp(2.8rem,min(1rem+4.6vw,12vh),6rem)] font-medium leading-[0.95] text-navy-900">
          Yumbo en Conversación
        </motion.h1>
        <motion.p variants={rise} className="mt-6 max-w-[42ch] text-[clamp(1.1rem,0.98rem+0.5vw,1.4rem)] leading-snug text-ink">
          Qué se dice en redes y medios sobre Andrés Felipe Muñoz y la carrera a la Alcaldía de Yumbo, del {diaLargo(s.period.from)} al {diaLargo(s.period.to)} de 2026.
        </motion.p>
        <motion.div variants={rise} className="mt-7 flex items-end gap-8 border-t border-line pt-5">
          <div>
            <p className="figure-num text-[clamp(2.6rem,min(1.9rem+2.8vw,9vh),4.4rem)] text-navy-900">{fmt(s.total)}</p>
            <p className="mt-1 max-w-[20ch] text-[13.5px] text-ink-muted">publicaciones sobre Yumbo y su política</p>
          </div>
          <div>
            <p className="figure-num text-[clamp(2.6rem,min(1.9rem+2.8vw,9vh),4.4rem)] text-accent">{fmt(s.el.total)}</p>
            <p className="mt-1 max-w-[20ch] text-[13.5px] text-ink-muted">de Andrés Felipe Muñoz o sobre él</p>
          </div>
        </motion.div>
        <motion.button variants={rise} type="button" onClick={onStart} className="mt-8 inline-flex items-center gap-2 rounded-full bg-navy-900 px-6 py-3 text-[15px] font-semibold text-white transition-colors hover:bg-navy-800">
          Comenzar el recorrido <ArrowRight size={17} aria-hidden />
        </motion.button>
        <motion.p variants={rise} className="mt-6 max-w-[48ch] text-[12.5px] leading-snug text-ink-faint">
          Muestra de publicaciones digitales. No es una encuesta ni mide intención de voto.
        </motion.p>
      </div>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6, ease: EASE, delay: 0.2 }} className="min-w-0">
        <DotCalendar s={s} />
      </motion.div>
    </motion.div>
  );
}
