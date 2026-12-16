/**
 * Reglas del clasificador (data/revision/clasificar.py): atribución del nombre y exclusión de homónimos.
 * Se leen los patrones directamente del script para probar exactamente lo que se ejecuta.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const py = readFileSync(new URL('../data/revision/clasificar.py', import.meta.url), 'utf8');
function patron(nombre: string): RegExp {
  const m = py.match(new RegExp(`^${nombre} = re\\.compile\\(\\s*r'((?:[^'\\\\]|\\\\.)*)'(?:, re\\.I)?\\)`, 'm'));
  if (!m) throw new Error(`No se encontró ${nombre}`);
  const ignora = new RegExp(`^${nombre} = re\\.compile\\(\\s*r'(?:[^'\\\\]|\\\\.)*', re\\.I\\)`, 'm').test(py);
  return new RegExp(m[1], ignora ? 'i' : '');
}

const NOMBRA = patron('NOMBRA');
const HOMONIMO_TEXTO = patron('HOMONYM_TEXT');
const HOMONIMO_AUTOR = patron('HOMONYM_AUTHOR');
const PROPIA = patron('OWN_AUTHOR');

describe('atribución del nombre', () => {
  it.each([
    'Andrés Felipe Muñoz es el próximo alcalde de Yumbo',
    'andres felipe munoz inscribió su movimiento',
    'Andres Felipe Muñoz Erazo, exconcejal',
    'Gracias @andresfme08 por el letrero',
    'Visiten instagram.com/andresfelipe.afm',
    'Vamos con #AFM',
    'La Care Barbie de Yumbo',
    'Mi Yumbo Primero recoge firmas',
    'Tenia que ser Muñoz el del letrero',
    'El concejal Andres Felipe Muñoz',
  ])('lo nombra: %s', (t) => expect(NOMBRA.test(t)).toBe(true));

  it.each([
    'El letrero de Yumbo se ve lindo',
    'Muñoz y Pérez juegan hoy en el estadio',
    'Andrés Felipe Gómez fue elegido concejal',
    'El AFM abrió ayer en Cali',
  ])('no lo nombra: %s', (t) => expect(NOMBRA.test(t)).toBe(false));

  it('reconoce sus cuentas propias y no confunde a quienes solo se le parecen', () => {
    expect(PROPIA.test('andresfelipeafm (@andresfelipeafm)')).toBe(true);
    expect(PROPIA.test('Andrés Felipe Muñoz Erazo')).toBe(true);
    expect(PROPIA.test('Usuario de Facebook')).toBe(false);
    expect(PROPIA.test('Daniela (@daniela_andresfelipeafm)')).toBe(false);
  });
});

describe('exclusión de homónimos', () => {
  it.each([
    'El teniente Andrés Felipe Muñoz Padilla fue capturado',
    'Detenido el periodista Andrés Felipe Muñoz en Popayán',
    'Andres Felipe Muñoz Echeverry comentó la noticia',
    'Andres Felipe Muñoz Gutierrez opinó en el video',
  ])('texto de un homónimo: %s', (t) => expect(HOMONIMO_TEXTO.test(t)).toBe(true));

  it.each(['Andres Felipe Muñoz👟 (@andresm)', 'andres felipe muñoz (@andres_fm)', 'andrespipe45'])('autor homónimo: %s', (a) => expect(HOMONIMO_AUTOR.test(a)).toBe(true));

  it('el texto del exconcejal no se excluye como homónimo', () => {
    expect(HOMONIMO_TEXTO.test('El exconcejal Andrés Felipe Muñoz Erazo presentó el letrero')).toBe(false);
    expect(HOMONIMO_AUTOR.test('andresfelipeafm (@andresfelipeafm)')).toBe(false);
  });
});
