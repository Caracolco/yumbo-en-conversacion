import registrosJson from '../data/registros.json';
import evidenciasJson from '../data/evidencias.json';
import resumenJson from '../data/resumen.json';
import octubreJson from '../data/octubre.json';
import { CR_LABEL, OCTUBRE, PERIODO, RX_LABEL, TEMA_LABEL, TEMA_PROPIO_LABEL } from '../lib/config';
import { fmt } from '../lib/format';
import type { Cr, Evidencia, Registro, Rx, TemaId, TemaPropio } from '../lib/types';

export const REGISTROS = registrosJson as unknown as Registro[];
export const EVIDENCIAS = evidenciasJson as unknown as Evidencia[];
export const EVIDENCIAS_OCTUBRE = octubreJson as unknown as Evidencia[];
export const RESUMEN = resumenJson;

export const pct = (n: number, d: number) => (d ? (n / d) * 100 : 0);
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
/** '2026-12-16' → '16 de diciembre'. */
export const diaLargo = (d: string) => `${Number(d.slice(8, 10))} de ${MESES[Number(d.slice(5, 7)) - 1]}`;
export const mesLargo = (ym: string) => MESES[Number(ym.slice(5, 7)) - 1];

/** Publicaciones de sus propias cuentas. */
export const esPropia = (r: Registro) => r.g === 'propia';
/** Otras personas o medios que lo nombran, aluden a él o responden a sus publicaciones. */
export const esDeOtros = (r: Registro) => r.g === 'el';
/** Comentarios de los hilos del letrero. */
export const esComentarioLetrero = (r: Registro) => r.t === 'Comentario' && r.lt;

export interface Opinion {
  key: 'fav' | 'crit' | 'info' | 'mixta';
  n: number;
  label: string;
  frase: string;
  color: string;
}

export interface Hito {
  fecha: string;
  titulo: string;
  n: number;
}

export interface Story {
  period: { from: string; to: string };
  total: number;
  months: { month: string; total: number; el: number; propia: number; otros: number; letrero: number; carrera: number }[];
  peaks: { month: string; total: number; causa: 'letrero' | 'carrera'; n: number }[];
  picosShare: number;
  el: {
    propias: number;
    otros: number;
    total: number;
    medios: number;
    personas: number;
    opiniones: Opinion[];
    favorablesX: { mensajes: number; cuentas: number; cuentaTop: number };
    temasPropios: { id: TemaPropio; label: string; n: number }[];
    campana: number;
    plataformasPropias: { p: string; n: number }[];
  };
  medios: {
    total: number;
    letreroPiezas: number;
    letreroNombran: number;
    comentarios: number;
    comentariosNombran: number;
    hitos: Hito[];
    hastaDiciembreLetrero: number;
    hastaDiciembre: number;
    outlets: number;
  };
  letrero: { total: number; reacciones: { key: Rx; n: number; label: string }[] };
  topics: { id: TemaId; label: string; n: number; frase: string }[];
  gente: number;
  conAsunto: number;
  /** Octubre: la carta de otro aspirante al Pacto Histórico y lo que dijeron los comentarios. */
  octubre: {
    aspirante: string;
    publicaciones: number;
    comentarios: number;
    categorias: { key: Cr; label: string; n: number; frase: string; color: string }[];
    sinValoracion: number;
    nombranAMunoz: number;
    voces: Evidencia[];
  };
  voces: Evidencia[];
  hallazgos: { cifra: string; title: string; text: string }[];
}

/** Lo que dice la gente de cada asunto, en una frase. */
const TEMA_DICE: Partial<Record<TemaId, string>> = {
  via: 'Preguntan por calles, semáforos y vías rurales, y por el pasaje.',
  amb: 'Hablan del olor, el polvo, la contaminación, el agua y las basuras.',
  cor: 'Sospechan del costo del letrero. Son dudas de usuarios, no hechos comprobados.',
  seg: 'Temen que el cerro sea sitio de consumo de droga y mencionan atracos.',
  pol: 'Dicen que mandan «los mismos de siempre» y desconfían de los «aparecidos».',
  sal: 'Preguntan por el hospital.',
};

const HITOS: { desde: string; hasta: string; titulo: string }[] = [
  { desde: '2026-07-01', hasta: '2026-07-31', titulo: 'Estrenan el letrero; los medios lo atribuyen al exconcejal' },
  { desde: '2026-09-01', hasta: '2026-09-30', titulo: 'Vandalizan una letra del letrero' },
  { desde: '2026-10-08', hasta: '2026-10-08', titulo: 'Entrevista en video: líder social y exconcejal' },
  { desde: '2026-11-11', hasta: '2026-11-11', titulo: 'Suena entre los posibles aspirantes a la Alcaldía' },
  { desde: '2026-12-04', hasta: '2026-12-04', titulo: 'Semana: inscribió «Mi Yumbo Primero» para ir por firmas' },
  { desde: '2026-12-07', hasta: '2026-12-07', titulo: 'Encienden el letrero de noche' },
];

const CR_DICE: Record<Exclude<Cr, 'o'>, { frase: string; color: string }> = {
  f: { frase: 'Destacan su experiencia en el Estado y lo ven como «excelente candidato».', color: '#2E6BB0' },
  d: { frase: 'Lo llaman «paracaidista», dicen que casi nadie lo conoce y critican la política local.', color: '#C8102E' },
  p: { frase: 'Discuten si el Pacto Histórico y el gobierno de Petro merecen el voto en Yumbo.', color: '#13315C' },
  c: { frase: 'Piden una consulta y mencionan a Ferney Lozano y Ronald Mayorga.', color: '#9DB3D1' },
};

export function buildStory(registros: Registro[] = REGISTROS, evidencias: Evidencia[] = EVIDENCIAS, evidenciasOctubre: Evidencia[] = EVIDENCIAS_OCTUBRE): Story {
  const total = registros.length;

  // Evolución por mes: de dónde viene cada publicación
  const monthMap = new Map<string, { total: number; el: number; propia: number; otros: number; letrero: number; carrera: number }>();
  for (const r of registros) {
    const k = r.d.slice(0, 7);
    const m = monthMap.get(k) ?? { total: 0, el: 0, propia: 0, otros: 0, letrero: 0, carrera: 0 };
    m.total++;
    if (r.g === 'propia' || r.g === 'el') m.el++;
    if (r.g === 'propia') m.propia++;
    if (r.g === 'el') m.otros++;
    if (r.g === 'letrero') m.letrero++;
    if (r.g === 'carrera') m.carrera++;
    monthMap.set(k, m);
  }
  const months = [...monthMap.entries()].sort().map(([month, v]) => ({ month, ...v }));
  const top = [...months].sort((a, b) => b.total - a.total).slice(0, 2).sort((a, b) => a.month.localeCompare(b.month));
  const peaks = top.map((m) => ({ month: m.month, total: m.total, causa: (m.letrero >= m.carrera ? 'letrero' : 'carrera') as 'letrero' | 'carrera', n: Math.max(m.letrero, m.carrera) }));
  const picosShare = pct(top.reduce((a, m) => a + m.total, 0), total);

  // Él: sus cuentas y lo que dicen otros
  const propias = registros.filter(esPropia);
  const otros = registros.filter(esDeOtros);
  const personas = otros.filter((r) => r.q === 'gente');
  const ss = { p: 0, n: 0, u: 0, m: 0, d: 0 };
  for (const r of personas) ss[r.ss ?? 'd']++;
  const opiniones: Opinion[] = [
    { key: 'fav', n: ss.p, label: 'Favorables', frase: 'Le agradecen el letrero o lo ven como «próximo alcalde».', color: '#2E6BB0' },
    { key: 'crit', n: ss.n, label: 'Críticas', frase: 'Nadie lo critica por su nombre; los reparos van al letrero.', color: '#C8102E' },
    { key: 'info', n: ss.u, label: 'Sin opinión sobre él', frase: 'Responden a sus videos, sobre todo al del transporte público.', color: '#B8C2D0' },
    { key: 'mixta', n: ss.m + ss.d, label: 'Poco claras', frase: 'Frases cortas o irónicas, sin postura clara.', color: '#13315C' },
  ];
  const propiosCount = new Map<TemaPropio, number>();
  for (const r of propias) for (const t of r.temas) propiosCount.set(t as TemaPropio, (propiosCount.get(t as TemaPropio) ?? 0) + 1);
  const temasPropios = [...propiosCount.entries()].map(([id, n]) => ({ id, label: TEMA_PROPIO_LABEL[id], n })).sort((a, b) => b.n - a.n);
  const plataformasMap = new Map<string, number>();
  for (const r of propias) plataformasMap.set(r.p, (plataformasMap.get(r.p) ?? 0) + 1);

  // Medios
  const medios = registros.filter((r) => r.q === 'medio');
  const letreroMedios = medios.filter((r) => r.lt);
  const comentarios = registros.filter(esComentarioLetrero);
  const hitos: Hito[] = HITOS.map((h) => ({
    fecha: h.desde,
    titulo: h.titulo,
    n: medios.filter((r) => r.g === 'el' && r.d >= h.desde && r.d <= h.hasta).length,
  }));
  const antesDeDiciembre = medios.filter((r) => r.g === 'el' && r.d < '2026-12-01');
  const outlets = new Set(medios.filter((r) => r.g === 'el').map((r) => (r.a ?? '').toLowerCase().replace(/\s*[-|].*$/, '').replace(/^www\./, '').replace(/\.com$/, ''))).size;

  // Letrero: reacciones de la gente
  const rxCount = { a: 0, c: 0, b: 0, o: 0 };
  const letreroGente = registros.filter((r) => r.g === 'letrero' && r.t === 'Comentario');
  for (const r of letreroGente) if (r.rx) rxCount[r.rx]++;
  const reacciones = (['a', 'c', 'b', 'o'] as Rx[]).map((key) => ({ key, n: rxCount[key], label: RX_LABEL[key] }));

  // Asuntos que plantea la gente
  const todosGente = registros.filter((r) => r.q === 'gente');
  const temaCount = new Map<TemaId, number>();
  for (const r of todosGente) for (const t of r.temas) temaCount.set(t as TemaId, (temaCount.get(t as TemaId) ?? 0) + 1);
  const topics = (['via', 'amb', 'cor', 'seg', 'pol', 'sal'] as TemaId[])
    .map((id) => ({ id, label: TEMA_LABEL[id], n: temaCount.get(id) ?? 0, frase: TEMA_DICE[id] ?? '' }))
    .sort((a, b) => b.n - a.n)
    .slice(0, 4);
  const conAsunto = todosGente.filter((r) => r.temas.length > 0).length;

  // Octubre: comentarios a la nota sobre la carta de otro aspirante
  const carreraRegs = registros.filter((r) => r.g === 'carrera');
  const crComentarios = carreraRegs.filter((r) => r.cr);
  const crCount = (k: Cr) => crComentarios.filter((r) => r.cr === k).length;
  const categorias = (['f', 'd', 'p', 'c'] as const).map((key) => ({ key, label: CR_LABEL[key], n: crCount(key), ...CR_DICE[key] }));

  const nOtros = otros.length;
  const nPropias = propias.length;
  const medioNombran = letreroMedios.filter((r) => r.nm).length;
  const comNombran = comentarios.filter((r) => r.nm).length;
  const letreroN = registros.filter((r) => r.g === 'letrero').length;
  const carreraN = registros.filter((r) => r.g === 'carrera').length;
  const rxTop = reacciones.find((x) => x.key === 'c')!;
  const f = resumenJson.favorablesX;

  const hallazgos = [
    {
      cifra: fmt(nPropias + nOtros),
      title: 'Siete de cada diez publicaciones sobre él las hace él mismo',
      text: `${fmt(nPropias)} salen de sus cuentas y ${fmt(nOtros)} de medios y personas que lo nombran o le responden.`,
    },
    {
      cifra: `${Math.round(pct(letreroN + carreraN, total))} %`,
      title: 'Las dos grandes oleadas no tratan de su candidatura',
      text: `El letrero (${fmt(letreroN)}, casi todas en julio) y la carta de ${OCTUBRE.aspirante} al Pacto Histórico en octubre (${fmt(carreraN)}) suman ${Math.round(pct(letreroN + carreraN, total))} % del total.`,
    },
    {
      cifra: `${medioNombran} de ${letreroMedios.length}`,
      title: 'Los medios lo nombran; la gente casi no',
      text: `${medioNombran} de ${letreroMedios.length} notas de medios sobre el letrero lo mencionan; entre ${fmt(comentarios.length)} comentarios, solo ${comNombran}.`,
    },
    {
      cifra: `${fmt(ss.p)} y ${fmt(ss.n)}`,
      title: 'Quienes opinan de él lo hacen bien, pero son pocos',
      text: `${fmt(ss.p)} mensajes lo valoran bien y ${fmt(ss.n)} lo critican. ${f.cuentaTop} de ${f.mensajes} favorables en X son de una sola cuenta.`,
    },
    {
      cifra: `${fmt(rxTop.n)}`,
      title: 'Detrás de las bromas hay reclamos concretos',
      text: `${fmt(rxTop.n)} de ${fmt(letreroGente.length)} comentarios sobre el letrero ponen reparos. Lo que más piden: ${topics[0].label.toLowerCase()} y aire limpio.`,
    },
  ];

  return {
    period: { from: PERIODO.desde, to: PERIODO.hasta },
    total,
    months,
    peaks,
    picosShare,
    el: {
      propias: nPropias,
      otros: nOtros,
      total: nPropias + nOtros,
      medios: otros.filter((r) => r.q === 'medio').length,
      personas: personas.length,
      opiniones,
      favorablesX: f,
      temasPropios,
      campana: propiosCount.get('cam') ?? 0,
      plataformasPropias: [...plataformasMap.entries()].map(([p, n]) => ({ p, n })).sort((a, b) => b.n - a.n),
    },
    medios: {
      total: medios.length,
      letreroPiezas: letreroMedios.length,
      letreroNombran: medioNombran,
      comentarios: comentarios.length,
      comentariosNombran: comNombran,
      hitos,
      hastaDiciembreLetrero: antesDeDiciembre.filter((r) => r.lt).length,
      hastaDiciembre: antesDeDiciembre.length,
      outlets,
    },
    letrero: { total: letreroGente.length, reacciones },
    topics,
    gente: todosGente.length,
    conAsunto,
    octubre: {
      aspirante: OCTUBRE.aspirante,
      publicaciones: carreraRegs.length,
      comentarios: crComentarios.length,
      categorias,
      sinValoracion: crCount('o'),
      nombranAMunoz: crComentarios.filter((r) => r.nm).length,
      voces: evidenciasOctubre,
    },
    voces: evidencias,
    hallazgos,
  };
}
