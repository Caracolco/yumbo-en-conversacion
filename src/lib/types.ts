/** Dónde ubicamos cada publicación pertinente. */
export type Grupo = 'propia' | 'el' | 'letrero' | 'carrera';
/** Quién publica: sus cuentas, medios y cuentas de noticias, o personas comunes. */
export type Quien = 'propia' | 'medio' | 'gente';
/** Opinión dirigida a él: p favorable, n crítica, u sin opinión sobre él, m mixta, d no determinable. */
export type Ss = 'p' | 'n' | 'u' | 'm' | 'd';
/** Reacción al letrero: a lo celebran, c reclaman otras prioridades, b lo toman a broma, o sin valoración. */
export type Rx = 'a' | 'c' | 'b' | 'o';
/** Comentarios a la carta de otro aspirante (octubre): f lo respaldan, d dudan o critican, p discuten al partido, c consulta u otros nombres, o sin valoración. */
export type Cr = 'f' | 'd' | 'p' | 'c' | 'o';
/** Asuntos que plantea la gente. */
export type TemaId = 'via' | 'amb' | 'cor' | 'seg' | 'pol' | 'sal';
/** Lo que él publica en sus cuentas (una etiqueta por publicación). */
export type TemaPropio = 'cer' | 'ide' | 'ges' | 'let' | 'cam' | 'sis';
export type Plataforma = 'Facebook' | 'X' | 'TikTok' | 'Instagram' | 'Sitios web' | 'Audio y video';
export type Formato = 'Comentario' | 'Publicación' | 'Video' | 'Artículo';

export interface Registro {
  /** Fila de la exportación original (1 = primer registro). */
  f: number;
  id: string;
  d: string;
  p: Plataforma;
  t: Formato;
  g: Grupo;
  q: Quien;
  /** Nombre del medio (solo cuando publica un medio o una cuenta de noticias). */
  a?: string;
  /** El texto lo nombra directamente. */
  nm: boolean;
  /** El texto o el hilo trata del letrero de Yumbo. */
  lt: boolean;
  ss?: Ss;
  rx?: Rx;
  cr?: Cr;
  temas: string[];
  /** Hilo de comentarios al que pertenece (últimos seis caracteres del identificador). */
  hilo: string;
}

export interface Evidencia {
  fila: number;
  id: string;
  fecha: string;
  plataforma: Plataforma;
  formato: Formato;
  autor: string;
  texto: string;
  contexto: string;
  url: string;
  etiqueta: string;
  tono?: 'favorable' | 'critico' | 'neutral' | 'mixto';
}
