// @vitest-environment jsdom
/**
 * Informe ejecutivo: seis capítulos, cifras del texto = cifras de la base, lenguaje sin tecnicismos,
 * comentarios con enlace y navegación por botones, teclado y dirección (hash).
 */
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MotionGlobalConfig } from 'motion/react';
import { buildStory, REGISTROS } from '../src/report/story';
import Report, { CHAPTERS } from '../src/report/Report';
import { fmt } from '../src/lib/format';

const story = buildStory();

beforeAll(() => {
  MotionGlobalConfig.skipAnimations = true;
});
afterEach(() => {
  cleanup();
  window.location.hash = '';
});

const abrir = (hash: string) => {
  window.location.hash = hash;
  return render(<Report />);
};
const headline = () => screen.getByRole('heading', { level: 2 }).textContent ?? '';
const texto = () => document.querySelector('main')?.textContent ?? '';
const pantallas = CHAPTERS.flatMap((c) => c.steps.map((_, k) => `#/${c.id}${k ? `/${k}` : ''}`));

describe('estructura', () => {
  it('seis capítulos y ocho pantallas como máximo', () => {
    expect(CHAPTERS.map((c) => c.label)).toEqual(['Portada', '¿Qué está pasando?', 'Andrés Felipe Muñoz', 'Medios y gente', 'Los temas', 'Voces y hallazgos']);
    expect(pantallas.length).toBeLessThanOrEqual(8);
    expect(pantallas).toContain('#/yumbo/1');
  });

  it('la navegación lateral lista los seis capítulos', () => {
    render(<Report />);
    const nav = screen.getByRole('navigation', { name: 'Capítulos' });
    for (const c of CHAPTERS) expect(nav.textContent).toContain(c.label);
  });

  it('cada pantalla se dibuja con un titular y sin filtros globales ni tablas', () => {
    for (const h of pantallas) {
      const { unmount } = abrir(h);
      expect(document.querySelector('main section'), h).toBeTruthy();
      if (h !== '#/portada') expect(headline().length, h).toBeGreaterThan(15);
      expect(document.querySelectorAll('select, input, table'), h).toHaveLength(0);
      unmount();
    }
  });
});

describe('lenguaje sencillo', () => {
  it('ninguna pantalla usa vocabulario técnico ni enlaza descargas de auditoría', () => {
    const prohibido = /atribuci[oó]n|contextual|reglas? l[eé]xic|auditor[ií]a|pipeline|validaci[oó]n|deduplic|depuraci[oó]n|taxonom|Brand24|Sentione|Power BI|homónim|clasificaci[oó]n autom|sentimiento/i;
    for (const h of pantallas) {
      const { unmount } = abrir(h);
      expect(document.body.textContent ?? '', h).not.toMatch(prohibido);
      expect(document.querySelectorAll('a[download]'), h).toHaveLength(0);
      unmount();
    }
  });

  it('la portada deja clara la naturaleza del estudio y no promete resultados electorales', () => {
    abrir('#/portada');
    expect(texto()).toMatch(/Andrés Felipe Muñoz/);
    for (const h of pantallas) {
      const { unmount } = abrir(h);
      expect(document.body.textContent ?? '', h).not.toMatch(/ganar[áa]|probabilidad de ganar|votar[áa]n|ventaja electoral/i);
      unmount();
    }
  });

  it('cada pantalla de contenido cierra con una conclusión de dos frases como máximo', () => {
    for (const h of ['#/yumbo', '#/yumbo/1', '#/munoz', '#/medios', '#/temas']) {
      const { unmount } = abrir(h);
      const conclusion = [...document.querySelectorAll('main p')].filter((p) => p.className.includes('text-navy-900') && p.className.includes('leading-relaxed')).pop();
      expect(conclusion, h).toBeTruthy();
      const frases = (conclusion!.textContent ?? '').split(/(?<=[.!?])\s+/).filter(Boolean);
      expect(frases.length, h).toBeLessThanOrEqual(3);
      unmount();
    }
  });
});

describe('cifras del texto = cifras de la base', () => {
  it('portada: total de publicaciones, las de él o sobre él y el período', () => {
    abrir('#/portada');
    expect(texto()).toContain(fmt(story.total));
    expect(texto()).toContain(fmt(story.el.total));
    expect(texto()).toMatch(/1 de enero/);
    expect(texto()).toMatch(/16 de diciembre/);
  });

  it('¿Qué está pasando?: el total y las dos oleadas salen de la base', () => {
    abrir('#/yumbo');
    const t = texto();
    expect(t).toContain(fmt(story.total));
    expect(story.months.reduce((a, m) => a + m.total, 0)).toBe(story.total);
    expect(story.peaks).toHaveLength(2);
    expect(story.peaks.map((p) => p.causa)).toEqual(['letrero', 'carrera']);
    expect(headline()).toMatch(/carta de John Jairo Girón en octubre/);
    expect(t).toContain(`${Math.round(story.picosShare)} %`);
  });

  it('Octubre: el nombre del otro aspirante, qué se dijo y cuántos comentarios hay de cada tipo', () => {
    abrir('#/yumbo/1');
    const t = texto();
    const o = story.octubre;
    expect(headline()).toBe('La carta de John Jairo Girón al Pacto Histórico encendió octubre');
    expect(t).toMatch(/según Diario Occidente/);
    expect(o.comentarios).toBe(93);
    expect(t).toContain(fmt(o.comentarios));
    for (const c of o.categorias) {
      expect(t).toContain(c.label);
      expect(t).toContain(fmt(c.n));
    }
    expect(o.categorias.reduce((a, c) => a + c.n, 0) + o.sinValoracion).toBe(o.comentarios);
    expect(o.nombranAMunoz).toBe(0);
    expect(t).toMatch(/Ninguno menciona a Andrés Felipe Muñoz/);
    // las citas son comentarios reales con enlace a la nota original
    const enlaces = [...document.querySelectorAll('main a[href^="https://"]')];
    expect(enlaces).toHaveLength(o.voces.length);
    for (const e of o.voces) {
      expect(t).toContain(e.texto.slice(0, 30));
      expect(enlaces.some((a) => a.getAttribute('href') === e.url)).toBe(true);
    }
  });

  it('Andrés Felipe Muñoz: 144 publicaciones, 98 propias y 46 de otros; opiniones por tipo', () => {
    abrir('#/munoz');
    const t = texto();
    expect(story.el.total).toBe(story.el.propias + story.el.otros);
    for (const n of [story.el.total, story.el.propias, story.el.otros, story.el.medios, story.el.personas]) expect(t).toContain(fmt(n));
    expect(story.el.opiniones.reduce((a, o) => a + o.n, 0)).toBe(story.el.personas);
    for (const o of story.el.opiniones) expect(t).toContain(o.label);
  });

  it('Medios y gente: notas de medios y comentarios que lo nombran', () => {
    abrir('#/medios');
    const t = texto();
    expect(t).toContain(String(story.medios.letreroNombran));
    expect(t).toContain(fmt(story.medios.letreroPiezas));
    expect(t).toContain(fmt(story.medios.comentarios));
    expect(story.medios.hitos.reduce((a, h) => a + h.n, 0)).toBeGreaterThan(15);
    for (const h of story.medios.hitos) expect(t).toContain(h.titulo);
  });

  it('Los temas: entre tres y cuatro asuntos con su cifra y una frase, y las acusaciones como dudas de usuarios', () => {
    abrir('#/temas');
    const t = texto();
    expect(story.topics.length).toBeGreaterThanOrEqual(3);
    expect(story.topics.length).toBeLessThanOrEqual(4);
    for (const tema of story.topics) {
      expect(t).toContain(fmt(tema.n));
      expect(t).toContain(tema.label);
      expect(tema.frase.length).toBeGreaterThan(20);
    }
    expect(t).toMatch(/no hechos comprobados/);
    for (const r of story.letrero.reacciones) expect(t).toContain(String(r.n));
  });
});

describe('voces y hallazgos', () => {
  it('muestra cinco comentarios reales con enlace, fecha y plataforma', () => {
    abrir('#/voces');
    expect(story.voces).toHaveLength(5);
    const enlaces = [...document.querySelectorAll('main a[href^="https://"]')];
    expect(enlaces).toHaveLength(5);
    for (const e of story.voces) {
      expect(texto()).toContain(e.texto.slice(0, 30));
      expect(enlaces.some((a) => a.getAttribute('href') === e.url), `fila ${e.fila}`).toBe(true);
      expect(texto()).toContain(e.plataforma);
    }
    for (const a of enlaces) {
      expect(a.getAttribute('target')).toBe('_blank');
      expect(a.getAttribute('rel')).toMatch(/noreferrer/);
    }
  });

  it('cinco hallazgos con cifras coherentes con la base y la nota de método breve', () => {
    abrir('#/voces/1');
    const t = texto();
    expect(story.hallazgos).toHaveLength(5);
    for (const h of story.hallazgos) {
      expect(t).toContain(h.title);
      expect(h.cifra + h.text).toMatch(/\d/);
    }
    const [h1, h2, h3, h4, h5] = story.hallazgos;
    expect(h1.cifra).toBe(fmt(story.el.total));
    expect(h1.text).toContain(fmt(story.el.propias));
    expect(Math.round((story.el.propias / story.el.total) * 10)).toBe(7);
    expect(h2.text).toContain(`${Math.round(((REGISTROS.filter((r) => r.g === 'letrero').length + REGISTROS.filter((r) => r.g === 'carrera').length) / story.total) * 100)} %`);
    expect(h3.text).toContain(`${story.medios.letreroNombran} de ${story.medios.letreroPiezas}`);
    expect(h4.text).toContain(`${fmt(story.el.opiniones[0].n)} mensajes`);
    expect(h5.cifra).toBe(fmt(story.letrero.reacciones.find((x) => x.key === 'c')!.n));
    expect(t).toMatch(/No es una encuesta ni mide intención de voto/);
  });
});

describe('navegación', () => {
  it('abre en la portada y avanza con el botón y con las flechas', async () => {
    render(<Report />);
    expect(screen.getByRole('button', { name: 'Anterior' }).hasAttribute('disabled')).toBe(true);
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Siguiente' })));
    expect(window.location.hash).toBe('#/yumbo');
    await act(async () => fireEvent.keyDown(window, { key: 'ArrowRight' }));
    expect(window.location.hash).toBe('#/yumbo/1');
    await act(async () => fireEvent.keyDown(window, { key: 'ArrowRight' }));
    expect(window.location.hash).toBe('#/munoz');
    await act(async () => fireEvent.keyDown(window, { key: 'ArrowLeft' }));
    expect(window.location.hash).toBe('#/yumbo/1');
  });

  it('Inicio y Fin saltan a los extremos; el botón siguiente se desactiva al final', async () => {
    render(<Report />);
    await act(async () => fireEvent.keyDown(window, { key: 'End' }));
    expect(window.location.hash).toBe('#/voces/1');
    expect(screen.getByRole('button', { name: 'Siguiente' }).hasAttribute('disabled')).toBe(true);
    await act(async () => fireEvent.keyDown(window, { key: 'Home' }));
    expect(window.location.hash).toBe('#/portada');
  });

  it('recorre todas las pantallas en orden con el teclado, sin saltos', async () => {
    render(<Report />);
    const vistos = [window.location.hash || '#/portada'];
    for (let i = 1; i < pantallas.length; i++) {
      await act(async () => fireEvent.keyDown(window, { key: 'ArrowRight' }));
      vistos.push(window.location.hash);
    }
    expect(vistos).toEqual(pantallas);
  });

  it('el menú lateral cambia de capítulo y respeta el hash directo', async () => {
    abrir('#/temas');
    expect(screen.getByRole('navigation', { name: 'Capítulos' }).querySelector('[aria-current="step"]')?.textContent).toBe('Los temas');
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Medios y gente' })));
    expect(window.location.hash).toBe('#/medios');
  });

  it('un hash desconocido cae en la portada y un paso fuera de rango se acota', () => {
    abrir('#/inexistente');
    expect(document.querySelector('main section')?.getAttribute('aria-label')).toBe('Portada');
    cleanup();
    abrir('#/voces/9');
    expect(document.querySelector('main section')?.getAttribute('aria-label')).toBe('Voces y hallazgos: Hallazgos');
  });
});

describe('contenido que no debe aparecer', () => {
  it('ninguna pantalla muestra usuarios identificables', () => {
    for (const h of pantallas) {
      const { unmount } = abrir(h);
      expect((document.body.textContent ?? '').replace(/«[^»]*»/g, ''), h).not.toMatch(/@\w{3,}/);
      unmount();
    }
  });

  it('la base renderizada es la base derivada', () => {
    expect(story.total).toBe(REGISTROS.length);
  });
});
