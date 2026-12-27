// The contact page: a letterbox and a calendar on one desk. Choosing one flies the camera inside it, where you write the letter or set the clock.
(async () => {
const nav = $('#nav'), call = $('#call'), txt = $('#call .txt'), note = $('#note'), book = $('#book'), swap = $('#swap'), email = $('#email'), mail = $('#mail');
const typed = () => note.value.trim().replace(/\s+/g, ' ');
let T3D = null, sent = 0; // T3D: set once the 3D is running
const desk = booking({
  letter: () => typed() ? `Hi Neshaa, ${typed()}` : 'Hi Neshaa, I found you through your website.',
  move(n, apply) { sent = 0; const words = () => { apply(); email.hidden = n != 4; email.href = mail.href; call.classList.toggle('post', n == 4); }; T3D ? T3D.go(n, words) : (words(), call.classList.add('in', 'flat')); },
});
note.addEventListener('input', () => { desk.writeAsk(); email.href = mail.href; sent = 0; T3D?.write(typed()); });
book.addEventListener('click', e => { if (desk.step == 0) { e.preventDefault(); desk.show(4); } else if (desk.step == 4) sent = 1; });
email.addEventListener('click', () => { sent = 1; });
$('#quick').addEventListener('click', e => { e.preventDefault(); scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }); if (desk.step == 4) desk.show(0); if (desk.step == 0) swap.click(); });

// contact.html#time opens on the times and contact.html#message on the letter, so buttons on the other pages lead straight there
const arrive = () => { if (desk.step == 0) ({ '#time': swap, '#message': book })[location.hash]?.click(); };
addEventListener('hashchange', arrive);
const kit = await scinthKit();
if (!kit) { arrive(); document.documentElement.classList.add('nogl'); call.classList.add('in'); nav.classList.add('inv'); addEventListener('scroll', () => nav.classList.toggle('bar', scrollY > 20), { passive: true }); return; }
const { T, V, R, surface, P, M, add, box, cyl, ball, tor, grp, knurl, screw, vents, leds, plate, paint, face, font, bulb } = kit;
const { Z90, INK, text, hop, hole, world, cam, shoot, clear, footer } = dives(kit);
await Promise.all([document.fonts.load('600 60px Caveat'), document.fonts.load('700 60px Manrope')]).catch(() => {});
// a picture that can be drawn again
const board = (w, h, draw) => { const tex = paint(w, h, draw), x = tex.image.getContext('2d'); return { tex, again() { x.clearRect(0, 0, w, h); draw(x, w, h); tex.needsUpdate = true; } }; };
const path = (S, pts) => { pts.forEach((p, i) => S[i ? 'lineTo' : 'moveTo'](...p)); return S; };

// smoother than the usual skins, because the camera flies right past them
const plum = surface(P('#4A1F4E', { roughness: .62 }), { speck: .18, bump: .0025, smudge: .25, scale: .8 }), paperM = surface(P('#FFF3EA', { roughness: .8 }), { speck: .15, bump: .002, smudge: .2, scale: .9 }), fold = surface(P('#F6DFD0', { roughness: .8 }), { speck: .15, bump: .002, smudge: .2, scale: .9 });

// ---------- the desk: a letterbox for a message, a calendar for a call ----------
const front = (() => {
  const w = world(8, '#F5F1EF', { shadow: .12 }), { root } = w; plate(root, 11.6, 5.4, .4, .7); for (const x of [-5.3, 5.3]) for (const z of [-2.2, 2.2]) screw(root, x, .52, z, .12); vents(root, -4.8, .36, 2.715, 12, .13); leds(root, 4.4, .38, 2.715);
  const arch = (S, w, h, y = 0) => { S.moveTo(-w, y); S.lineTo(w, y); S.lineTo(w, h - w); S.absarc(0, h - w, w, 0, Math.PI, false); S.lineTo(-w, y); return S; }, solid = (d, b = .03) => ({ depth: d, bevelSize: b, bevelThickness: b, bevelSegments: 3, curveSegments: 40 });
  const m = grp(root, -2.7, 1.75, -.2); m.rotation.y = .16; add(m, cyl(.2, 1.3), M.chrome, 0, -.62, -.4); add(m, cyl(.62, .12), M.steel, 0, -1.18, -.4);
  const body = arch(new T.Shape(), 1.38, 2.95); body.holes.push(arch(new T.Path(), 1.2, 2.77, .18)); add(m, new T.ExtrudeGeometry(body, solid(2.9)), plum, 0, 0, -2);
  const mid = grp(m, 0, 1.45, .5), post = hole(mid, new T.ExtrudeGeometry(arch(new T.Shape(), 1.24, 1.36, -1.3), { depth: .01, bevelEnabled: false, curveSegments: 40 }));
  const door = grp(m, 0, 0, .98); add(door, new T.ExtrudeGeometry(arch(new T.Shape(), 1.38, 2.95), solid(.1)), M.hot, 0, 0, 0); text(door, 'Message', 1.9, .5, 0, 1.55, .14, { size: 104, color: '#fff' }); add(door, cyl(.09, .2), M.chrome, 0, 2.42, .2, Z90); add(door, ball(.13), M.chrome, 0, 2.42, .32);
  const flag = grp(m, 1.5, .95, -.4); add(flag, box(.09, 1.25, .16, .03), M.hot, 0, .55, 0); add(flag, box(.09, .5, .72, .03), M.hot, 0, 1, .3); add(flag, cyl(.12, .12), M.chrome, 0, 0, 0, 0, 0, Z90);
  const c = grp(root, 2.75, .5, -.2); c.rotation.y = -.1; add(c, box(4.2, .22, 1.5, .1), M.steel, 0, .1, 0);
  const pane = path(new T.Shape(), [[-2, .2], [2, .2], [2, 4.3], [-2, 4.3]]); pane.holes.push(path(new T.Path(), [[-1.72, .46], [1.72, .46], [1.72, 3.28], [-1.72, 3.28]])); add(c, new T.ExtrudeGeometry(pane, solid(.34)), M.shell, 0, 0, -.17);
  const now = new Date(), y = now.getFullYear(), mo = now.getMonth(); add(c, box(4.06, .8, .5, .08), M.hot, 0, 3.86, .05); text(c, now.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }), 3.4, .5, 0, 3.86, .31, { size: 92, color: '#fff' }); for (const x of [-1.3, -.45, .45, 1.3]) add(c, tor(.17, .045), M.chrome, x, 4.32, .05, 0, Z90);
  const cal = grp(c, 0, 1.87, .02), days = hole(cal, new T.PlaneGeometry(3.5, 2.88)), page = grp(c, 0, 3.32, .2); add(page, box(3.4, 2.8, .05, .02), M.shell2, 0, -1.44, 0);
  face(page, 3.24, 2.64, paint(972, 792, (x, W, H) => { const lead = (new Date(y, mo, 1).getDay() + 6) % 7, n = new Date(y, mo + 1, 0).getDate(), rows = Math.ceil((lead + n) / 7), cw = W / 7, rh = (H - 110) / rows; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = font(700, 46); x.fillStyle = '#C2420F'; [...'MTWTFSS'].forEach((d, i) => x.fillText(d, cw * (i + .5), 56)); x.font = font(600, 56);
    for (let d = 1; d <= n; d++) { const k = lead + d - 1, X = cw * (k % 7 + .5), Y = 110 + rh * ((k / 7 | 0) + .5), today = d == now.getDate(); if (today) { x.fillStyle = '#D9532A'; x.beginPath(); x.arc(X, Y, Math.min(rh, cw) * .47, 0, 7); x.fill(); } x.fillStyle = today ? '#fff' : k % 7 > 4 || d < now.getDate() ? '#2B173270' : INK; x.fillText(d, X, Y + 4); } }), 0, -1.44, .035);
  const one = add(root, ball(.36), M.hot), rest = V(-.05, .88, 1.55), p = V(), A = V(), B = V(), over = { post: 0, days: 0 };
  return { ...w, look: V(0, 2.45, 0), size: [11.9, 6.2], dir: V(-.16, .3, 1), gate: days, hw: 1.72, hh: 1.4, spots: { post: mid, days: cal }, hover: '',
    pick(way) { this.gate = way == 'post' ? post : days; [this.hw, this.hh] = way == 'post' ? [.95, 1] : [1.7, 1.38]; post.visible = way == 'post'; days.visible = way == 'days'; },
    update(t, dt, { e, way }) { const o = ease(span(e, 0, .3)); for (const k in over) over[k] += ((this.hover == k && !e) - over[k]) * Math.min(1, dt * 9);
      door.rotation.x = way == 'post' && e ? lerp(over.post * .3, 1.95, o) : over.post * .3; flag.rotation.x = way == 'post' && e ? -Z90 * (1 - o) : -Z90 * (1 - over.post * .6); page.rotation.x = way == 'days' && e ? -lerp(over.days * .22, 3, o) : -over.days * .22;
      one.position.copy(rest); if (!calm) one.position.y += Math.abs(Math.sin(t * 2.3)) * .16 * (1 - span(e, 0, .1)); if (e > 0) { root.updateMatrixWorld(true); (way == 'post' ? mid : cal).localToWorld(A.set(0, .1, .9)); (way == 'post' ? mid : cal).localToWorld(B.set(0, 0, -3)); hop(p, rest, A, ease(span(e, .1, .32)), 1); if (e > .32) p.lerpVectors(A, B, span(e, .32, .48)); one.position.copy(p); } } };
})();

// ---------- inside the letterbox: what you type is written on the letter, and it slips into the envelope when you send it ----------
const letter = (() => {
  const w = world(8, '#C93E0E', { dark: true }), { root } = w; plate(root, 9.2, 4.6, .4, .7, .1); for (const x of [-4.2, 4.2]) for (const z of [-1.75, 1.95]) screw(root, x, .52, z, .12); vents(root, -3.7, .36, 2.415, 11, .13);
  const g = grp(root, 0, .55, -.1); g.rotation.x = -.06; add(g, box(7, 4.3, .1, .04), fold, 0, 2.15, -.22);
  const flap = path(new T.Shape(), [[-3.4, 0], [3.4, 0], [.35, 2.35], [-.35, 2.35]]), ex = { depth: .06, bevelSize: .03, bevelThickness: .03, bevelSegments: 2 }; const lid = grp(g, 0, 4.22, -.2); add(lid, new T.ExtrudeGeometry(flap, ex), fold, 0, 0, -.03);
  const pocket = path(new T.Shape(), [[-3.47, .03], [3.47, .03], [3.47, 4.24], [.3, 1.95], [-.3, 1.95], [-3.47, 4.24]]); add(g, new T.ExtrudeGeometry(pocket, ex), paperM, 0, 0, .12);
  let words = ''; const ink = board(1240, 1100, (x, W) => { x.fillStyle = '#FFFBF6'; x.fillRect(0, 0, W, 1100); x.fillStyle = '#C2420F'; x.font = font(600, 104, 'Caveat'); x.textBaseline = 'alphabetic'; x.fillText('Hi Neshaa,', 84, 150); x.strokeStyle = '#E9D9D0'; x.lineWidth = 3; for (let i = 0; i < 4; i++) { x.beginPath(); x.moveTo(84, 288 + i * 116); x.lineTo(W - 84, 288 + i * 116); x.stroke(); }
    x.fillStyle = INK; x.font = font(600, 92, 'Caveat'); const rows = []; let row = ''; for (let q of words.split(' ')) { while (x.measureText(q).width > W - 180) { rows.push(q.slice(0, 22)); q = q.slice(22); } if (x.measureText(row + ' ' + q).width > W - 180) { rows.push(row); row = q; } else row = row ? row + ' ' + q : q; } rows.push(row); rows.slice(-4).forEach((r, i) => x.fillText(r, 84, 272 + i * 116)); });
  const paper = grp(g, 0, 4.15, 0); add(paper, box(6.2, 5.5, .04, .02), M.shell, 0, 0, 0); face(paper, 6.2, 5.5, ink.tex, 0, 0, .035);
  const one = add(root, ball(.42), M.plum), wait = V(3.75, .95, 1.5), seal = V(0, 2.75, .32); let s = 0;
  return { ...w, look: V(0, 3.75, 0), size: [9.4, 7.9], dir: V(-.24, .13, 1), write(v) { words = v; ink.again(); },
    update(t, dt, { a }) { s = calm ? sent : s + (sent - s > 0 ? Math.min(sent - s, dt / 1.5) : Math.max(sent - s, -dt / .7)); paper.position.y = lerp(4.15, 2.12, ease(span(s, 0, .4))); paper.scale.y = lerp(1, .74, ease(span(s, 0, .4))); lid.rotation.x = ease(span(s, .4, .75)) * 3.02; lid.position.z = lerp(-.2, .24, ease(span(s, .4, .75))); hop(one.position, wait, seal, ease(span(s, .7, 1)), 1.4); if (!calm && s < .6) one.position.y += Math.abs(Math.sin(t * 2.3)) * .14; if (a < 1) hop(one.position, V(-6, 6, 5), wait, span(a, .7, 1), .8); } };
})();

// ---------- inside the calendar: a clock that turns to the time you pick, beside the day ----------
const clock = (() => {
  const w = world(8, '#3A1B3B', { dark: true }), { root } = w; plate(root, 10.6, 4.6, .4, .7, .1); for (const x of [-4.9, 4.9]) for (const z of [-1.75, 1.95]) screw(root, x, .52, z, .12); vents(root, -4.4, .36, 2.415, 11, .13); leds(root, 4, .38, 2.415);
  const g = grp(root, -1.75, 3.3, -.1); add(g, cyl(2.3, .9), M.hot, 0, 0, -.1, Z90); add(g, tor(2.3, .16), M.chrome, 0, 0, .36); add(g, cyl(2.16, .06), M.shell, 0, 0, .36, Z90); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, b = add(g, box(i % 3 ? .07 : .13, i % 3 ? .22 : .38, .05, .02), M.plum, Math.sin(a) * 1.8, Math.cos(a) * 1.8, .42); b.rotation.z = -a; }
  const hand = (l, w, z, m) => { const h = grp(g, 0, 0, z); add(h, box(w, l, .06, .03), m, 0, l / 2 - .2, 0); return h; }, hh = hand(1.35, .17, .46, M.dark), mh = hand(1.85, .11, .54, M.hot); add(g, cyl(.15, .2), M.chrome, 0, 0, .54, Z90);
  const bells = [-1, 1].map(s => { const b = grp(g, s * 1.25, 2.35, -.1); b.rotation.z = -s * .5; const d = add(b, ball(.72), M.chrome); d.scale.y = .62; add(b, cyl(.07, .5), M.steel, 0, -.4, 0); return b; }); for (const s of [-1, 1]) { const l = add(g, cyl(.14, 1), M.chrome, s * 1.35, -2.2, 0); l.rotation.z = s * .5; }
  let key = ''; const name = d => new Date(d + 'T00:00Z'), say = (d, o) => name(d).toLocaleDateString('en-GB', { timeZone: 'UTC', ...o }), today = () => new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10); let shown = today();
  const c = grp(root, 3.05, .5, .35); c.rotation.y = -.16; add(c, box(2.9, 3.5, .7, .14), M.shell, 0, 1.75, 0); add(c, box(2.94, .86, .74, .14), M.hot, 0, 3.1, 0); for (const x of [-.8, .8]) add(c, tor(.15, .045), M.chrome, x, 3.55, 0, 0, Z90);
  const top = board(520, 150, (x, W, H) => { x.fillStyle = '#fff'; x.font = font(700, 74); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(say(shown, { weekday: 'long' }), W / 2, H / 2 + 5, W - 20); }), num = board(520, 460, (x, W, H) => { x.fillStyle = INK; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = font(700, 290); x.fillText(say(shown, { day: 'numeric' }), W / 2, 170); x.fillStyle = '#C2420F'; x.font = font(700, 74); x.fillText(say(shown, { month: 'long' }), W / 2, 400, W - 20); });
  face(c, 2.4, .69, top.tex, 0, 3.08, .385); face(c, 2.5, 2.21, num.tex, 0, 1.38, .36);
  const one = add(root, ball(.36), M.hot), rest = V(1.05, .88, 1.6), up = V(-1.75, 6.05, -.1); let H = 0, m = 0, done = 0, first = true;
  return { ...w, look: V(0, 3, 0), size: [10.8, 7], dir: V(-.24, .16, 1), update(t, dt, { a }) {
      const d = desk.day?.date || today(); if (d != shown) { shown = d; top.again(); num.again(); } const n = new Date(), at = desk.time ? desk.time.slice(11, 16).split(':').map(Number) : [n.getHours(), n.getMinutes()], M0 = at[0] % 12 * 60 + at[1]; let gap = M0 - H; if (gap > 360) gap -= 720; if (gap < -360) gap += 720; H = first || calm ? M0 : (H + gap * Math.min(1, dt * 3.4) + 720) % 720; first = false; hh.rotation.z = -H / 720 * Math.PI * 2; mh.rotation.z = -H / 60 * Math.PI * 2;
      done = clamp(done + (desk.step == 3 ? dt / .9 : -dt * 2)); hop(one.position, rest, up, ease(done), 1.6); if (!calm) { one.position.y += Math.abs(Math.sin(t * 2.3)) * .14; g.rotation.z = done > .9 ? Math.sin(t * 34) * .018 * clamp(Math.sin(t * 1.6) * 3) : 0; } if (a < 1) hop(one.position, V(-6, 6, 5), rest, span(a, .7, 1), .8); } };
})();

// ---------- moving between them ----------
const cv = $('#gl'), P2 = V(), room = { nav: 70, top: 0 }; let W = 0, H = 0, before = performance.now(), run = true, way = 'days', t0 = calm ? 1 : .6, at = 0, to = 0, then = null, hush = 0;
// goal: which room to end up in. Changing rooms goes back out over the desk first.
const goal = { room: 'days', inside: 0 };
T3D = { write: v => letter.write(v), go(n, words) {
  const inside = n ? 1.6 : 0, room = n == 4 ? 'post' : 'days'; if (inside == goal.inside && (!n || room == goal.room) && !then) { words(); return; }
  goal.inside = inside; if (n) goal.room = room; then = words; hush = .16; call.classList.add('fly'); call.classList.remove('hand'); front.hover = ''; } };
// someone pressed a button before the 3D was ready: start in that room
if (desk.step) { goal.room = way = desk.step == 4 ? 'post' : 'days'; goal.inside = to = at = 1.6; t0 = 1; } call.classList.remove('flat');
setTimeout(arrive, calm ? 0 : 900);
letter.write(typed());
// the letterbox and the calendar can be pressed too
const near = e => { if (at || to || e.target.closest('.txt')) return ''; let best = '', d0 = .13; for (const k in front.spots) { front.spots[k].getWorldPosition(P2).project(seat); const d = Math.hypot((P2.x - (e.clientX / innerWidth * 2 - 1)) * innerWidth, (P2.y + (e.clientY + scrollY) / innerHeight * 2 - 1) * innerHeight) / Math.max(innerWidth, innerHeight) / 2; if (d < d0) { d0 = d; best = k; } } return best; }, seat = cam.clone();
call.addEventListener('pointermove', e => { front.hover = e.pointerType == 'mouse' ? near(e) : ''; call.classList.toggle('hand', !!front.hover); }); call.addEventListener('pointerleave', () => { front.hover = ''; });
call.addEventListener('click', e => { const k = near(e); if (k) (k == 'post' ? book : swap).click(); });
function frame(now) {
  const dt = clamp((now - before) / 1000, 0, .05), t = now / 1000; before = now; if (cv.clientWidth != W || cv.clientHeight != H) { W = cv.clientWidth; H = cv.clientHeight; R.setSize(W, H, false); } clear(W, H);
  const r = call.getBoundingClientRect(), VH = innerHeight; t0 = Math.min(1, t0 + dt / 2.2); if (at == 0) way = goal.room; to = goal.inside && way == goal.room ? goal.inside : 0; if (hush > 0) hush -= dt; else at = calm ? to : at + clamp(to - at, -dt * 1.25, dt * .82);
  if (then && hush <= 0 && to == goal.inside && Math.abs(at - to) < .2) { then(); then = null; call.classList.toggle('in', to > 0); call.classList.remove('fly'); if (desk.step == 4 && matchMedia('(pointer:fine)').matches) note.focus({ preventScroll: true }); }
  const e = clamp(at), rm = way == 'post' ? letter : clock; room.nav = nav.offsetHeight; room.top = txt.offsetTop + txt.parentElement.offsetTop;
  if (r.bottom > 0) {
    const bot = Math.min(H, r.bottom), up = -r.top; R.setScissor(0, H - bot, W, bot); R.setViewport(0, H - VH + up, W, VH); front.pick(way); front.gate.visible = e > 0; const ph = { a: t0, e, way };
    if (e < 1) { front.update(t, dt, ph); shoot(front, ph, W, VH, room); seat.copy(cam); }
    if (e > 0) { const a = e < 1 ? e * .6 : calm ? 1 : .6 + (at - 1) / 1.5; const p2 = { a, e: 0 }; rm.update(t, dt, p2); if (e < 1) { front.scene.updateMatrixWorld(true); front.gate.getWorldPosition(P2).project(cam); const n = 1 - ease(span(e, .75, 1)); shoot(rm, p2, W, VH, room, { x: P2.x * W / 2 * n, y: -P2.y * VH / 2 * n }); } else shoot(rm, p2, W, VH, room); R.clearDepth(); R.render(rm.scene, cam); }
    if (e < 1) { if (e > 0) shoot(front, ph, W, VH, room); R.clearDepth(); R.render(front.scene, cam); }
  }
  footer(t, dt, W, H);
  const here = r.bottom > 38; nav.classList.toggle('bar', !here || r.top < -20); nav.classList.toggle('clear', here && at > .12 && at < 1.2); nav.classList.toggle('inv', !here || e > .86);
  if (run) requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
[letter, clock].forEach((w, i) => setTimeout(() => R.compile(w.scene, cam), 500 + i * 350));
window.__scinth = { R, frame, stop() { run = false; }, get at() { return at; } };
})();
