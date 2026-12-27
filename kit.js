// What every page's 3D is made of: the renderer, the lighting, the surfaces and the small parts.
// Loaded after three-lib.js. scinthKit() gives null when the browser can't draw 3D.
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t), span = (x, a, b) => clamp((x - a) / (b - a));
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
async function scinthKit() {
await Promise.race([Promise.all(['700 40px Manrope', '600 40px Caveat'].map(f => document.fonts.load(f))), new Promise(r => setTimeout(r, 2500))]).catch(() => {});

const T = T3, V = (x, y, z) => new T.Vector3(x, y, z);
let R;
try { R = new T.WebGLRenderer({ canvas: $('#gl'), antialias: true, alpha: true, powerPreference: 'high-performance' }); }
catch (e) { return null; }
R.setPixelRatio(Math.min(devicePixelRatio, 2));
R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap;
R.toneMapping = T.NeutralToneMapping; R.setScissorTest(true); R.setClearColor(0, 0);

// ---------- studio: soft boxes that show up as reflections in the metal, glass and gloss ----------
const studioTex = (() => {
  const sc = new T.Scene(), lit = (w, h, x, y, z, v, c = '#fff') => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(v), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); sc.add(m); };
  sc.add(new T.Mesh(new T.SphereGeometry(20, 32, 16), new T.MeshBasicMaterial({ side: T.BackSide, vertexColors: true })));
  const g = sc.children[0].geometry, y = g.attributes.position, col = []; for (let i = 0; i < y.count; i++) { const h = y.getY(i) / 20; const v = h > .45 ? .5 : h > .1 ? .26 : h > -.05 ? .04 : .3; col.push(v, v * .97, v * .96); } g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  lit(9, 7, -8, 11, 5, 7); lit(3, 13, 12, 4, 6, 6); lit(2.2, 14, -13, 3, -3, 5); lit(12, 1.6, 0, 6, 13, 4); lit(6, 4, 9, 6, -11, 3, '#FFC09A');
  for (const x of [-5, 4]) lit(1.4, 12, x, 1, 15, .02, '#120A16');
  return new T.PMREMGenerator(R).fromScene(sc, .012).texture;
})();

// ---------- surface textures ----------
// One tiling image holds the detail: red = fine grain, green = dark specks, blue = soft smudges.
const grainTex = (() => {
  const n = 512, c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'), im = x.createImageData(n, n), d = im.data;
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const field = k => { const g = Float32Array.from({ length: k * k }, rnd); return (u, v) => { const a = u * k, b = v * k, i = a | 0, j = b | 0, f = ease(a - i), h = ease(b - j), q = (p, r) => g[(p % k) + (r % k) * k]; return lerp(lerp(q(i, j), q(i + 1, j), f), lerp(q(i, j + 1), q(i + 1, j + 1), f), h); }; };
  const f1 = field(200), f2 = field(90), s1 = field(9), s2 = field(27);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const u = i / n, v = j / n, o = (i + j * n) * 4; d[o] = 255 * (f1(u, v) * .65 + f2(u, v) * .35); d[o + 1] = 0; d[o + 2] = 255 * (s1(u, v) * .6 + s2(u, v) * .4); d[o + 3] = 255; }
  for (let k = 0; k < 5200; k++) { const a = rnd() * n | 0, b = rnd() * n | 0, w = rnd() < .16 ? 2 : 1, v = 90 + rnd() * 165; for (let q = 0; q < w; q++) for (let r = 0; r < w; r++) d[((a + q) % n + ((b + r) % n) * n) * 4 + 1] = v; }
  x.putImageData(im, 0, 0); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; return t;
})();
// Adds that detail to a material from every side at once, so any shape gets even, unstretched texture.
function surface(m, { scale = .55, bump = 0, speck = 0, smudge = 0, brush = 0 }) {
  m.onBeforeCompile = sh => {
    sh.uniforms.uGrain = { value: grainTex };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vOP; varying vec3 vON;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvOP = position; vON = normal;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vOP; varying vec3 vON; uniform sampler2D uGrain;
      vec3 tri(float k){ vec3 w = pow(abs(normalize(vON)), vec3(6.)); w /= w.x + w.y + w.z; vec3 p = vOP * k;
        return texture2D(uGrain, p.zy).rgb * w.x + texture2D(uGrain, p.xz).rgb * w.y + texture2D(uGrain, p.xy).rgb * w.z; }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      vec3 gr = tri(${scale.toFixed(3)}); vec3 sm = tri(${(scale * .31).toFixed(3)});
      diffuseColor.rgb *= 1. - gr.g * ${speck.toFixed(3)}; diffuseColor.rgb *= 1. + (gr.r - .5) * ${(speck * .5).toFixed(3)} + (sm.b - .5) * ${(smudge * .22).toFixed(3)};`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
      float br = texture2D(uGrain, vec2(vOP.y * 1.7 + vOP.x * .02, vOP.z * .02 + vOP.x * .015)).r + texture2D(uGrain, vec2(vOP.y * .6, .37)).r - 1.;
      roughnessFactor = clamp(roughnessFactor + (sm.b - .5) * ${smudge.toFixed(3)} + br * ${brush.toFixed(3)} + gr.g * ${(speck * .3).toFixed(3)}, .03, 1.);`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { float ht = gr.r * ${bump.toFixed(4)} - gr.g * ${(bump * .8).toFixed(4)}; vec3 dx = dFdx(vViewPosition), dy = dFdy(vViewPosition); vec3 r1 = cross(dy, normal), r2 = cross(normal, dx); float dt = dot(dx, r1);
        vec3 gd = sign(dt) * (dFdx(ht) * r1 + dFdy(ht) * r2); normal = normalize(abs(dt) * normal - gd); }`);
  };
  m.customProgramCacheKey = () => ['s', scale, bump, speck, smudge, brush].join(); return m;
}
const P = (color, o = {}) => new T.MeshPhysicalMaterial({ color, roughness: .5, ...o });
const metal = (color, roughness, b) => surface(new T.MeshStandardMaterial({ color, metalness: 1, roughness, envMap: studioTex, envMapIntensity: 1.05 }), { brush: b, smudge: .16, bump: .0006 });
const M = {
  shell: surface(P('#C6C1BD', { roughness: .56 }), { scale: .95, speck: .4, bump: .0055, smudge: .3 }),        // sand-blasted, powder coated
  shell2: surface(P('#B9B2AF', { roughness: .6 }), { scale: .95, speck: .5, bump: .006, smudge: .3 }),
  hot: surface(P('#E23F10', { roughness: .3, clearcoat: 1, clearcoatRoughness: .05, envMap: studioTex, envMapIntensity: .6 }), { smudge: .12, speck: .05, bump: .0012 }), // lacquer
  dark: surface(P('#241529', { roughness: .72 }), { speck: .12, bump: .008, smudge: .3, scale: 1 }),   // rubber
  plum: surface(P('#54284A', { roughness: .55 }), { speck: .18, bump: .009, smudge: .2 }),
  peach: surface(P('#EE9468', { roughness: .5 }), { speck: .15, bump: .008, smudge: .2 }),
  chrome: metal('#E6E3E4', .13, .16), steel: metal('#8F8990', .32, .34), brass: metal('#D8975E', .22, .22),
};
const add = (p, geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
  const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = m.receiveShadow = true; p.add(m); return m; };
const box = (w, h, d, r = .06) => new T.RoundedBoxGeometry(w, h, d, 4, Math.min(r, w / 2.01, h / 2.01, d / 2.01));
const cyl = (r, h, r2 = r, n = 48) => new T.CylinderGeometry(r2, r, h, n);
const ball = r => new T.SphereGeometry(r, 48, 32);
const tor = (r, t, a = Math.PI * 2) => new T.TorusGeometry(r, t, 14, 64, a);
const lathe = pts => new T.LatheGeometry(new T.SplineCurve(pts.map(p => new T.Vector2(...p))).getPoints(60), 72);
const grp = (p, x = 0, y = 0, z = 0) => { const g = new T.Group(); g.position.set(x, y, z); p.add(g); return g; };
// rounded slab with softly turned edges, lying flat
function slab(w, d, h, r) {
  const s = new T.Shape(), a = w / 2, b = d / 2;
  s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.quadraticCurveTo(a, -b, a, -b + r); s.lineTo(a, b - r); s.quadraticCurveTo(a, b, a - r, b);
  s.lineTo(-a + r, b); s.quadraticCurveTo(-a, b, -a, b - r); s.lineTo(-a, -b + r); s.quadraticCurveTo(-a, -b, -a + r, -b);
  const g = new T.ExtrudeGeometry(s, { depth: h - .12, bevelSize: .06, bevelThickness: .06, bevelSegments: 5, curveSegments: 20 });
  g.rotateX(-Math.PI / 2); g.translate(0, .06, 0); return g;
}
// ridged grip, like the knurled edge of a dial
function knurl(r, h, n = 44, depth = .05) {
  const g = new T.CylinderGeometry(r, r, h, n * 4, 1), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), l = Math.hypot(x, z); if (l < r * .5) continue; const k = Math.round(Math.atan2(z, x) / (Math.PI * 2) * n * 4), f = 1 - ((k % 4 + 4) % 4 < 2 ? 0 : depth); p.setX(i, x * f); p.setZ(i, z * f); }
  const o = g.toNonIndexed(); o.computeVertexNormals(); return o;
}
// slotted screw, row of vents, little status lights
function screw(p, x, y, z, r = .13, rx = 0) { const g = grp(p, x, y, z); g.rotation.set(rx, 0, 0); add(g, cyl(r * 1.25, .02), M.dark, 0, 0); add(g, cyl(r, .06, r * .86), M.steel, 0, .03); const b = add(g, box(r * 1.5, .02, r * .26, .005), M.dark, 0, .056); b.rotation.y = x * 7 + z * 3; }
function vents(p, x, y, z, n = 11, h = .2, gap = .1) { for (let i = 0; i < n; i++) add(p, box(.045, h, .03, .012), M.dark, x + i * gap, y, z).castShadow = false; }
const ledM = new T.MeshStandardMaterial({ color: '#D7360C', emissive: '#FF4A14', emissiveIntensity: 1.6 });
function leds(p, x, y, z) { [M.steel, M.steel, ledM].forEach((m, i) => { const l = add(p, ball(.045), m, x + i * .17, y, z); l.scale.z = .5; l.castShadow = false; }); }
// cast plate: speckled body, steel seam, rubber underside and a soft contact shadow
const softTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, 256, 256); x.filter = 'blur(17px)'; x.fillStyle = '#fff'; x.beginPath(); x.roundRect(46, 46, 164, 164, 26); x.fill(); return new T.CanvasTexture(c); })();
function plate(p, w, d, h, r, z = 0, mat = M.shell) {
  const g = grp(p, 0, 0, z); add(g, slab(w - .3, d - .3, .2, r), M.dark, 0, -.02); add(g, slab(w, d, h, r), mat, 0, .12); add(g, slab(w + .012, d + .012, .13, r), M.steel, 0, .16);
  const s = new T.Mesh(new T.PlaneGeometry(w * 1.56, d * 1.56), new T.MeshBasicMaterial({ color: '#2A1030', alphaMap: softTex, transparent: true, opacity: .5, depthWrite: false })); s.rotation.x = -Math.PI / 2; s.position.y = .006; g.add(s); return g;
}
function paint(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); draw(x, w, h);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
}
const face = (p, w, h, tex, x, y, z, rx = 0, ry = 0) => { const m = add(p, new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: tex, transparent: true, roughness: .6 }), x, y, z, rx, ry); m.castShadow = false; return m; };
const font = (w, s, f = 'Manrope') => `${w} ${s}px ${f},sans-serif`;
const logoImg = new Image(); logoImg.src = 'scinth-logo-ink.svg'; await logoImg.decode().catch(() => {});
const logoTex = paint(1024, 320, (x, w, h) => { const r = Math.min(w / logoImg.width, h / logoImg.height) || 1; x.drawImage(logoImg, (w - logoImg.width * r) / 2, (h - logoImg.height * r) / 2, logoImg.width * r, logoImg.height * r); });

const envTex = new T.PMREMGenerator(R).fromScene(new T.RoomEnvironment(), .03).texture;
function stage(size, { dark = false, shadow = .2 } = {}) {
  const scene = new T.Scene(); scene.environment = envTex; scene.environmentIntensity = dark ? .42 : .5;
  const sun = new T.DirectionalLight('#FFF3EA', dark ? 2.1 : 2.15); sun.position.set(-size * .7, size * 1.5, size * .9); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 11; sun.shadow.bias = -.0004; sun.shadow.normalBias = .03;
  Object.assign(sun.shadow.camera, { left: -size, right: size, top: size, bottom: -size, near: .1, far: size * 5 }); scene.add(sun, sun.target);
  const rim = new T.DirectionalLight(dark ? '#FF9A6B' : '#FFE9DD', dark ? 1.5 : .35); rim.position.set(size, size * .6, -size); scene.add(rim);
  const top = new T.DirectionalLight('#fff', .55); top.position.set(size * .15, size * 2, size * .1); top.castShadow = true; top.shadow.mapSize.set(1024, 1024); top.shadow.radius = 14; top.shadow.normalBias = .04;
  Object.assign(top.shadow.camera, { left: -size, right: size, top: size, bottom: -size, near: .1, far: size * 4 }); scene.add(top);
  const floor = new T.Mesh(new T.PlaneGeometry(size * 8, size * 8), new T.ShadowMaterial({ color: dark ? '#000' : '#3A1736', opacity: dark ? .45 : shadow }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  return scene;
}
// clear in the middle, denser and brighter at the edge, like real glass
const glassy = m => { m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', 'float fr = pow(1. - abs(dot(normalize(normal), normalize(vViewPosition))), 2.2); diffuseColor.a = clamp(opacity * .35 + fr * .8 + dot(reflectedLight.directSpecular + reflectedLight.indirectSpecular, vec3(.3)), 0., 1.);\n#include <opaque_fragment>'); }; return m; };
function bulb(parent, s = 1) {
  const g = grp(parent); g.scale.setScalar(s);
  add(g, knurl(.33, .18, 26), M.dark, 0, .09);
  for (let i = 0; i < 4; i++) add(g, tor(.255, .045), M.brass, 0, .2 + i * .085, 0, Math.PI / 2 + .06);
  add(g, cyl(.25, .36), M.brass, 0, .34);
  const glassM = new T.MeshPhysicalMaterial({ color: '#FFF1E4', transparent: true, opacity: .3, roughness: .04, clearcoat: 1, emissive: '#FF9B4A', emissiveIntensity: 0, side: T.DoubleSide, depthWrite: false, envMap: studioTex, envMapIntensity: 1.3 });
  glassy(glassM);
  const glass = add(g, lathe([[.25, .5], [.27, .62], [.36, .8], [.52, 1.02], [.62, 1.28], [.62, 1.5], [.52, 1.75], [.34, 1.92], [.16, 1.99], [0, 2.01]].map(p => p)), glassM); glass.castShadow = false;
  const filM = new T.MeshStandardMaterial({ color: '#5A3324', emissive: '#FFB25E', emissiveIntensity: 0 });
  const c = new T.CatmullRomCurve3([[-.1, .5], [-.24, 1.2], [-.14, 1.42], [-.05, 1.2], [0, 1.42], [.05, 1.2], [.14, 1.42], [.24, 1.2], [.1, .5]].map(p => V(p[0], p[1], 0)));
  add(g, new T.TubeGeometry(c, 90, .016, 8), filM).castShadow = false;
  const halo = new T.Sprite(new T.SpriteMaterial({ map: paint(256, 256, x => { const q = x.createRadialGradient(128, 128, 0, 128, 128, 128); q.addColorStop(0, 'rgba(255,190,120,.95)'); q.addColorStop(.35, 'rgba(255,150,80,.38)'); q.addColorStop(1, 'rgba(255,130,60,0)'); x.fillStyle = q; x.fillRect(0, 0, 256, 256); }), transparent: true, depthWrite: false, depthTest: false, opacity: 0 }));
  halo.position.y = 1.35; halo.scale.setScalar(4.2); g.add(halo);
  const lamp = new T.PointLight('#FFA050', 0, 9); lamp.position.y = 1.35; g.add(lamp);
  g.userData.lit = v => { glassM.emissiveIntensity = v * .5; glassM.opacity = .25 + v * .75; filM.emissiveIntensity = v * 7; halo.material.opacity = v * .62; lamp.intensity = v * 9; };
  return g;
}

// ---------- the small objects, one per step ----------
const GADGETS = [
  g => { // message bubble
    const s = new T.Shape(); const w = .62, h = .4, r = .18;
    s.moveTo(-w + r, -h); s.lineTo(-w + .3, -h); s.lineTo(-w + .12, -h - .26); s.lineTo(-w + .62, -h); s.lineTo(w - r, -h); s.quadraticCurveTo(w, -h, w, -h + r); s.lineTo(w, h - r); s.quadraticCurveTo(w, h, w - r, h); s.lineTo(-w + r, h); s.quadraticCurveTo(-w, h, -w, h - r); s.lineTo(-w, -h + r); s.quadraticCurveTo(-w, -h, -w + r, -h);
    add(g, new T.ExtrudeGeometry(s, { depth: .14, bevelSize: .05, bevelThickness: .05, bevelSegments: 4 }), M.hot, 0, .85, -.07);
    for (const x of [-.28, 0, .28]) add(g, ball(.075), M.shell, x, .87, .14);
  },
  g => { // unanswered bell
    add(g, knurl(.44, .12, 36, .04), M.dark, 0, .06); add(g, lathe([[.38, .1], [.36, .26], [.27, .44], [.12, .55], [0, .57]]), M.chrome); add(g, cyl(.05, .1), M.steel, 0, .6); add(g, ball(.08), M.hot, 0, .68);
  },
  g => { // stock sheet on a clipboard
    const b = grp(g, 0, .62, 0); b.rotation.x = -.22; add(b, box(.86, 1.12, .07), M.plum); add(b, box(.36, .14, .12), M.chrome, 0, .54, .03);
    face(b, .74, .92, paint(300, 370, (x, w, h) => { x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.fillStyle = '#D9532A'; x.fillRect(0, 0, w, 48); x.strokeStyle = '#B9A9B6'; x.lineWidth = 4; for (let i = 1; i < 7; i++) { x.beginPath(); x.moveTo(0, 48 + i * 50); x.lineTo(w, 48 + i * 50); x.stroke(); } for (const c of [110, 205]) { x.beginPath(); x.moveTo(c, 48); x.lineTo(c, h); x.stroke(); } }), 0, -.05, .045);
  },
  g => { // last week's calendar
    const b = grp(g, 0, .46, 0); b.rotation.x = -.16; add(b, box(.94, .86, .16), M.shell); add(b, box(.95, .24, .17), M.hot, 0, .32, .001); for (const x of [-.24, .24]) add(b, tor(.09, .025), M.chrome, x, .46, 0, 0, Math.PI / 2);
    face(b, .8, .54, paint(320, 216, (x, w, h) => { x.fillStyle = '#54284A'; for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) x.fillRect(14 + c * 62, 14 + r * 68, 40, 40); x.strokeStyle = '#D9532A'; x.lineWidth = 12; x.beginPath(); x.moveTo(8, 100); x.lineTo(310, 100); x.stroke(); }), 0, -.11, .085);
  },
  g => { // handset
    const b = grp(g, 0, .44, 0); add(b, box(.98, .3, .62, .12), M.dark, 0, -.24); add(b, cyl(.2, .06), M.shell, 0, -.07, .1);
    const h = grp(b, 0, .24, 0); h.name = 'wig'; add(h, tor(.42, .1, Math.PI), M.hot, 0, -.06); for (const s of [-1, 1]) add(h, cyl(.17, .16), M.hot, s * .42, -.1);
  },
  g => { // car
    const c = grp(g, 0, .2, 0); c.name = 'wig'; add(c, box(1.2, .34, .6, .14), M.hot, 0, .17); add(c, box(.68, .34, .52, .14), M.shell, -.06, .44); add(c, box(.6, .2, .54, .06), M.dark, -.06, .44);
    for (const x of [-.36, .36]) for (const z of [-.28, .28]) { add(c, cyl(.16, .12), M.dark, x, 0, z, Math.PI / 2); add(c, cyl(.08, .13), M.chrome, x, 0, z, Math.PI / 2); }
    for (const z of [-.18, .18]) add(c, ball(.055), M.peach, .59, .2, z);
  },
  g => { // hourglass
    for (const y of [.06, 1.14]) add(g, cyl(.36, .1), M.dark, 0, y); for (let i = 0; i < 3; i++) add(g, cyl(.03, 1.02), M.brass, Math.cos(i * 2.1 + .5) * .3, .6, Math.sin(i * 2.1 + .5) * .3);
    add(g, lathe([[.25, .11], [.27, .3], [.17, .48], [.04, .6], [.17, .72], [.27, .9], [.25, 1.09]]), glassy(new T.MeshPhysicalMaterial({ color: '#fff', transparent: true, opacity: .4, roughness: .05, side: T.DoubleSide, depthWrite: false, envMap: studioTex }))).castShadow = false;
    add(g, cyl(.24, .2, .1), M.hot, 0, .22); add(g, cyl(.05, .18, .2), M.hot, 0, .76);
  },
  g => { // billing keypad
    const b = grp(g, 0, .3, 0); b.rotation.x = .5; add(b, box(1.02, .2, 1.0, .08), M.shell); add(b, box(.82, .08, .24, .03), M.dark, 0, .1, -.32);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) add(b, box(.16, .12, .16, .04), r == 2 && c == 3 ? M.hot : M.plum, -.31 + c * .207, .13, -.03 + r * .2);
  },
];

// the big name at the very end: letters come up as you reach them, and the machine's ball lands as the dot on the i
const word = el => {
  const scene = stage(7, { dark: true }), mat = surface(P('#4A2A4C', { roughness: .5 }), { speck: .2, bump: .008, smudge: .3, scale: .8 }), DOT = [-1.412, 2.694, 0.334];
  const letters = ['M-4.726 0.812C-4.91 0.839 -5.061 0.909 -5.178 1.024C-5.295 1.139 -5.354 1.281 -5.354 1.452C-5.354 1.569 -5.319 1.674 -5.25 1.766C-5.181 1.858 -5.095 1.931 -4.992 1.984C-4.889 2.037 -4.789 2.064 -4.69 2.064C-4.434 2.064 -4.233 1.959 -4.086 1.748L-4.494 1.452C-4.521 1.476 -4.549 1.496 -4.578 1.512C-4.607 1.528 -4.641 1.536 -4.678 1.536C-4.715 1.536 -4.745 1.526 -4.766 1.506C-4.787 1.486 -4.798 1.461 -4.798 1.432C-4.798 1.397 -4.783 1.37 -4.752 1.35C-4.721 1.33 -4.665 1.315 -4.582 1.304C-4.395 1.28 -4.239 1.217 -4.114 1.114C-3.989 1.011 -3.926 0.856 -3.926 0.648C-3.926 0.512 -3.961 0.392 -4.03 0.288C-4.099 0.184 -4.192 0.103 -4.308 0.044C-4.424 -0.015 -4.555 -0.044 -4.702 -0.044C-4.851 -0.044 -4.983 -0.018 -5.096 0.034C-5.209 0.086 -5.31 0.161 -5.398 0.26L-4.918 0.608C-4.862 0.549 -4.789 0.52 -4.698 0.52C-4.645 0.52 -4.606 0.533 -4.582 0.56C-4.558 0.587 -4.546 0.619 -4.546 0.656C-4.546 0.696 -4.56 0.729 -4.588 0.756C-4.616 0.783 -4.662 0.801 -4.726 0.812', 'M-2.394 0.928L-1.81 0.928C-1.823 0.749 -1.879 0.586 -1.978 0.438C-2.077 0.29 -2.204 0.173 -2.36 0.086C-2.516 -0.001 -2.687 -0.044 -2.874 -0.044C-3.018 -0.044 -3.153 -0.017 -3.28 0.038C-3.407 0.093 -3.518 0.169 -3.614 0.266C-3.71 0.363 -3.785 0.475 -3.84 0.602C-3.895 0.729 -3.922 0.864 -3.922 1.008C-3.922 1.203 -3.875 1.38 -3.78 1.54C-3.685 1.7 -3.559 1.827 -3.4 1.922C-3.241 2.017 -3.066 2.064 -2.874 2.064C-2.709 2.064 -2.554 2.028 -2.41 1.956C-2.266 1.884 -2.145 1.788 -2.046 1.668L-2.498 1.316C-2.549 1.383 -2.607 1.429 -2.672 1.456C-2.737 1.483 -2.805 1.496 -2.874 1.496C-3.005 1.496 -3.116 1.45 -3.208 1.358C-3.3 1.266 -3.346 1.149 -3.346 1.008C-3.346 0.864 -3.3 0.747 -3.208 0.656C-3.116 0.565 -3.005 0.52 -2.874 0.52C-2.749 0.52 -2.642 0.557 -2.554 0.632C-2.466 0.707 -2.413 0.805 -2.394 0.928', 'M-1.13 2.02L-1.13 -0L-1.698 -0L-1.698 2.02', 'M1.106 1.008L1.106 -0L0.542 -0L0.542 1.008C0.542 1.171 0.501 1.293 0.42 1.374C0.339 1.455 0.239 1.496 0.122 1.496C-0.003 1.496 -0.115 1.455 -0.214 1.374C-0.313 1.293 -0.362 1.171 -0.362 1.008L-0.362 -0L-0.93 -0L-0.93 2.02L-0.362 2.02L-0.362 1.88C-0.306 1.944 -0.226 1.991 -0.122 2.02C-0.018 2.049 0.079 2.064 0.17 2.064C0.354 2.064 0.517 2.017 0.658 1.922C0.799 1.827 0.909 1.7 0.988 1.54C1.067 1.38 1.106 1.203 1.106 1.008', 'M2.462 1.496L1.982 1.496L1.982 0.852C1.982 0.737 2.027 0.653 2.118 0.6C2.209 0.547 2.319 0.52 2.45 0.52L2.45 -0.044C2.25 -0.044 2.072 -0.007 1.916 0.066C1.76 0.139 1.637 0.243 1.548 0.376C1.459 0.509 1.414 0.663 1.414 0.836L1.414 1.496L1.11 1.496L1.11 2.02L1.414 2.02L1.414 2.284L1.982 2.696L1.982 2.02L2.462 2.02', 'M4.558 1.008L4.558 -0L3.994 -0L3.994 1.008C3.994 1.171 3.953 1.293 3.872 1.374C3.791 1.455 3.691 1.496 3.574 1.496C3.491 1.496 3.413 1.475 3.338 1.434C3.263 1.393 3.203 1.335 3.158 1.262C3.113 1.189 3.09 1.104 3.09 1.008L3.09 -0L2.522 -0L2.522 2.98L3.09 2.98L3.09 1.876C3.143 1.943 3.223 1.991 3.328 2.02C3.433 2.049 3.531 2.064 3.622 2.064C3.806 2.064 3.968 2.017 4.11 1.922C4.251 1.827 4.361 1.7 4.44 1.54C4.518 1.38 4.558 1.203 4.558 1.008'].map(d => { const s = new T.Shape(); for (const [, k, a] of d.matchAll(/([MLC])([^MLC]+)/g)) s[{ M: 'moveTo', L: 'lineTo', C: 'bezierCurveTo' }[k]](...a.trim().split(' ').map(Number)); return add(scene, new T.ExtrudeGeometry(s, { depth: .7, bevelSize: .035, bevelThickness: .05, bevelSegments: 4, curveSegments: 24 }), mat, 0, 0, -.7); });
  const dot = add(scene, ball(DOT[2] * .98), M.hot, DOT[0], DOT[1], -.3), glow = new T.PointLight('#FF7A3C', 0, 5); glow.position.set(DOT[0], DOT[1] - .1, 1.1); scene.add(glow);
  let fall = 0; const bounce = x => x < .3636 ? 7.5625 * x * x : x < .7273 ? 7.5625 * (x -= .5455) * x + .75 : x < .9091 ? 7.5625 * (x -= .8182) * x + .9375 : 7.5625 * (x -= .9545) * x + .9844;
  return { scene, fov: 6, look: V(-.42, 1.98, 0), size: [9.5, .1], dir: V(0, .12, 1), sway: .22, update(t, dt) {
    const r = el.getBoundingClientRect(), seen = clamp((innerHeight - r.top) / r.height); fall = calm ? 1 : seen > .7 ? Math.min(1, fall + dt / 1.5) : seen < .15 ? 0 : fall;
    letters.forEach((l, i) => { l.position.y = calm ? 0 : -(1 - ease(span(seen, i * .05, .62 + i * .05))) * 2.2; });
    dot.position.y = DOT[1] + (1 - bounce(fall)) * 6; dot.visible = fall > 0; glow.intensity = fall * 5; } };
};

return { T, V, R, studioTex, surface, P, metal, M, add, box, cyl, ball, tor, lathe, grp, slab, knurl, screw, vents, leds, plate, paint, face, font, logoTex, stage, glassy, bulb, GADGETS, word, envTex, logoImg };
}
