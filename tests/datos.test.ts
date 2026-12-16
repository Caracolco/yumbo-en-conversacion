/**
 * Datos publicados: deduplicación, atribución, exclusión de homónimos, sentimientos y privacidad.
 * Corre en CI sobre los artefactos versionados (la exportación original no se publica).
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { csvToObjects } from '../src/lib/csv';
import { EXPORTACION, PERIODO } from '../src/lib/config';
import { EVIDENCIAS, REGISTROS, RESUMEN, buildStory } from '../src/report/story';

const leer = (f: string) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const cls = csvToObjects(leer('data/revision/clasificacion.tsv'), '\t');
const story = buildStory();

describe('deduplicación', () => {
  it('798 filas = 768 identificadores únicos + 30 repeticiones', () => {
    expect(EXPORTACION).toEqual({ filas: 798, idsUnicos: 768, filasRepetidas: 30 });
    expect(RESUMEN.exportacion).toEqual({ registros: 798, idsUnicos: 768 });
  });

  it('la clasificación tiene una sola fila por identificador', () => {
    expect(cls).toHaveLength(768);
    expect(new Set(cls.map((r) => r.id)).size).toBe(768);
    expect(new Set(REGISTROS.map((r) => r.id)).size).toBe(REGISTROS.length);
  });
});

describe('pertinencia y exclusiones', () => {
  it('391 publicaciones pertinentes y el resto excluido con motivo', () => {
    expect(REGISTROS).toHaveLength(391);
    expect(RESUMEN.pertinentes).toBe(391);
    const x = cls.filter((r) => r.grupo === 'x');
    expect(x).toHaveLength(768 - 391);
    for (const r of x) expect(r.motivo, `fila ${r.fila}`).not.toBe('');
    const motivos = new Map<string, number>();
    for (const r of x) motivos.set(r.motivo, (motivos.get(r.motivo) ?? 0) + 1);
    expect(motivos.get('homonimo')).toBe(39);
    expect(motivos.get('ajeno')).toBe(284);
    expect(motivos.get('institucional')).toBe(52);
  });

  it('ningún registro pertinente es homónimo, institucional ni de otro municipio', () => {
    const idsPertinentes = new Set(REGISTROS.map((r) => r.id));
    for (const r of cls.filter((c) => c.grupo === 'x')) expect(idsPertinentes.has(r.id), `fila ${r.fila}`).toBe(false);
  });

  it('todas las fechas están dentro del período analizado', () => {
    for (const r of REGISTROS) {
      expect(r.d >= PERIODO.desde && r.d <= PERIODO.hasta, r.id).toBe(true);
    }
  });
});

describe('atribución', () => {
  it('las publicaciones propias salen solo de sus tres cuentas oficiales', () => {
    const propias = REGISTROS.filter((r) => r.g === 'propia');
    expect(propias).toHaveLength(98);
    expect(propias.map((r) => r.p).sort()).toEqual([...Array(52).fill('Instagram'), ...Array(2).fill('TikTok'), ...Array(44).fill('X')].sort());
    for (const r of propias) {
      expect(r.q).toBe('propia');
      expect(r.t).not.toBe('Comentario');
    }
  });

  it('los grupos suman el total y cada uno tiene la cifra verificada', () => {
    const por = (g: string) => REGISTROS.filter((r) => r.g === g).length;
    expect([por('propia'), por('el'), por('letrero'), por('carrera')]).toEqual([98, 46, 151, 96]);
    expect(story.total).toBe(98 + 46 + 151 + 96);
    expect(story.el.total).toBe(144);
    expect(story.el.medios + story.el.personas).toBe(story.el.otros);
  });

  it('quienes comentan sin nombrarlo no cuentan como menciones a él', () => {
    const comentariosLetrero = REGISTROS.filter((r) => r.t === 'Comentario' && r.lt);
    expect(comentariosLetrero).toHaveLength(156);
    expect(comentariosLetrero.filter((r) => r.nm)).toHaveLength(5);
    expect(REGISTROS.filter((r) => r.g === 'letrero' && r.nm)).toHaveLength(0);
    expect(story.medios.comentariosNombran).toBe(5);
    for (const r of REGISTROS.filter((x) => x.g === 'el' && x.q === 'gente' && x.t !== 'Comentario')) expect(r.nm, r.id).toBe(true);
  });
});

describe('sentimiento dirigido a él', () => {
  const personas = REGISTROS.filter((r) => r.g === 'el' && r.q === 'gente');

  it('solo se valora lo que se dice sobre él; sus cuentas, el letrero y el debate de otros no llevan valoración', () => {
    for (const r of REGISTROS.filter((x) => x.g !== 'el')) expect(r.ss, r.id).toBeUndefined();
    for (const r of REGISTROS.filter((x) => x.g === 'el' && x.q === 'medio')) expect([undefined, 'u'], r.id).toContain(r.ss);
    expect(personas).toHaveLength(26);
    for (const r of personas) expect(['p', 'n', 'u', 'm', 'd']).toContain(r.ss);
  });

  it('17 favorables, 0 críticas, 6 sin opinión y 3 poco claras', () => {
    const c = (k: string) => personas.filter((r) => r.ss === k).length;
    expect([c('p'), c('n'), c('u'), c('m') + c('d')]).toEqual([17, 0, 6, 3]);
    expect(story.el.opiniones.map((o) => o.n)).toEqual([17, 0, 6, 3]);
  });

  it('las críticas al letrero no se convierten en críticas a él', () => {
    const reparos = REGISTROS.filter((r) => r.g === 'letrero' && r.rx === 'c').length;
    expect(reparos).toBe(57);
    expect(REGISTROS.filter((r) => r.g === 'letrero' && r.ss)).toHaveLength(0);
  });

  it('la reacción al letrero suma los 150 comentarios revisados', () => {
    expect(story.letrero.total).toBe(150);
    expect(story.letrero.reacciones.reduce((a, x) => a + x.n, 0)).toBe(150);
    expect(story.letrero.reacciones.map((x) => x.n)).toEqual([30, 57, 30, 33]);
  });

  it('no se usa el sentimiento automático de la herramienta de escucha', () => {
    for (const r of REGISTROS) expect(Object.keys(r).filter((k) => /b24|sentiment/i.test(k))).toEqual([]);
    for (const v of new Set(REGISTROS.map((r) => r.ss).filter(Boolean))) expect(['p', 'u', 'm', 'd']).toContain(v);
  });
});

describe('octubre: la carta de John Jairo Girón', () => {
  const comentarios = REGISTROS.filter((r) => r.g === 'carrera' && r.t === 'Comentario');

  it('93 comentarios de una misma nota, cada uno con una sola etiqueta', () => {
    expect(comentarios).toHaveLength(93);
    expect(new Set(comentarios.map((r) => r.hilo)).size).toBe(1);
    for (const r of comentarios) expect(['f', 'd', 'p', 'c', 'o'], r.id).toContain(r.cr);
    for (const r of REGISTROS.filter((x) => x.g !== 'carrera' || x.t !== 'Comentario')) expect(r.cr, r.id).toBeUndefined();
  });

  it('9 lo respaldan, 27 dudan o critican, 15 discuten al partido, 7 hablan de la consulta y 35 sin valoración', () => {
    const c = (k: string) => comentarios.filter((r) => r.cr === k).length;
    expect([c('f'), c('d'), c('p'), c('c'), c('o')]).toEqual([9, 27, 15, 7, 35]);
    expect(story.octubre.categorias.map((x) => x.n)).toEqual([9, 27, 15, 7]);
    expect(story.octubre.sinValoracion).toBe(35);
  });

  it('ningún comentario del hilo nombra a Andrés Felipe Muñoz', () => {
    expect(comentarios.filter((r) => r.nm)).toHaveLength(0);
    expect(story.octubre.nombranAMunoz).toBe(0);
  });

  it('las tres citas existen en la base como comentarios del hilo, con enlace y sin cuentas', () => {
    expect(story.octubre.voces).toHaveLength(3);
    const porFila = new Map(cls.map((r) => [Number(r.fila), r]));
    for (const e of story.octubre.voces) {
      expect(porFila.get(e.fila)?.grupo, `fila ${e.fila}`).toBe('carrera');
      expect(porFila.get(e.fila)?.id).toBe(e.id);
      expect(e.url).toMatch(/^https:\/\//);
      expect(e.texto).not.toMatch(/@\w/);
    }
  });
});

describe('evidencias', () => {
  it('son cinco, existen en la base, tienen enlace público y tonos variados', () => {
    expect(EVIDENCIAS).toHaveLength(5);
    const porFila = new Map(cls.map((r) => [Number(r.fila), r]));
    for (const e of EVIDENCIAS) {
      const fila = porFila.get(e.fila);
      expect(fila, `fila ${e.fila}`).toBeTruthy();
      expect(fila!.id).toBe(e.id);
      expect(fila!.grupo).not.toBe('x');
      expect(e.url).toMatch(/^https:\/\//);
      expect(e.url).not.toContain('&amp;');
      expect(e.fecha).toMatch(/^2026-\d\d-\d\d$/);
      expect(e.texto.length).toBeGreaterThan(40);
    }
    expect(new Set(EVIDENCIAS.map((e) => e.tono)).size).toBeGreaterThanOrEqual(3);
  });

  it('no exponen nombres de usuario ni menciones @ de terceros', () => {
    for (const e of EVIDENCIAS) {
      expect(e.texto).not.toMatch(/@\w/);
      expect(e.autor).toMatch(/^(Usuario|Cuenta|Medio|Comentarista|Persona)/i);
    }
  });
});

describe('privacidad', () => {
  it('los datos publicados no contienen autores ni cuentas personales', () => {
    const json = JSON.stringify(REGISTROS);
    expect(json).not.toMatch(/@\w/);
    const conAutor = REGISTROS.filter((r) => r.a);
    expect(conAutor.every((r) => r.q === 'medio')).toBe(true);
  });

  it('la exportación original no está versionada', () => {
    expect(leer('.gitignore')).toMatch(/^data\/fuente\/\*$/m);
  });
});
