import {active, elapsed, duration, limit, defaults, labels, updateClock, isStudy, maxSessionTitle, sessionId, plannedSession, validCycleId} from './session-model.js';
export {active, elapsed, labels, updateClock} from './session-model.js';
export const FOCUS_KEY = 'folio-focus-v1';
export function validateSessions(book) {
  if (!Array.isArray(book)) throw Error('Invalid focus history.');
  let previousEnd = 0;
  const ids = new Set();
  for (const [i, session] of book.entries()) {
    if (!session || !Object.hasOwn(labels, session.mode) || !['running','paused','done'].includes(session.status)
        || (session.status !== 'done' && i !== book.length - 1) || !Array.isArray(session.spans) || !session.spans.length) {
      throw Error('Invalid focus session.');
    }
    if (session.title !== undefined && (typeof session.title !== 'string' || session.title.length > maxSessionTitle ||
        !session.title.trim() || /[\r\n]/.test(session.title))) throw Error('Invalid session title.');
    if (session.id !== undefined) {
      if (typeof session.id !== 'string' || !/^[a-f0-9-]{36}$/.test(session.id) || ids.has(session.id)) throw Error('Invalid session ID.');
      ids.add(session.id);
    }
    if (session.cycleId !== undefined || session.cycleStep !== undefined) {
      if (!validCycleId(session.cycleId) || !Number.isInteger(session.cycleStep) ||
          session.cycleStep < 0 || session.cycleStep > 23 || session.mode === 'free' ||
          (session.cycleStep%2===0) !== (session.mode==='pomodoro')) throw Error('Invalid focus cycle step.');
    }
    const maxMinutes = {pomodoro:180, break:60, longBreak:120}[session.mode];
    if (session.limitMs !== undefined && (!maxMinutes || !Number.isInteger(session.limitMs) || session.limitMs < 60000 ||
        session.limitMs > maxMinutes * 60000 || session.limitMs % 60000 !== 0)) throw Error('Invalid session length.');
    for (const span of session.spans) {
      if (!Array.isArray(span) || span.length !== 2 || !span.every(Number.isSafeInteger)
          || span[0] < previousEnd || span[1] < span[0] || span[1] > 8640000000000000) throw Error('Invalid focus interval.');
      previousEnd = span[1];
    }
    if (elapsed(session) > limit(session)) throw Error('Focus interval exceeds its timer.');
  }
  return book;
}

export function dailyFocus(book, from, through) {
  const totals = {};
  for (const session of book) {
    if (!isStudy(session.mode)) continue;
    for (const [start, end] of session.spans) {
      let cursor = Math.max(start, from.getTime());
      const limit = Math.min(end, through.getTime());
      while (cursor < limit) {
        const date = new Date(cursor);
        const key = [date.getFullYear(), String(date.getMonth()+1).padStart(2,'0'), String(date.getDate()).padStart(2,'0')].join('-');
        date.setHours(24, 0, 0, 0);
        const split = Math.min(date.getTime(), limit);
        totals[key] = (totals[key] || 0) + split - cursor;
        cursor = split;
      }
    }
  }
  return totals;
}

export function createClock(onChange, onError) {
  let history = [], release = null, busy = false, lastWrite = 0, broken = false;
  const read = () => validateSessions(JSON.parse(localStorage.getItem(FOCUS_KEY) || '[]'));
  const save = () => { localStorage.setItem(FOCUS_KEY, JSON.stringify(history)); lastWrite = Date.now(); };
  const unlock = () => { const resolve = release; release = null; resolve?.(); };
  function failed(err) { broken = true; unlock(); onError(err.message || 'Focus history could not be saved.'); }
  try { history = read(); } catch (err) { failed(err); }

  // The browser releases this exclusive lock if the owner tab crashes. The next
  // owner resumes from the last durable heartbeat rather than adding the time away.
  async function control(command, mode, importJournal, prefs = defaults, title = '') {
    if (broken && command !== 'import') return onError('Focus storage is unavailable.');
    if (!navigator.locks) return onError('The timer needs a browser with Web Locks on HTTPS or localhost.');
    if (busy) return;
    const change = () => {
      if (command === 'import') {
        const restored = structuredClone(mode);
        validateSessions(restored);
        if (active(restored)?.status === 'running') active(restored).status = 'paused';
        const original = history;
        history = restored;
        try { save(); importJournal(); } catch (err) { history = original; save(); throw err; }
        broken = false;
        unlock(); onChange(); return;
      }
      const session = active(history);
      const now = Math.max(Date.now(), history.at(-1)?.spans.at(-1)[1] || 0);
      if (command === 'rename' || command === 'delete') {
        const index = history.findIndex(entry => entry.status === 'done' && sessionId(entry) === mode);
        if (index < 0) {
          if (session?.status !== 'running') unlock();
          return onError('That finished session is no longer available.');
        }
        if (command === 'delete') history.splice(index,1);
        else {
          const name = title.trim().slice(0,maxSessionTitle).trimEnd();
          if (name) history[index].title = name;
          else delete history[index].title;
        }
        save();
        if (session?.status !== 'running') unlock();
        onChange();
        return true;
      }
      if (command === 'recover') {
        if (session?.status === 'running') session.status = 'paused';
      } else if (command === 'start' && !session && Object.hasOwn(labels, mode)) {
        const length = duration(mode,prefs);
        const name = isStudy(mode) ? title.replace(/[\r\n]+/g, ' ').trim().slice(0,maxSessionTitle).trimEnd() : '';
        history.push({id:crypto.randomUUID(), mode, ...(name ? {title:name} : {}), ...(Number.isFinite(length) ? {limitMs:length} : {}), status:'running', spans:[[now,now]], ...plannedSession(history,mode,prefs,now)});
      } else if (command === 'resume' && session?.status === 'paused') {
        session.spans.push([now, now]); session.status = 'running';
      } else if (session && (command === 'pause' || command === 'finish')) {
        updateClock(session, now);
        if (session.status !== 'done') session.status = command === 'pause' ? 'paused' : 'done';
      }
      save();
      if (active(history)?.status !== 'running') unlock();
      onChange();
    };
    if (release) { try { return change(); } catch (err) { failed(err); } return; }
    busy = true;
    try {
      return await navigator.locks.request(FOCUS_KEY, {ifAvailable:true}, async lock => {
        busy = false;
        if (!lock) {
          if (command !== 'recover') onError('Use the tab where the timer is running to change it.');
          return;
        }
        history = command === 'import' && broken ? [] : read();
        const held = new Promise(resolve => { release = resolve; });
        // A running record with a free lock was left by a terminated tab.
        if (active(history)?.status === 'running') active(history).status = 'paused';
        const result = change();
        await held;
        return result;
      });
    } catch (err) { failed(err); } finally { busy = false; }
  }

  function heartbeat(force = false) {
    const session = active(history);
    if (!release || session?.status !== 'running') return;
    updateClock(session, Date.now());
    try {
      if (session.status === 'done' || force || Date.now() - lastWrite >= 10000) save();
      if (session.status === 'done') { unlock(); onChange(); }
    } catch (err) { failed(err); }
  }
  window.addEventListener('storage', event => {
    if (event.key === FOCUS_KEY && !release) {
      try { history = read(); onChange(); } catch (err) { failed(err); }
    }
  });
  document.addEventListener('visibilitychange', () => {
    heartbeat(true);
    if (!document.hidden && !release && active(history)?.status === 'running') void control('recover');
  });
  window.addEventListener('pagehide', () => { if (release) void control('pause'); });
  window.addEventListener('pageshow', () => { if (!release && active(history)?.status === 'running') void control('recover'); });
  if (active(history)?.status === 'running') void control('recover');
  return {
    get history() { return history; },
    forWork() {
      if (broken) return undefined;
      try { return active(release ? history : read()); }
      catch (err) { failed(err); return undefined; }
    },
    get owns() { return !!release; },
    control, heartbeat,
    snapshot() {
      heartbeat(true);
      const copy = structuredClone(release ? history : read());
      updateClock(active(copy),Date.now());
      if (active(copy)?.status === 'running') active(copy).status = 'paused';
      return copy;
    }
  };
}
