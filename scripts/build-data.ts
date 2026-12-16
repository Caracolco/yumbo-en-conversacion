/**
 * Construye los datos publicables a partir de la exportación original (data/fuente, no se publica)
 * y de la clasificación revisada (data/revision/clasificacion.tsv, generada por clasificar.py).
 *   npm run data
 * Falla si la exportación no coincide con el manifiesto SHA-256 o con las cifras verificadas.
 */
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { csvToObjects, toCsv } from '../src/lib/csv';
import { EXPORTACION } from '../src/lib/config';
import { limpiar, tieneMojibake, unescapeHtml } from '../src/lib/text';
import type { Cr, Evidencia, Formato, Grupo, Plataforma, Quien, Registro, Rx, Ss } from '../src/lib/types';

const ROOT = resolve(import.meta.dirname, '..');
const p = (...s: string[]) => resolve(ROOT, ...s);
const FUENTE = p('data/fuente/Brand24_Andres_Felipe_Munoz_20260101-20261216.csv');
if (!existsSync(FUENTE)) {
  console.error(`Falta ${FUENTE}. Copia allí la exportación original (no se publica).`);
  process.exit(1);
}

// 1. Integridad del original
for (const line of readFileSync(p('data/fuente.sha256'), 'utf8').trim().split('\n')) {
  const [hash, name] = line.split(/\s+/);
  const actual = createHash('sha256').update(readFileSync(p('data/fuente', name))).digest('hex');
  if (actual !== hash) throw new Error(`El archivo ${name} no coincide con el manifiesto SHA-256`);
}

const src = csvToObjects(readFileSync(FUENTE, 'utf8'), ';');
const ids = new Set(src.map((r) => r.id));
const exportacion = { filas: src.length, idsUnicos: ids.size, filasRepetidas: src.length - ids.size };
for (const [k, v] of Object.entries(EXPORTACION)) {
  if ((exportacion as Record<string, number>)[k] !== v) throw new Error(`Cifra distinta en la exportación «${k}»: ${(exportacion as Record<string, number>)[k]} vs esperado ${v}`);
}

// 2. Clasificación revisada
const cls = csvToObjects(readFileSync(p('data/revision/clasificacion.tsv'), 'utf8'), '\t');
if (cls.length !== EXPORTACION.idsUnicos) throw new Error(`La clasificación tiene ${cls.length} filas y se esperaban ${EXPORTACION.idsUnicos}`);
const porFila = new Map(src.map((r, i) => [i + 1, r]));
for (const c of cls) if (porFila.get(Number(c.fila))?.id !== c.id) throw new Error(`La fila ${c.fila} no coincide con el ID de la exportación`);

const registros: Registro[] = [];
for (const c of cls) {
  if (c.grupo === 'x') continue;
  const r: Registro = {
    f: Number(c.fila),
    id: c.id,
    d: c.fecha,
    p: c.plataforma as Plataforma,
    t: c.formato as Formato,
    g: c.grupo as Grupo,
    q: c.quien as Quien,
    nm: c.nombra === '1',
    lt: c.let === '1',
    temas: c.temas ? c.temas.split(',') : [],
    hilo: c.hilo,
  };
  if (c.quien === 'medio' && c.autor_medio) r.a = c.autor_medio;
  if (c.ss) r.ss = c.ss as Ss;
  if (c.rx) r.rx = c.rx as Rx;
  if (c.cr) r.cr = c.cr as Cr;
  registros.push(r);
}

// Concentración de los mensajes favorables en X (para no sobrerrepresentar a una sola cuenta)
const cuentasX = new Map<string, number>();
for (const r of registros) if (r.ss === 'p' && r.p === 'X') cuentasX.set(porFila.get(r.f)!.Author, (cuentasX.get(porFila.get(r.f)!.Author) ?? 0) + 1);
const favorablesX = { mensajes: [...cuentasX.values()].reduce((a, b) => a + b, 0), cuentas: cuentasX.size, cuentaTop: Math.max(...cuentasX.values()) };

// 3. Evidencias: texto literal; los recortes se marcan con «[…]» y se enmascaran cuentas ajenas
function leerEvidencias(archivo: string): Evidencia[] {
  const evidencias: Evidencia[] = [];
  for (const line of readFileSync(p(archivo), 'utf8').split(/\r?\n/).slice(1).filter(Boolean)) {
    const [fila, etiqueta, contexto, tono, fuenteNombre, desde, hasta] = line.split('\t');
    const x = porFila.get(Number(fila));
    const r = registros.find((q) => q.f === Number(fila));
    if (!x || !r) throw new Error(`La evidencia ${fila} no está en la base final`);
    const full = limpiar(`${x.Title ?? ''} ${x['Content of posts']}`);
    let texto = full;
    if (desde || hasta) {
      const ini = desde ? full.indexOf(desde) : 0;
      const fin = hasta ? full.indexOf(hasta) + hasta.length : full.length;
      if (ini < 0 || (hasta && fin < hasta.length)) throw new Error(`Evidencia ${fila}: no se encuentra el fragmento indicado`);
      texto = `${ini > 0 ? '[…] ' : ''}${full.slice(ini, fin).trim()}${fin < full.length ? ' […]' : ''}`;
    }
    texto = texto.replace(/@[\w.-]+/g, '@usuario').replace(/https?:\/\/\S+/g, '').replace(/\s+/g, ' ').trim();
    if (tieneMojibake(texto)) throw new Error(`La evidencia ${fila} contiene mojibake`);
    evidencias.push({
      fila: r.f, id: r.id, fecha: r.d, plataforma: r.p, formato: r.t, autor: fuenteNombre, texto, contexto,
      url: unescapeHtml(x['Link to the source']), etiqueta, ...(tono ? { tono: tono as Evidencia['tono'] } : {}),
    });
  }
  return evidencias;
}
const evidencias = leerEvidencias('data/revision/evidencias.tsv');
const octubre = leerEvidencias('data/revision/evidencias_octubre.tsv');

// 4. Resúmenes
const contar = (k: (c: Record<string, string>) => string) => {
  const o: Record<string, number> = {};
  for (const c of cls) o[k(c)] = (o[k(c)] ?? 0) + 1;
  return o;
};
const interno = {
  generado: new Date().toISOString().slice(0, 10),
  exportacion,
  pertinentes: registros.length,
  porGrupo: contar((c) => c.grupo),
  porMotivoExclusion: Object.fromEntries(Object.entries(contar((c) => (c.grupo === 'x' ? c.motivo : '_incluido'))).filter(([k]) => k !== '_incluido')),
  sentimientoBrand24EnPertinentes: (() => {
    const o: Record<string, number> = {};
    for (const c of cls) if (c.grupo !== 'x') o[c.b24] = (o[c.b24] ?? 0) + 1;
    return o;
  })(),
  nota: 'El sentimiento de Brand24 no se usa en el informe; la opinión dirigida a él y las reacciones al letrero se revisaron comentario por comentario.',
};
const resumen = { generado: interno.generado, favorablesX, exportacion: { registros: exportacion.filas, idsUnicos: exportacion.idsUnicos }, pertinentes: registros.length };
mkdirSync(p('src/data'), { recursive: true });
mkdirSync(p('data/auditoria'), { recursive: true });
writeFileSync(p('src/data/registros.json'), JSON.stringify(registros));
writeFileSync(p('src/data/evidencias.json'), JSON.stringify(evidencias, null, 1));
writeFileSync(p('src/data/octubre.json'), JSON.stringify(octubre, null, 1));
writeFileSync(p('src/data/resumen.json'), JSON.stringify(resumen, null, 1));
writeFileSync(p('data/auditoria/resumen_interno.json'), JSON.stringify(interno, null, 1));
writeFileSync(
  p('data/auditoria/auditoria.csv'),
  toCsv([
    ['fila', 'id', 'fecha', 'plataforma', 'tipo', 'grupo_final', 'quien', 'motivo_exclusion'],
    ...cls.map((c) => [c.fila, c.id, c.fecha, c.plataforma, c.formato, c.grupo === 'x' ? 'excluido' : c.grupo, c.quien, c.grupo === 'x' ? c.motivo : '']),
  ]),
);
console.log(JSON.stringify(interno, null, 1));
