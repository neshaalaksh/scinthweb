// Worlds you can fly into, shared by the about and contact pages: each one is a scene with an opening, and the next one shows through it.
function dives(kit) {
const { T, V, R, add, grp, face, font, paint, stage, word } = kit;
const Z90 = Math.PI / 2, INK = '#2B1732';
const text = (p, s, w, h, x, y, z, { size = 92, color = INK, rx = 0 } = {}) => face(p, w, h, paint(Math.round(w / h * 144), 144, (c, a, b) => { c.fillStyle = color; c.font = font(700, size); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, a / 2, b / 2 + 6); }), x, y, z, rx);
const hop = (out, a, b, q, up) => { out.lerpVectors(a, b, q); out.y += Math.sin(clamp(q) * Math.PI) * up; return out; };
// An opening. It paints nothing itself but keeps everything behind it from being painted, so the next world shows through.
const holeM = new T.MeshBasicMaterial({ colorWrite: false });
const hole = (p, geo, x = 0, y = 0, z = 0, rx = 0) => { const m = add(p, geo, holeM, x, y, z, rx); m.castShadow = m.receiveShadow = false; m.renderOrder = -10; return m; };
function world(size, color, o) {
  const scene = stage(size, o), sky = new T.Mesh(new T.SphereGeometry(400, 24, 16), new T.MeshBasicMaterial({ color, side: T.BackSide, toneMapped: false })); sky.renderOrder = -5; scene.add(sky);
  return { scene, sky, root: grp(scene), color, light: !o.dark };
}

const cam = new T.PerspectiveCamera(24, 1, .04, 1000), U = V(), N = V(), G = V(), Q = new T.Quaternion(), at = V(), mouse = { x: 0, y: 0, sx: 0, sy: 0 };
addEventListener('pointermove', e => { mouse.x = e.clientX / innerWidth * 2 - 1; mouse.y = e.clientY / innerHeight * 2 - 1; }, { passive: true });
// where the camera is in a world: flying in, standing still beside the words, or going through its opening
// (seen through an opening, it is centred on that opening)
function shoot(w, { a, e }, W, H, text, spot) {
  const tall = W < H, tan = Math.tan(cam.fov * Math.PI / 360), area = tall ? { x: .5, y: (text.nav + text.top) / 2 / H, w: 1, h: Math.max(.2, (text.top - text.nav) / H) } : { x: .705, y: .54, w: .55, h: .84 };
  cam.aspect = W / H; const d = Math.max(w.size[1] / 2 / tan / area.h, w.size[0] / 2 / tan / cam.aspect / area.w) * (tall ? 1.13 : 1.03), far = Math.exp((1 - Math.sin(a * Z90)) * 1.75);
  const ax = Math.atan2(w.dir.x, w.dir.z) * (tall ? .7 : 1) + (calm ? 0 : mouse.sx * .1), ay = Math.atan(w.dir.y) + (calm ? 0 : mouse.sy * .04); U.set(Math.sin(ax) * Math.cos(ay), Math.sin(ay), Math.cos(ax) * Math.cos(ay));
  cam.up.set(0, 1, 0); cam.position.copy(w.look).addScaledVector(U, d * far); at.copy(w.look); let mid = a < 1 ? 1 - ease(span(a, .6, 1)) : 0;
  if (e > 0) { w.scene.updateMatrixWorld(true); w.gate.getWorldPosition(G); N.set(0, 0, 1).applyQuaternion(w.gate.getWorldQuaternion(Q)); U.copy(cam.position).sub(G); const D0 = U.length(); U.normalize(); const turn = ease(span(e, .05, .7)), D1 = Math.min(w.hh / tan, w.hw / tan / cam.aspect) * .8; U.lerp(N, turn).normalize();
    cam.position.copy(G).addScaledVector(U, D0 * Math.pow(D1 / D0, e * e * (1.6 - .6 * e))); at.lerp(G, ease(span(e, 0, .45))); mid = ease(span(e, 0, .5)); }
  cam.lookAt(at); const sx = spot ? spot.x : (area.x - .5) * W * (1 - mid), sy = spot ? spot.y : (area.y - .5) * H * (1 - mid); cam.setViewOffset(W, H, -sx, -sy, W, H); cam.updateMatrixWorld();
}
function clear(W, H) { mouse.sx += (mouse.x - mouse.sx) * .06; mouse.sy += (mouse.y - mouse.sy) * .06; R.setScissor(0, 0, W, H); R.setViewport(0, 0, W, H); R.setClearColor(0, 0); R.autoClear = true; R.clear(); R.autoClear = false; }
// the big name in the footer
const end = $('.view.word'), wordV = word(end), wordCam = new T.PerspectiveCamera(6, 1, .1, 200), foot = $('.end');
function footer(t, dt, W, H) {
  const e = end.getBoundingClientRect(); if (e.top < H && e.bottom > 0) { wordV.update(t, dt); const c = wordCam, tan = Math.tan(3 * Math.PI / 180); c.aspect = e.width / e.height; const d = Math.max(wordV.size[1] / 2 / tan, wordV.size[0] / 2 / tan / c.aspect) * 1.06, a = calm ? 0 : mouse.sx * wordV.sway, y = Math.atan(wordV.dir.y) + (calm ? 0 : mouse.sy * wordV.sway * .4); c.position.set(Math.sin(a) * Math.cos(y), Math.sin(y), Math.cos(a) * Math.cos(y)).multiplyScalar(d).add(wordV.look); c.lookAt(wordV.look); c.updateMatrixWorld();
    const m = Math.min(260, e.height * .5), s = foot.getBoundingClientRect(), top = Math.max(0, e.top - m, s.top), bot = Math.min(H, e.bottom + m, s.bottom); if (bot > top) { c.setViewOffset(e.width, e.height, -m, -m, e.width + 2 * m, e.height + 2 * m); R.setViewport(e.left - m, H - e.bottom - m, e.width + 2 * m, e.height + 2 * m); R.setScissor(0, H - bot, W, bot - top); R.clearDepth(); R.render(wordV.scene, c); c.clearViewOffset(); } }
}
return { Z90, INK, text, hop, hole, world, cam, shoot, clear, footer };
}
