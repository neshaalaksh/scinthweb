// The About page: one trip through five small worlds, each inside something in the one before it: the name, the people, the why, Warwick, and the vision behind it.
// Scrolling moves the camera. The orange ball goes ahead, and you follow it through a letter, a speech bubble, a screen and a lens.
(async () => {
const end = $('.view.word'), nav = $('#nav'), trip = $('#trip'), chaps = $$('#trip .chap');
const kit = await scinthKit();
if (!kit) { document.documentElement.classList.add('nogl'); const paint = () => { const dark = $$('.dark').some(e => { const r = e.getBoundingClientRect(); return r.top < 38 && r.bottom > 38; }); nav.classList.toggle('bar', scrollY > 20); nav.classList.toggle('inv', dark); }; addEventListener('scroll', paint, { passive: true }); paint(); return; }
const { T, V, R, surface, P, M, add, box, cyl, ball, tor, lathe, grp, knurl, screw, vents, leds, plate, paint, face, font, stage, bulb, GADGETS, word } = kit;
const { Z90, INK, text, hop, hole, world, cam, shoot, clear, footer } = dives(kit);
const photo = new Image(); photo.src = 'neshaa.webp'; await photo.decode().catch(() => {});

// ---------- the pieces ----------
// a small shop with a door: anyone's business
function shop(p, sign) {
  const s = grp(p);
  for (const x of [-1.02, 1.02]) add(s, box(.62, 2.1, 1.5, .06), M.shell, x, 1.05, 0); add(s, box(2.66, .5, 1.5, .06), M.shell, 0, 2.05, 0); add(s, box(1.5, 2, .1, .03), M.plum, 0, 1, -.68); add(s, box(2.9, .16, 1.75, .06), M.plum, 0, 2.36, 0);
  for (let i = 0; i < 7; i++) add(s, box(.39, .08, .8, .03), i % 2 ? M.shell2 : M.plum, -1.17 + i * .39, 1.92, 1.0, .5); add(s, box(1.7, .56, .12, .06), M.dark, 0, 2.76, .5); text(s, sign, 1.6, .44, 0, 2.76, .57, { size: 72, color: '#FFE3D3' }); for (const x of [-.6, .6]) add(s, cyl(.03, .2), M.chrome, x, 2.5, .5);
  const leaf = grp(s, -.68, .9, .74); add(leaf, box(1.36, 1.76, .08, .03), M.dark, .68, 0, 0); add(leaf, box(.9, .7, .06, .03), M.peach, .68, .34, .03); add(leaf, ball(.07), M.chrome, 1.2, -.1, .08);
  return { g: s, leaf };
}
function ideas(p) {
  const g = grp(p); plate(g, 8.6, 2.6, .4, .5); vents(g, -3.7, .34, 1.365, 11, .12); leds(g, 3.4, .36, 1.365); for (const x of [-4, 4]) screw(g, x, .53, -1, .1);
  const bulbs = [0, 1, 2, 3, 4].map(i => { const b = bulb(grp(g, -3.2 + i * 1.6, .5, -.35), .92); b.remove(b.children.find(c => c.isPointLight)); return b; });
  for (const z of [.72, 1.06]) add(g, cyl(.045, 8), M.chrome, 0, .72, z, 0, 0, Z90); for (const x of [-3.9, 0, 3.9]) add(g, box(.1, .24, .5, .03), M.steel, x, .62, .89);
  return { g, bulbs };
}
function gearGeo(r, n, bore, d) {
  const s = new T.Shape(); for (let i = 0; i < n; i++) [[-.29, -.15], [-.15, .15], [.15, .15], [.29, -.15]].forEach(([a, o], j) => { const t = (i + a) / n * Math.PI * 2, q = r + o; s[i || j ? 'lineTo' : 'moveTo'](Math.cos(t) * q, Math.sin(t) * q); }); s.closePath();
  const h = new T.Path(); h.absarc(0, 0, bore, 0, Math.PI * 2, true); s.holes.push(h); return new T.ExtrudeGeometry(s, { depth: d, bevelSize: .03, bevelThickness: .03, bevelSegments: 3, curveSegments: 60 });
}
const TEAMS = ['Marketing', 'Tech', 'Operations'];
function gears(p) {
  const g = grp(p), geo = gearGeo(1.3, 18, .74, .5), units = TEAMS.map((s, i) => { const u = grp(g); add(u, box(1.9, .72, 1.3, .1), M.shell, 0, .36, 0); text(u, s, 1.8, .46, 0, .36, .66, { size: 96 }); add(u, box(.5, 1.3, .3, .1), M.steel, 0, 1.2, -.42); const w = grp(u, 0, 2.3, -.1); add(w, geo, [M.peach, M.hot, M.shell2][i]); add(w, tor(.78, .06), M.chrome, 0, 0, .53); for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; add(w, cyl(.07, .06), M.dark, Math.cos(a) * 1.0, Math.sin(a) * 1.0, .54, Z90); }
    const cap = add(w, cyl(.74, .1), M.dark, 0, 0, .42, Z90); return { u, w, cap }; });
  return { g, set(k, a) { units.forEach(({ u, w }, i) => { const s = i - 1; u.position.set(s * lerp(3.65, 2.6, k), 0, k < 1 ? s * (1 - k) * .7 : 0); w.rotation.z = i == 1 ? a : -a + Math.PI / 18 + s * (1 - k) * 2; }); } };
}
// a person: peg body, round head
const person = (p, x, y, z, m) => { const g = grp(p, x, y, z); add(g, cyl(.6, .12), M.dark, 0, .06, 0); const b = add(g, lathe([[0, .1], [.62, .1], [.64, .3], [.58, .9], [.46, 1.6], [.32, 2.05], [.12, 2.2], [0, 2.22]]), m), h = add(g, ball(.46), m, 0, 2.6, 0); return { g, b, h, x }; };
const oval = (a, b, y) => new T.CatmullRomCurve3(Array.from({ length: 48 }, (_, i) => V(Math.cos(i / 48 * Math.PI * 2) * a, y, Math.sin(i / 48 * Math.PI * 2) * b)), true);

// ---------- the worlds ----------
const cream = '#F5F1EF', night = '#0D0511';
const worlds = [
  // a dark room with the name in it. The spark becomes the dot on the i, and the whole room lights up
  () => {
    const w = world(9, night, { dark: true }), { root, scene, sky } = w, sun = scene.children.filter(c => c.isDirectionalLight), keep = sun.map(l => l.intensity), from = new T.Color(night), to = new T.Color('#F7C9A9');
    plate(root, 12.2, 4.6, .4, .8, .2); vents(root, -5.1, .36, 2.515, 13, .13); leds(root, 4.9, .38, 2.515); for (const x of [-5.65, 5.65]) for (const z of [-1.65, 2.05]) screw(root, x, .52, z, .13);
    const name = grp(root, .4, .52, .5); word(end).scene.children.filter(c => c.geometry?.type == 'ExtrudeGeometry').forEach(l => { l.position.y = .04; name.add(l); });
    const skin = surface(P('#4A2A4C', { roughness: .5 }), { speck: .2, bump: .0025, smudge: .3, scale: .8 }); name.children.forEach(l => { l.material = skin; }); // finer grain than at the end of the page: here you fly right past it
    const arch = new T.Shape(); arch.moveTo(-.46, 0); arch.lineTo(.46, 0); arch.lineTo(.46, 1.02); arch.quadraticCurveTo(.44, 1.5, 0, 1.54); arch.quadraticCurveTo(-.44, 1.5, -.46, 1.02); // the h has a front door
    const gate = hole(name, new T.PlaneGeometry(.92, 1.5), 3.54, .77, -.5), leaf = grp(name, 3.08, .03, -.42); add(leaf, new T.ExtrudeGeometry(arch, { depth: .06, bevelSize: .01, bevelThickness: .01, curveSegments: 20 }), M.hot, .46, 0, 0); add(leaf, ball(.05), M.chrome, .8, .7, .1);
    const bulbs = [-4.6, -2.3, 0, 2.3, 4.6].map((x, i) => { const l = [.75, .35, .65, .3, .7][i], g = grp(root, x, 6.75, -1.2); add(g, cyl(.03, l), M.dark, 0, -l / 2, 0); const b = bulb(g, .82); b.position.y = -l; b.rotation.z = Math.PI; if (i % 2) b.remove(b.children.find(c => c.isPointLight)); return { g, b, i }; });
    add(root, cyl(.07, 11.5), M.chrome, 0, 6.8, -1.2, 0, 0, Z90); for (const x of [-5.7, 5.7]) { add(root, cyl(.09, 6.35), M.chrome, x, 3.65, -1.2); add(root, ball(.15), M.dark, x, 6.8, -1.2); add(root, knurl(.2, .14, 26), M.dark, x, .58, -1.2); }
    const hot = new T.MeshStandardMaterial({ color: '#FF5A1E', emissive: '#FF4A12', emissiveIntensity: 1.5, roughness: .4 }), bright = new T.Color('#FF5A1E'), calmer = new T.Color('#D9532A'), one = add(root, ball(.33), hot), glow = new T.PointLight('#FF8A4A', 0, 8, 1.6); one.castShadow = false; one.add(glow);
    const dot = V(-1.012, 3.254, .2), p = V();
    return { ...w, beats: 2, look: V(0, 3.2, 0), size: [12.8, 7.7], dir: V(-.3, .2, 1), gate, hw: .42, hh: .6, lead: one, update(t, dt, { h, e }) { const q = ease(span(h, 0, .34)), on = ease(span(h, .47, .58)), swing = calm ? 0 : t; p.set(lerp(-5, -2.6, q), 1.75 + Math.sin(swing * 1.6) * .1, 1.75); hop(one.position, p, dot, ease(span(h, .32, .48)), 1.3); glow.intensity = lerp(20, 2, on) * (calm ? 1 : .95 + Math.sin(t * 9) * .05);
      hot.emissiveIntensity = lerp(1.5, .12, on); hot.color.lerpColors(bright, calmer, on); sky.material.color.lerpColors(from, to, on); w.light = this.light = on > .5; sun.forEach((l, i) => l.intensity = keep[i] * on); scene.environmentIntensity = .012 + on * .47; bulbs.forEach(({ g, b, i }) => { b.userData.lit(ease(span(h, .46 + i * .02, .54 + i * .02)) * .9); g.rotation.z = Math.sin(swing * .9 + i * 1.3) * .035; }); leaf.rotation.y = -ease(span(e, 0, .28)) * 1.95; } };
  },
  // people first: everyone gets heard, and then the orange one goes and sits on their side of the table
  () => {
    const w = world(8, '#4A2145', { dark: true }), { root } = w; plate(root, 10.4, 7, .4, .8, .1); for (const x of [-4.75, 4.75]) for (const z of [-2.95, 3.15]) screw(root, x, .52, z, .12); vents(root, -4.2, .36, 3.615, 12, .13); leds(root, 3.8, .38, 3.615);
    const tb = grp(root, 0, .5, .2); add(tb, box(8.2, .24, 2.3, .1), M.shell2, 0, 1.55, 0); add(tb, box(8.3, .1, 2.4, .05), M.steel, 0, 1.43, 0); for (const x of [-3.7, 3.7]) for (const z of [-.8, .8]) add(tb, cyl(.09, 1.4), M.chrome, x, .72, z);
    const team = [[-3.1, M.peach, 'Founder'], [-1.05, M.shell, 'Team'], [3.1, M.steel, 'Customers']].map(([x, m, s], i) => { const o = person(root, x, .5, -1.95, m), c = grp(tb, x, 1.67, -.1); const f = grp(c, 0, .27, .12); f.rotation.x = -.42; add(f, box(1.5, .58, .05, .02), M.plum); text(f, s, 1.4, .4, 0, 0, .032, { size: 92, color: '#FFE3D3' });
      const say = grp(o.g, .5, 3.1, 0); GADGETS[0](say); return { ...o, say, i }; });
    const us = person(root, 1.05, .5, -1.95, M.hot), stool = grp(root, 1.05, .5, 2.35); add(stool, knurl(.52, .2, 34), M.dark, 0, 1.15, 0); add(stool, cyl(.08, 1.1), M.chrome, 0, .56, 0); add(stool, cyl(.42, .1), M.steel, 0, .05, 0);
    // the bubble it speaks from is the way to the next world
    const round = (P0, a, b, r) => { P0.moveTo(-a + r, -b); P0.lineTo(a - r, -b); P0.quadraticCurveTo(a, -b, a, -b + r); P0.lineTo(a, b - r); P0.quadraticCurveTo(a, b, a - r, b); P0.lineTo(-a + r, b); P0.quadraticCurveTo(-a, b, -a, b - r); P0.lineTo(-a, -b + r); P0.quadraticCurveTo(-a, -b, -a + r, -b); return P0; };
    const say = grp(us.g, 0, 3.3, 0), sh = round(new T.Shape(), 1.6, 1.08, .4); sh.holes.push(round(new T.Path(), 1.32, .8, .22)); const mid = grp(say, .75, 1.55, 0), ex = { depth: .3, bevelSize: .04, bevelThickness: .04, bevelSegments: 3, curveSegments: 16 }; add(mid, new T.ExtrudeGeometry(sh, ex), M.hot, 0, 0, -.15); const tail = new T.Shape(); tail.moveTo(-1, -1); tail.lineTo(-1.05, -1.6); tail.lineTo(-.35, -1); add(mid, new T.ExtrudeGeometry(tail, ex), M.hot, 0, 0, -.15);
    const gate = hole(mid, new T.PlaneGeometry(2.7, 1.66), 0, 0, -.05), card = grp(mid); add(card, box(2.7, 1.66, .08, .03), M.shell); text(card, 'Why?', 2.2, 1.1, 0, 0, .05, { size: 84 });
    const seat = V(1.05, 2.18, 2.35), head = V(1.05, 3.1, -1.95), from = V(-6, 6, 5); us.h.visible = false; const one = add(root, ball(.46), M.hot);
    return { ...w, beats: 2, look: V(0, 2.95, 0), size: [11.6, 7.5], dir: V(-.32, .3, 1), gate, hw: 1.3, hh: .78, lead: one, update(t, dt, { a, h, e }) { const over = ease(span(h, .42, .56)), up = ease(span(h, .53, .64)); hop(one.position, from, seat, span(a, .7, 1), 1); if (a >= 1) hop(one.position, seat, head, over, 2); us.b.scale.set(lerp(.6, 1, up), Math.max(.001, up), lerp(.6, 1, up)); us.b.visible = up > .001;
      const talk = ease(span(h, .74, .9)); team.forEach(o => { const q = ease(span(h, .02 + o.i * .11, .1 + o.i * .11)) * (1 - ease(span(h, .4, .48))); o.say.scale.setScalar(Math.max(.001, q * 1.05)); o.g.rotation.z = (1.05 - o.x) * -.022 * up; o.h.position.y = 2.6 + (calm ? 0 : Math.abs(Math.sin(t * 2.4 + o.i)) * .05 * q); });
      say.scale.setScalar(Math.max(.001, talk)); const open = ease(span(e, 0, .2)); card.scale.setScalar(Math.max(.001, 1 - open)); card.visible = open < .99; } };
  },
  // everyone goes round and round; one of them stops to ask why
  () => {
    const w = world(7, cream, { shadow: .12 }), { root } = w; plate(root, 9.6, 6.4, .4, .7); for (const x of [-4.35, 4.35]) for (const z of [-2.75, 2.75]) screw(root, x, .52, z, .12); vents(root, -3.8, .36, 3.215, 12, .13); leds(root, 3.3, .38, 3.215);
    const A = 3.55, B = 1.5, zc = 1.05, tr = grp(root, 0, 0, zc); for (const d of [-.2, .2]) add(tr, new T.TubeGeometry(oval(A + d, B + d, .8), 160, .05, 10, true), M.chrome); for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; add(tr, cyl(.045, .3), M.steel, Math.cos(a) * A, .64, Math.sin(a) * B); }
    add(tr, box(5.2, .16, 1.5, .08), M.plum, 0, .58, 0); text(tr, 'That’s just how it’s done', 4.8, .62, 0, .665, .02, { size: 84, color: '#FFE3D3', rx: -Z90 });
    const c = grp(root, 0, .5, -1.85); add(c, box(1.6, .3, 1.2, .1), M.steel, 0, .1, 0); add(c, cyl(.3, .5), M.chrome, 0, .4, 0); const s = grp(c, 0, 2.05, 0); for (const y of [-1.27, 1.27]) add(s, box(4.1, .4, 1.1, .14), M.shell, 0, y, 0); for (const x of [-1.85, 1.85]) add(s, box(.4, 2.9, 1.1, .14), M.shell, x, 0, 0); for (const y of [-1.06, 1.06]) add(s, box(3.4, .06, .1, .02), M.dark, 0, y, .5); for (const x of [-1.64, 1.64]) add(s, box(.06, 2.1, .1, .02), M.dark, x, 0, .5); add(s, box(4, 2.8, .5, .1), M.steel, 0, 0, -.6); leds(s, 1.1, -1.3, .56);
    const gate = hole(s, new T.PlaneGeometry(3.3, 2.14), 0, 0, .45), mats = [M.shell2, M.plum, M.steel, M.shell2, M.plum, M.steel, M.shell2], many = mats.map(m => add(root, ball(.31), m)), one = add(root, ball(.33), M.hot);
    const on = (a, out) => out.set(Math.cos(a) * A, 1.13, zc + Math.sin(a) * B), p = V(), stop = V(0, 1.13, zc - B), front = V(0, 2.55, -.6); let a = 0;
    return { ...w, look: V(0, 1.75, 0), size: [11, 6.8], dir: V(-.34, .5, 1), gate, hw: 1.65, hh: 1.07, peek: true, lead: one, update(t, dt, { a: come, h, e }) {
      a -= calm ? 0 : dt * .42; many.forEach((m, i) => on(a + (i + 1) / 8 * Math.PI * 2, m.position)); on(a, p); const out = ease(span(h, .3, .5)), up = span(h, .5, .95); one.position.lerpVectors(p, stop, out); one.position.y += Math.sin(out * Math.PI) * .9 + Math.abs(Math.sin(up * Math.PI * 3)) * .5 * (1 - span(e, 0, .1)); if (e > 0) hop(one.position, stop, V(0, 2.55, -2.6), ease(span(e, 0, .42)), 1.3); if (come < 1) { p.copy(one.position); hop(one.position, V(-6, 5, 4), p, span(come, .7, 1), .8); } } };
  },
  // Warwick: rows of ideas, a magnifying glass on why some of them light up and others don't, and a graduation cap at the end of it
  () => {
    const w = world(7, '#2A1230', { dark: true }), { root } = w, k = ideas(root), works = [0, 1, 0, 1, 1], v = works.map(() => 0);
    const sign = grp(root, 0, .1, -1.75); add(sign, box(8.4, 2.1, .34, .16), M.shell, 0, 3.95, 0); add(sign, box(8.6, 2.3, .2, .18), M.steel, 0, 3.95, -.12); for (const x of [-3.4, 3.4]) { add(sign, cyl(.1, 3.2), M.chrome, x, 1.5, -.05); add(sign, cyl(.42, .12), M.steel, x, .06, -.05); } for (const x of [-3.95, 3.95]) for (const y of [3.12, 4.78]) screw(sign, x, y, .17, .09, Z90);
    text(sign, 'University of Warwick', 7.4, .95, 0, 4.28, .18, { size: 104 }); text(sign, 'MSc Innovation and Entrepreneurship', 7.2, .56, 0, 3.4, .18, { size: 88, color: '#C2420F' });
    const g = grp(root, 0, 1.75, 1.75); add(g, tor(1.25, .13), M.chrome); add(g, tor(1.12, .06), M.dark); const hd = grp(g); hd.rotation.z = .55; add(hd, cyl(.09, .5), M.chrome, 0, -1.55, 0); add(hd, knurl(.2, 1.5, 24, .06), M.hot, 0, -2.5, 0);
    const pane = add(g, new T.CircleGeometry(1.1, 64), new T.MeshPhysicalMaterial({ color: '#fff', transparent: true, opacity: .14, roughness: .03, clearcoat: 1, depthWrite: false })); pane.castShadow = false; const gate = hole(g, new T.CircleGeometry(1.08, 64), 0, 0, .01), rim = add(g, tor(1.08, .05), M.dark, 0, 0, .02);
    const one = add(root, ball(.36), M.hot), cap = grp(root); add(cap, cyl(.3, .24), M.shell2, 0, .06, 0); const top = add(cap, box(1.05, .07, 1.05, .02), M.shell2, 0, .2, 0); top.rotation.y = Math.PI / 4; add(cap, ball(.05), M.hot, 0, .26, 0); add(cap, cyl(.018, .7), M.hot, .35, .25, .1, 0, 0, Z90); add(cap, cyl(.018, .4), M.hot, .7, .06, .1); add(cap, cyl(.06, .18), M.hot, .7, -.2, .1);
    const rail = V(-4.3, 1.12, .89), stop = V(3.5, 1.12, .89), hat = V();
    return { ...w, look: V(0, 2.3, -.2), size: [9.9, 6.3], dir: V(-.28, .24, 1), gate, hw: .74, hh: .74, lead: one, update(t, dt, { a, h, e }) {
      const x = lerp(rail.x, stop.x, ease(span(h, .04, .64))); hop(one.position, V(-6.5, 4, 3), rail, span(a, .7, 1), 1); if (a >= 1) one.position.set(x, 1.12, .89);
      works.forEach((q, i) => { const near = x > -3.35 + i * 1.6, want = q ? +near : near && x < -2.5 + i * 1.6 ? .12 + (calm ? 0 : Math.random() * .25) : 0; v[i] += (want - v[i]) * (calm ? 1 : Math.min(1, dt * (q ? 5 : 22))); k.bulbs[i].userData.lit(v[i]); });
      g.position.x = lerp(-3.4, .9, ease(span(h, .08, .8))); g.position.y = 1.85 + (calm ? 0 : Math.sin(t * 1.4) * .04); g.rotation.y = (1 - ease(span(e, 0, .3))) * -.12; const o = ease(span(e, 0, .2)); gate.scale.setScalar(Math.max(.001, o)); rim.scale.setScalar(Math.max(.001, o));
      const drop = span(h, .62, .78); if (e > .02) hop(one.position, stop, V(.9, 1.85, 2.4), ease(span(e, .02, .26)), .9); if (e > .26) one.position.z = 2.4 - span(e, .26, .4) * 3;
      hat.copy(one.position); hat.y += .3 + (1 - drop * drop) * 5; cap.position.copy(hat); cap.visible = drop > 0; cap.rotation.set(0, (1 - drop) * 3, drop < 1 ? .25 : .12); } };
  },
  // why it exists: her vision on the left, and a business where every part is wired together and lit up
  () => {
    const w = world(9, '#F7C9A9', { shadow: .2 }), { root } = w; plate(root, 12.4, 6.6, .42, .8, .3); vents(root, -5.2, .38, 3.615, 13, .13); leds(root, 5, .4, 3.615); for (const x of [-5.75, 5.75]) for (const z of [-2.5, 3.1]) screw(root, x, .54, z, .13);
    const F = grp(root, -4.1, .62, -.7); F.rotation.y = .24; F.scale.setScalar(.8); add(F, box(3.3, 3.9, .4, .2), M.shell, 0, 1.95, 0); add(F, box(3.5, 4.1, .24, .22), M.steel, 0, 2, -.14); add(F, box(2.85, 2.85, .2, .08), M.chrome, 0, 2.25, .17); add(F, new T.PlaneGeometry(2.6, 2.6), new T.MeshStandardMaterial({ map: paint(720, 720, (x, a, b) => { x.imageSmoothingQuality = 'high'; x.drawImage(photo, 0, 0, a, b); }), color: '#DDD6D4', roughness: .85, envMapIntensity: .4 }), 0, 2.25, .275).castShadow = false; text(F, 'Neshaa Laksh, founder', 2.9, .4, 0, .44, .206, { size: 86 });
    const put = (x, z, s, ry = 0) => { const g = grp(root, x, .52, z); g.scale.setScalar(s); g.rotation.y = ry; return g; }, sh = shop(put(.35, -1, 1.5), 'Your business'), gr = gears(put(4.05, -.55, .5, -.2)), id = ideas(put(3.3, 2.5, .38, -.1)), b = bulb(grp(sh.g, 0, 2.44, -.35), .72);
    const all = grp(root, -1.95, .52, 2.35), team = [M.peach, M.shell, M.hot, M.steel].map((m, i) => person(all, (i - 1.5) * 1.5, 0, 0, m)); all.scale.setScalar(.5); all.rotation.y = .12; gr.set(1, 0);
    for (const g of [gr.g, id.g]) g.traverse(m => { if (!m.isMesh) return; m.geometry.boundingSphere || m.geometry.computeBoundingSphere(); if (m.geometry.boundingSphere.radius * g.parent.scale.x < .3) m.castShadow = false; }); // tiny parts don't need a shadow of their own
    const wire = new T.CatmullRomCurve3([[-3.9, .62, -.6], [-4.6, .6, 1.2], [-3.9, .6, 2.9], [-1.9, .6, 3.15], [-.1, .6, 2.7], [.4, .6, 1.2], [.9, .6, 2.6], [2.2, .6, 3.2], [4.9, .6, 3.1], [5.35, .6, 1.4], [4.2, .62, -.2]].map(q => V(...q))); add(root, new T.TubeGeometry(wire, 220, .06, 10), M.hot); const sparks = [0, 1, 2, 3, 4].map(() => { const m = add(root, ball(.1), new T.MeshBasicMaterial({ color: '#FFE6CF', toneMapped: false })); m.castShadow = false; return m; });
    const one = add(root, ball(.33), M.hot), home = V(.4, .85, 2.1), rest = V(.35, 5.2, -1.5); let a0 = 0;
    return { ...w, look: V(0, 2.8, .2), size: [13.5, 7.5], dir: V(-.16, .34, 1), lead: one, update(t, dt, { a, h }) { const on = ease(span(h, .3, .5)); hop(one.position, V(-7, 6, 7), home, span(a, .7, 1), 1); if (a >= 1) hop(one.position, home, rest, ease(span(h, .1, .32)), 1.6); one.scale.setScalar(Math.max(.001, 1 - span(h, .3, .35))); b.userData.lit(on * (.95 + (calm ? 0 : Math.sin(t * 2.2) * .04))); team.forEach((o, i) => { o.g.position.y = calm ? 0 : Math.abs(Math.sin(t * 2.6 - i * .7)) * .22 * on; });
      a0 += calm ? 0 : dt * .5 * on; gr.set(1, a0); id.bulbs.forEach((q, i) => q.userData.lit(ease(span(h, .36 + i * .03, .5 + i * .03)))); sparks.forEach((s, i) => { s.visible = on > .6 && !calm; wire.getPointAt((t * .07 + i / 5) % 1, s.position); }); sh.leaf.rotation.y = -on * 1.5; } };
  },
].map(f => f());

// ---------- the trip: how far along you are, in worlds ----------
const LEN = [1.5, 1.6, 1.15, 1.2, 1.3], START = LEN.map((_, i) => LEN.slice(0, i).reduce((a, b) => a + b, 0)), TOTAL = LEN.reduce((a, b) => a + b, 0), DIVE = .66, last = worlds.length - 1, CHAP = worlds.map((_, i) => worlds.slice(0, i).reduce((n, w) => n + (w.beats || 1), 0));
trip.style.height = TOTAL * 145 + 'vh';
const phase = (i, q) => { const l = q - START[i]; return { a: i ? clamp(.6 + l / .5) : 1, h: i == last ? clamp((l - .2) / (LEN[i] - .25)) : clamp((l / LEN[i] - (i ? .2 : 0)) / (DIVE - (i ? .2 : 0))), e: i == last ? 0 : span(l / LEN[i], DIVE, 1) }; };
const cv = $('#gl'), P2 = V();
let W = 0, H = 0, before = performance.now(), run = true, q = -1, seen = -1, room = { nav: 70, top: 0 };
function frame(now) {
  const dt = clamp((now - before) / 1000, 0, .05), t = now / 1000; before = now; if (cv.clientWidth != W || cv.clientHeight != H) { W = cv.clientWidth; H = cv.clientHeight; R.setSize(W, H, false); }
  clear(W, H);
  const r = trip.getBoundingClientRect(), VH = innerHeight, want = clamp(-r.top / (r.height - VH)) * (TOTAL - .0001); if (q < 0 || calm || r.bottom < 0) q = want; q += (want - q) * Math.min(1, dt * 7);
  let i = 0; while (i < last && q >= START[i + 1]) i++; const w = worlds[i], ph = phase(i, q);
  if (calm && ph.e > 0) { ph.e = 0; ph.h = 1; } if (calm) ph.a = 1;
  // words: one chapter per world, two where the world has two beats
  const c = !calm && ((i && ph.a < .9) || ph.e > .1) ? -1 : !w.beats ? CHAP[i] : ph.h < .42 ? CHAP[i] : ph.h > .54 || calm ? CHAP[i] + 1 : -1; if (c != seen) { seen = c; chaps.forEach((o, k) => o.classList.toggle('on', k == c)); }
  const near = chaps[Math.min(chaps.length - 1, Math.max(0, c < 0 ? CHAP[i] : c))]; room.nav = nav.offsetHeight; room.top = near.parentElement.offsetTop + near.parentElement.parentElement.offsetTop * 0; if (W < H) room.top = VH - near.parentElement.offsetHeight - 24;
  if (r.bottom > 0) {
    const bot = Math.min(H, r.bottom); trip.classList.toggle('ink', !!w.light); R.setScissor(0, H - bot, W, bot); R.setViewport(0, H - VH - Math.min(0, r.bottom - VH), W, VH);
    const nx = worlds[i + 1], open = nx && (ph.e > 0 || w.peek); w.update(t, dt, ph); if (w.gate) w.gate.visible = !!open;
    if (open) { const p2 = { a: ph.e * .6, h: 0, e: 0 }; nx.update(t, dt, p2); shoot(w, ph, W, VH, room); w.scene.updateMatrixWorld(true); w.gate.getWorldPosition(P2).project(cam); const near = ease(span(ph.e, .75, 1)); shoot(nx, p2, W, VH, room, { x: P2.x * W / 2 * (1 - near), y: -P2.y * VH / 2 * (1 - near) }); R.clearDepth(); if (nx.gate) nx.gate.visible = false; R.render(nx.scene, cam); }
    shoot(w, ph, W, VH, room); R.clearDepth(); R.render(w.scene, cam);
  }
  footer(t, dt, W, H);
  const inTrip = r.bottom > 38, face = ph.e > .86 && worlds[i + 1] ? worlds[i + 1] : w; nav.classList.toggle('bar', !inTrip); nav.classList.toggle('clear', inTrip && ph.e > .12); nav.classList.toggle('inv', !inTrip || !face.light); 
  if (run) requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
worlds.slice(1).forEach((w, i) => setTimeout(() => R.compile(w.scene, cam), 600 + i * 350));
window.__scinth = { R, frame, stop() { run = false; }, go(x) { q = x; }, START, LEN, TOTAL };
})();
