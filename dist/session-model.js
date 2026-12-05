export const defaults = Object.freeze({pomodoro:25, break:5, longBreak:15, rounds:4, sound:false});
export const labels = {pomodoro:'Pomodoro', free:'Open timer', break:'Short break', longBreak:'Long break'};
export const isStudy = mode => mode === 'pomodoro' || mode === 'free';
export const maxSessionTitle = 100;
export const sessionTitle = session => session.title || labels[session.mode];
export const elapsed = session => session.spans.reduce((ms, [start, end]) => ms + end - start, 0);
export const active = book => book.at(-1)?.status !== 'done' ? book.at(-1) : undefined;
export const duration = (mode, prefs = defaults) => mode === 'free' ? Infinity : (prefs[mode] ?? defaults[mode]) * 60000;
export const limit = session => session.limitMs ?? duration(session.mode);
export const sessionId = session => session.id || 's-' + session.spans[0][0].toString(36);

export function validatePrefs(prefs) {
  for (const [key,max] of Object.entries({pomodoro:180,break:60,longBreak:120,rounds:12})) {
    if (!Number.isInteger(prefs?.[key]) || prefs[key] < 1 || prefs[key] > max) throw Error('Invalid timer settings.');
  }
  if (typeof prefs.sound !== 'boolean') throw Error('Invalid sound setting.');
  return prefs;
}

export function updateClock(session, now) {
  if (!session || session.status !== 'running') return;
  const last = session.spans.at(-1);
  const remaining = limit(session) - elapsed(session);
  const delta = Math.min(remaining, Math.max(0, now - last[1]));
  last[1] += delta;
  if (delta >= remaining) session.status = 'done';
}
export function elapsedAt(session, now = Date.now()) {
  const ms = elapsed(session);
  return session.status === 'running' ? Math.min(limit(session), ms + Math.max(0, now-session.spans.at(-1)[1])) : ms;
}
// Use the start of an active session as the reference so a paused round can
// resume after midnight. Idle cycles start fresh on the next local study day.
function cycleDay(timestamp) {
  const date = new Date(timestamp);
  date.setHours(0, 0, 0, 0);
  return date.getTime();
}

function completedPomodoro(session) {
  return session?.mode === 'pomodoro' && session.status === 'done' && elapsed(session) >= limit(session);
}

export function roundCount(book, now = Date.now()) {
  const start = cycleDay(active(book)?.spans[0][0] ?? now);
  let count = 0;
  for (let i = book.length - 1; i >= 0; i--) {
    const session = book[i];
    if (session.spans[0][0] < start) break;
    if (session.status !== 'done') continue;
    if (session.mode === 'longBreak') break;
    if (completedPomodoro(session)) count++;
  }
  return count;
}

export function pomodoroRound(book, prefs = defaults, now = Date.now()) {
  return roundCount(book, now) % prefs.rounds + 1;
}

export function suggestedMode(book, prefs = defaults, now = Date.now()) {
  const latest = book.at(-1);
  if (active(book)) return latest.mode;
  if (!completedPomodoro(latest) || latest.spans.at(-1)[1] < cycleDay(now)) return 'pomodoro';
  return pomodoroRound(book, prefs, latest.spans[0][0]) === 1 ? 'longBreak' : 'break';
}
export const workKinds = Object.freeze({backend:'Backend topic',ai:'AI topic',dsa:'DSA problem',questions:'Interview question',skill:'Roadmap skill',check:'Exit check',block:'Plan block',review:'Review'});
// This log and the journal change are saved together. Rechecking replaces one
// entry. Undo only removes credit from the session currently on the clock.
export function trackWork(journal, session, entry, checked, now = Date.now()) {
  if (!session || !isStudy(session.mode) || session.status === 'done') return;
  const id = sessionId(session);
  if (!checked) {
    if (journal.focusWork?.[id]) delete journal.focusWork[id][entry.key];
    return;
  }
  if (session.status !== 'running' || now < session.spans.at(-1)[0] || elapsedAt(session, now) >= limit(session)) return;
  journal.focusWork ??= {};
  const bucket = journal.focusWork[id] ??= {};
  bucket[entry.key] ??= {...entry, at:now};
}
export function validateWork(work) {
  const obj = v => v !== null && typeof v === 'object' && !Array.isArray(v);
  const err = () => {throw Error('Invalid session work log.');};
  if (!obj(work)) err();
  for (const [sid, entries] of Object.entries(work)) {
    if (!/^(?:s-[a-z0-9]+|[a-f0-9-]{36})$/.test(sid) || !obj(entries)) err();
    for (const [key, entry] of Object.entries(entries)) {
      if (!/^(item|review|skill|check|block):[a-z0-9.:-]+$/.test(key) || !obj(entry) || entry.key !== key ||
          !Object.hasOwn(workKinds,entry.kind) || typeof entry.title !== 'string' || !entry.title.trim() ||
          typeof entry.itemId !== 'string' || !/^[a-z0-9.-]+$/.test(entry.itemId) || !Number.isSafeInteger(entry.at) || entry.at < 0 || entry.at > 8640000000000000) err();
    }
  }
  return work;
}
export const entriesFor = (journal,session) => Object.values(journal.focusWork?.[sessionId(session)] || {}).sort((a,b)=>a.at-b.at);

