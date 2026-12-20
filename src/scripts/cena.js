// Cena 3D da abertura: um módulo técnico desenhado só com linhas, em quatro
// camadas independentes (obras e estruturas, refrigeração, elétrica, hidráulica).
// Nada vem de arquivos externos: toda a geometria é gerada aqui.
// Cada camada tem uma energia de 0 a 1. Apagada, é um traço cinza; energizada,
// acende em azul, e pulsos de luz correm pelos cabos e tubos. A câmera, a
// separação das camadas e a energia seguem o estado escolhido (0 = visão geral,
// 1 a 4 = uma camada), sempre com suavização.
import * as THREE from 'three';

const AZUL = 0x2f5bff;
const AZUL_CLARO = 0x8fb0ff;
const BRANCO = 0xeaf0ff;
const APAGADO = 0x434a5a;

const v = (x, y, z) => new THREE.Vector3(x, y, z);

// separação vertical de cada camada quando o módulo está "aberto"
const ABERTURA = { obras: -1.6, hidraulica: -0.6, eletrica: 0.5, refrigeracao: 1.6 };

// ordem dos estados: 0 visão geral, depois as camadas na ordem do site
const ESTADOS = [
  { ativa: null, pos: v(11, 6.2, 14), alvo: v(0.2, 0.5, 0), abertura: 0.55 },
  { ativa: 'refrigeracao', pos: v(11, 5.6, 11.5), alvo: v(2.0, 2.4, -0.3), abertura: 1 },
  { ativa: 'eletrica', pos: v(3.5, 6.2, 13), alvo: v(0.2, 2.0, -1), abertura: 1 },
  { ativa: 'hidraulica', pos: v(5, 3.6, 12.5), alvo: v(-1.0, 0.0, 1), abertura: 1 },
  { ativa: 'obras', pos: v(-11, 4.5, 12.5), alvo: v(0, 0, 0), abertura: 1 },
];

// Pontos da maquete que recebem rótulo na página (coordenadas locais de cada camada).
// A página projeta cada um na tela a cada quadro (ver projetar) e posiciona o texto.
const ANCORAS = [
  { camada: 'refrigeracao', estado: 1, nome: 'Condensadora', p: v(4.4, 1.5, 0.2) },
  { camada: 'refrigeracao', estado: 1, nome: 'Evaporadora', p: v(-1.2, 2.55, -1.2) },
  { camada: 'refrigeracao', estado: 1, nome: 'Linha frigorífica', p: v(2.0, 1.9, -0.3) },
  { camada: 'eletrica', estado: 2, nome: 'Quadro de distribuição', p: v(-2.8, 1.5, -1.85) },
  { camada: 'eletrica', estado: 2, nome: 'Cabeamento', p: v(1.2, 2.85, -1.85) },
  { camada: 'eletrica', estado: 2, nome: 'Luminária', p: v(0, 2.9, 0.5) },
  { camada: 'hidraulica', estado: 3, nome: 'Reservatório', p: v(-4.2, 1.2, 0.3) },
  { camada: 'hidraulica', estado: 3, nome: 'Registro', p: v(-3.6, 0.85, 1.6) },
  { camada: 'hidraulica', estado: 3, nome: 'Tubulação', p: v(0.8, 0.35, 1.6) },
  { camada: 'obras', estado: 4, nome: 'Estrutura metálica', p: v(3, 3, 2) },
  { camada: 'obras', estado: 4, nome: 'Cobertura', p: v(0, 3.9, 0) },
  { camada: 'obras', estado: 4, nome: 'Base', p: v(-3, -0.1, 2) },
].map((a) => ({ ...a, x: 0, y: 0, visivel: false }));

function criarCamada(nome) {
  return { nome, grupo: new THREE.Group(), mats: [], pulsos: [], rotores: [], e: 0.4, alvo: 0.4 };
}

function material(camada, ativo = BRANCO, tipo = 'linha', opacidade = 1) {
  const base = { transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending };
  const m = tipo === 'linha' ? new THREE.LineBasicMaterial(base) : new THREE.MeshBasicMaterial(base);
  m.userData = { ativo: new THREE.Color(ativo), apagado: new THREE.Color(APAGADO), op: opacidade };
  m.color.copy(m.userData.apagado);
  camada.mats.push(m);
  return m;
}

function segmentos(pts, mat) {
  return new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), mat);
}
function caixa(w, h, d, x, y, z, mat) {
  const l = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(w, h, d)), mat);
  l.position.set(x, y, z);
  return l;
}
function cilindro(r, h, x, y, z, mat, { deitado = false, topo = r } = {}) {
  const geo = new THREE.EdgesGeometry(new THREE.CylinderGeometry(topo, r, h, 16), 15);
  const l = new THREE.LineSegments(geo, mat);
  l.position.set(x, y, z);
  if (deitado) l.rotation.z = Math.PI / 2;
  return l;
}
function anel(r, x, y, z, mat, seg = 40) {
  const pts = [];
  for (let i = 0; i <= seg; i++) {
    const a = (i / seg) * Math.PI * 2;
    pts.push(v(Math.cos(a) * r, 0, Math.sin(a) * r));
  }
  const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), mat);
  l.position.set(x, y, z);
  return l;
}
function caminho(pontos) {
  const cp = new THREE.CurvePath();
  for (let i = 0; i < pontos.length - 1; i++) cp.add(new THREE.LineCurve3(pontos[i], pontos[i + 1]));
  return cp;
}
function tubo(camada, curva, raio, matTubo, pulsos = 3, velocidade = 0.12) {
  const malha = new THREE.Mesh(new THREE.TubeGeometry(curva, 96, raio, 6, false), matTubo);
  camada.grupo.add(malha);
  const matPulso = new THREE.MeshBasicMaterial({ color: BRANCO, transparent: true, depthTest: false, blending: THREE.AdditiveBlending });
  for (let i = 0; i < pulsos; i++) {
    const p = new THREE.Mesh(new THREE.SphereGeometry(raio * 1.35, 10, 8), matPulso);
    camada.grupo.add(p);
    camada.pulsos.push({ malha: p, curva, deslocamento: i / pulsos, velocidade });
  }
}
function helice(camada, x, y, z, raio, mat) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  for (let k = 0; k < 3; k++) {
    const pa = caixa(raio * 0.92, 0.012, raio * 0.3, raio * 0.5, 0, 0, mat);
    pa.rotation.y = (k * Math.PI * 2) / 3;
    pa.rotation.x = 0.28;
    const eixo = new THREE.Group();
    eixo.rotation.y = (k * Math.PI * 2) / 3;
    pa.rotation.y = 0;
    eixo.add(pa);
    g.add(eixo);
  }
  camada.grupo.add(g);
  camada.rotores.push({ g, vel: 7 });
}

/* ---------------- Camadas ---------------- */

function estrutura(c) {
  const m = material(c, BRANCO);
  const fraco = material(c, AZUL_CLARO, 'linha', 0.45);
  const g = c.grupo;
  [-3, 0, 3].forEach((x) => [-2, 2].forEach((z) => g.add(caixa(0.14, 3, 0.14, x, 1.5, z, m))));
  [-2, 2].forEach((z) => g.add(caixa(6.14, 0.14, 0.14, 0, 3, z, m)));
  [-3, 0, 3].forEach((x) => g.add(caixa(0.14, 0.14, 4.14, x, 3, 0, m)));
  g.add(caixa(6.6, 0.2, 4.6, 0, -0.1, 0, m));
  const pts = [];
  [-3, 0, 3].forEach((x) => pts.push(v(x, 3, -2), v(x, 3.9, 0), v(x, 3.9, 0), v(x, 3, 2), v(x, 3, 0), v(x, 3.9, 0)));
  pts.push(v(-3, 3.9, 0), v(3, 3.9, 0));
  [-1, 1].forEach((z) => pts.push(v(-3, 3.45, z), v(3, 3.45, z)));
  // contraventamento em X na parede do fundo e na lateral esquerda
  pts.push(v(-3, 0, -2), v(0, 3, -2), v(-3, 3, -2), v(0, 0, -2), v(0, 0, -2), v(3, 3, -2), v(0, 3, -2), v(3, 0, -2));
  pts.push(v(-3, 0, -2), v(-3, 3, 2), v(-3, 3, -2), v(-3, 0, 2));
  g.add(segmentos(pts, m));
  // painel da parede do fundo, bem discreto
  const pn = [];
  [0.75, 1.5, 2.25].forEach((y) => pn.push(v(-3, y, -2), v(3, y, -2)));
  for (let x = -2; x <= 2; x++) pn.push(v(x, 0, -2), v(x, 3, -2));
  g.add(segmentos(pn, fraco));
}

function refrigeracao(c) {
  const m = material(c, AZUL_CLARO);
  const forte = material(c, BRANCO);
  const tuboMat = material(c, AZUL, 'malha');
  const g = c.grupo;
  // condensadora, ao lado do módulo
  g.add(caixa(1.7, 1.3, 1.3, 4.4, 0.75, 0.2, forte));
  g.add(anel(0.5, 4.4, 1.41, 0.2, m), anel(0.14, 4.4, 1.41, 0.2, m));
  helice(c, 4.4, 1.41, 0.2, 0.46, m);
  const serp = [];
  for (let y = 0.2; y <= 1.3; y += 0.1) serp.push(v(3.6, y, 0.85), v(5.2, y, 0.85));
  g.add(segmentos(serp, m));
  g.add(cilindro(0.28, 0.7, 4.0, 0.35, -1.1, forte));
  g.add(cilindro(0.15, 0.6, 5.0, 0.3, -1.0, m, { deitado: true }));
  // evaporadora, dentro do módulo
  g.add(caixa(2.0, 0.55, 0.9, -1.2, 2.55, -1.2, forte));
  g.add(anel(0.22, -1.7, 2.27, -1.2, m, 24), anel(0.22, -0.7, 2.27, -1.2, m, 24));
  helice(c, -1.7, 2.27, -1.2, 0.2, m);
  helice(c, -0.7, 2.27, -1.2, 0.2, m);
  const aletas = [];
  for (let x = -2.15; x <= -0.25; x += 0.1) aletas.push(v(x, 2.3, -0.75), v(x, 2.8, -0.75));
  g.add(segmentos(aletas, m));
  // linhas frigoríficas (líquido e sucção)
  tubo(c, new THREE.CatmullRomCurve3([v(3.7, 1.0, 0.2), v(3.0, 1.1, 0.0), v(2.0, 2.0, -0.4), v(0.5, 2.6, -1.0), v(-0.3, 2.6, -1.2)]), 0.028, tuboMat, 4, 0.1);
  tubo(c, new THREE.CatmullRomCurve3([v(3.7, 0.8, 0.45), v(3.0, 0.9, 0.3), v(2.0, 1.8, -0.15), v(0.5, 2.45, -0.8), v(-0.3, 2.45, -1.0)]), 0.04, tuboMat, 3, -0.08);
}

function eletrica(c) {
  const m = material(c, AZUL_CLARO);
  const forte = material(c, BRANCO);
  const tuboMat = material(c, AZUL, 'malha');
  const g = c.grupo;
  // quadro de distribuição
  g.add(caixa(0.9, 1.3, 0.28, -2.8, 1.3, -1.85, forte));
  g.add(caixa(0.74, 1.12, 0.04, -2.8, 1.3, -1.69, m));
  const dj = [];
  for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) {
    const x = -3.03 + k * 0.155;
    const y = 0.92 + r * 0.26;
    dj.push(v(x, y, -1.66), v(x + 0.09, y, -1.66), v(x + 0.09, y, -1.66), v(x + 0.09, y + 0.15, -1.66), v(x + 0.09, y + 0.15, -1.66), v(x, y + 0.15, -1.66), v(x, y + 0.15, -1.66), v(x, y, -1.66));
  }
  g.add(segmentos(dj, m));
  // tomada e luminária
  g.add(caixa(0.3, 0.3, 0.1, 2.8, 0.8, -1.9, forte));
  g.add(cilindro(0.2, 0.06, 0, 2.9, 0.5, forte));
  // cabos
  tubo(c, caminho([v(-2.8, 1.95, -1.85), v(-2.8, 2.85, -1.85), v(2.8, 2.85, -1.85), v(2.8, 0.95, -1.85)]), 0.022, tuboMat, 5, 0.1);
  tubo(c, caminho([v(0, 2.85, -1.85), v(0, 2.85, 0.5), v(0, 2.9, 0.5)]), 0.022, tuboMat, 2, 0.09);
  tubo(c, caminho([v(-1.2, 2.85, -1.85), v(-1.2, 2.85, -1.2), v(-1.2, 2.83, -1.2)]), 0.022, tuboMat, 2, 0.09);
  tubo(c, caminho([v(2.8, 2.85, -1.85), v(2.8, 2.85, 0.2), v(4.4, 2.85, 0.2), v(4.4, 1.45, 0.2)]), 0.022, tuboMat, 4, 0.1);
}

function hidraulica(c) {
  const m = material(c, AZUL_CLARO);
  const forte = material(c, BRANCO);
  const tuboMat = material(c, AZUL, 'malha');
  const g = c.grupo;
  g.add(cilindro(0.55, 1.2, -4.2, 0.6, 0.3, forte));
  // registro de gaveta: dois cones, haste e volante
  const cone = (dx, rot) => {
    const l = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.ConeGeometry(0.2, 0.3, 10), 15), forte);
    l.position.set(-3.6 + dx, 0.35, 1.6);
    l.rotation.z = rot;
    return l;
  };
  g.add(cone(-0.15, -Math.PI / 2), cone(0.15, Math.PI / 2));
  const volante = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.TorusGeometry(0.17, 0.025, 6, 18), 15), m);
  volante.position.set(-3.6, 0.85, 1.6);
  volante.rotation.x = Math.PI / 2;
  g.add(volante, segmentos([v(-3.6, 0.4, 1.6), v(-3.6, 0.85, 1.6)], m));
  // ponto de consumo (torneira)
  g.add(caixa(0.4, 0.14, 0.3, -1, 1.5, 0.5, forte));
  // tubulação
  tubo(c, caminho([v(-4.8, 0.35, 1.6), v(2.6, 0.35, 1.6)]), 0.035, tuboMat, 5, 0.12);
  tubo(c, caminho([v(-1, 0.35, 1.6), v(-1, 1.5, 1.6), v(-1, 1.5, 0.6)]), 0.03, tuboMat, 3, 0.14);
  tubo(c, caminho([v(2.6, 0.35, 1.6), v(2.6, 0.35, 0.4)]), 0.03, tuboMat, 2, 0.12);
}

/* ---------------- Cena ---------------- */

export function criarCena(canvas, { estatico = false } = {}) {
  const renderizador = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderizador.setClearColor(0x000000, 0);
  const cena = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 80);
  const raiz = new THREE.Group();
  cena.add(raiz);

  const camadas = {
    obras: criarCamada('obras'),
    hidraulica: criarCamada('hidraulica'),
    eletrica: criarCamada('eletrica'),
    refrigeracao: criarCamada('refrigeracao'),
  };
  estrutura(camadas.obras);
  hidraulica(camadas.hidraulica);
  eletrica(camadas.eletrica);
  refrigeracao(camadas.refrigeracao);
  Object.values(camadas).forEach((c) => raiz.add(c.grupo));

  // faixa de luz que sobe pelo módulo de tempos em tempos (só na visão geral)
  const varredura = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints([v(-5.4, 0, -3.4), v(5.4, 0, -3.4), v(5.4, 0, 3.4), v(-5.4, 0, 3.4), v(-5.4, 0, -3.4)]),
    new THREE.LineBasicMaterial({ color: AZUL_CLARO, transparent: true, opacity: 0, depthTest: false, blending: THREE.AdditiveBlending }),
  );
  raiz.add(varredura);

  // chão: uma grade quase invisível que dá escala ao conjunto
  const chao = new THREE.GridHelper(26, 26, 0x1b2130, 0x121722);
  chao.position.y = -2.35;
  chao.material.transparent = true;
  chao.material.opacity = 0.8;
  cena.add(chao);

  let estado = 0;
  let abertura = ESTADOS[0].abertura;
  const posAtual = ESTADOS[0].pos.clone();
  const alvoAtual = ESTADOS[0].alvo.clone();
  const ponteiro = { x: 0, y: 0, sx: 0, sy: 0 };
  let guinada = -0.45;
  let fator = 1;
  let destaque = null; // camada realçada pelo ponteiro na visão geral
  let intro = estatico ? 1 : 0; // 0 a 1: as camadas entram abertas e se encaixam
  let largura = 1;
  let altura = 1;
  const tmp = new THREE.Vector3();

  function definirEstado(i) {
    estado = i;
    const e = ESTADOS[i];
    for (const [nome, c] of Object.entries(camadas)) c.alvo = e.ativa === null ? 0.5 : nome === e.ativa ? 1 : 0.1;
    if (estatico) snap();
  }

  function snap() {
    const e = ESTADOS[estado];
    posAtual.copy(e.pos);
    alvoAtual.copy(e.alvo);
    abertura = e.abertura;
    for (const c of Object.values(camadas)) c.e = c.alvo;
    aplicar(0, 0);
    desenhar();
  }

  function aplicar(tempo, dt) {
    const e = ESTADOS[estado];
    const k = estatico ? 1 : 1 - Math.pow(0.0009, dt);
    if (!estatico) {
      posAtual.lerp(e.pos, k * 0.9);
      alvoAtual.lerp(e.alvo, k * 0.9);
      abertura += (e.abertura - abertura) * k;
    }
    ponteiro.sx += (ponteiro.x - ponteiro.sx) * (estatico ? 1 : Math.min(1, dt * 4));
    ponteiro.sy += (ponteiro.y - ponteiro.sy) * (estatico ? 1 : Math.min(1, dt * 4));
    if (!estatico && estado === 0) guinada += dt * 0.06;
    if (intro < 1) intro = Math.min(1, intro + dt / 2.6);
    const entrada = 1 - Math.pow(1 - intro, 3); // desacelera ao chegar
    const resto = 1 - entrada;
    raiz.rotation.y = guinada + ponteiro.sx * 0.32 + resto * 1.1;
    raiz.rotation.x = ponteiro.sy * 0.1;

    const af = Math.max(0, fator - 1);
    camera.position.copy(posAtual).sub(alvoAtual).multiplyScalar(1 + af + resto * 0.7).add(alvoAtual);
    camera.lookAt(alvoAtual);

    // a faixa de luz: uma passada de 2,6 s a cada 8 s, só com o módulo à vista inteiro
    const fase = estatico || estado !== 0 ? 9 : (tempo % 8) / 2.6;
    if (fase < 1) {
      varredura.position.y = -2.2 + fase * 7.2;
      varredura.material.opacity = Math.sin(Math.PI * fase) * 0.5 * entrada;
    } else {
      varredura.material.opacity = 0;
    }

    for (const [nome, c] of Object.entries(camadas)) {
      const meta = estado === 0 && destaque ? (nome === destaque ? 1 : 0.16) : c.alvo;
      c.e += (meta - c.e) * (estatico ? 1 : 1 - Math.pow(0.002, dt));
      c.grupo.position.y = ABERTURA[nome] * (abertura + resto * 2.4);
      for (const m of c.mats) {
        m.color.lerpColors(m.userData.apagado, m.userData.ativo, c.e);
        m.opacity = (0.16 + 0.84 * c.e) * m.userData.op;
      }
      for (const r of c.rotores) r.g.rotation.y = estatico ? 0.4 : tempo * r.vel * (0.1 + c.e);
      for (const p of c.pulsos) {
        const t = ((estatico ? 0 : tempo) * p.velocidade * (0.3 + c.e) + p.deslocamento + 1000) % 1;
        p.malha.position.copy(p.curva.getPointAt(t));
        const s = c.e > 0.25 ? 0.45 + 0.5 * c.e : 0;
        p.malha.scale.setScalar(s);
      }
    }
  }

  function desenhar() { renderizador.render(cena, camera); }
  function tick(tempo, dt) { aplicar(tempo, dt); desenhar(); }

  function redimensionar(w, h, dpr) {
    renderizador.setPixelRatio(dpr);
    renderizador.setSize(w, h, false);
    largura = w;
    altura = h;
    camera.aspect = w / h;
    // em tela estreita o módulo precisa de mais distância para caber
    fator = camera.aspect < 0.9 ? 1 + (0.9 - camera.aspect) * 1.7 : 1;
    // em tela larga o módulo é deslocado para a direita, abrindo espaço ao nome
    if (camera.aspect > 1.2) camera.setViewOffset(w, h, -w * 0.17, 0, w, h);
    else camera.clearViewOffset();
    camera.updateProjectionMatrix();
    if (estatico) snap();
  }

  function definirPonteiro(x, y) { ponteiro.x = x; ponteiro.y = y; }
  function destacar(nome) { destaque = nome; }

  // Atualiza, em pixels do palco, a posição de cada âncora; chamar depois de aplicar().
  function projetar() {
    raiz.updateMatrixWorld(true);
    camera.updateMatrixWorld();
    for (const a of ANCORAS) {
      tmp.copy(a.p);
      camadas[a.camada].grupo.localToWorld(tmp);
      tmp.project(camera);
      a.x = (tmp.x * 0.5 + 0.5) * largura;
      a.y = (-tmp.y * 0.5 + 0.5) * altura;
      a.visivel = tmp.z < 1;
    }
  }

  function liberar() {
    cena.traverse((o) => { o.geometry?.dispose?.(); });
    Object.values(camadas).forEach((c) => c.mats.forEach((m) => m.dispose()));
    renderizador.dispose();
  }

  definirEstado(0);
  return { definirEstado, definirPonteiro, destacar, projetar, ancoras: ANCORAS, tick, desenhar, redimensionar, liberar };
}
