"""Gera os desenhos técnicos da abertura (src/desenhos/*.svg).

Cada ato é um SVG desenhado no estado montado. As peças levam atributos de
montagem (data-a, data-b, data-dx, data-dy); o script da página as afasta e
as traz de volta conforme o avanço. Sem JavaScript ou com movimento reduzido,
o desenho aparece montado.
"""

G = '#16191C'      # grafite (contorno)
PAPEL = '#F6F5F1'
CHAPA = '#E3E1DA'
CHAPA2 = '#CFCCC2'
METAL = '#8A9399'
ESCURO = '#2B3135'
COBRE = '#A84A16'
COBRE_V = '#C0702F'
COBRE_L = '#E8A066'
AGUA = '#2E6E9E'
LATAO = '#B8862F'
LATAO2 = '#93681F'


def peca(conteudo, a, b, dx=0, dy=0, extra=''):
    return (f'<g class="pc" data-a="{a}" data-b="{b}" data-dx="{dx}" '
            f'data-dy="{dy}"{extra}>{conteudo}</g>')


def rotulo(texto, pontos, tx, ty, ancora='middle'):
    pts = ' '.join(f'{x},{y}' for x, y in pontos)
    x0, y0 = pontos[0]
    return (f'<g class="rot"><polyline points="{pts}" fill="none" stroke="{G}" '
            f'stroke-width="1"/><circle cx="{x0}" cy="{y0}" r="3" fill="{G}"/>'
            f'<text x="{tx}" y="{ty}" text-anchor="{ancora}" fill="{G}">{texto}</text></g>')


def svg(vb, corpo, titulo):
    return (f'<svg viewBox="{vb}" role="img" aria-label="{titulo}" '
            f'xmlns="http://www.w3.org/2000/svg">{corpo}</svg>')


# --------------------------------------------------------------------------
# Ato 1 · Unidade condensadora (tipo aberta, para câmara frigorífica)
# Projeção oblíqua: profundidade D = (34, -20)
# --------------------------------------------------------------------------
def condensadora():
    s = f'stroke="{G}" stroke-width="1.5" stroke-linejoin="round"'
    base = (f'<polygon points="80,392 640,392 674,372 114,372" fill="{CHAPA}" {s}/>'
            f'<rect x="80" y="392" width="560" height="16" fill="{CHAPA2}" {s}/>'
            f'<polygon points="640,392 674,372 674,388 640,408" fill="{CHAPA2}" {s}/>'
            f'<rect x="98" y="408" width="34" height="8" fill="{ESCURO}"/>'
            f'<rect x="590" y="408" width="34" height="8" fill="{ESCURO}"/>')

    # Gabinete do condensador: face frontal com o bocal do ventilador
    aletas_lado = ''.join(
        f'<line x1="{620 + i * 34 / 12:.1f}" y1="{96 - i * 20 / 12 + 4:.1f}" '
        f'x2="{620 + i * 34 / 12:.1f}" y2="{392 - i * 20 / 12 - 4:.1f}" '
        f'stroke="{METAL}" stroke-width="1"/>' for i in range(1, 12))
    curvas = ''.join(
        f'<path d="M654,{y} a5,5 0 0 1 0,14" fill="none" stroke="{COBRE}" stroke-width="2"/>'
        for y in range(96, 352, 26))
    aletas_frente = ''.join(
        f'<line x1="{x}" y1="120" x2="{x}" y2="368" stroke="#4A5257" stroke-width="1"/>'
        for x in range(384, 600, 6))
    gabinete = (
        f'<defs><clipPath id="boca"><circle cx="490" cy="244" r="112"/></clipPath></defs>'
        f'<polygon points="360,96 620,96 654,76 394,76" fill="{CHAPA}" {s}/>'
        f'<polygon points="620,96 654,76 654,372 620,392" fill="{CHAPA2}" {s}/>'
        f'{aletas_lado}{curvas}'
        f'<rect x="360" y="96" width="260" height="296" fill="{PAPEL}" {s}/>'
        f'<circle cx="490" cy="244" r="112" fill="{ESCURO}"/>'
        f'<g clip-path="url(#boca)" opacity=".55">{aletas_frente}</g>'
        f'<circle cx="490" cy="244" r="112" fill="none" {s}/>'
        f'<circle cx="490" cy="244" r="120" fill="none" stroke="{G}" stroke-width="1"/>')

    pa = ('M0,-24 C34,-34 62,-78 46,-102 C30,-118 -6,-104 -14,-74 '
          'C-18,-56 -14,-38 -8,-24 Z')
    pas = ''.join(f'<path d="{pa}" transform="rotate({ang})" fill="{METAL}" {s}/>'
                  for ang in (0, 120, 240))
    ventilador = (f'<g transform="translate(490 244)"><g class="gira">{pas}'
                  f'<circle r="24" fill="{CHAPA2}" {s}/><circle r="7" fill="{G}"/></g></g>')

    raios = ''.join(
        f'<line x1="490" y1="244" x2="{490 + 112 * c:.1f}" y2="{244 + 112 * sn:.1f}" '
        f'stroke="{G}" stroke-width="1.2"/>'
        for c, sn in ((1, 0), (.7071, .7071), (0, 1), (-.7071, .7071),
                      (-1, 0), (-.7071, -.7071), (0, -1), (.7071, -.7071)))
    aneis = ''.join(f'<circle cx="490" cy="244" r="{r}" fill="none" stroke="{G}" '
                    f'stroke-width="1.4"/>' for r in (36, 60, 84, 108))
    grade = f'<g>{aneis}{raios}<circle cx="490" cy="244" r="14" fill="{G}"/></g>'

    compressor = (
        f'<rect x="146" y="366" width="20" height="14" fill="{ESCURO}"/>'
        f'<rect x="234" y="366" width="20" height="14" fill="{ESCURO}"/>'
        f'<path d="M150,250 A50,44 0 0 1 250,250 V356 A50,12 0 0 1 150,356 Z" fill="{ESCURO}" {s}/>'
        f'<path d="M150,300 A50,12 0 0 0 250,300" fill="none" stroke="#4A5257" stroke-width="1.5"/>'
        f'<path d="M166,232 A40,34 0 0 1 196,214" fill="none" stroke="#6B747A" stroke-width="3" stroke-linecap="round"/>'
        f'<rect x="240" y="272" width="26" height="30" rx="3" fill="{METAL}" {s}/>')

    reservatorio = (
        f'<rect x="276" y="330" width="70" height="34" rx="4" fill="{METAL}" {s}/>'
        f'<ellipse cx="276" cy="347" rx="7" ry="17" fill="{CHAPA2}" {s}/>'
        f'<ellipse cx="346" cy="347" rx="7" ry="17" fill="{METAL}" {s}/>'
        f'<rect x="300" y="364" width="8" height="10" fill="{ESCURO}"/>'
        f'<rect x="316" y="364" width="8" height="10" fill="{ESCURO}"/>')

    tubo = f'fill="none" stroke="{COBRE}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"'
    tubos = (
        f'<path class="tr" pathLength="1" d="M200,206 V150 H360" {tubo}/>'
        f'<path class="tr" pathLength="1" d="M360,347 H353" {tubo}/>'
        f'<path class="tr" pathLength="1" d="M311,330 V296" {tubo}/>'
        f'<path class="tr" pathLength="1" d="M150,320 H108" {tubo}/>')
    valvulas = (f'<rect x="302" y="282" width="18" height="14" rx="2" fill="{LATAO}" {s}/>'
                f'<rect x="100" y="311" width="14" height="18" rx="2" fill="{LATAO}" {s}/>')

    rot = (rotulo('COMPRESSOR', [(200, 214), (200, 60)], 200, 50)
           + rotulo('CONDENSADOR', [(637, 220), (690, 160), (690, 60)], 690, 50, 'end')
           + rotulo('VENTILADOR', [(520, 290), (540, 446)], 540, 458)
           + rotulo('RESERVATÓRIO DE LÍQUIDO', [(311, 360), (311, 446)], 311, 458))

    corpo = (peca(base, 0, .3, 0, 40)
             + peca(gabinete, .05, .45, 60, -40)
             + peca(ventilador, .3, .65, -70, 50, ' data-gira="1"')
             + peca(grade, .45, .8, -110, 70)
             + peca(compressor, .1, .45, -60, -120)
             + peca(reservatorio, .3, .65, -40, 60)
             + f'<g class="trc" data-a=".62" data-b=".9">{tubos}{valvulas}</g>'
             + rot)
    return svg('0 0 720 470', corpo, 'Unidade condensadora montada: base, compressor, '
               'condensador, ventilador com grade de proteção e reservatório de líquido.')


# --------------------------------------------------------------------------
# Ato 2 · Cabo de três condutores
# --------------------------------------------------------------------------
CONDUTORES = [  # (y, cor da isolação, cor do corte, ponta final da isolação)
    (124, '#2A2E31', '#4A5257', 470),
    (150, '#7FB3DC', '#5E95C2', 500),
    (176, '#3E8E41', '#2F6E32', 530),
]


def cabo():
    cobre, isol = '', ''
    for i, (y, cor, corte, fim) in enumerate(CONDUTORES):
        cobre += (f'<line x1="240" y1="{y}" x2="600" y2="{y}" stroke="{COBRE_V}" stroke-width="12"/>'
                  f'<line x1="240" y1="{y - 3}" x2="600" y2="{y - 3}" stroke="{COBRE_L}" stroke-width="1.5" stroke-dasharray="7 5"/>'
                  f'<line x1="240" y1="{y + 3}" x2="600" y2="{y + 3}" stroke="#8E4E1C" stroke-width="1.5" stroke-dasharray="7 5" stroke-dashoffset="6"/>'
                  f'<ellipse cx="600" cy="{y}" rx="3" ry="6" fill="{COBRE_L}" stroke="#8E4E1C" stroke-width="1"/>')
        faixa = (f'<line class="iso" data-i="{i}" x1="240" y1="{y - 4}" x2="{fim}" y2="{y - 4}" '
                 f'stroke="#E3C341" stroke-width="6"/>' if i == 2 else '')
        isol += (f'<line class="iso" data-i="{i}" x1="240" y1="{y}" x2="{fim}" y2="{y}" '
                 f'stroke="{G}" stroke-width="22"/>'
                 f'<line class="iso" data-i="{i}" x1="240" y1="{y}" x2="{fim}" y2="{y}" '
                 f'stroke="{cor}" stroke-width="19"/>{faixa}'
                 f'<ellipse class="iso-corte" data-i="{i}" cx="{fim}" cy="{y}" rx="4" ry="10" '
                 f'fill="{corte}" stroke="{G}" stroke-width="1"/>'
                 f'<ellipse class="iso-ponta" data-i="{i}" cx="{fim}" cy="{y}" rx="2.5" ry="6" fill="{COBRE_V}"/>')
    capa = (f'<rect class="capa" x="-10" y="108" width="260" height="84" fill="#2F3539"/>'
            f'<rect class="capa" x="-10" y="116" width="260" height="7" fill="#FFFFFF" opacity=".1"/>'
            f'<line class="capa-borda" x1="-10" y1="108" x2="250" y2="108" stroke="{G}" stroke-width="1.5"/>'
            f'<line class="capa-borda" x1="-10" y1="192" x2="250" y2="192" stroke="{G}" stroke-width="1.5"/>'
            f'<ellipse class="capa-corte" cx="250" cy="150" rx="8" ry="42" fill="#4A5257" stroke="{G}" stroke-width="1.5"/>')
    cota = (f'<g class="rot"><line x1="500" y1="196" x2="500" y2="236" stroke="{G}" stroke-width="1" stroke-dasharray="3 3"/>'
            f'<line x1="600" y1="160" x2="600" y2="236" stroke="{G}" stroke-width="1" stroke-dasharray="3 3"/>'
            f'<line x1="500" y1="228" x2="600" y2="228" stroke="{G}" stroke-width="1"/>'
            f'<path d="M500,228 l8,-4 v8 Z M600,228 l-8,-4 v8 Z" fill="{G}"/>'
            f'<text x="550" y="252" text-anchor="middle" fill="{G}">DECAPAGEM</text></g>')
    rot = (rotulo('CAPA', [(150, 108), (150, 50)], 150, 40)
           + rotulo('ISOLAÇÃO', [(400, 124), (400, 50)], 400, 40)
           + rotulo('CONDUTOR DE COBRE', [(570, 124), (640, 70), (640, 50)], 640, 40, 'end'))
    corpo = f'<g class="cabo">{cobre}{isol}{capa}</g>{cota}{rot}'
    return svg('0 0 720 280', corpo, 'Cabo de três condutores decapado: capa removida, '
               'isolação recuada e condutores de cobre expostos.')


# --------------------------------------------------------------------------
# Ato 3 · Ramal de água fria com registro, tê e joelho
# --------------------------------------------------------------------------
def ramal():
    s = f'stroke="{G}" stroke-width="1.5" stroke-linejoin="round"'
    tubo_cor, conex = '#EEF1F3', '#D5DCE1'

    def tubo_h(x0, x1):
        return (f'<rect x="{x0}" y="177" width="{x1 - x0}" height="26" fill="{tubo_cor}" {s}/>'
                f'<line x1="{x0 + 2}" y1="183" x2="{x1 - 2}" y2="183" stroke="#FFFFFF" stroke-width="2"/>')

    def tubo_v(x, y0, y1):
        return (f'<rect x="{x - 13}" y="{y0}" width="26" height="{y1 - y0}" fill="{tubo_cor}" {s}/>'
                f'<line x1="{x - 7}" y1="{y0 + 2}" x2="{x - 7}" y2="{y1 - 2}" stroke="#FFFFFF" stroke-width="2"/>')

    agua = (f'<path class="agua" d="M-10,190 H600 V10" fill="none" stroke="{AGUA}" '
            f'stroke-width="9" stroke-dasharray="16 10" stroke-linecap="butt"/>')

    registro = (f'<rect x="176" y="128" width="8" height="44" fill="{LATAO2}" {s}/>'
                f'<rect x="146" y="118" width="68" height="12" rx="6" fill="#B23A2A" {s}/>'
                f'<rect x="168" y="160" width="24" height="16" fill="{LATAO}" {s}/>'
                f'<path d="M150,172 H210 L216,190 L210,208 H150 L144,190 Z" fill="{LATAO}" {s}/>'
                f'<rect x="132" y="173" width="18" height="34" fill="{LATAO2}" {s}/>'
                f'<rect x="210" y="173" width="18" height="34" fill="{LATAO2}" {s}/>')
    te = (f'<rect x="330" y="173" width="80" height="34" rx="3" fill="{conex}" {s}/>'
          f'<rect x="353" y="200" width="34" height="42" rx="3" fill="{conex}" {s}/>'
          f'<line x1="342" y1="173" x2="342" y2="207" stroke="{G}" stroke-width="1"/>'
          f'<line x1="398" y1="173" x2="398" y2="207" stroke="{G}" stroke-width="1"/>'
          f'<line x1="353" y1="230" x2="387" y2="230" stroke="{G}" stroke-width="1"/>')
    joelho = (f'<path d="M566,173 H583 V138 H617 V193 Q617,207 603,207 H566 Z" fill="{conex}" {s}/>'
              f'<line x1="578" y1="173" x2="578" y2="207" stroke="{G}" stroke-width="1"/>'
              f'<line x1="583" y1="150" x2="617" y2="150" stroke="{G}" stroke-width="1"/>')
    tampao = f'<rect x="353" y="318" width="34" height="16" rx="4" fill="{conex}" {s}/>'
    seta = (f'<g class="rot"><line x1="40" y1="232" x2="104" y2="232" stroke="{G}" stroke-width="1.2"/>'
            f'<path d="M112,232 l-10,-5 v10 Z" fill="{G}"/>'
            f'<text x="40" y="254" fill="{G}">SENTIDO DO FLUXO</text></g>')
    rot = (rotulo('REGISTRO DE GAVETA', [(180, 124), (180, 52)], 180, 42)
           + rotulo('TÊ', [(387, 226), (450, 290)], 456, 294, 'start')
           + rotulo('JOELHO 90°', [(584, 160), (500, 92)], 492, 96, 'end'))

    corpo = (peca(tubo_h(-10, 140), 0, .3, -90, 0)
             + peca(tubo_h(218, 340), .15, .45, 0, -70)
             + peca(tubo_h(400, 576), .3, .6, 90, 0)
             + peca(tubo_v(370, 236, 322), .35, .6, 0, 70)
             + peca(tubo_v(600, 10, 144), .5, .75, 0, -80)
             + f'<g class="agua-g" data-a=".78" data-b=".95">{agua}</g>'
             + peca(registro, .1, .4, 0, -90)
             + peca(te, .25, .55, 0, -90)
             + peca(tampao, .4, .65, 0, 90)
             + peca(joelho, .45, .7, 60, -60)
             + seta + rot)
    return svg('0 0 720 340', corpo, 'Ramal de água fria montado: tubos, registro de '
               'gaveta, tê com derivação tampada e joelho de 90 graus, com a água em circulação.')


ATOS = [
    ('Refrigeração', 'Refrigeração comercial e industrial, com montagem de câmaras frigoríficas.',
     'DET. 01 · UNIDADE CONDENSADORA', condensadora),
    ('Elétrica', 'Instalação e manutenção de sistemas elétricos, do quadro de distribuição ao ponto de uso.',
     'DET. 02 · CABO DE TRÊS CONDUTORES', cabo),
    ('Hidráulica', 'Instalação e manutenção de sistemas hidráulicos, da entrada de água aos pontos de consumo.',
     'DET. 03 · RAMAL DE ÁGUA FRIA', ramal),
]

ENQUADRAMENTO_ESTREITO = {  # recorte usado em telas de até 600 px, sem os rótulos
    'condensadora': '70 66 620 360',
    'cabo': '-10 96 630 110',
    'ramal': '-10 0 650 340',
}

if __name__ == '__main__':
    # Uso: python3 ferramentas/desenhos.py  (a partir da raiz do projeto)
    from pathlib import Path
    destino = Path(__file__).resolve().parent.parent / 'src' / 'desenhos'
    for _, _, _, f in ATOS:
        nome = f.__name__
        svg_txt = f().replace('<svg ', f'<svg data-vb-estreito="{ENQUADRAMENTO_ESTREITO[nome]}" ', 1)
        (destino / f'{nome}.svg').write_text(svg_txt + '\n', encoding='utf-8')
        print('gerado', nome)
