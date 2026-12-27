// Booking and messages, shared by the home page and the contact page. Steps: 0 the start, 1 which time, 2 who's coming, 3 booked, 4 a written message (contact page only).
// Real free times come from Cal.com, and if it can't be reached the same screen asks for the time on WhatsApp instead. Works without 3D too.
// note: a line added to the message and the booking. letter: the text of step 4. move: lets the page finish its own move before the words change.
function booking({ note = () => '', letter = () => '', move = (n, apply) => apply() } = {}) {
const CAL = { api: 'https://api.cal.com/v2/', username: 'neshaa-lakshminarayanan-wdjrhm', eventTypeSlug: 'introcall' }, WA = 'https://wa.me/919790022742?text=';
const book = $('#book'), go = $('#go'), swap = $('#swap'), later = $('#later'), ask = $('#ask'), say = $('#say'), mail = $('#mail');
const here = Intl.DateTimeFormat().resolvedOptions().timeZone, india = !here || /^Asia\/(Kolkata|Calcutta)$/.test(here), zone = india ? 'Asia/Kolkata' : here;
let step = 0, live = false, busy = false, free = [], page = 0, day = null, time = null, loaded = 0, dropped = false;
const dayText = (d, o) => new Date(d + 'T00:00Z').toLocaleDateString('en-GB', { timeZone: 'UTC', ...o }), ymd = t => new Date(t).toISOString().slice(0, 10);
const timeText = t => { const [h, m] = t.slice(11, 16).split(':').map(Number); return (h % 12 || 12) + (m ? ':' + String(m).padStart(2, '0') : '') + (h < 12 ? ' am' : ' pm'); };
const shortWhen = () => `${dayText(day.date, { weekday: 'short' })} ${dayText(day.date, { day: 'numeric' })}, ${timeText(time)}`, longWhen = () => `${dayText(day.date, { weekday: 'long', day: 'numeric', month: 'long' })} at ${timeText(time)}`;
// without Cal.com: the next five working days, by the calendar in India
const usual = () => { const d = new Date(Date.now() + 5.5 * 36e5), out = []; while (out.length < 5) { d.setUTCDate(d.getUTCDate() + 1); if (d.getUTCDay() % 6) out.push({ date: ymd(d), times: ['10:00', '11:30', '14:00', '15:30', '17:00'].map(t => ymd(d) + 'T' + t) }); } return out; };

function writeAsk() {
  const set = day && time, asking = step == 1 && !live && set;
  const text = step == 4 ? letter() : [asking ? `Hi Neshaa, can we do a free call on ${longWhen()} (India time)?` : 'Hi Neshaa, I found you through your website.', note()].filter(Boolean).join(' ');
  book.href = WA + encodeURIComponent(text); mail.href = 'mailto:neshaa@scinth.co?subject=' + encodeURIComponent('Hello from your website') + '&body=' + encodeURIComponent(text);
  book.hidden = !(step == 0 || step > 2 || asking || dropped && step == 2); book.textContent = step == 4 ? 'Send on WhatsApp' : asking ? 'Ask for ' + shortWhen() : dropped && step == 2 ? 'Send it on WhatsApp' : 'Drop a message';
  go.hidden = step == 0 || step > 2 || asking || dropped && step == 2; go.disabled = busy || step == 1 && !set;
  go.textContent = busy ? (step == 1 ? 'Finding free times' : 'Booking your call') : step == 2 ? 'Book the call' : set ? 'Take ' + shortWhen() : 'Pick a time';
  swap.hidden = step == 3; swap.textContent = step ? 'Back' : 'Pick a time';
  later.hidden = free.length <= 5; later.textContent = page ? 'Earlier dates' : 'Later dates';
}
function show(n) { step = n; say.textContent = ''; dropped = false; move(n, () => { $$('#call .chap').forEach((c, i) => c.classList.toggle('on', i == n)); writeAsk(); }); }
function options(box, items, on, label, set) {
  box.replaceChildren(...items.map(it => { const b = document.createElement('button'); b.type = 'button'; b.append(...label(it)); b.setAttribute('aria-pressed', it == on); b.classList.toggle('on', it == on); b.addEventListener('click', () => { set(it); [...box.children].forEach(o => { o.setAttribute('aria-pressed', o == b); o.classList.toggle('on', o == b); }); writeAsk(); }); return b; }));
}
const drawTimes = () => options($('#times'), day ? day.times : [], time, t => [timeText(t)], t => { time = t; });
function drawDays() {
  options($('#days'), free.slice(page * 5, page * 5 + 5), day, d => { const i = document.createElement('i'), n = document.createElement('b'); i.textContent = dayText(d.date, { weekday: 'short' }); n.textContent = dayText(d.date, { day: 'numeric' }); n.setAttribute('aria-label', dayText(d.date, { day: 'numeric', month: 'long' })); return [i, n]; }, d => { day = d; time = null; drawTimes(); });
  drawTimes();
}
async function cal(path, version, body) {
  const r = await fetch(CAL.api + path, { method: body ? 'POST' : 'GET', headers: { 'cal-api-version': version, ...(body && { 'Content-Type': 'application/json' }) }, body: body && JSON.stringify(body), signal: AbortSignal.timeout(body ? 25000 : 9000) });
  const j = await r.json().catch(() => ({})); if (!r.ok) throw Object.assign(new Error(j.error?.message || 'Cal.com answered ' + r.status), { status: r.status }); return j.data;
}
async function findTimes() {
  if (loaded && Date.now() - loaded < 12e4) return;
  busy = true; writeAsk();
  try {
    const q = new URLSearchParams({ username: CAL.username, eventTypeSlug: CAL.eventTypeSlug, start: ymd(Date.now()), end: ymd(Date.now() + 28 * 864e5), timeZone: zone }), data = await cal('slots?' + q, '2024-09-04');
    free = Object.keys(data).sort().map(date => ({ date, times: data[date].map(s => s.start) })).filter(d => d.times.length); if (!free.length) throw new Error('no free times'); live = true; loaded = Date.now();
  } catch (e) { free = usual(); live = false; loaded = 0; }
  busy = false; page = 0; day = free[0]; time = null; $('#zone').textContent = !live ? 'Times are in India time, and we’ll write back to confirm.' : india ? 'Times are in India time.' : 'Times are in your own time zone.';
  drawDays(); writeAsk();
}
async function bookCall() {
  const gap = [ask.who, ask.email].find(i => !i.value.trim() || !i.checkValidity());
  if (gap) { say.textContent = gap == ask.who ? 'What should we call you?' : 'Which email should the invite go to?'; gap.focus({ preventScroll: true }); return; }
  busy = true; say.textContent = ''; writeAsk(); const extra = note(), email = ask.email.value.trim();
  try {
    await cal('bookings', '2026-02-25', { username: CAL.username, eventTypeSlug: CAL.eventTypeSlug, start: new Date(time).toISOString(), attendee: { name: ask.who.value.trim(), email, timeZone: zone, language: 'en' }, ...(extra && { bookingFieldsResponses: { notes: extra } }) });
    busy = false; $('#done').textContent = `${longWhen()}. The invite and the Google Meet link are on their way to ${email}.`; loaded = 0; show(3);
  } catch (e) {
    busy = false;
    if (/available|already|booked|past/i.test(e.message)) { loaded = 0; show(1); await findTimes(); say.textContent = 'Someone just took that time. Here’s what’s still free.'; }
    else if (/email/i.test(e.message)) { say.textContent = 'That email doesn’t look right. Could you check it?'; writeAsk(); }
    else { dropped = true; say.textContent = 'That didn’t go through. Send us the time on WhatsApp and we’ll book it for you.'; writeAsk(); book.href = WA + encodeURIComponent([`Hi Neshaa, can we do a free call on ${longWhen()} (${india ? 'India time' : zone})?`, extra].filter(Boolean).join(' ')); }
  }
}
swap.addEventListener('click', () => { if (busy) return; show(step == 4 ? 0 : step ? step - 1 : 1); if (step == 1) findTimes(); });
later.addEventListener('click', () => { page = (page + 1) * 5 < free.length ? page + 1 : 0; day = free[page * 5]; time = null; drawDays(); writeAsk(); });
ask.addEventListener('input', () => { say.textContent = ''; });
ask.addEventListener('submit', e => { e.preventDefault(); if (busy) return; if (step == 1 && time) { $('#slot').textContent = `${longWhen()}, on Google Meet.`; show(2); if (matchMedia('(pointer:fine)').matches) ask.who.focus({ preventScroll: true }); } else if (step == 2) bookCall(); });
writeAsk();
return { show, writeAsk, get step() { return step; }, get day() { return day; }, get time() { return time; } };
}
