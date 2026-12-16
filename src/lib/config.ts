import type { Quien, Rx, Ss, TemaId, TemaPropio } from './types';

export const NOMBRE = 'Andrés Felipe Muñoz';
export const PERIODO = { desde: '2026-01-01', hasta: '2026-12-16' };

/** Cifras verificadas de la exportación original (se comprueban en npm run data). */
export const EXPORTACION = { filas: 798, idsUnicos: 768, filasRepetidas: 30 };

/** Hilos de comentarios del letrero de Yumbo (últimos seis caracteres del identificador de hilo). */
export const HILOS_LETRERO = ['0f6e45', '20eb55', '19ac4c', '3609d3'];

export const TEMA_LABEL: Record<TemaId, string> = {
  via: 'Calles, vías y transporte',
  amb: 'Aire, olor, agua y basuras',
  cor: 'Dudas sobre el manejo del dinero público',
  seg: 'Inseguridad y consumo de droga',
  pol: 'Desconfianza hacia «los mismos de siempre»',
  sal: 'Salud',
};

export const TEMA_PROPIO_LABEL: Record<TemaPropio, string> = {
  cer: 'Vida local y cercanía',
  ide: 'Orgullo e identidad yumbeña',
  ges: 'Gestión y control político',
  let: 'El letrero de Yumbo',
  cam: 'Su camino a la Alcaldía',
  sis: 'El sismo y la reconstrucción',
};

export const SS_LABEL: Record<Ss, string> = { p: 'Favorable', n: 'Crítica', u: 'Sin opinión sobre él', m: 'Mixta', d: 'Poco clara' };
export const RX_LABEL: Record<Rx, string> = { a: 'Lo celebran', c: 'Piden otras prioridades o ponen reparos', b: 'Lo toman a broma', o: 'Sin valoración' };
export const QUIEN_LABEL: Record<Quien, string> = { propia: 'Sus cuentas', medio: 'Medios y cuentas de noticias', gente: 'Personas en redes' };

export const PLATAFORMAS = ['Facebook', 'X', 'Instagram', 'TikTok', 'Sitios web', 'Audio y video'] as const;
