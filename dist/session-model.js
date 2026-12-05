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
  if (prefs.cycleId !== undefined && !validCycleId(prefs.cycleId)) throw Error('Invalid timer cycle.');
  if (prefs.timeline !== undefined && (!Array.isArray(prefs.timeline) || prefs.timeline.length !== prefs.rounds*2 ||
      focusTimeline(prefs).some(({mode},index)=>!Number.isInteger(prefs.timeline[index]) ||
        prefs.timeline[index]<1 || prefs.timeline[index]>timerMax[mode]))) throw Error('Invalid timeline durations.');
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
export const timerMax = {pomodoro:180, break:60, longBreak:120};
export const validCycleId = id => typeof id === 'string' && /^(default|[a-f0-9-]{36})$/.test(id);

export function focusTimeline(prefs = defaults) {
  return Array.from({length:prefs.rounds*2}, (_, index) => {
    const mode = index%2===0 ? 'pomodoro' : index===prefs.rounds*2-1 ? 'longBreak' : 'break';
    return {mode, minutes:prefs.timeline?.[index] ?? prefs[mode], round:Math.floor(index/2)+1};
  });
}

function cycleIndex(book, prefs, now) {
  const id = prefs.cycleId ?? 'default';
  const timeline = focusTimeline(prefs);
  const latest = book.findLast(session=>session.cycleId===id);
  if (!latest || timeline[latest.cycleStep]?.mode!==latest.mode) return 0;
  if (latest.status !== 'done') return latest.cycleStep;
  const midnight = new Date(now);
  midnight.setHours(0,0,0,0);
  if (latest.spans.at(-1)[1] < midnight.getTime()) return 0;
  const advance = latest.mode !== 'pomodoro' || elapsed(latest) >= limit(latest);
  return (latest.cycleStep + Number(advance)) % timeline.length;
}

export function plannedSession(book, mode, prefs = defaults, now = Date.now()) {
  const timeline = focusTimeline(prefs);
  let step = cycleIndex(book,prefs,now);
  if (mode==='pomodoro' && step%2) step = (step+1)%timeline.length;
  return timeline[step].mode === mode
    ? {cycleId:prefs.cycleId ?? 'default', cycleStep:step, limitMs:timeline[step].minutes*60000}
    : {};
}

export function suggestedMode(book, prefs = defaults, now = Date.now()) {
  return active(book)?.mode ?? focusTimeline(prefs)[cycleIndex(book,prefs,now)].mode;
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

