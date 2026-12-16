#!/usr/bin/env python3
"""
Clasificación de la exportación de Brand24 para «Yumbo en Conversación».
Uso interno (no se publica en la interfaz): lee data/fuente/*.csv y escribe data/revision/clasificacion.tsv.

Reglas, en orden de precedencia:
 1. Duplicados: se conserva la primera fila de cada ID (la exportación repite 30 filas).
 2. Homónimos: otras personas llamadas Andrés Felipe Muñoz (cuentas de X de Cali y Medellín, teniente de la Policía
    del ataque en Padilla, ingeniero de Popayán, periodista deportivo, comentaristas «Echeverry» y «Gutierrez»).
 3. Cuentas propias de Andrés Felipe Muñoz Erazo: Instagram @andresfelipe.afm, X @andresfme08, TikTok @andresfelipeafm.
 4. Menciones de terceros que lo nombran (nombre completo, @, #AFM, «Mi Yumbo Primero», «Tenía que ser Muñoz»).
 5. Letrero de Yumbo: su proyecto más visible; medios y comentarios sobre el letrero aunque no lo nombren.
 6. Carrera a la Alcaldía de Yumbo 2027 sin nombrarlo (hilo de Pacto Histórico, renuncia de un aspirante).
 7. Todo lo demás se excluye con su motivo (ajeno, institucional, homónimo).
La búsqueda de Brand24 mezcló «candidatos Yumbo» con encuestas presidenciales, empleos, fútbol, Ecuador y España:
por eso la pertinencia no se decide por palabra clave sino por esta lista de reglas y excepciones manuales.
"""
import csv, html, re, sys, collections, os, unicodedata

csv.field_size_limit(10**9)
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SRC = os.path.join(ROOT, 'data/fuente/Brand24_Andres_Felipe_Munoz_20260101-20261216.csv')
OUT = os.path.join(ROOT, 'data/revision/clasificacion.tsv')


def fix(s):
    s = html.unescape(s or '')
    try:
        return s.encode('latin-1').decode('utf-8')
    except Exception:
        return s


def clean(s):
    return re.sub(r'\s+', ' ', fix(s)).strip()


rows = list(csv.DictReader(open(SRC, encoding='utf-8-sig', newline=''), delimiter=';'))
for i, r in enumerate(rows, 1):
    r['_f'] = i

OWN_AUTHOR = re.compile(r'^(𝐀𝐧𝐝𝐫𝐞|Andrés Felipe Muñoz Er|andresfelipeafm \(@andresfelipeafm\))')
HOMONYM_AUTHOR = re.compile(r'Andres Felipe Muñoz👟|^andres felipe muñoz \(@|andrespipe45', re.I)
HOMONYM_TEXT = re.compile(r'teniente andr[eé]s felipe mu[ñn]oz|periodista andr[eé]s felipe|Andres Felipe Mu[ñn]oz (Echeverry|Gutierrez)|liderados por Andr[eé]s Felipe Mu[ñn]oz, citadino pay', re.I)
NOMBRA = re.compile(
    r'andr[eé]s\s+felipe\s+mu[ñn]oz|mu[ñn]oz\s+erazo|@andresfme08|andresfelipe\.afm|#AFM\b|care\s*barbie|mi\s+yumbo\s+primero|tenia que ser mu[ñn]oz|concejal andres felipe', re.I)
LETRERO = re.compile(r'letrero', re.I)
MEDIOS = re.compile(
    r'revista semana|diario occidente|el pa[ií]s cali|radio reloj|tubarco|la voz de los robles|el tabloide|valle \+ noticias|aqu[ií] hay noticia|el pereirano|noticanal|felipe dominguez|la monja pictures|aldemar dominguez', re.I)
HILO_LETRERO = {'0f6e45', '20eb55', '19ac4c', '3609d3'}
HILO_CARRERA = {'d5365e'}
# Excepciones manuales (fila de la exportación → (grupo, motivo))
FORZAR = {
    2: ('carrera', 'aspirante que renunció a su aspiración en Yumbo'),
    164: ('carrera', 'columna sobre la carrera de 2027 en Yumbo'),
    165: ('carrera', 'columna sobre la carrera de 2027 en Yumbo'),
    635: ('el', 'comentario en publicación caleña que lo agradece como concejal de Yumbo'),
    13: ('el', 'comentario en la entrevista sobre su candidatura'),
    16: ('el', 'comentario en la entrevista sobre su candidatura'),
    425: ('el', 'alude a él como «exconcejal» que dejó el letrero como regalo'),
    89: ('carrera', 'comentario del hilo de la carrera; «andrez» no se puede atribuir con certeza'),
}
EXCLUIR = {
    41: 'hilo sobre otro aspirante (Cali)',
    42: 'hilo sobre otro aspirante (Cali)',
}

# Reacciones al letrero (comentarios): a=aplauden, c=critican prioridades o gestión, b=bromean, o=otros
CRIT = re.compile(
    r'para cuando|pa cuando|pa nunca|y las calles|calles|hospital|ladrone|robar|rob[oó]\b|robaria|sobrecosto|contaminaci|huele|olor|inseguridad|marihuan|mariguan|bareto|vicio|basurero|ch?ernob|tshernob|inservibles|podrido|atracad|cartucho|necesitamos|inversi[oó]n en|objeto|de qu[eé] sirve|y de que|eso pa|paque|pa que|para qu[eé]|millon|guerrilla|pueblucho|pueblerinos|peladero|copian|copia|absurd|monumentos|aburren|atraso|y las v[ií]as|la v[ií]a para|semáforos|sem[aá]foros|campa[ñn]as para|presupuesto|obras y desarrollo|falta cultura|desbalij|robe|ya para que|ya en el 2070|nada m[aá]s faltaba|desempleadas', re.I)
BROMA = re.compile(r'jaj|jej|😂|🤣|yumboli|yumbolli|yumbowood|yumboliw|holyumbo|caliwood|californika|yumbohill|yumbo\.city|kistan|luci[eé]rnaga|yambu|caliwork|tortuga|hollywood', re.I)
APLAUDE = re.compile(r'hermos|bonit|lindo|excelente|felicit|espectacular|bacano|bacan|que chimba|genial|orgullo|\bsuper\b|qued[oó]|se ve|que bien|gracias|amo yumbo|merece|iniciativa|bendic|👏|😍|ojal[aá] lo cu[ií]den|ojal[aá] y lo cuiden|logro|amén|amem|bien\b', re.I)

# Correcciones manuales a la reacción automática (revisadas una por una)
RX_MANUAL = {
    'c': [269, 276, 277, 283, 327, 355, 365, 381, 411, 399],
    'a': [282, 319, 324, 345, 356, 386, 389, 400],
    'b': [284, 346, 405, 416, 402],
    'o': [331, 294, 295, 296, 352, 358, 359, 393],
}
RX_FIJO = {f: k for k, fs in RX_MANUAL.items() for f in fs}

# Comentarios sobre la carta de John Jairo Girón al Pacto Histórico (hilo de octubre), revisados uno a uno:
# f lo respaldan · d dudan de él o critican la política local · p discuten al Pacto Histórico, a Petro o a la izquierda
# c hablan de la consulta o de otros nombres · o respuestas, preguntas y mensajes sin valoración
CR_MANUAL = {
    'f': [71, 98, 104, 110, 135, 138, 153, 155, 157],
    'd': [63, 73, 74, 75, 78, 80, 81, 84, 87, 88, 99, 101, 103, 105, 109, 111, 114, 116, 117, 119, 130, 133, 136, 151, 156, 160, 162],
    'p': [65, 66, 67, 72, 77, 92, 93, 106, 108, 112, 134, 139, 141, 154, 161],
    'c': [82, 83, 94, 137, 142, 152, 163],
    'o': [61, 64, 70, 76, 79, 89, 90, 91, 95, 100, 107, 113, 115, 120, 121, 122, 123, 124, 125, 126, 127, 128, 129, 131, 132, 143, 144, 145, 146, 147, 148, 149, 150, 158, 159],
}
CR_FIJO = {f: k for k, fs in CR_MANUAL.items() for f in fs}

# Sentimiento dirigido a él (solo menciones de terceros que lo nombran). Revisión manual por fila.
# p=favorable, n=crítico, u=informativo o sin valoración sobre él, m=mixto, d=no determinable
SS = {
    4: 'p', 7: 'u', 8: 'u', 9: 'u', 10: 'u', 11: 'p', 13: 'd', 16: 'd', 48: 'u', 171: 'u', 184: 'p', 185: 'p',
    211: 'u', 363: 'p', 383: 'p', 396: 'p', 424: 'd', 425: 'p', 560: 'p', 575: 'p', 619: 'p', 623: 'p', 635: 'p',
    678: 'p', 679: 'p', 785: 'p', 796: 'p',
}

# Asuntos que plantea la gente (revisión manual, comentario por comentario; no hay detección automática).
# via=calles, vías y transporte · amb=aire, olor, agua y basuras · cor=sospechas sobre el dinero público y clientelismo (alegaciones, no hechos)
# seg=inseguridad y droga · pol=desconfianza hacia «los mismos de siempre» · sal=salud
TEMA_MANUAL = {
    'via': [285, 337, 360, 373, 388, 415, 420, 328, 755, 783, 784, 788, 789, 637],
    'amb': [269, 280, 281, 291, 309, 320, 321, 325, 350, 364, 395, 397, 398],
    'cor': [293, 302, 308, 351, 384, 414, 429, 136, 160, 92],
    'seg': [273, 279, 286, 309, 333, 334, 349, 374],
    'pol': [75, 80, 88, 101, 103, 119, 156],
    'sal': [406],
}
TEMA_DE = collections.defaultdict(list)
for _k, _fs in TEMA_MANUAL.items():
    for _f in _fs:
        TEMA_DE[_f].append(_k)

# Lo que publica él: una sola etiqueta por publicación, por orden de prioridad
PROPIA = [
    ('cam', r'mi yumbo primero|registradur|firmas|voluntariado|alcald[ií]a de yumbo|aspiraci|AF1M|más rápido que nunca|solo salen cada 4 años'),
    ('let', r'letrero|la “?y”?\b|YUMBO ya luce|las letras|luz que ilumina|icono yumbeño|letras'),
    ('sis', r'sismo|terremoto|damnific|reconstru|emergencia|casas entregadas|7:34'),
    ('ges', r'predial|multas|impuest|descuento|control pol[ií]tico|acci[oó]n popular|inundaciones|v[ií]a yumbo|curva del puerto|contratista|carta al alcalde|transporte p[uú]blico|pasaje|busetas|basura|camiones|ecosistema|salud p[uú]blica|agua\b|concejo|concejal'),
    ('cer', r'galer[ií]a|plaza de mercado|emprend|comerci|vendedores|entreperrado|cafecito|barrio|cumplea|ni[ñn]os|deport|f[uú]tbol|judo|biblioteca|libro|jornada de salud|juventud|jovenes|torneo|selecci[oó]n|disfraces|familia|bomberos|monta[ñn]a|atardecer'),
]
PROPIA_RE = [(k, re.compile(v, re.I)) for k, v in PROPIA]


def plataforma(r):
    return {'Facebook': 'Facebook', 'X (Twitter)': 'X', 'Instagram': 'Instagram', 'TikTok': 'TikTok', 'Websites': 'Sitios web', 'Audio/Video': 'Audio y video'}.get(r['Domain group'], 'Otros')


def formato(r):
    return {'Comment': 'Comentario', 'Article': 'Artículo', 'Reels': 'Video', 'Video': 'Video', 'Shorts': 'Video'}.get(r['Specific type'], 'Publicación')


def main():
    seen, filas = {}, []
    dup = []
    for r in rows:
        if r['id'] in seen:
            dup.append((r['_f'], seen[r['id']]))
            continue
        seen[r['id']] = r['_f']
        filas.append(r)

    out = []
    for r in filas:
        f = r['_f']
        t = clean(r['Title'] + ' ' + r['Content of posts'])
        ctx = clean(r['Context'])
        autor = unicodedata.normalize('NFC', r['Author'] or '')
        hilo = r['Thread ID'][-6:]
        es_com = r['Specific type'] == 'Comment'
        link = r['Link to the source']
        grupo, quien, motivo = '', '', ''

        propia = bool(OWN_AUTHOR.match(autor)) and not es_com
        if f in EXCLUIR:
            grupo, motivo = 'x', EXCLUIR[f]
        elif HOMONYM_AUTHOR.search(autor) or HOMONYM_TEXT.search(t):
            grupo, motivo = 'x', 'homonimo'
        elif propia:
            grupo, quien = 'propia', 'propia'
        elif f in FORZAR:
            grupo, motivo = FORZAR[f]
        elif NOMBRA.search(t) or (es_com and ('andresfelipeafm' in link or 'andresfme08' in link)):
            grupo = 'el'
        elif es_com and 'andresfelipeafm' in link.lower():
            grupo = 'el'
        elif '@andresfme08' in t.lower():
            grupo = 'el'
        elif LETRERO.search(t) or (es_com and (hilo in HILO_LETRERO or LETRERO.search(ctx))):
            grupo = 'letrero'
        elif es_com and hilo in HILO_CARRERA:
            grupo = 'carrera'
        else:
            if re.search(r'alcald[ií]a yumbo|alcaldiayumbo', autor, re.I):
                grupo, motivo = 'x', 'institucional'
            else:
                grupo, motivo = 'x', 'ajeno'

        if grupo != 'x' and grupo != 'propia':
            if es_com:
                quien = 'gente'
            elif r['Specific type'] == 'Article' or MEDIOS.search(autor) or re.search(r'semana\.com|ciudadregion|pulzo', link, re.I):
                quien = 'medio'
            else:
                quien = 'gente'
        if grupo == 'x':
            quien = ''
        a = ''
        if quien == 'medio':
            a = re.sub(r'\s*\(@.*$', '', autor).strip()
            if re.search(r'eltiempo\.com', link, re.I):
                a = 'El Tiempo'  # la firma de una nota es de una persona: se publica solo el medio
            if not a:
                m = re.search(r'semana', link, re.I)
                a = 'Semana' if m else (r['Domain'] or 'Medio digital')
        ss = SS.get(f, '') if grupo == 'el' else ''
        if grupo == 'el' and quien == 'gente' and not ss:
            ss = 'u'
        rx = ''
        if grupo == 'letrero' and es_com:
            if CRIT.search(t):
                rx = 'c'
            elif BROMA.search(t) and not APLAUDE.search(t):
                rx = 'b'
            elif APLAUDE.search(t):
                rx = 'a'
            elif BROMA.search(t):
                rx = 'b'
            else:
                rx = 'o'
            rx = RX_FIJO.get(f, rx)
        temas = []
        if grupo == 'propia':
            temas = [next((k for k, rgx in PROPIA_RE if rgx.search(t)), 'ide')]
        elif grupo != 'x' and quien != 'medio':
            temas = TEMA_DE.get(f, [])
        out.append(dict(fila=f, id=r['id'], fecha=r['Created'][:10], plataforma=plataforma(r), formato=formato(r), grupo=grupo, quien=quien,
                        autor_medio=a, nombra='1' if NOMBRA.search(t) else '0', let='1' if (LETRERO.search(t) or hilo in HILO_LETRERO) and grupo != 'x' else '0', ss=ss, rx=rx, cr=(CR_FIJO.get(f, '') if grupo == 'carrera' and es_com else ''), temas=','.join(temas), hilo=hilo,
                        motivo=motivo, b24=(r['Sentiment'] or 'vacio').lower(), url=link))
    head = ['fila', 'id', 'fecha', 'plataforma', 'formato', 'grupo', 'quien', 'autor_medio', 'nombra', 'let', 'ss', 'rx', 'cr', 'temas', 'hilo', 'motivo', 'b24', 'url']
    with open(OUT, 'w', encoding='utf-8') as fh:
        fh.write('\t'.join(head) + '\n')
        for o in out:
            fh.write('\t'.join(str(o[h]).replace('\t', ' ') for h in head) + '\n')
    c = collections.Counter((o['grupo'], o['quien']) for o in out)
    print('filas', len(rows), 'ids únicos', len(filas), 'repetidas', len(dup))
    for k, v in sorted(c.items()):
        print(k, v)
    print('motivos', collections.Counter(o['motivo'] for o in out if o['grupo'] == 'x'))


if __name__ == '__main__':
    main()
