// Scinth home page: one canvas behind the page draws every .view as its own small 3D scene.
(async () => {

const STEPS = ['Customers to talk to', 'Things to follow up', 'Numbers to make sense of', 'A launch coming up', 'A team to manage',
  'A new place to open', 'Decisions waiting on you', 'Money to plan', 'The idea you started with'];
$('#steps').innerHTML = STEPS.map(s => `<li>${s}</li>`).join('');
const stepEls = $$('#steps li');

// The last screen: what's on your plate goes into the message or the booking (book.js)
const picks = $('#picks'), chosen = new Set();
const onPlate = () => { const l = [...chosen].sort((a, b) => a - b).map(k => STEPS[k].toLowerCase()); return l.length ? `On my plate right now: ${l.length > 1 ? l.slice(0, -1).join(', ') + ' and ' + l.at(-1) : l[0]}.` : ''; };
const { writeAsk } = booking({ note: onPlate });
STEPS.slice(0, -1).forEach((s, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = s; b.setAttribute('aria-pressed', 'false'); picks.append(b);
  b.addEventListener('click', () => { chosen.has(i) ? chosen.delete(i) : chosen.add(i); b.setAttribute('aria-pressed', chosen.has(i)); writeAsk(); }); });

const kit = await scinthKit();
if (!kit) { document.documentElement.classList.add('nogl'); $$('.state').forEach(e => { e.classList.add('on'); e.style.position = 'static'; e.style.transform = 'none'; e.style.width = 'auto'; e.style.paddingTop = '90px'; }); $('.stick').style.height = 'auto'; return; }
const { T, V, R, studioTex, surface, P, metal, M, add, box, cyl, ball, tor, lathe, grp, slab, knurl, screw, vents, leds, plate, paint, face, font, logoTex, stage, glassy, bulb, GADGETS, word, envTex, logoImg } = kit;

// ---------- scenes ----------
const S = {};
S.machine = view => {
  const scene = stage(9, { shadow: .12 }), root = grp(scene), tag = $('#tag');
  plate(root, 10.6, 5.6, .42, .7, .1);
  for (const x of [-4.75, 4.75]) for (const z of [-2.15, 2.4]) screw(root, x, .54, z, .13);
  vents(root, -1.35, .38, 2.965, 13, .13); leds(root, 3.6, .4, 2.965);
  face(root, 1.9, .59, logoTex, -3.2, .546, 2.35, -Math.PI / 2);
  const full = [[-3.9, 5.5, -1.7], [-1.3, 5.05, -1.7], [1.5, 4.6, -1.7], [4.0, 4.05, -.8], [1.5, 3.4, .05], [-1.3, 2.95, .05], [-3.9, 2.35, .9], [-1.0, 1.8, 1.75], [3.3, 1.25, 1.6]].map(p => V(...p));
  const pts = full.map(p => p.clone()), n = pts.length, curve = new T.CatmullRomCurve3(pts, false, 'centripetal');
  const side = [-1, -1, -1, 0, 1, 1, 0, 1]; // where each object sits next to the track
  const posts = full.map(() => { const g = grp(root); add(g, cyl(.1, 1), M.chrome, 0, .5); add(g, knurl(.24, .16, 22), M.dark, 0, .06); return g; });
  const things = GADGETS.map((make, i) => { const g = grp(root), pad = grp(g); add(pad, cyl(.62, .1, .62, 64), M.shell2, 0, -.05); add(pad, tor(.62, .035), M.hot, 0, -.02, 0, Math.PI / 2); add(pad, knurl(.3, .16, 26), M.dark, 0, -.17); const o = grp(g); make(o); g.userData = { o, hit: 0 }; return g; });
  const stems = GADGETS.map(() => add(root, cyl(.06, 1), M.steel));
  const lampPost = grp(root); const lamp = bulb(lampPost, .92);
  // track: three tubes that are re-shaped as steps leave
  const N = 260, K = 8, C = Array.from({ length: N + 1 }, () => V()), Tn = C.map(() => V()), Sd = C.map(() => V()), Up = C.map(() => V()), arc = new Float32Array(N + 1);
  const rails = [[.18, 0, .052, M.chrome], [-.18, 0, .052, M.chrome], [0, -.18, .075, M.hot]].map(([s, u, r, mat]) => {
    const geo = new T.BufferGeometry(), pos = new Float32Array((N + 1) * (K + 1) * 3), nor = pos.slice(), idx = [];
    for (let i = 0; i < N; i++) for (let k = 0; k < K; k++) { const a = i * (K + 1) + k, b = a + K + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
    geo.setIndex(idx); geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('normal', new T.BufferAttribute(nor, 3));
    const m = add(root, geo, mat.clone()); m.material.side = T.DoubleSide; m.frustumCulled = false; return { s, u, r, pos, nor, geo };
  });
  const TIES = 52, ties = new T.InstancedMesh(cyl(.026, .36, .026, 10), M.steel, TIES); ties.castShadow = true; ties.frustumCulled = false; root.add(ties);
  const balls = [0, 1, 2].map(() => add(root, ball(.27), M.hot));
  const m4 = new T.Matrix4(), q = new T.Quaternion(), yAx = V(0, 1, 0), tmp = V(), one = V(1, 1, 1);
  let last = -1, L = 1; const stationS = [];
  function shape(w, k) {
    pts[0].copy(full[0]); pts[0].y = lerp(5.5, 3.4, k); pts[n - 1].copy(full[n - 1]);
    for (let i = 1; i < n - 1; i++) pts[i].lerpVectors(pts[0], pts[n - 1], i / (n - 1)).lerp(full[i], w[i]);
    for (let i = 0; i <= N; i++) curve.getPoint(i / N, C[i]);
    for (let i = 0; i <= N; i++) {
      Tn[i].subVectors(C[Math.min(N, i + 1)], C[Math.max(0, i - 1)]).normalize(); Sd[i].crossVectors(Tn[i], yAx).normalize(); Up[i].crossVectors(Sd[i], Tn[i]);
      arc[i] = i ? arc[i - 1] + C[i].distanceTo(C[i - 1]) : 0;
    }
    L = arc[N]; for (let i = 0; i < n; i++) stationS[i] = arc[Math.round(i / (n - 1) * N)];
    for (const r of rails) { let j = 0; for (let i = 0; i <= N; i++) for (let k = 0; k <= K; k++) {
      const a = k / K * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), S1 = Sd[i], U = Up[i], P0 = C[i];
      for (const ax of ['x', 'y', 'z']) { const d = S1[ax] * c + U[ax] * s; r.nor[j] = d; r.pos[j++] = P0[ax] + S1[ax] * r.s + U[ax] * r.u + d * r.r; } }
      r.geo.attributes.position.needsUpdate = r.geo.attributes.normal.needsUpdate = true; }
    let f = 0; for (let t = 0; t < TIES; t++) { const d = (t + .5) / TIES * L; while (arc[f] < d) f++; q.setFromUnitVectors(yAx, Sd[f]); tmp.copy(C[f]).addScaledVector(Up[f], -.05); ties.setMatrixAt(t, m4.compose(tmp, q, one)); }
    ties.instanceMatrix.needsUpdate = true;
    posts.forEach((g, i) => { const u = i == 0 || i == n - 1 ? 1 : w[i], h = pts[i].y - .2 - .52; g.visible = u > .01; g.position.set(pts[i].x, .52, pts[i].z); g.scale.set(1, 1, 1); g.children[0].scale.set(u, h * u, u); g.children[0].position.y = h * u / 2; g.children[1].scale.setScalar(u); });
    things.forEach((g, i) => { const u = i ? w[i] : 1, p = pts[i], s = side[i], turn = i == 3 ? 1 : i == 6 ? -1 : 0;
      const x = p.x + turn * .95 - (i == 0 ? .55 : 0), z = p.z + s * .98, y = p.y - (s > 0 ? .5 : .12);
      g.visible = u > .01; g.position.set(x, y + (1 - u) * 2.2, z); g.scale.setScalar(Math.max(.001, u)); g.rotation.y = (1 - u) * 4;
      const st = stems[i], h = y - .62; st.visible = u > .01; st.scale.set(u, h * u, u); st.position.set(x, .52 + h * u / 2, z); });
    lampPost.position.set(pts[n - 1].x + .85, .52, pts[n - 1].z);
  }
  const at = (s, out, lift) => { let a = 0, b = N; while (b - a > 1) { const m = a + b >> 1; arc[m] <= s ? a = m : b = m; } const f = (s - arc[a]) / (arc[b] - arc[a] || 1); return out.lerpVectors(C[a], C[b], f).addScaledVector(Up[a], lift); };
  let s = 0, glow = 0, smooth = 0, tagI = -1;
  return { scene, look: V(-.25, 2.75, .1), size: [12.6, 8], dir: V(.32, .42, 1), sway: .1,
    update(t, dt, p) {
      smooth += (p - smooth) * (calm ? 1 : Math.min(1, dt * 7));
      const w = STEPS.map((_, i) => i == 0 || i == n - 1 ? 1 : 1 - ease(span(smooth, .13 + (i - 1) * .093, .13 + i * .093)));
      const gone = w.filter(x => x < .5).length, k = ease(span(smooth, .13, .8));
      if (Math.abs(smooth - last) > .0002 || last < 0) { shape(w, k); last = smooth; }
      const prev = s; s += dt * (calm ? 0 : 3.1); if (s > L) { s = 0; glow = 1; }
      if (calm) glow = .7;
      balls.forEach((b, j) => { const q = (s + j * L / 3) % L, u = j ? ease(span(k, .85, 1)) : 1; at(q, b.position, .26); b.scale.setScalar(Math.max(.001, u)); b.visible = u > .01; if (j && k > .9 && q < dt * 3.1) glow = 1; });
      glow = Math.max(k > .95 ? .75 : .12, glow - dt * .9); lamp.userData.lit(glow);
      let near = 0; for (let i = 0; i < n; i++) if (s >= stationS[i] - .7 && (i == 0 || i == n - 1 || w[i] > .6)) near = i;
      things.forEach((g, i) => { const u = g.userData; if (prev < stationS[i] - .3 && s >= stationS[i] - .3) u.hit = 1; u.hit = Math.max(0, u.hit - dt * 1.3);
        const wob = Math.sin(t * 26) * u.hit * u.hit; u.o.rotation.z = wob * .14; u.o.position.y = Math.abs(Math.sin(u.hit * Math.PI)) * .16; });
      if (near != tagI) { tagI = near; tag.textContent = STEPS[near]; }
      const a = near == n - 1 ? lampPost : things[near]; tmp.copy(a.position); tmp.y += near == n - 1 ? 2.35 : 1.5; root.localToWorld(tmp);
      this.tag = tmp; tag.style.opacity = 1;
      return gone;
    } };
};

// their own delivery loop: customers step away from the app and into it
S.orders = () => {
  const scene = stage(5, { shadow: .12 }), root = grp(scene);
  plate(root, 8.4, 5.9, .3, .6, .5); vents(root, -3.6, .3, 3.515, 11, .1); leds(root, 3.2, .32, 3.515); for (const x of [-3.85, 3.85]) screw(root, x, .42, -2.1, .1);
  const top = .42, A = 3.35, B = 1.6;
  const loop = (a, b, y) => new T.CatmullRomCurve3(Array.from({ length: 48 }, (_, i) => V(Math.cos(i / 48 * Math.PI * 2) * a, y, Math.sin(i / 48 * Math.PI * 2) * b)), true);
  const road = add(root, new T.TubeGeometry(loop(A, B, 0), 160, .36, 14, true), M.dark); road.scale.y = .16; road.position.y = top + .01;
  for (const d of [-.36, .36]) add(root, new T.TubeGeometry(loop(A + d, B + d, top + .05), 160, .035, 8, true), M.chrome);
  // the restaurant, with a striped awning
  const shop = grp(root, -1.45, top, -.1); add(shop, box(1.7, 1.35, 1.1, .08), M.shell2, 0, .68); add(shop, box(1.85, .16, 1.25, .06), M.plum, 0, 1.42); add(shop, box(.74, 1.0, .08, .03), M.plum, -.36, .5, .55); add(shop, box(.6, .5, .06, .03), M.peach, .42, .62, .55);
  const gate = grp(shop, -.36, .47, .595); add(gate, new T.PlaneGeometry(.6, .9), new T.MeshBasicMaterial({ color: kitchen.color, toneMapped: false })).receiveShadow = false; const leaf = grp(gate, -.3, 0, .02); add(leaf, box(.6, .9, .04, .02), M.dark, .3, 0); add(leaf, ball(.035), M.chrome, .52, 0, .04);
  for (let i = 0; i < 6; i++) add(shop, box(.3, .07, .55, .03), i % 2 ? M.shell : M.hot, -.75 + i * .3, 1.12, .78, .42);
  const bowl = grp(shop, 0, 1.5, 0); add(bowl, lathe([[.1, 0], [.3, .06], [.46, .24], [.5, .4]]), M.hot).material.side = T.DoubleSide; add(bowl, ball(.45), M.peach, 0, .3).scale.y = .42;
  // the app, a phone they all used to stand around
  const ph = grp(root, 1.45, top, -.45); ph.rotation.y = -.12; add(ph, box(1.25, 2.3, .16, .08), M.chrome, 0, 1.15, -.02); add(ph, box(1.2, 2.25, .2, .1), M.dark, 0, 1.15);
  face(ph, 1.06, 2.08, paint(420, 824, (x, w, h) => { x.fillStyle = '#CFC6CC'; x.beginPath(); x.roundRect(0, 0, w, h, 44); x.fill(); x.fillStyle = '#54284A'; x.font = font(700, 50); x.textAlign = 'center'; x.fillText('Delivery app', w / 2, 100); x.fillStyle = '#fff'; for (let i = 0; i < 4; i++) { x.beginPath(); x.roundRect(36, 156 + i * 160, w - 72, 132, 24); x.fill(); } x.fillStyle = '#A896A4'; for (let i = 0; i < 4; i++) { x.beginPath(); x.roundRect(60, 180 + i * 160, 84, 84, 16); x.fill(); x.fillRect(172, 196 + i * 160, 150, 16); x.fillRect(172, 228 + i * 160, 96, 16); } }), 0, 1.15, .104);
  // home, which takes the app's place
  const home = grp(root, 1.55, top, -.35); add(home, box(1.35, .95, 1.05, .08), M.shell, 0, .48); const rs = new T.Shape(); rs.moveTo(-.88, 0); rs.lineTo(.88, 0); rs.lineTo(0, .75); rs.closePath(); add(home, new T.ExtrudeGeometry(rs, { depth: 1.15, bevelSize: .04, bevelThickness: .04, bevelSegments: 3 }), M.hot, 0, .96, -.575); add(home, box(.34, .6, .06, .03), M.plum, -.25, .32, .53); add(home, box(.32, .3, .06, .03), M.peach, .32, .55, .53);
  const body = lathe([[.36, 0], [.38, .06], [.33, .3], [.25, .7], [.24, .95], [.17, 1.1], [0, 1.13]]);
  const folk = [[M.plum, .72, .62, .35, .72], [M.hot, 1.5, .75, 1.05, .68], [M.peach, 2.25, .5, -.35, .74], [M.shell2, 2.35, -.35, 2.5, .3]].map(([m, x, z, x2, z2], i) => { const g = grp(root, x, top, z); g.scale.setScalar([.6, .55, .62, .52][i]); add(g, body, m); add(g, ball(.27), m, 0, 1.33); return { g, a: V(x, top, z), b: V(x2, top, z2) }; });
  const van = grp(root); const car = grp(van); GADGETS[5](car); add(car, box(.5, .42, .44, .06), M.shell2, -.08, 1.0); add(car, box(.54, .08, .48, .03), M.hot, -.08, 1.23); car.scale.setScalar(.92);
  let a = 2.2, k = 0;
  return dives({ scene, look: V(0, 1.05, .4), size: [8.9, 6.1], dir: V(-.3, .5, 1), sway: .12, rest: () => diveOf(0), update(t, dt, p) {
    this.ease(dt, diveOf(0)); const e = this.dive; leaf.rotation.y = -ease(span(e, .03, .3)) * 2; if (e > .5) kitchen.update(t, dt);
    const w = ease(span(p, .22, .46)); k += (w - k) * (calm ? 1 : Math.min(1, dt * 6));
    ph.scale.setScalar(Math.max(.001, 1 - span(k, 0, .55))); ph.visible = k < .54; const u = span(k, .45, 1); home.visible = u > .01; home.scale.setScalar(Math.max(.001, ease(u) + Math.sin(u * Math.PI) * .1));
    folk.forEach((f, i) => { const q = ease(span(k, i * .1, .6 + i * .1)); f.g.position.lerpVectors(f.a, f.b, q); f.g.position.y = top + Math.abs(Math.sin(q * Math.PI * 3)) * .22 + (k > .97 && !calm ? Math.max(0, Math.sin(t * 2.4 + i * 1.4)) * .05 : 0); });
    a -= dt * (calm ? 0 : e > .1 ? Math.sin(a) > -.5 ? 3.5 : 0 : lerp(.12, .95, k)); const x = Math.cos(a) * A, z = Math.sin(a) * B; van.position.set(x, top + .06, z); van.rotation.y = Math.atan2(Math.cos(a) * B, Math.sin(a) * A); } }, { room: kitchen, gate, hw: .3, hh: .45 });
};

S.timer = () => {
  const scene = stage(4, { shadow: .12 }), root = grp(scene, 0, 0, 0);
  plate(root, 3.6, 2.1, .3, .5, .1); for (const x of [-1.5, 1.5]) screw(root, x, .42, .85, .1); vents(root, -.5, .3, 1.215, 11, .1);
  const g = grp(root, 0, 2.25, 0); g.rotation.x = -.1; const z90 = Math.PI / 2;
  add(g, cyl(1.92, .8, 1.92, 96), M.hot, 0, 0, 0, z90); add(g, tor(1.9, .13), M.chrome, 0, 0, .4); add(g, cyl(1.8, .06, 1.8, 96), M.shell, 0, 0, .4, z90);
  add(g, cyl(.2, .34), M.chrome, 0, 2.06, 0); add(g, knurl(.38, .32, 30, .07), M.hot, 0, 2.34, 0); add(g, knurl(1.95, .3, 130, .018), M.dark, 0, 0, -.05, z90);
  for (const a of [-.72, .72]) { const b = grp(g); b.rotation.z = a; add(b, cyl(.1, .3), M.chrome, 0, 2.02); add(b, knurl(.21, .18, 20), M.dark, 0, 2.2); }
  for (const x of [-1, 1]) add(root, box(.3, .7, .5, .1), M.chrome, x * 1.0, .5, 0, 0, 0, x * .5);
  face(g, 3.4, 3.4, paint(1000, 1000, (x, w) => { x.translate(w / 2, w / 2); x.textAlign = 'center'; x.textBaseline = 'middle'; for (let i = 0; i < 60; i++) { x.save(); x.rotate(i / 60 * 2 * Math.PI); x.fillStyle = '#2B1732'; x.fillRect(-(i % 10 ? 2 : 5), -480, i % 10 ? 4 : 10, i % 10 ? 26 : 48); x.restore(); }
    x.fillStyle = '#2B1732'; x.font = font(700, 92); [30, 5, 10, 15, 20, 25].forEach((v, i) => { const a = i / 6 * 2 * Math.PI; x.fillText(v, Math.sin(a) * 362, -Math.cos(a) * 362); }); }), 0, 0, .435);
  const wedge = add(g, new T.BufferGeometry(), new T.MeshStandardMaterial({ color: '#E9643A', transparent: true, opacity: .85, roughness: .6 }), 0, 0, .44); wedge.castShadow = false;
  const hand = grp(g, 0, 0, .5); add(hand, box(.1, 1.45, .07, .03), M.dark, 0, .55); add(hand, cyl(.19, .16), M.dark, 0, 0, 0, z90); add(hand, cyl(.09, .2), M.chrome, 0, 0, 0, z90);
  const gate = grp(g, 0, 0, .475), iris = grp(gate); add(iris, new T.CircleGeometry(1.1, 80), new T.MeshBasicMaterial({ color: maker.color, toneMapped: false })).receiveShadow = false; add(iris, tor(1.1, .07), M.chrome); add(iris, tor(1.2, .05), M.dark);
  let old = -1;
  return dives({ scene, look: V(0, 2.3, 0), tall: 1.09, size: [4.9, 5.2], dir: V(.42, .16, 1), sway: .14, rest: () => diveOf(1), update(t, dt, p) {
    this.ease(dt, diveOf(1)); const e = this.dive, o = ease(span(e, .03, .34)); iris.visible = o > .01; iris.scale.setScalar(Math.max(.01, o)); hand.scale.setScalar(Math.max(.001, 1 - span(e, .02, .16))); hand.visible = e < .16; if (e > .5) maker.update(t, dt);
    const m = lerp(29.9, 1, ease(span(p, .22, .56))); if (Math.abs(m - old) > .02) { old = m; const a = m / 30 * 2 * Math.PI; hand.rotation.z = -a; wedge.geometry.dispose(); wedge.geometry = new T.CircleGeometry(1.12, 90, Math.PI / 2 - a, a); }
    g.position.x = m > 1.02 && m < 29.8 && !calm ? Math.sin(t * 60) * .012 : 0; } }, { room: maker, gate, hw: 1.06, round: true, show: [.26, .38] });
};

S.queue = () => {
  const scene = stage(5, { shadow: .12 }), root = grp(scene);
  plate(root, 8.2, 3.4, .22, .6); vents(root, -3.4, .27, 1.765, 11, .07); leds(root, 3.1, .28, 1.765); for (const z of [-1.4, 1.4]) screw(root, -3.75, .34, z, .1);
  const desk = grp(root, 2.75, .3, -.1); add(desk, box(1.5, 1.3, 2.5, .14), M.plum, 0, .65); add(desk, box(1.53, .06, 2.53, .02), M.steel, 0, 1.2); vents(desk, -.5, .5, 1.255, 11, .4); add(desk, box(1.8, .16, 2.8, .07), M.shell2, 0, 1.36);
  const bell = grp(desk, -.2, 1.44, .55); GADGETS[1](bell); bell.scale.setScalar(.9);
  const scrn = grp(desk, .1, 1.44, -.6); scrn.rotation.y = -.7; scrn.scale.setScalar(1.5); add(scrn, box(.95, .7, .08), M.shell, 0, .62); add(scrn, cyl(.05, .3), M.chrome, 0, .14); add(scrn, cyl(.24, .05), M.chrome, 0, .02);
  face(scrn, .85, .6, paint(340, 240, (x, w, h) => { x.fillStyle = '#54284A'; x.fillRect(0, 0, w, h); x.fillStyle = '#F2A077'; for (let i = 0; i < 4; i++) x.fillRect(24, 28 + i * 50, 200 - i * 26, 24); }), 0, .62, .045);
  const gate = grp(scrn, 0, .62, .05), glow = new T.MeshBasicMaterial({ color: diary.color, toneMapped: false, transparent: true, opacity: 0 }); add(gate, new T.PlaneGeometry(.85, .6), glow).receiveShadow = false;
  const body = lathe([[.36, 0], [.38, .06], [.33, .3], [.25, .7], [.24, .95], [.17, 1.1], [0, 1.13]]);
  const mats = [M.hot, M.plum, M.shell2, M.peach, M.dark, M.hot, M.shell2, M.plum];
  const folk = mats.map((m, i) => { const g = grp(root, 0, .3, .1); const s = [1, .92, 1.06, .8, 1, .95, .84, 1.02][i]; g.scale.setScalar(s); add(g, body, m); add(g, ball(.27), m, 0, 1.33); return g; });
  let ring = 0, seen = 0;
  return dives({ scene, look: V(0, 1.1, 0), size: [8.3, 4.2], dir: V(-.42, .42, 1), sway: .1, rest: () => diveOf(2), update(t, dt, p) {
    this.ease(dt, diveOf(2)); const e = this.dive; glow.opacity = ease(span(e, .04, .32)); if (e > .5) diary.update(t, dt);
    const served = ease(span(p, .22, .6)) * 6; const f = Math.floor(served); if (f != seen) { ring = 1; seen = f; } ring = Math.max(0, ring - dt * 1.6); bell.rotation.z = Math.sin(t * 40) * ring * .12;
    folk.forEach((g, i) => { const d = i - served, x = 1.25 - Math.max(d, 0) * .74, out = clamp(-d); g.position.x = x; g.position.z = .1 + out * 1.1; g.position.y = .3 + (d > 0 ? Math.abs(Math.sin(served * Math.PI)) * .09 : 0); const s = [1, .92, 1.06, .8, 1, .95, .84, 1.02][i] * (1 - ease(out)); g.visible = s > .02; g.scale.setScalar(Math.max(.001, s)); }); } }, { room: diary, gate, hw: .425 * 1.5, hh: .3 * 1.5 });
};

const on = [0, 0, 0, 0];
S.panel = () => {
  const scene = stage(5, { dark: true }), root = grp(scene, 0, 2.5, 0); root.rotation.x = -.12;
  
  add(root, box(5.7, 4.6, .5, .24), M.shell); add(root, box(6, 4.9, .3, .26), M.steel, 0, 0, -.16);
  for (const x of [-2.55, 2.55]) for (const y of [-2, 2]) screw(root, x, y, .25, .12, Math.PI / 2);
  vents(root, -.5, 2.02, .255, 11, .14); leds(root, 1.6, 2.02, .27);
  const names = ['Strategy', 'Operations', 'Systems', 'AI'];
  const lev = names.map((s, i) => { const g = grp(root, -1.95 + i * 1.3, 0, .25);
    add(g, box(.9, 2.3, .14, .07), M.dark, 0, -.1, .02); add(g, knurl(.34, .14, 30), M.steel, 0, -.1, .1, Math.PI / 2);
    const h = grp(g, 0, -.1, .12); add(h, cyl(.12, 1.05, .09), M.chrome, 0, 0, .52, Math.PI / 2); add(h, ball(.25), M.hot, 0, 0, 1.1);
    const lm = new T.MeshPhysicalMaterial({ color: '#8A2A10', emissive: '#FF4A12', emissiveIntensity: 0, clearcoat: 1, roughness: .2 }); add(g, tor(.24, .05), M.chrome, 0, 1.42, .02); add(g, ball(.22), lm, 0, 1.42, .02).scale.z = .6;
    const pl = new T.PointLight('#FF7A3C', 0, 3); pl.position.set(0, 1.5, .6); g.add(pl);
    face(g, 1.28, .32, paint(560, 140, (x, w, hh) => { x.fillStyle = '#2B1732'; x.font = font(700, 78); x.textAlign = 'center'; x.fillText(s, w / 2, 98); }), 0, -1.62, .012);
    return { h, lm, pl, v: 0 }; });
  return { scene, look: V(0, 2.4, 0), size: [6.6, 5.4], dir: V(-.5, .16, 1), sway: .14, update(t, dt, p) {
    on.forEach((_, i) => { on[i] = p > (i ? i / 4 : .015) ? 1 : 0; });
    const want = calm ? 0 : (Math.min(3, p * 4 | 0) - 1.5) * -.13; root.rotation.y += (want - root.rotation.y) * Math.min(1, dt * 3);
    lev.forEach((l, i) => { l.v += (on[i] - l.v) * Math.min(1, dt * 11); l.h.rotation.x = lerp(.62, -.62, l.v); l.lm.emissiveIntensity = l.v * 1.1; l.pl.intensity = l.v * 1.3; }); } };
};
// A pinned section: its scroll progress picks the chapter, the tab and the 3D view that show.
// #how is one long pin: the dial (first part), the dive into it, then the inside
const DIAL = .43, IN = .66;
const pins = [['#build', '', 4, 0, 1], ['#work', '.outer', 3, 0, 1], ['#work', '.core', 3, 0, 1], ['#how', '.outer', 3, 0, DIAL], ['#how', '.core', 3, IN, 1]].map(([id, part, n, from, to]) => { const el = $(id), box = part ? $(part, el) : el, sw = $$('.sw button, #sw button', box);
  const q = { el, sw, n, from, to, p: 0, i: 0, raw: 0, chaps: $$('.chap', box), views: id == '#work' ? $$('.view', el) : [] }; sw.forEach((b, i) => b.addEventListener('click', () => toStop(q, i, id == '#work' ? .28 : .35))); return q; });
const [pBuild, pWork, , pHow, pIn] = pins;
// each client story: outside first, then through the opening, then what we did
const GO = .36, THERE = .68, story = i => clamp(pWork.p * 3 - i), diveOf = i => clamp((story(i) - GO) / (THERE - GO));
function toStop(q, i, f = .5) { scrollTo({ top: q.el.offsetTop + (q.from + (i + f) / q.n * (q.to - q.from)) * (q.el.offsetHeight - innerHeight), behavior: calm || q.el.id == 'work' && i != q.i ? 'auto' : 'smooth' }); }

// ---------- going inside ----------
// A room is what the camera finds behind an opening: a coloured wall with a working diagram on it, and a throat of rings to fly through.
const front = new T.Vector3();
function room(color, wallCol, ribCol, { side = 1, w: rw, h: rh, fit = .84, tw = 8, th = 7.7, drop = .04, roll = -.5, light = false }) {
  const scene = new T.Scene(); scene.background = new T.Color(color); scene.fog = new T.Fog(color, 13, 34); scene.environment = envTex; scene.environmentIntensity = .5;
  const sun = new T.DirectionalLight('#FFF0E4', 2.5); sun.position.set(-5, 8, 10); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 9; sun.shadow.bias = -.0004; sun.shadow.normalBias = .03; Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: .1, far: 40 }); scene.add(sun, sun.target);
  const wallM = surface(P(wallCol, { roughness: .74 }), { speck: .12, bump: .006, smudge: .25, scale: .5 }), ribM = P(ribCol, { roughness: .5 });
  const wall = new T.Mesh(new T.PlaneGeometry(70, 50), wallM); wall.position.z = -1.1; wall.receiveShadow = true; scene.add(wall);
  for (let i = 0; i < 7; i++) { const m = new T.Mesh(new T.TorusGeometry(2.5, .3, 18, 90), i % 2 ? ribM : wallM); m.position.z = 13.5 + i * 1.7; scene.add(m); }
  const rig = grp(scene), veil = new T.Mesh(new T.PlaneGeometry(4, 4), new T.MeshBasicMaterial({ color, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, fog: false })); veil.renderOrder = 99; scene.add(veil);
  return { scene, rig, veil, ribM, wallM, color, light, area: [.1, .5], aim(c, d) {
    const k = 1 - (1 - span(d, .62, 1)) ** 2.2, tall = c.aspect < 1; c.fov = lerp(56, 30, k); c.position.set((calm ? 0 : mouse.sx * .5) * k, (calm ? 0 : -mouse.sy * .35) * k, lerp(26, 12, k)); c.lookAt(0, 0, 0); c.rotateZ((1 - k) * roll);
    const h = 2 * 12 * Math.tan(15 * Math.PI / 180), w = h * c.aspect; const s = tall ? Math.min(w * .92 / tw, h * (this.area[1] - this.area[0]) * .95 / th) : Math.min(w * .5 / rw, h * fit / rh); rig.scale.setScalar(s); rig.position.set(tall ? 0 : side * w * .245, tall ? h * (.5 - (this.area[0] + this.area[1]) / 2) : -h * drop, 1.1 * (s - 1));
    veil.material.opacity = 1 - span(d, .63, .74); veil.position.copy(c.position).add(front.set(0, 0, -1).applyQuaternion(c.quaternion)); veil.quaternion.copy(c.quaternion); } };
}
// Gives a view an opening. d runs 0 to 1: the view grows to the whole screen while the camera heads for the opening, then the room takes over.
function dives(v, { room, gate, hw, hh = hw, round = false, far, lift = 0, show = [.1, .24] }) {
  const q = new T.Quaternion(), n = V(), to = V(), at = V(), scene = v.scene; let e = 0;
  return Object.assign(v, { dive: 0, room, show, nameAt: V(), reach: hw,
    ease(dt, want) { e += (want - e) * (calm ? 1 : Math.min(1, dt * 7)); if (Math.abs(want - e) < .002) e = want; this.dive = e; },
    rect(r, el) { const s = r.stick, k = ease(span(this.dive, 0, .5)), top = lerp(r.top, r.top - el.offsetTop, k), left = lerp(r.left, r.left - el.offsetLeft, k), width = lerp(r.width, W, k), height = lerp(r.height, Math.min(H, Math.max(s.height, s.end - s.top)), k); return { left, top, width, height, right: left + width, bottom: top + height }; },
    shoot(c) { const d = this.dive; this.scene = d < .62 ? scene : room.scene; c.near = d ? .02 : .1; if (!d) return; if (d >= .62) return room.aim(c, d);
      gate.getWorldPosition(at); gate.getWorldQuaternion(q); n.set(0, 0, 1).applyQuaternion(q); this.nameAt.copy(at).addScaledVector(n, lift); const z = span(d, 0, .62), k = ease(span(d, 0, .6));
      if (far) { c.position.lerp(to.copy(at).addScaledVector(n, far(z)), k); }
      else { const t = Math.tan(26 * Math.PI / 180), a = c.aspect, end = .86 * (round ? hw / t / Math.hypot(1, a) : Math.min(hw / t / a, hh / t)), D = c.position.distanceTo(at); to.copy(c.position).sub(at).normalize().lerp(n, k).normalize(); c.position.copy(at).addScaledVector(to, D * (end / D) ** (z ** 1.2)); }
      c.lookAt(to.copy(this.look).lerp(at, ease(span(d, 0, .4)))); c.fov = lerp(24, 52, ease(span(d, .15, .62))); } });
}

// inside the dial: one set of gears, shown three ways. Cream is the client's team, plum is Scinth.
const HEAT = '#C93E0E';
const core = (() => {
  const inside = room(HEAT, '#AE330A', '#8C2807', { w: 8.4, h: 8.6 }), { rig, ribM } = inside;
  for (const [r, w] of [[3.55, .07], [4.3, .035]]) add(rig, tor(r, w), ribM, 0, 0, -1.08).castShadow = false;
  for (let i = 0; i < 72; i++) { const a = i / 72 * Math.PI * 2; add(rig, box(.3, .05, .05, .015), ribM, Math.cos(a) * 3.92, Math.sin(a) * 3.92, -1.08, 0, 0, a).castShadow = false; }
  const cream = new T.Color('#C6C1BD'), plum = new T.Color('#2A0F2C');
  const gearGeo = (N, holes) => { const rp = N / 16, a = .085, b = .15, s = new T.Shape(), st = Math.PI * 2 / N, pt = (r, x) => [Math.cos(x) * r, Math.sin(x) * r];
    for (let i = 0; i < N; i++) { const c = i * st; for (const [r, o] of [[rp - b, -.27], [rp + a, -.095], [rp + a, .095], [rp - b, .27]]) { const p = pt(r, c + o * st); i || o != -.27 ? s.lineTo(...p) : s.moveTo(...p); } } s.closePath();
    for (let i = 0; i < holes; i++) { const c = (i + .5) / holes * Math.PI * 2, p = new T.Path(), q = pt(rp * .72, c); p.absarc(q[0], q[1], rp * .125, 0, Math.PI * 2, true); s.holes.push(p); }
    return new T.ExtrudeGeometry(s, { depth: .3, bevelSize: .025, bevelThickness: .035, bevelSegments: 3, curveSegments: 20 }); };
  const label = (g, r, draw) => { const m = face(g, r * 2, r * 2, paint(400, 400, draw), 0, 0, .5); m.material.depthWrite = false; m.receiveShadow = false; return m; };
  const team = c => { c.fillStyle = '#2B1732'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = font(700, 92); c.fillText('Your', 200, 152); c.fillText('team', 200, 246); };
  const ours = (c, w) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, w); c.globalCompositeOperation = 'destination-in'; const k = 290 / (logoImg.width || 1); c.drawImage(logoImg, 55, 200 - logoImg.height * k / 2, 290, logoImg.height * k); };
  const gear = (N, x, y, holes) => { const g = grp(rig, x, y, 0), mat = surface(P('#C6C1BD', { roughness: .5, clearcoat: .35, clearcoatRoughness: .3 }), { scale: .95, speck: .3, bump: .005, smudge: .25 }), rp = N / 16;
    add(rig, cyl(.3, .16), M.steel, x, y, -1.0, Math.PI / 2); add(rig, cyl(.13, 1.1), M.chrome, x, y, -.6, Math.PI / 2);
    const turn = grp(g); add(turn, gearGeo(N, holes), mat); const hub = rp * .5; add(g, cyl(hub, .12, hub * .96, 80), mat, 0, 0, .4, Math.PI / 2); add(g, tor(hub, .022), M.chrome, 0, 0, .39);
    return { g, turn, mat, N, x, y, a: label(g, hub * .92, team), b: label(g, hub * .92, ours), own: 0, th: 0 }; };
  const at = (g, d, deg) => [g.x + Math.cos(deg * Math.PI / 180) * d, g.y + Math.sin(deg * Math.PI / 180) * d];
  const A = gear(28, -.95, -.35, 6), B = gear(20, ...at(A, 3, 38), 5), C = gear(18, ...at(A, 2.875, -28), 5);
  const mesh = (i, j) => { const phi = Math.atan2(j.y - i.y, j.x - i.x), u = (phi - i.th) * i.N / (Math.PI * 2); j.th = phi + Math.PI - (.5 - u) * Math.PI * 2 / j.N; };
  const say = grp(rig, -2.35, 2.05, .7); { const s = GADGETS[0]; s(say); say.traverse(m => { if (m.material == M.hot) m.material = P('#3A1A3A', { roughness: .3, clearcoat: 1, clearcoatRoughness: .06, envMap: studioTex, envMapIntensity: .6 }); }); const f = label(say, .42, ours); f.position.set(0, .87, .2); say.children.forEach(m => { if (m.material == M.shell) m.visible = false; }); }
  // the parcel Scinth delivers, and the bigger gear it turns theirs into (same teeth, three more of them, so it still fits)
  const parcel0 = grp(rig), boxM = surface(P('#321534', { roughness: .6 }), { speck: .14, bump: .007, smudge: .2, scale: 1 }); add(parcel0, box(1.7, 1.7, .9, .08), boxM); add(parcel0, box(1.72, .24, .92, .05), M.hot, 0, .46);
  const stamp = paint(512, 512, c => { const k = 380 / (logoImg.width || 1); c.drawImage(logoImg, 66, 320 - logoImg.height * k / 2, 380, logoImg.height * k); c.globalCompositeOperation = 'source-in'; c.fillStyle = '#fff'; c.fillRect(0, 0, 512, 512); });
  const mark = face(parcel0, 1.7, 1.7, stamp, 0, 0, .456); mark.material.depthWrite = false; mark.receiveShadow = false;
  const R1 = B.N / 16, NB = B.N + 3, R2 = NB / 16, small = B.turn.children[0], big = add(B.turn, gearGeo(NB, 5), B.mat); big.scale.set(R1 / R2, R1 / R2, 1);
  let th = 0, step = -1, since = 0, size = 0, talk = 0, pace = 1, rad = R1;
  return Object.assign(inside, { update(t, dt, i) {
    if (i != step) { step = i; since = 0; } since += dt; const go = (v, to, s) => calm ? to : v + Math.max(-dt * s, Math.min(dt * s, to - v)), b = calm ? 99 : since;
    // Builder: our parcel goes into their gear, the gear grows a little, and everything starts to work
    size = go(size, i == 2 ? 1 : 0, 3); pace = i == 1 ? b < 2.3 ? go(pace, 0, 3) : 1 + 1.6 * (1 - ease(span(b, 2.5, 4))) : go(pace, 1, 3);
    const g1 = span(b, 1.7, 2.35); rad = i == 1 ? lerp(R1, R2, ease(g1) + Math.sin(g1 * Math.PI) * .5) : go(rad, R1, .6); const out = rad / R1, grown = out > 1.001; B.N = grown ? NB : NB - 3; big.visible = grown; small.visible = !grown; B.g.scale.setScalar(out); [B.x, B.y] = at(A, A.N / 16 + rad, 38); B.g.position.set(B.x, B.y, 0); talk = go(talk, i ? 0 : 1, 2.6);
    if (!calm) th += dt * .3 * pace; A.th = th; mesh(A, B); mesh(A, C);
    // Advisor: their gears, our advice. Builder: only theirs. Embedded: one of the gears is ours.
    A.own = B.own = 0; C.own = 1;
    for (const q of [A, B, C]) { q.turn.rotation.z = q.th; q.mat.color.copy(cream).lerp(plum, ease(q.own)); q.mat.clearcoat = .35 * (1 - q.own); q.mat.envMapIntensity = 1 - q.own * .7; q.mat.roughness = .5 + q.own * .25; q.a.material.opacity = 1 - clamp(q.own * 2); q.b.material.opacity = clamp(q.own * 2 - 1); }
    C.g.visible = size > .02; C.g.scale.setScalar(Math.max(.01, ease(size)));
    const fly = 1 - (1 - span(b, 0, 1.15)) ** 3, sink = ease(span(b, 1.4, 1.9)); parcel0.visible = i == 1 && sink < 1; parcel0.position.set(B.x + (1 - fly) * 7, B.y - (1 - fly) * 2.2 + Math.sin(fly * Math.PI) * .5, lerp(1.1 + (1 - fly) * 1.2, .35, sink)); parcel0.rotation.z = (1 - fly) * -.5 + sink * .9; parcel0.scale.setScalar(Math.max(.01, .92 * (1 - sink)));
    say.visible = talk > .02; say.scale.setScalar(1.25 * Math.max(.01, ease(talk))); say.rotation.z = calm ? 0 : Math.sin(t * 1.7) * .035; say.position.y = 1.9 + (calm ? 0 : Math.sin(t * 1.3) * .05); } });
})();

// ---------- inside the client stories ----------
const wallText = (p, s, h, x, y, z, col, align = 'left', w = 6) => { const m = face(p, h * w, h, paint(w * 100, 100, (c, a) => { c.fillStyle = col; c.font = font(700, 74); c.textAlign = align; c.textBaseline = 'middle'; c.fillText(s, align == 'left' ? 4 : a / 2, 54); }), x + (align == 'left' ? h * w / 2 : 0), y, z); m.material.depthWrite = false; m.receiveShadow = false; return m; };
const parcel = p => { const g = grp(p); add(g, box(.5, .5, .5, .06), M.hot); add(g, box(.12, .515, .515, .02), M.shell); return g; };

// the restaurant: three ways an order reaches a home
const kitchen = (() => {
  const inside = room('#E98A5A', '#D06F40', '#B4552A', { side: -1, w: 9.5, h: 7.6, tw: 8.6, th: 7.2, roll: .5, light: true }), { rig } = inside;
  const Y = [2.3, 0, -2.3], homes = Y.map(y => { const h = grp(rig, 3.35, y - .62, -.75); add(h, box(1.25, 1, .8, .07), M.shell, 0, .5, .4); const s = new T.Shape(); s.moveTo(-.84, 0); s.lineTo(.84, 0); s.lineTo(0, .66); s.closePath(); add(h, new T.ExtrudeGeometry(s, { depth: .9, bevelSize: .04, bevelThickness: .04, bevelSegments: 3 }), M.plum, 0, .98, -.05); add(h, box(.36, .58, .06, .03), M.dark, 0, .32, .81); return h; });
  const bolt = new T.Shape(); [[.12, .62], [-.34, -.08], [-.04, -.08], [-.14, -.62], [.34, .12], [.04, .12]].forEach((q, i) => i ? bolt.lineTo(...q) : bolt.moveTo(...q)); bolt.closePath();
  const icons = [g => add(g, new T.ExtrudeGeometry(bolt, { depth: .14, bevelSize: .04, bevelThickness: .04, bevelSegments: 3 }), M.hot, 0, 0, -.07), g => { const q = grp(g, 0, -.46); GADGETS[3](q); }, g => { for (const f of [0, Math.PI]) { const q = grp(g); q.rotation.z = f; add(q, tor(.42, .09, 2.35), M.shell); add(q, new T.ConeGeometry(.2, .34, 32), M.hot, Math.cos(2.57) * .43, Math.sin(2.57) * .43, 0, 0, 0, 2.57); } }].map((make, i) => { const g = grp(rig, -3.45, Y[i], -.9); add(g, cyl(.86, .22), M.dark, 0, 0, .1, Math.PI / 2); add(g, tor(.86, .05), M.chrome, 0, 0, .2); const o = grp(g, 0, 0, .55); make(o); return o; });
  const rail = (x, y, w) => { add(rig, box(w, .62, .16, .08), M.dark, x, y, -1.02); for (const d of [-.31, .31]) add(rig, box(w, .05, .24, .02), M.chrome, x, y + d, -.98); };
  rail(.05, Y[0] - .3, 5); rail(.05, Y[1] - .3, 5);
  const L = 1.75, B = .52, oval = u => { const st = L * 2, ar = Math.PI * B, tot = 2 * st + 2 * ar; let s = (u % 1) * tot; if (s < st) return [-L + s, B]; s -= st; if (s < ar) { const a = Math.PI / 2 - s / B; return [L + Math.cos(a) * B, Math.sin(a) * B]; } s -= ar; if (s < st) return [L - s, -B]; s -= st; const a = -Math.PI / 2 - s / B; return [-L + Math.cos(a) * B, Math.sin(a) * B]; };
  const belt = new T.CatmullRomCurve3(Array.from({ length: 120 }, (_, i) => V(...oval(i / 120), 0)), true), loop = add(rig, new T.TubeGeometry(belt, 240, .3, 12, true), M.dark, .05, Y[2], -1.02); loop.scale.z = .3;
  for (const [i, s] of ['Instant', 'Scheduled'].entries()) wallText(rig, s, .62, -2.4, Y[i] + .42, -.98, '#2B1732'); wallText(rig, 'Subscribe', .5, .05, Y[2], -.9, '#2B1732', 'center');
  const clock = grp(rig, .75, Y[1] + .62, -.85); add(clock, cyl(.5, .16), M.shell, 0, 0, 0, Math.PI / 2); add(clock, tor(.5, .06), M.chrome, 0, 0, .08); const hand = grp(clock, 0, 0, .14); add(hand, box(.07, .36, .05, .02), M.dark, 0, .15); add(clock, ball(.07), M.hot, 0, 0, .15);
  const p0 = parcel(rig), p1 = parcel(rig), ring = Array.from({ length: 5 }, () => parcel(rig));
  const put = (m, x, y, s) => { m.position.set(x, y, -.66); m.visible = s > .02; m.scale.setScalar(Math.max(.01, s)); }, A = -2.1, Z = 2.5;
  return Object.assign(inside, { update(t) { if (calm) t = 1; const a = (t % 1.7) / 1.7, x0 = lerp(A, Z, ease(span(a, .1, .55))); put(p0, x0, Y[0] - .3, span(a, 0, .1) * (1 - span(a, .52, .6))); homes[0].scale.setScalar(1 + Math.sin(span(a, .52, .75) * Math.PI) * .07);
    const b = (t % 4.6) / 4.6, x1 = b < .6 ? lerp(A, .75, ease(span(b, .04, .24))) : lerp(.75, Z, ease(span(b, .62, .78))); put(p1, x1, Y[1] - .3, span(b, 0, .05) * (1 - span(b, .76, .82))); hand.rotation.z = -Math.PI * 2 * ease(span(b, .24, .6)); homes[1].scale.setScalar(1 + Math.sin(span(b, .77, .88) * Math.PI) * .07);
    ring.forEach((m, i) => { const [x, y] = oval(t * .11 + i / 5); put(m, x + .05, Y[2] + y, .92); }); homes[2].scale.setScalar(1 + (calm ? 0 : Math.max(0, Math.sin((t * .11 * 5 + .1) * Math.PI * 2)) ** 6 * .05));
    icons.forEach((o, i) => { o.position.y = calm ? 0 : Math.sin(t * 1.8 + i) * .03; }); icons[2].rotation.z = calm ? 0 : -t * .8; } });
})();

// the quote: models and details go in, one finished sheet comes out
const maker = (() => {
  const inside = room('#3A1B3B', '#341735', '#54284A', { side: -1, w: 8.7, h: 6.2, tw: 8.2, th: 5.2, roll: .5 }), { rig } = inside, X = -.75;
  const body = grp(rig, X, 0, 0); add(body, box(2.3, 4.3, 1.3, .22), M.shell, 0, 0, -.35); add(body, box(2.42, 4.42, .5, .24), M.steel, 0, 0, -.8); for (const x of [-.88, .88]) for (const y of [-1.85, 1.85]) screw(body, x, y, .29, .1, Math.PI / 2);
  add(body, box(1.66, .8, .1, .06), M.dark, 0, 1.05, .3); wallText(body, '1 minute', .4, 0, 1.05, .37, '#FFC9A8', 'center', 4); vents(body, -.45, -1.5, .3, 10, .26); const gear = grp(body, 0, -.35, .3); add(gear, knurl(.62, .22, 30, .08), M.hot, 0, 0, .08, Math.PI / 2); add(gear, tor(.38, .05), M.chrome, 0, 0, .2); add(gear, box(.1, .34, .08, .03), M.shell, 0, .3, .22);
  const Y = [1.15, -1.15]; for (const [i, s] of ['Models', 'Details'].entries()) { add(rig, box(2.1, .95, .16, .08), M.dark, -2.8, Y[i], -1.0); for (const d of [-.48, .48]) add(rig, box(2.1, .06, .26, .02), M.chrome, -2.8, Y[i] + d, -.95); wallText(rig, s, .5, -3.8, Y[i] + .85, -.98, '#F3DCE4'); }
  add(rig, box(3.6, 3.3, .14, .1), M.dark, 2.1, -.05, -1.03);
  const model = [g => add(g, cyl(.3, .56), M.peach), g => add(g, box(.56, .56, .56, .08), M.hot, 0, 0, 0, .3, .5), g => add(g, new T.ConeGeometry(.34, .62, 40), M.shell)], note = g => face(g, .9, .66, paint(270, 198, (c, w, h) => { c.fillStyle = '#EFE7E3'; c.beginPath(); c.roundRect(0, 0, w, h, 24); c.fill(); c.fillStyle = '#54284A'; c.fillRect(28, 38, 120, 20); c.fillStyle = '#C7B3C0'; c.fillRect(28, 84, 200, 14); c.fillRect(28, 116, 160, 14); c.fillStyle = '#E2602F'; c.fillRect(28, 150, 90, 16); }), 0, 0, .1);
  const items = [0, 1, 2].flatMap(i => [0, 1].map(r => { const g = grp(rig); if (r) note(g); else model[i](g); return { g, r, i }; }));
  const sheet = grp(rig, 0, -.05, -.5); add(sheet, box(2.05, 2.9, .07, .03), M.shell).material = P('#D9D2CE', { roughness: .7 });
  face(sheet, 1.95, 2.8, paint(585, 840, (c, w) => { c.fillStyle = '#2B1732'; c.font = font(700, 84); c.fillText('Quote', 44, 116); c.fillStyle = '#E2602F'; c.fillRect(44, 150, 120, 12); for (let i = 0; i < 4; i++) { c.fillStyle = ['#EE9468', '#E2602F', '#B9A9B6', '#54284A'][i]; c.beginPath(); c.roundRect(44, 212 + i * 108, 76, 76, 14); c.fill(); c.fillStyle = '#A896A4'; c.fillRect(146, 226 + i * 108, 230, 16); c.fillRect(146, 258 + i * 108, 150, 14); c.fillStyle = '#54284A'; c.fillRect(w - 130, 236 + i * 108, 86, 18); } c.fillStyle = '#E2602F'; c.beginPath(); c.roundRect(44, 690, w - 88, 96, 26); c.fill(); c.fillStyle = '#fff'; c.font = font(700, 42); c.textAlign = 'center'; c.fillText('Ready to share', w / 2, 753); }), 0, 0, .045);
  return Object.assign(inside, { update(t) { const T0 = 4.4, a = calm ? .7 : (t % T0) / T0; items.forEach(({ g, r, i }) => { const u = span(a, i * .07 + r * .03, i * .07 + r * .03 + .24); g.position.set(lerp(-3.65, X, u), Y[r], -.45); g.visible = u > 0 && u < .92; g.scale.setScalar(Math.max(.01, span(u, 0, .12) * (1 - span(u, .8, .92)))); if (!r) g.rotation.y = t * 1.2 + i; });
    gear.rotation.z = -Math.PI * 4 * ease(span(a, .1, .55)); const o = ease(span(a, .44, .6)), off = span(a, .93, 1); sheet.position.x = lerp(X, 2.1, o); sheet.position.z = lerp(-.5, -.35, o); sheet.position.y = -.05 + off * .5; sheet.visible = a > .42; sheet.scale.setScalar(Math.max(.01, 1 - off)); body.position.x = X + (a > .3 && a < .44 && !calm ? Math.sin(t * 70) * .012 : 0); } });
})();

// the hospital: everyone has a time, so nobody stands in a line
const diary = (() => {
  const inside = room('#F5F1EF', '#E1E2E6', '#C2B8B5', { side: -1, w: 8.8, h: 7.2, tw: 7.6, th: 6.4, roll: .5, light: true }), { rig } = inside;
  add(rig, box(7.4, 6.1, .5, .26), M.steel, 0, 0, -.95); add(rig, box(7.2, 5.9, .5, .24), M.plum, 0, 0, -.8); for (const x of [-3.3, 3.3]) for (const y of [-2.65, 2.65]) screw(rig, x, y, -.55, .1, Math.PI / 2);
  add(rig, box(6, .74, .12, .08), M.hot, 0, 2.3, -.52); wallText(rig, 'Appointments', .52, 0, 2.29, -.44, '#fff', 'center', 8);
  const pawn = lathe([[.36, 0], [.38, .06], [.33, .3], [.25, .7], [.24, .95], [.17, 1.1], [0, 1.13]]), mats = [M.hot, M.shell, M.peach, M.shell2, M.hot, M.peach, M.shell, M.peach, M.hot];
  const slots = ['9:00', '9:20', '9:40', '10:00', '10:20', '10:40', '11:00', '11:20', '11:40'].map((s, i) => { const x = (i % 3 - 1) * 2.2, y = 1.05 - (i / 3 | 0) * 1.62, g = grp(rig, x, y, -.55); add(g, box(2, 1.42, .1, .1), M.dark); wallText(g, s, .36, -.92, -.42, .07, '#FFE3D3', 'left', 3);
    const f = grp(g, .38, -.52, .3); f.scale.setScalar(.72); add(f, pawn, mats[i]); add(f, ball(.27), mats[i], 0, 1.33); const lm = new T.MeshPhysicalMaterial({ color: '#7A2410', emissive: '#FF4A12', emissiveIntensity: 0, clearcoat: 1, roughness: .2 }); add(g, tor(.11, .03), M.chrome, -.72, .4, .07); add(g, ball(.1), lm, -.72, .4, .07).scale.z = .6; return { f, lm }; });
  return Object.assign(inside, { update(t) { const n = calm ? 1.3 : t * .8 % 9; slots.forEach(({ f, lm }, i) => { const d = (n - i + 9) % 9, here = d < 1; lm.emissiveIntensity = here ? 1.3 : 0; const s = here ? 1 - ease(span(d, .72, 1)) : d < 3 ? 0 : ease(span(d, 3, 3.4)); f.visible = s > .02; f.scale.setScalar(Math.max(.01, .72 * s)); f.position.y = -.52 + (here && !calm ? Math.sin(span(d, .05, .6) * Math.PI * 2) ** 2 * .1 : 0); }); } });
})();

// how we start: one dial with three stops
const STOPS = [205, 90, -25].map(d => d * Math.PI / 180);
S.dial = () => {
  const scene = stage(5, { shadow: .16 }), root = grp(scene, 0, 3.05, 0); root.rotation.x = -.12;
  add(root, box(6.7, 5.7, .5, .24), M.shell); add(root, box(7, 6, .3, .26), M.steel, 0, 0, -.16);
  for (const x of [-3, 3]) for (const y of [-2.5, 2.5]) screw(root, x, y, .25, .12, Math.PI / 2);
  vents(root, -2.45, 2.5, .255, 9, .14); leds(root, 2.1, 2.5, .27);
  const text = (p, s, w, x, y, z, size = 78, col = '#2B1732') => face(p, w, w * .22, paint(700, 154, (c, a, b) => { c.fillStyle = col; c.font = font(700, size); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, a / 2, b / 2 + 4); }), x, y, z);
  // the little window: a drum that rolls round to how long each step takes
  const win = grp(root, 0, 2.2, .25); add(win, box(2.7, .84, .1, .05), M.steel, 0, 0, .01); add(win, box(2.5, .66, .1, .04), M.dark, 0, 0, .03);
  const drum = grp(win, 0, 0, -.2); const tape = [['Start here'], ['1 month'], ['Monthly']].map(([s], i) => { const g = grp(drum); g.rotation.x = i * 1.1; const m = text(g, s, 2.5, 0, 0, .3, 92, '#FFE9DD'); return { g, m }; });
  // the dial
  const C = grp(root, 0, -.75, .25), R0 = 1.26; add(C, tor(1.94, .035), M.steel, 0, 0, .01); add(C, cyl(1.5, .1), M.dark, 0, 0, .04, Math.PI / 2);
  for (let i = 0; i <= 44; i++) { const a = lerp(STOPS[0], STOPS[2], i / 44); if (i % 22) add(C, box(.12, .022, .02, .008), M.dark, Math.cos(a) * 1.63, Math.sin(a) * 1.63, .012, 0, 0, a).castShadow = false; }
  const knob = grp(C, 0, 0, .1); { const g = knurl(R0, .62, 54, .035), p = g.attributes.position, keep = []; for (let i = 0; i < p.count; i += 3) if (!(p.getY(i) == p.getY(i + 1) && p.getY(i) == p.getY(i + 2))) for (let j = i; j < i + 3; j++) keep.push(p.getX(j), p.getY(j), p.getZ(j)); const k = new T.BufferGeometry(); k.setAttribute('position', new T.Float32BufferAttribute(keep, 3)); k.computeVertexNormals(); add(knob, k, M.hot, 0, 0, .3, Math.PI / 2); }
  const ringG = new T.LatheGeometry([[R0 * .97, 0], [R0 * .97, .61], [R0 * .96, .625], [R0 * .87, .705], [R0 * .85, .71], [.77, .71], [.745, .70], [.74, .68], [.74, .02]].map(q => new T.Vector2(...q)), 120); add(knob, ringG, Object.assign(M.hot.clone(), { onBeforeCompile: M.hot.onBeforeCompile, side: T.DoubleSide }), 0, 0, 0, Math.PI / 2); add(knob, tor(.785, .036), M.chrome, 0, 0, .71);
  add(knob, new T.CircleGeometry(.75, 64), new T.MeshBasicMaterial({ color: HEAT, toneMapped: false }), 0, 0, .03); for (const z of [.2, .36, .52]) add(knob, tor(.735, .016), M.dark, 0, 0, z);
  const doors = [0, 1].map(i => { const h = grp(knob, i ? .735 : -.735, 0, .69), g = new T.CylinderGeometry(.73, .73, .05, 48, 1, false, i ? 0 : Math.PI, Math.PI); const m = add(h, g, M.hot, i ? -.735 : .735, 0, 0, Math.PI / 2); m.material = Object.assign(M.hot.clone(), { onBeforeCompile: M.hot.onBeforeCompile, side: T.DoubleSide }); return h; });
  add(knob, box(.34, .13, .1, .05), M.shell, .99, 0, .73);
  const names = [[['Business', 2.26, -1.14], ['Diagnostic', 2.26, -1.43]].map(q => [q[0], -q[1], q[2]]), [['Starter Project', 0, 2.36]], [['Partnership', 2.3, -1.24]]], lamps = STOPS.map((a, i) => {
    const g = grp(C, Math.cos(a) * 1.94, Math.sin(a) * 1.94, .03), lm = new T.MeshPhysicalMaterial({ color: '#7A2410', emissive: '#FF4A12', emissiveIntensity: 0, clearcoat: 1, roughness: .2 });
    add(g, cyl(.23, .06), M.dark, 0, 0, 0, Math.PI / 2); add(g, tor(.19, .045), M.chrome, 0, 0, .04); add(g, ball(.17), lm, 0, 0, .04).scale.z = .65; const pl = new T.PointLight('#FF7A3C', 0, 2.4); pl.position.z = .5; g.add(pl);
    names[i].forEach(([n, x, y]) => text(C, n, 1.75, x, y, .012, 88)); return { lm, pl, v: 0 }; });
  let ang = STOPS[0], roll = 0; const centre = V();
    return dives({ scene, look: V(0, 2.95, 0), size: [7.5, 6.8], dir: V(-.42, .16, 1), sway: .14, stop: 0, centre,
    update(t, dt, p) {
    this.ease(dt, clamp((pHow.raw - DIAL) / (IN - DIAL))); const e = this.dive, open = ease(span(e, .06, .4)); doors.forEach((d, j) => { d.rotation.y = (j ? -1 : 1) * open * 1.75; }); if (e > .5) core.update(t, dt, pIn.i);
    const i = Math.min(2, p * 3 | 0), f = calm ? 1 : Math.min(1, dt * 8); this.stop = i;
    ang += (STOPS[i] - ang) * f; knob.rotation.z = ang; roll += (i - roll) * f; drum.rotation.x = 0;
    tape.forEach((q, j) => { const d = (j - roll) * 1.15; q.g.rotation.x = d; q.m.visible = Math.abs(d) < .8; });
    lamps.forEach((l, j) => { l.v += ((j <= i ? 1 : 0) - l.v) * f; l.lm.emissiveIntensity = l.v * 1.1; l.pl.intensity = l.v * .7; });
    const want = calm ? 0 : (i - 1) * -.09; root.rotation.y += (want - root.rotation.y) * Math.min(1, dt * 3); root.updateMatrixWorld(); C.getWorldPosition(centre); } }, { room: core, gate: C, hw: .74, far: z => lerp(8, .42, z ** .55) + .1, lift: .7, show: [.015, .08] });
};

// the last screen's machine: every tap lands a ball by the bulb
S.bulb = () => {
  const scene = stage(5, { dark: true }), root = grp(scene); plate(root, 3.7, 3.1, .32, .6); add(root, knurl(.98, .2, 60, .03), M.dark, 0, .46); add(root, tor(.9, .04), M.chrome, 0, .57, 0, Math.PI / 2); vents(root, -1.25, .33, 1.615, 9, .1); leds(root, 1.05, .34, 1.615);
  add(root, tor(1.28, .035), M.chrome, 0, .45, 0, Math.PI / 2);
  const b = bulb(root, 1.75); b.position.y = .55; let v = 0;
  const spot = i => { const a = .75 + i / 9 * Math.PI * 2; return [Math.cos(a) * 1.28, Math.sin(a) * 1.28]; };
  add(root, ball(.2), M.hot, spot(0)[0], .64, spot(0)[1]);
  const balls = STEPS.slice(1).map((_, i) => { const [x, z] = spot([1, 2, 8, 3, 7, 4, 6, 5][i]), m = add(root, ball(.2), M.hot, x, .64, z); m.userData.h = 0; m.visible = false; return m; });
  return { scene, look: V(0, 2.0, 0), size: [4.9, 5.1], dir: V(.3, .3, 1), sway: .2, update(t, dt, p) {
    balls.forEach((m, i) => { const want = chosen.size > i, u = m.userData; u.h = want ? Math.min(1, u.h + dt * 2.4) : Math.max(0, u.h - dt * 4); m.visible = u.h > 0; const d = u.h, y = d < .6 ? 1 - (d / .6) ** 2 : Math.sin((d - .6) / .4 * Math.PI) * .1; m.position.y = .64 + y * 2.4; m.scale.setScalar(Math.min(1, d * 3 + .01)); });
    const g = p > .25 ? .5 + Math.min(.5, chosen.size * .125) : .08; v += (g - v) * Math.min(1, dt * 4); b.userData.lit(v * (.95 + Math.sin(t * 2.2) * .05)); } };
};

S.word = word;

// ---------- draw loop ----------
const views = $$('.view').map(el => { const o = S[el.dataset.scene](el); o.el = el; o.cam = new T.PerspectiveCamera(24, 1, .1, 200); return o; });
const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
addEventListener('pointermove', e => { mouse.x = e.clientX / innerWidth * 2 - 1; mouse.y = e.clientY / innerHeight * 2 - 1; }, { passive: true });
let W = 0, H = 0; const cv = $('#gl');
const size = () => { const w = cv.clientWidth, h = cv.clientHeight; if (w != W || h != H) { W = w; H = h; R.setSize(w, h, false); } };
const states = $$('.state'), num = $('#num'), nav = $('#nav'), darks = $$('.dark'), hero = $('#hero'), tag = $('#tag'), pr = V();
const viewOf = n => views.find(v => v.el.dataset.scene == n), rectOf = el => { const { left, top, width, height } = el.getBoundingClientRect(); return { left, top, width, height }; };
const deep = [['#work', () => views.find(v => v.el == pWork.views[pWork.i]), () => pWork.i, $$('#work .outer .sw button').map(b => b.textContent)], ['#how', () => viewOf('dial'), () => 0, ['Partnership']]].map(([id, view, name, names]) => { const el = $(id), into = document.createElement('div'); into.className = 'into'; into.setAttribute('aria-hidden', 'true'); $('.stick', el).append(into); return { el, view, name, names, into, slot: $('.slot', el), at: -1 }; });
views.filter(v => v.room).forEach((v, i) => setTimeout(() => R.compile(v.room.scene, v.cam), 1200 + i * 500));
let lastT = performance.now(), run = true;
function frame(now) {
  const dt = clamp((now - lastT) / 1000, 0, .05), t = now / 1000; lastT = now; size();
  mouse.sx += (mouse.x - mouse.sx) * .06; mouse.sy += (mouse.y - mouse.sy) * .06;
  R.setScissor(0, 0, W, H); R.setViewport(0, 0, W, H); R.setClearColor(0, 0); R.clear();
  const hr = hero.getBoundingClientRect(), hp = clamp(-hr.top / (hr.height - innerHeight));
  for (const q of pins) { const b = q.el.getBoundingClientRect(); q.raw = clamp(-b.top / (b.height - innerHeight)); q.p = clamp((q.raw - q.from) / (q.to - q.from)); q.i = Math.min(q.n - 1, q.p * q.n | 0);
    q.chaps.forEach((c, i) => c.classList.toggle('on', i == q.i));
    q.sw.forEach((b, i) => { b.classList.toggle('on', i == q.i); b.style.setProperty('--p', clamp(q.p * q.n - i)); });
    q.views.forEach((e, i) => { e.classList.toggle('on', i == q.i); e.classList.toggle('past', i < q.i); }); }
  for (const v of views) {
    let r = v.el.getBoundingClientRect(); if (r.bottom < 0 || r.top > H || !r.width) { if (v.rest) v.ease(9, v.rest()); continue; }
    const k = v.el.dataset.scene, wi = pWork.views.indexOf(v.el), p = k == 'machine' ? hp : k == 'panel' ? pBuild.p : k == 'dial' ? pHow.p : wi >= 0 ? .16 + .5 * clamp(story(wi) / .36) : clamp((innerHeight - r.top) / (innerHeight + r.height)), res = v.update(t, dt, p), c = v.cam; c.fov = v.fov || 24;
    if (v.dive) { r.stick = v.el.parentElement.getBoundingClientRect(); r.stick.end = v.el.closest('section').getBoundingClientRect().bottom; r = v.rect(r, v.el); const box = v.el.parentElement; v.room.area = [v.el.offsetTop / r.height, $('.core', box).offsetTop / r.height]; }
    c.aspect = r.width / r.height; const tan = Math.tan(c.fov * Math.PI / 360), d = Math.max(v.size[1] / 2 / tan * (W < H ? v.tall || 1 : 1.06), v.size[0] / 2 / tan / c.aspect * (W < H ? 1.12 : 1.06));
    const a = Math.atan2(v.dir.x, v.dir.z) * (W < H ? .6 : 1) + (calm ? 0 : mouse.sx * v.sway), e = Math.atan(v.dir.y) + (calm ? 0 : mouse.sy * v.sway * .4);
    c.position.set(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)).multiplyScalar(d).add(v.look); c.lookAt(v.look); if (v.shoot) v.shoot(c); c.updateMatrixWorld();
    // draw a margin around each view so glows, shadows and falling things are never cut at its edge
    const m = v.dive >= .62 ? 0 : v.dive ? Math.round(W * .55) : Math.min(260, r.height * .5); c.setViewOffset(r.width, r.height, -m, -m, r.width + 2 * m, r.height + 2 * m);
    R.setViewport(r.left - m, H - r.bottom - m, r.width + 2 * m, r.height + 2 * m); const sec = v.el.closest('section').getBoundingClientRect(), top = Math.max(0, r.top - m, sec.top), bot = Math.min(H, r.bottom + m, sec.bottom);
    if (bot <= top) { c.clearViewOffset(); continue; }
    const x0 = v.dive >= .62 ? Math.max(0, r.left) : 0, x1 = v.dive >= .62 ? Math.min(W, r.right) : W; if (x1 <= x0) { c.clearViewOffset(); continue; }
    R.setScissor(x0, H - bot, x1 - x0, bot - top); R.autoClear = false; R.clearDepth(); R.render(v.scene, c);
    c.clearViewOffset();
    if (v.tag) { pr.copy(v.tag).project(c); const x = clamp((pr.x + 1) / 2 * r.width, tag.offsetWidth / 2 + 8, r.width - tag.offsetWidth / 2 - 12); tag.style.transform = `translate(${x}px,${Math.max((1 - pr.y) / 2 * r.height, tag.offsetHeight + 4)}px) translate(-50%,-100%)`; }
    if (res != null) { const left = 9 - res; if (num.textContent != left) num.textContent = left; stepEls.forEach((s, i) => { const x = i > 0 && i <= res; s.classList.toggle('x', x); s.classList.toggle('now', i == Math.max(1, res)); }); }
  }
  const st = hp < .07 ? 0 : hp < .86 ? 1 : 2; states.forEach((s, i) => s.classList.toggle('on', i == st));
  nav.classList.toggle('bar', hp >= 1); nav.classList.toggle('warm', [pWork].some(q => { const w = q.el.getBoundingClientRect(); return w.top < 38 && w.bottom > 38; })); nav.classList.toggle('inv', darks.some(d => { const r = d.getBoundingClientRect(); return r.top < 38 && r.bottom > 38; }));
  let held = null; for (const g of deep) { const here = g.el.getBoundingClientRect(); if (here.bottom < 0 || here.top > H) continue; const v = g.view(), d = v.dive, fit = v.room;
    g.el.style.setProperty('--out', 1 - span(d, 0, .11)); g.el.classList.toggle('diving', d > .02); g.el.classList.toggle('inside', d > .93); if (here.top < 38 && here.bottom > 38 && d > .02) held = { d, fit, full: here.bottom > H - 4 };
    // the name on the opening: it grows as you fly at it, then settles above the text as the title of the room
    g.into.style.display = d > .015 ? '' : 'none'; if (d <= .015) continue; const i = g.name(); if (g.at != i) { g.at = i; g.el.dataset.room = i; g.into.textContent = g.slot.textContent = g.names[i]; g.w = 0; } if (!g.w || g.W != W) { g.w = g.into.offsetWidth; g.h = g.into.offsetHeight; g.W = W; }
    const box = g.into.parentElement.getBoundingClientRect(), q = g.slot.getBoundingClientRect(), c = v.cam, k = ease(span(d, .52, .75)); let x = box.width / 2, y = box.height / 2, s = W * (W < 820 ? .8 : .56) / g.w; s = Math.min(s, H * .3 / g.h);
    if (d < .62) { const b = v.rect({ ...rectOf(v.el), stick: Object.assign(box, { end: here.bottom }) }, v.el); pr.copy(v.nameAt).project(c); const u = span(d, .32, .5); x = lerp(b.left - box.left + (pr.x + 1) / 2 * b.width, x, u); y = lerp(b.top - box.top + (1 - pr.y) / 2 * b.height, y, u); s = Math.min(s, v.reach * 1.62 * b.height / 2 / (c.position.distanceTo(v.nameAt) * Math.tan(c.fov * Math.PI / 360)) / g.w); }
    const s1 = parseFloat(getComputedStyle(g.slot).fontSize) / 100; x = lerp(x - g.w * s / 2, q.left - box.left, k); y = lerp(y - g.h * s / 2, q.top - box.top + q.height / 2 - g.h * s1 / 2, k); s = lerp(s, s1, k);
    g.into.style.transform = `translate(${x}px,${y}px) scale(${s})`; g.into.style.opacity = span(d, ...v.show); g.into.style.color = fit.light ? '#1E0F24' : '#fff'; }
  nav.classList.toggle('clear', !!held && held.full); nav.classList.toggle('in', !!held && held.d > .5); nav.classList.toggle('lit', !!held && held.d > .5 && !held.fit.light); if (held) nav.style.setProperty('--bar', held.fit.color + 'f2');
  if (run) requestAnimationFrame(frame);
}
// turn the dial by hand: click a stop, or drag the knob round
{ const v = views.find(v => v.el.dataset.scene == 'dial'); let held = false, sent = -1, at = 0;
  const turn = e => { const r = v.el.getBoundingClientRect(), c = v.centre.clone().project(v.cam), a = Math.atan2(r.top + (1 - c.y) / 2 * r.height - e.clientY, e.clientX - r.left - (c.x + 1) / 2 * r.width), d = STOPS.map(s => Math.abs(Math.atan2(Math.sin(a - s), Math.cos(a - s)))), i = d.indexOf(Math.min(...d)); if (i != sent) { if (i == 2 && v.stop == 2 && sent == -1 && e.type == 'click') toStop(pIn, 0); else if (i != v.stop) toStop(pHow, i); sent = i; } };
  $('#inside').addEventListener('click', () => toStop(pIn, 0)); $$('#work .see').forEach((b, i) => b.addEventListener('click', () => toStop(pWork, i, .82)));
  v.el.addEventListener('pointerdown', e => { held = e.pointerType == 'mouse'; sent = -1; at = v.stop; if (held) { v.el.setPointerCapture(e.pointerId); turn(e); } }); v.el.addEventListener('pointermove', e => held && turn(e)); for (const n of ['pointerup', 'pointercancel']) v.el.addEventListener(n, () => { held = false; }); v.el.addEventListener('click', e => { sent = -1; if (at == v.stop) turn(e); }); }
requestAnimationFrame(frame);
window.__scinth = { R, frame, stop() { run = false; }, views };
})();
