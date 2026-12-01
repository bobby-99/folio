import {validatePrefs, validateWork} from './session-model.js';
export const KEY = 'folio-study-journal-v1';
export const sections = {
  backend: {name:'Backend roadmap', short:'Backend', icon:'tree', color:'green'}, dsa: {name:'DSA tracker', short:'DSA', icon:'code',
  color:'clay'}, questions: {name:'Interview bank', short:'Interview', icon:'cards', color:'blue'}, ai: {name:'AI fundamentals', short:'AI',
  icon:'spark', color:'gold'}
};
export const statuses = ['Not started', 'Learning', 'Done', 'Needs revision'];
const unsafe = new Set(['__proto__', 'constructor', 'prototype']);
export function day(d = new Date()) {
  return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-')
}
export function dateObj(s) {
  return new Date(s + 'T12:00:00')
}
export function ahead(s, n) {
  let d = dateObj(s);
  d.setDate(d.getDate() + n);
  return day(d)
}
export function gap(a, b) {
  return Math.round((dateObj(b)-dateObj(a))/86400000)
}
const formatters = new Map();
export function nice(s, opts = {month:'short', day:'numeric'}) {
  const key = JSON.stringify(opts);
  if (!formatters.has(key)) formatters.set(key,new Intl.DateTimeFormat('en-US',opts));
  return formatters.get(key).format(dateObj(s));
}
export function validDate(s) {
  return typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && day(dateObj(s)) === s
}
export function nextReview(old, rate, today = day()) {
  const previous = old.interval || 0;
  const interval = rate === 'Hard' ? 1:rate === 'Medium' ? (previous ? Math.max(2, Math.round(previous*1.6)):3):(previous ? Math.max(7,
  Math.round(previous*2.3)):7);
  const days = Math.min(365, interval);
  return {interval:days, due:ahead(today, days), lastRated:today, rating:rate, review:true};
}
export async function getData() {
  const response = await fetch('./data/desk.json');
  if (!response.ok) throw Error('Could not open the journal index.');
  const summary = await response.json();
  const sets = {}, index = new Map(), ready = new Set(), loading = new Map();
  for (const [section, groups] of Object.entries(summary)) {
    sets[section] = [];
    for (const [group, rows] of groups) {
      for (const [id, title, firstSkill] of rows) {
        const item = {id, title, group, section, firstSkill};
        sets[section].push(item);
        index.set(id, item);
      }
    }
  }
  async function load(section) {
    const file = await fetch('./data/' + section + '.json');
    if (!file.ok) throw Error('Could not open ' + sections[section].name);
    const items = await file.json();
    for (const item of items) Object.assign(index.get(item.id), item);
    ready.add(section);
  }
  function ensure(section) {
    if (ready.has(section)) return Promise.resolve();
    if (!loading.has(section)) loading.set(section, load(section).finally(() => loading.delete(section)));
    return loading.get(section);
  }
  return {sets, index, items:[...index.values()], ready, ensure};
}
export function initial(today = day()) {
  return {
    version:1, settings: {minutes:90, target:'2026-12-19', start:today}, records: {
      '2.2': {status:'Learning'}, '1.4': {status:'Needs revision', due:today, review:true, revisit:true}, 'q-group-having': {due:today, review:true},
      'q-where-on': {due:today, review:true}
    }, activity: {}, plans: {}, checks: {}
  };
}
const plain = o => o && typeof o === 'object' && !Array.isArray(o);
function validRecord(r) {
  if (!plain(r))return false;
  if (r.status !== undefined && !statuses.includes(r.status))return false;
  if (['bookmark', 'review', 'revisit'].some(k => r[k] !== undefined && typeof r[k] !== 'boolean'))return false;
  if (['due', 'solved', 'lastRated'].some(k => r[k] != null && !validDate(r[k])))return false;
  if (r.notes !== undefined && typeof r.notes !== 'string')return false;
  if (r.code !== undefined && typeof r.code !== 'string')return false;
  if (r.interval !== undefined && (!Number.isInteger(r.interval) || r.interval < 1 || r.interval > 365))return false;
  if (r.rating !== undefined && !['Easy', 'Medium', 'Hard'].includes(r.rating))return false;
  if (r.skills !== undefined && (!Array.isArray(r.skills) || !r.skills.every(s => typeof s === 'string' && /^[a-z0-9.-]+$/.test(s)))) return false;
  return r.ticks === undefined || (Array.isArray(r.ticks) && r.ticks.every(i => Number.isInteger(i) && i >= 0));
}
export function validate(s) {
  const err = () => {
    throw Error('This file is not a valid Folio v1 backup. Your current journal is intact.')
  };
  if (!plain(s) || s.version !== 1 || !plain(s.settings) || !validDate(s.settings.target) || !validDate(s.settings.start)
  || !Number.isInteger(s.settings.minutes) || s.settings.minutes < 15 || s.settings.minutes > 720)err();
  for (const k of ['records', 'activity', 'checks', 'plans'])if (!plain(s[k]) || Object.keys(s[k]).some(x => unsafe.has(x)))err();
  if (s.settings.theme !== undefined && !['light', 'dark'].includes(s.settings.theme))err();
  if (s.settings.focus !== undefined) validatePrefs(s.settings.focus);
  if (s.focusWork !== undefined) validateWork(s.focusWork);
  if (!Object.values(s.records).every(validRecord))err();
  for (const [d, n] of Object.entries(s.activity))if (!validDate(d) || !Number.isInteger(n) || n < 0)err();
  for (const [d, list] of Object.entries(s.checks))if (!validDate(d) || !Array.isArray(list) || !list.every(x => typeof x === 'string'))err();
  for (const [d, plan] of Object.entries(s.plans))if (!validDate(d) || !Array.isArray(plan) || !plan.length || !plan.every(b => plain(b)
  && typeof b.id === 'string' && ['study', 'practice', 'recall'].includes(b.kind) && Number.isInteger(b.minutes) && b.minutes > 0
  && b.minutes <= 720))err();
  return s;
}
export function dueItems(content, s, date = day()) {
  return content.items.filter(i => {
    const r = s.records[i.id];
    return r?.due && r.due <= date
  }).sort((a, b) => s.records[a.id].due.localeCompare(s.records[b.id].due));
}
export function streak(s, today = day()) {
  let d = s.activity[today] ? today:ahead(today, -1), n = 0;
  while (s.activity[d] > 0) {
    n++;
    d = ahead(d, -1)
  }
  return n;
}
const stages = [
['2.2', '2.1', '2.3', '2.4', '2.8'],
['1.2', '1.4', '1.3', '1.8', '1.12'],
['0.3', '3.1', '3.2', '3.3', '3.4', '4.1'],
['10.4', '3.6', '6.1', '6.2', '4.3', '5.4'],
['10.4', '10.1', '10.3', '4.4']
];
export function makePlan(content, s, date = day(), today = day()) {
  const elapsed = Math.max(0, gap(s.settings.start, date)), length = Math.max(1, gap(s.settings.start, s.settings.target));
  const fraction = Math.min(.999, elapsed/length), stage = fraction < .16 ? 0:fraction < .34 ? 1:fraction < .57 ? 2:fraction < .84 ? 3:4;
  const ordered = s.settings.target < today ? stages.flat():[...stages[stage], ...stages.flat()];
  const options = [...new Set(ordered)].filter(id => content.index.has(id) && s.records[id]?.status !== 'Done');
  // Use the selected date so a forecast remains stable when that day arrives.
  const offset = elapsed;
  const phaseStart = [0, .16, .34, .57, .84][stage];
  const inPhase = Math.max(0, elapsed-Math.ceil(phaseStart*length));
  const horizon = Math.max(1, Math.min(options.length, stages[stage].length));
  const primary = options[inPhase%horizon] || content.sets.backend.find(i => s.records[i.id]?.status !== 'Done')?.id
  || content.sets.backend[0].id;
  const practiceSection = offset%7 === 5 ? 'ai':'dsa';
  const practicePool = content.sets[practiceSection].filter(i => s.records[i.id]?.status !== 'Done');
  const practice = (practicePool[(practiceSection === 'ai' ? Math.floor(offset/7):offset)%Math.max(1, practicePool.length)]
  || content.sets[practiceSection][0]).id;
  const dueQuestions = dueItems(content, s, date).filter(i => i.section === 'questions');
  const questions = content.sets.questions.filter(i => s.records[i.id]?.status !== 'Done');
  const pool = dueQuestions.length ? dueQuestions:questions;
  const recall = (pool[offset%Math.max(1, pool.length)] || content.sets.questions[0]).id;
  const m = s.settings.minutes, r = Math.min(30, Math.max(5, Math.round(m/3))), p = Math.max(4, Math.round((m-r)/3));
  return [ {kind:'study', id:primary, minutes:m-r-p}, {kind:'practice', id:practice, minutes:p}, {kind:'recall', id:recall, minutes:r}];
}
export function todayPlan(data, state, today = day()) {
  const existing = state.plans[today];
  if (existing && existing.every(v => data.index.has(v.id)))return existing;
  return state.plans[today] = makePlan(data, state, today, today);
}
export const escape = s => String(s ?? '').replace(/[&<>"']/g, c => ( {'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));
export function markdown(raw) {
  const inline = s => escape(s).replace(/`([^`\n]+)`/g, '<code>$1</code>').replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>').replace(/\*([^*\n]+)\*/g,
  '<em>$1</em>');
  let out = '', list = false, fence = false, code = [];
  for (const line of String(raw || '').split('\n')) {
    if (line.startsWith('```')) {
      if (list) {
        out += '</ul>';
        list = false
      }
      if (fence) {
        out += '<pre><code>' + escape(code.join('\n')) + '</code></pre>';
        code = []
      }
      fence = !fence;
      continue
    }
    if (fence) {
      code.push(line);
      continue
    }
    if (/^[-*] /.test(line)) {
      if (!list)out += '<ul>';
      list = true;
      out += '<li>' + inline(line.slice(2)) + '</li>';
      continue
    }
    if (list) {
      out += '</ul>';
      list = false
    }
    if (/^#{1,6} /.test(line))out += '<h4>' + inline(line.replace(/^#{1,6} /, '')) + '</h4>';
    else if (line.trim())out += '<p>' + inline(line) + '</p>';
  }
  return out + (list ? '</ul>':'') + (fence ? '<pre><code>' + escape(code.join('\n')) + '</code></pre>':'');
}
