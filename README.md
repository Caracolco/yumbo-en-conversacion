# Yumbo en Conversación

Informe ejecutivo interactivo sobre lo que se dice en redes y medios de **Andrés Felipe Muñoz**, exconcejal de Yumbo (Valle del Cauca) que inscribió el grupo «Mi Yumbo Primero» para buscar la Alcaldía por firmas.

Ocho pantallas en seis capítulos, sin filtros ni tablas: portada, qué está pasando, qué se dice de él, medios y gente, temas y voces con hallazgos. Misma identidad gráfica que *Cartagena en Conversación*, *Barrancabermeja en Conversación* y *Pereira en Conversación*.

> Es una muestra de publicaciones digitales (1 de enero – 16 de diciembre de 2026). No es una encuesta, no mide intención de voto ni representa a la población de Yumbo.

## Desarrollo

```bash
npm ci
npm run dev      # servidor local
npm test         # pruebas
npm run build    # tsc + vite build
```

## Documentación interna (no aparece en el informe)

**Fuente.** Exportación de Brand24 con 798 filas, 768 identificadores únicos y 30 filas repetidas. El archivo original **no se versiona** (`data/fuente/` está ignorado); su huella SHA-256 está en `data/fuente.sha256`.

**Proceso.** `npm run data` ejecuta `data/revision/clasificar.py` (genera `data/revision/clasificacion.tsv`, una fila por identificador con su motivo) y `scripts/build-data.ts` (verifica huella y cifras, y genera `src/data/*.json` y `data/auditoria/*`).

| Paso | Resultado |
|---|---|
| Deduplicación por identificador (se conserva la primera fila) | 768 |
| Pertinentes | 391 |
| Excluidos | 377 (284 ajenos, 52 publicaciones institucionales de la Alcaldía, 39 homónimos, 2 de otro municipio) |

**Grupos pertinentes.** Sus cuentas (98), otras personas o medios que lo nombran o responden a sus publicaciones (46), conversación sobre el letrero de Yumbo (151) y debate sobre otro aspirante (96).

**Homónimos excluidos.** Cuentas «Andres Felipe Muñoz👟» y similares en X, TikTok `andres51748`, un teniente de apellido Padilla, un ingeniero de Popayán, comentaristas «Echeverry» y «Gutierrez» y un periodista deportivo.

**Sentimiento.** No se usa el de Brand24. La opinión hacia él se revisó a mano en las 26 publicaciones de personas que lo nombran o le responden (17 favorables, 0 críticas, 6 sin opinión, 3 poco claras). Las reacciones al letrero (150 comentarios) y los asuntos que plantea la gente se asignaron a mano en `clasificar.py` (`RX_MANUAL`, `SS`, `TEMA_MANUAL`). Los reparos al letrero no se cuentan como críticas a él.

**Octubre.** El segundo pico (95 publicaciones en octubre) es el hilo de comentarios a una nota de Diario Occidente sobre la carta abierta de John Jairo Girón al Pacto Histórico. Los 93 comentarios se etiquetaron a mano en `CR_MANUAL` (`clasificar.py`): lo respaldan (9), dudan o critican (27), discuten al Pacto Histórico o a Petro (15), hablan de la consulta u otros nombres (7) y sin valoración (35). Las tres citas de la pantalla están en `data/revision/evidencias_octubre.tsv`. Lo que se dice del aspirante son opiniones de usuarios, no hechos comprobados.

**Límites.** El perfil personal de Facebook no se pudo leer (exige inicio de sesión) y la búsqueda web no halló cobertura independiente adicional sobre su candidatura. No se compara con otros aspirantes ni se infiere intención de voto.

**Privacidad.** Los datos publicados no incluyen autores ni cuentas personales: solo el medio, la fecha, la plataforma y el enlace público. Las evidencias citadas están en `data/revision/evidencias.tsv`.

**Pruebas.** `tests/clasificador.test.ts` (atribución del nombre y homónimos), `tests/datos.test.ts` (deduplicación, pertinencia, sentimientos, privacidad), `tests/fuente.test.ts` (contra la exportación original, se omite si no está) y `tests/report.test.tsx` (pantallas, cifras frente a textos, lenguaje y navegación).

## Publicación

GitHub Actions (`.github/workflows/deploy.yml`) ejecuta pruebas y compilación, y despliega en GitHub Pages (Settings → Pages → Source: GitHub Actions).
