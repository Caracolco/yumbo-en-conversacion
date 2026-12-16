/**
 * Pruebas contra la exportación original (data/fuente, no versionada).
 * Se omiten si el archivo no está; en el repositorio público corren las pruebas sobre los artefactos derivados.
 */
import { existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { csvToObjects } from '../src/lib/csv';
import { EXPORTACION } from '../src/lib/config';
import { REGISTROS } from '../src/report/story';

const raiz = new URL('../', import.meta.url).pathname;
const FUENTE = join(raiz, 'data/fuente/Brand24_Andres_Felipe_Munoz_20260101-20261216.csv');
const hay = existsSync(FUENTE);

describe.skipIf(!hay)('exportación original', () => {
  const src = hay ? csvToObjects(readFileSync(FUENTE, 'utf8'), ';') : [];
  const cls = csvToObjects(readFileSync(join(raiz, 'data/revision/clasificacion.tsv'), 'utf8'), '\t');

  it('integridad: el archivo coincide con el manifiesto SHA-256', () => {
    for (const l of readFileSync(join(raiz, 'data/fuente.sha256'), 'utf8').trim().split('\n')) {
      const [h, n] = l.split(/\s+/);
      expect(createHash('sha256').update(readFileSync(join(raiz, 'data/fuente', n))).digest('hex'), n).toBe(h);
    }
  });

  it('798 filas, 768 identificadores únicos y 30 repeticiones', () => {
    const ids = new Set(src.map((r) => r.id));
    expect([src.length, ids.size, src.length - ids.size]).toEqual([EXPORTACION.filas, EXPORTACION.idsUnicos, EXPORTACION.filasRepetidas]);
  });

  it('la deduplicación conserva la primera aparición de cada identificador', () => {
    const primera = new Map<string, number>();
    src.forEach((r, i) => {
      if (!primera.has(r.id)) primera.set(r.id, i + 1);
    });
    expect(cls.map((c) => Number(c.fila))).toEqual([...primera.values()]);
  });

  it('el período de la exportación coincide con el informe', () => {
    const fechas = src.map((r) => r.Created.slice(0, 10)).sort();
    expect(fechas[0] >= '2026-01-01' && fechas.at(-1)! <= '2026-12-16').toBe(true);
  });

  it('cada registro publicado coincide con su fila de origen (fecha y enlace)', () => {
    const porId = new Map(src.map((r) => [r.id, r]));
    const url = new Map(cls.map((c) => [c.id, c.url]));
    for (const r of REGISTROS) {
      const o = porId.get(r.id)!;
      expect(o, r.id).toBeTruthy();
      expect(o.Created.slice(0, 10)).toBe(r.d);
      expect(url.get(r.id)).toBe(o['Link to the source']);
    }
  });

  it('los homónimos conocidos quedan fuera: autores con zapatilla, teniente y periodista deportivo', () => {
    const excluidos = new Set(cls.filter((c) => c.grupo === 'x').map((c) => c.id));
    const pertinentes = new Set(REGISTROS.map((r) => r.id));
    const homonimos = src.filter((r) => /Andres Felipe Muñoz👟|teniente andr[eé]s felipe mu[ñn]oz|periodista andr[eé]s felipe/i.test(`${r.Author} ${r['Content of posts']}`));
    expect(homonimos.length).toBeGreaterThan(5);
    for (const h of homonimos) {
      expect(pertinentes.has(h.id), h.id).toBe(false);
      expect(excluidos.has(h.id), h.id).toBe(true);
    }
  });

  it.each([
    ['evidencias.tsv', 5],
    ['evidencias_octubre.tsv', 3],
  ])('los comentarios citados en %s existen en la exportación con el mismo texto', (archivo, n) => {
    const ev = csvToObjects(readFileSync(join(raiz, 'data/revision', archivo), 'utf8'), '\t');
    expect(ev).toHaveLength(n);
    const norm = (s: string) => s.replace(/\s+/g, ' ').trim().toLowerCase();
    for (const e of ev) {
      const fila = src[Number(e.fila) - 1];
      expect(fila, `fila ${e.fila}`).toBeTruthy();
      expect(norm(`${fila.Title ?? ''} ${fila['Content of posts'] ?? ''}`)).toContain(norm(e.desde).slice(0, 25));
    }
  });
});
