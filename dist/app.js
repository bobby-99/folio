import {prepPath, loadPrepSubject, renderPrep, prepResults, prepFilter, prepMore, prepReview} from './interview-prep.js';
import {javaCourse, javaLesson, exampleSource} from './java-course.js';
import {problemSources, nextRoadTopic, roadOverview, roadResults, dsaOverview, dsaSources, dsaResults, dsaProblemRows} from './catalogue-view.js';
import {codeBlock} from './markdown.js';
import {defaults, entriesFor, isStudy, sessionId, sessionTitle, maxSessionTitle, limit, elapsed, focusTimeline, suggestedMode, trackWork, validatePrefs} from './session-model.js';
import {focusPage, analytics, focusReport, updateDial, settingsForm, timelineFields} from './focus-page.js';
import {active, createClock, validateSessions, labels, dailyFocus} from './focus.js';
import {timerPanel, clockValue, rhythm, curriculumNodes, leaves, searchTitles} from './study-view.js';
import {icon} from './icons.js';
import {KEY, sections, statuses, day, ahead, gap, nice, validDate, nextReview, getData, initial, validate, dueItems, streak, makePlan,
todayPlan, escape as e, markdown} from './engine.js';
const $ = s => document.querySelector(s);
const main = $('#main'), sheet = $('#sheet'), body = $('#sheet-body');
let data, state, route = '', menu = '', current = '', mock = null, previewNotes = false, editingBackup = null, storageBlocked = false,
noticeTimer;
const defaultFilters = () => ({query:'', group:'', status:'', difficulty:'', saved:false, source:'', revisit:false});
let filters = defaultFilters(), openGroups = new Set(), roadView = 'map', roadIndexOpen = !matchMedia('(max-width:820px)').matches;
let currentDay = day();
let selectedMode = 'pomodoro', heatMetric = 'time', heatDate = day(), requestId = 0, lastMinute = '';
let previousTimer = null, historyFilter = 'all', historyCount = 10, selectedFocusDay = day(), audio;
let persistedJournal;
const prefs = () => state.settings.focus || defaults;
function openAudio() {
  if (!prefs().sound) return;
  try {
    audio ??= new AudioContext();
    void audio.resume().catch(()=>{});
  } catch {}
}
function chime() {
  if (!prefs().sound || audio?.state !== 'running') return;
  for (const [delay,hz] of [[0,660],[.18,880]]) {
    const at=audio.currentTime+delay, tone=audio.createOscillator(), volume=audio.createGain();
    tone.frequency.value=hz; volume.gain.setValueAtTime(.0001,at);
    volume.gain.exponentialRampToValueAtTime(.13,at+.02);
    volume.gain.exponentialRampToValueAtTime(.0001,at+.45);
    tone.connect(volume).connect(audio.destination);tone.start(at);tone.stop(at+.45);
  }
}
let sessionTitleDraft = '';
function drawStudio() {
  const titleInput = main.querySelector('#session-title');
  if (titleInput) sessionTitleDraft = titleInput.value;
  const expanded = [...main.querySelectorAll('[data-history][open]')].map(el=>el.dataset.history);
  const focused = document.activeElement;
  main.innerHTML = focusPage(clock,state,selectedMode,todayPlan(data,state),data,historyFilter,historyCount,selectedFocusDay,sessionTitleDraft);
  for (const el of main.querySelectorAll('[data-history]')) el.open=expanded.includes(el.dataset.history);
  if (focused?.dataset.timer) (main.querySelector('[data-timer="'+focused.dataset.timer+'"]') || main.querySelector('[data-timer]'))?.focus({preventScroll:true});
}
function noteWork(id,key,kind,title,checked) {
  const it=data.index.get(id);
  if (it) {
    clock.heartbeat(true);
    trackWork(state,clock.forWork(),{itemId:id,key,kind,title:title||it.title},checked);
  }
}
function noteStatus(id,old,value) {
  if ((old==='Done')===(value==='Done')) return;
  const item=data.index.get(id), checked=value==='Done';
  if (checked && item.section==='dsa' && rec(id).solved!==day()) return;
  noteWork(id,'item:'+id,item.section,item.title,checked);
}
const clock = createClock(refreshTimer, message);
function refreshTimer() {
  if (!data || !state) return;
  const running = active(clock.history);
  const latest = clock.history.at(-1);
  if (!running && latest?.status === 'done' && previousTimer) {
    selectedMode = suggestedMode(clock.history,prefs());
    if (elapsed(latest)>=limit(latest)) {chime();message(labels[latest.mode]+' complete');}
  }
  previousTimer = running;
  if (route==='focus') {drawStudio();document.title='Focus · Folio';}
  const timer = $('#focus-panel');
  if (timer) timer.outerHTML = timerPanel(clock,selectedMode);
  refreshRhythm();
  showTimerShortcut();
}
function refreshRhythm() {
  const streakLabel = $('.streak');
  if (streakLabel) streakLabel.lastChild.textContent = studyStreak() + '-day streak';
  if (!$('#rhythm')) return;
  const expanded = $('#rhythm .session-log')?.open;
  const focused = document.activeElement?.dataset.calendar;
  $('#rhythm').outerHTML = heatmap();
  $('#rhythm .session-log').open = !!expanded;
  if (focused) $('#rhythm [tabindex="0"]')?.focus({preventScroll:true});
}
function showTimerShortcut() {
  const s = active(clock.history), badge = $('#clock-shortcut');
  badge.hidden = !s || route === 'focus';
  if (s) badge.textContent = (s.status==='paused'?'Paused':labels[s.mode])+' · '+clockValue(s,s.mode);
}
function tick() {
  clock.heartbeat();
  const running = active(clock.history);
  if (!running || running.status !== 'running') return;
  const face = $('#clock-value');
  if (face) updateDial(running);
  if (route==='focus') document.title=clockValue(running,selectedMode)+' · Focus · Folio';
  showTimerShortcut();
  const minute = Math.floor(Date.now()/60000);
  if (minute !== lastMinute) {lastMinute = minute;refreshRhythm();if ($('#focus-analytics')) $('#focus-analytics').outerHTML=analytics(clock,state,selectedFocusDay);}
}
setInterval(tick,1000);

const rec = id => state.records[id] || {};
const record = id => state.records[id] ??= {};
const status = id => rec(id).status || 'Not started';
const opts = (values, selected, all = '') => (all ? '<option value="">' + e(all) + '</option>':'') + values.map(s => '<option'
+ (s === selected ? ' selected':'') + '>' + e(s) + '</option>').join('');
const action = (key, label, cls = 'btn', ico = '', extra = '') => '<button type="button" class="' + cls + '" data-act="'
+ key + '" ' + extra + '>' + (ico ? icon(ico):'') + e(label) + '</button>';
const secLink = (k, label = sections[k].name) => '<a href="#' + k + '">' + icon(sections[k].icon) + e(label) + '</a>';
const tag = s => '<span class="pill ' + ( {'Done':'green', 'Learning':'blue', 'Needs revision':'clay', 'Easy':'green', 'Medium':'gold',
'Hard':'clay'}[s] || 'neutral') + '">' + e(s) + '</span>';
const tile = (ico, color, size = 20) => '<span class="tile ' + color + '">' + icon(ico, size) + '</span>';
function message(s) {
  $('#notice').textContent = s;
  $('#notice').classList.add('show');
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => $('#notice').classList.remove('show'), 3800)
}
// Merge journal edits made in other tabs since our last read. In particular,
 // independent session completions have independent keys in the work log.
function mergeEdits(base, local, remote) {
  if (JSON.stringify(local) === JSON.stringify(base)) return remote;
  if (JSON.stringify(remote) === JSON.stringify(base)) return local;
  if ([base ?? {},local,remote].every(v=>v && typeof v==='object' && !Array.isArray(v))) {
    const result={...remote};
    for (const key of new Set([...Object.keys(base || {}),...Object.keys(local)])) {
      if (Object.hasOwn(local,key)) {
        const value=mergeEdits(base?.[key],local[key],remote[key]);
        if (value===undefined) delete result[key]; else result[key]=value;
      } else delete result[key];
    }
    return result;
  }
  return local;
}
function save() {
  if (storageBlocked)return;
  try {
    const raw=localStorage.getItem(KEY);
    if (raw && persistedJournal && raw!==persistedJournal) state=mergeEdits(JSON.parse(persistedJournal),state,JSON.parse(raw));
    const next=JSON.stringify(state);
    localStorage.setItem(KEY,next);
    persistedJournal=next;
  }catch {
    message('Browser storage is unavailable. Export a backup before closing.');
    storageBlocked = true;
    header()
  }
}
function log() {
  const t = day();
  state.activity[t] = (state.activity[t] || 0) + 1
}
function visibleRoute() {
  const hash = location.hash.slice(1);
  if (/^prep(?:\/|$)/.test(hash)) return 'prep';
  if (hash==='java' || hash.startsWith('java/')) return 'java';
  return [...Object.keys(sections), 'today', 'revision', 'week', 'focus'].includes(hash) ? hash:'today'
}
function header() {
  document.querySelector('meta[name="theme-color"]').content=document.documentElement.dataset.theme==='dark'?'#000000':'#f8faff';
  const inRoad = ['backend', 'ai'].includes(route), inPractice = ['questions', 'dsa', 'prep'].includes(route);
  const nav = (key, label, ico, on, children = '') => children ? '<div class="navwrap"><button class="navlink ' + (on ? 'active':'')
  + '" data-act="menu" data-menu="' + key + '" aria-expanded="' + (menu === key) + '">' + icon(ico) + label + icon('down', 13)
  + '</button>' + (menu === key ? '<div class="dropdown">' + children + '</div>':'') + '</div>':'<a href="#' + key
  + '" class="navlink ' + (on ? 'active':'') + '" ' + (on ? 'aria-current="page"':'') + '>' + icon(ico) + label + '</a>';
  $('#header').innerHTML = '<div class="headwrap"><a class="brand" href="#today" aria-label="Folio home"><img src="./assets/mark.svg" width="34" height="34" alt="">Folio</a><nav aria-label="Main">'
  + nav('today', 'Today', 'today', route === 'today') + nav('focus','Focus','clock',route==='focus') + nav('road', 'Roadmaps', 'tree', inRoad, secLink('backend')
  + secLink('ai')) + nav('java','Learn','book',route==='java') + nav('practice', 'Practice', 'layers', inPractice, '<a href="#prep">'+icon('cards')+'Interview prep</a>' + secLink('dsa') + secLink('questions')) + nav('revision', 'Revision',
  'repeat', route === 'revision') + '</nav><div class="headright"><button class="round" data-act="theme" aria-label="Switch to '
  + (document.documentElement.dataset.theme === 'dark' ? 'light':'dark') + ' mode">' + icon(document.documentElement.dataset.theme === 'dark' ? 'sun':'moon',
  19) + '</button><span class="vline"></span><button class="avatar" data-act="settings" title="Journal settings" aria-label="Journal settings">⋯</button></div></div>'
  + (storageBlocked ? '<div class="storage-warning">Saving is paused. Export your journal in Settings to keep this session.</div>':'');
  $('#footer').innerHTML = '<div class="foot"><span>' + icon('book', 16) + ' Folio <i> / </i> Study journal</span>'
  + action('settings', 'Journal settings', 'text-btn', 'settings') + '</div>';
}
function top(k, title, desc, side = '') {
  return '<div class="page-intro"><div><div class="eyebrow">' + k + '</div><h1>' + title + '</h1><p>' + e(desc) + '</p></div>'
  + side + '</div>';
}
function focusCopy(item) {
  if (item.id === '2.2')return ['SQL joins & aggregation', 'Practice join conditions, grouping, and HAVING from memory.'];
  return [item.title, item.checklist?.[0] || item.firstSkill || 'Work through the topic, then test your recall.'];
}
function planRows(plan, date, interactive = true) {
  return '<div class="planrows">' + plan.map(b => {
    const it = data.index.get(b.id), s = sections[it.section], done = (state.checks[date] || []).includes(b.kind);
    const labels = {study:'Focused study', practice:'Problem solving', recall:'Interview recall'};
    const title = b.kind === 'study' ? focusCopy(it)[0]:b.kind === 'recall' ? 'Interview recall':it.title;
    const detail = b.kind === 'study' ? s.name:b.kind === 'recall' ? it.group:s.short + ' · ' + it.group;
    const color = b.kind === 'practice' ? s.color:( {study:'green', recall:'blue'}[b.kind]);
    return '<div class="planrow ' + (done ? 'finished':'') + '">' + tile( {study:'book', practice:s.icon, recall:'cards'}[b.kind], color)
    + '<button class="rowtext" data-act="' + (b.kind === 'recall' ? 'planned-mock':'item') + '" data-id="' + e(b.id)
    + '"><strong>' + e(title) + '</strong><small>' + e(detail) + '</small></button><span class="duration">' + icon('clock', 14)
    + b.minutes + ' min</span>' + (interactive ? '<button class="taskcheck ' + (done ? 'checked':'') + '" data-act="plan-check" data-kind="'
    + b.kind + '" aria-label="' + (done ? 'Uncheck ':'Complete ') + e(labels[b.kind]) + '" aria-pressed="' + done + '">'
    + (done ? icon('check', 14):'') + '</button>':'') + '</div>';
  }).join('') + '</div>';
}
function totals(k) {
  const a = data.sets[k];
  return [a.filter(x => status(x.id) === 'Done').length, a.length]
}
function progressBox() {
  return '<section class="panel progressbox"><div class="panel-head"><h2>Your progress</h2>' + icon('chart', 20) + '</div>'
  + Object.entries(sections).map(([k, s]) => {
    const [n, t] = totals(k), p = Math.round(100*n/t);
    return '<a class="prog" href="#' + k + '"><span class="prog-info"><span class="ink-' + s.color + '">' + icon(s.icon, 17)
    + '</span>' + s.name + '<small>' + p + '%</small></span><span class="track"><span class="fill ' + s.color + '" style="width:'
    + p + '%"></span></span></a>'
  }).join('') + '</section>';
}
function queueRow(it) {
  const s = sections[it.section], r = rec(it.id);
  return '<button class="qrow" data-act="item" data-id="' + e(it.id) + '">' + tile(s.icon, s.color, 17) + '<span><strong>'
  + e(it.title) + '</strong><small>' + e(s.short + ' · ' + it.group) + '</small></span><span class="qdate">' + (r.due < day() ? 'Overdue':'Due today')
  + '</span>' + icon('right', 14) + '</button>';
}
function heatmap() {
  return rhythm(clock.history, state.activity, state.settings.minutes, heatMetric, heatDate, state.focusWork);
}
function studyStreak() {
  const first = clock.history[0]?.spans[0][0];
  if (!first) return streak(state);
  const logged = dailyFocus(clock.history,new Date(first),new Date());
  return streak({activity:{...state.activity,...logged}});
}
function home() {
  const t = day(), p = todayPlan(data, state, t), it = data.index.get(p[0].id), [title, desc] = focusCopy(it), due = dueItems(data, state),
  count = studyStreak(), done = (state.checks[t] || []).length;
  const hero = '<section class="focus-card"><img class="landscape" src="./assets/woodland.webp" srcset="./assets/woodland-mobile.webp 432w, ./assets/woodland.webp 984w" sizes="(max-width:720px) 46vw, (max-width:1200px) 50vw, 620px" alt="" width="1400" height="933" fetchpriority="high"><div class="focus-content"><div class="eyebrow focus-label">'
  + icon('target', 15) + ' Current focus</div><h2>' + e(title) + '</h2><p>' + e(desc) + '</p><div class="focus-actions">'
  + action('item', 'Continue studying', 'btn primary', 'book', 'data-id="' + e(it.id) + '"') + '<span class="focus-meta">'
  + icon('tree', 15) + ' Backend · ' + e(it.id) + '</span></div></div></section>';
  return top(icon('today', 15) + ' ' + e(nice(t, {weekday:'long', month:'long', day:'numeric', year:'numeric'})), 'Today’s <em>desk.</em>',
  'Your personal study plan for backend engineering and interview prep.', '<span class="streak">' + icon('flame', 18)
  + count + '-day streak</span>') + hero +
  '<div class="home-grid"><div class="col"><section class="panel"><div class="panel-head"><h2>Today’s plan</h2><a class="quiet" href="#week">'
  + icon('today', 15) + ' Weekly plan</a></div><div class="plan-summary"><span>' + icon('clock', 15) + state.settings.minutes
  + ' minutes</span><i></i><span>' + done + ' of ' + p.length + ' complete</span></div>' + planRows(p, t) + '</section>' + timerPanel(clock,selectedMode) + '<section class="panel"><div class="panel-head"><h2>Revision queue <b class="count">'
  + due.length + '</b></h2><a class="quiet" href="#revision">View all</a></div>' + (due.length ? due.slice(0, 3).map(queueRow).join(''):'<p class="empty">You’re caught up. Your next scheduled reviews will appear here.</p>')
  + '</section></div><div class="col">' + progressBox() + heatmap() + '</div></div>';
}
function filterBar(k) {
  const groups = [...new Set(data.sets[k].map(x => x.group))];
  return '<div class="filters"><label class="search">' + icon('search', 17) + '<input id="search" autocomplete="off" type="search" placeholder="Search '
  + (k === 'dsa' ? 'problems':k === 'questions' ? 'questions':'topics') + '…" aria-label="Search items" value="' + e(filters.query)
  + '"></label><select id="group" aria-label="Filter by group">' + opts(groups, filters.group, 'All ' + (k === 'dsa' ? 'patterns':k === 'questions' ? 'domains':'branches'))
  + '</select><select id="status" aria-label="Filter by status">' + opts(statuses, filters.status, 'All statuses')
  + '</select>' + (['questions', 'dsa'].includes(k) ? '<select id="difficulty" aria-label="Filter by difficulty">'
  + opts(['Easy', 'Medium', 'Hard'], filters.difficulty, 'All levels') + '</select>':'') + '<button class="round filter-save '
  + (filters.saved ? 'selected':'') + '" data-act="saved" aria-pressed="' + filters.saved + '" title="Show bookmarks" aria-label="Show bookmarks">'
  + icon('bookmark', 17) + '</button>' + (k === 'dsa' ? '<button type="button" class="round filter-revisit '+(filters.revisit?'selected':'')+'" data-act="dsa-revisit" aria-pressed="'+filters.revisit+'" title="Show flagged problems" aria-label="Show flagged problems">'+icon('flag',17)+'</button>' : '') + '</div>';
}
const titleCache = new WeakMap();
function nestedTitles(item) {
  if (!titleCache.has(item)) titleCache.set(item, searchTitles(item.children));
  return titleCache.get(item);
}
const match = item => (!filters.query || [item.title, item.id, item.group, ...(item.tags || []), ...(item.children ? nestedTitles(item) : [])].join(' ').toLowerCase().includes(filters.query.trim().toLowerCase()))
&& (!filters.group || item.group === filters.group) && (!filters.status || status(item.id) === filters.status) && (!filters.difficulty
|| item.difficulty === filters.difficulty) && (!filters.saved || rec(item.id).bookmark) && (!filters.source || item.sources?.includes(filters.source))
&& (!filters.revisit || rec(item.id).revisit || status(item.id)==='Needs revision');
function skillSummary(item) {
  if (!item.children) return '';
  const skills = item.children.flatMap(leaves);
  const matched = filters.query.trim() && nestedTitles(item).find(t => t.toLowerCase().includes(filters.query.trim().toLowerCase()));
  const checked = new Set(rec(item.id).skills || []);
  return '<small class="tree-summary">' + (matched ? e(matched)+' · ' : '') +
    skills.filter(n=>checked.has(n.id)).length + ' / ' + skills.length + ' skills</small>';
}
const isRoad = section => section==='backend'||section==='ai';
const autoOpenGroups = () => Object.entries(filters).some(([key,value])=>key!=='source'&&Boolean(value));
function catalogueRows() {
  const k = route, all = data.sets[k], items = all.filter(match), filtering = autoOpenGroups();
  if (isRoad(k)) return roadResults(items,all,status,skillSummary,id=>rec(id).bookmark,openGroups,filtering,roadView,roadIndexOpen);
  if (k==='dsa') return dsaResults(items,all,status,rec,openGroups,filtering);
  if (!items.length) return '<p class="empty">No matches. Try another filter.</p>';
  const groups = new Map();
  for (const item of items) {
    if (!groups.has(item.group)) groups.set(item.group, []);
    groups.get(item.group).push(item);
  }
  return '<div class="results-count" role="status">' + items.length + ' questions</div><div class="collection">'
    + [...groups].map(([group,list])=>{
      const open = openGroups.has(group)||filtering;
      const rows = list.map(it=>'<button class="itemrow" data-act="item" data-id="'+e(it.id)+'"><span class="item-main">'+e(it.title)
        +(rec(it.id).bookmark?' '+icon('bookmark',13):'')+'</span><span class="rowbadges">'+tag(it.difficulty)+tag(status(it.id))
        +(rec(it.id).revisit?icon('flag',14):'')+icon('right',14)+'</span></button>').join('');
      return '<details class="branch" data-group="'+e(group)+'" '+(open?'open':'')+'><summary><strong>'+e(group)+'</strong><small>'
        +list.filter(it=>status(it.id)==='Done').length+' / '+list.length+'</small>'+icon('down',17)+'</summary><div class="branchitems">'+rows+'</div></details>';
    }).join('')+'</div>';
}
function catalogue() {
  const k = route, s = sections[k], all = data.sets[k], [n, t] = totals(k), titles = {
    backend:'Backend <em>roadmap.</em>', ai:'AI <em>fundamentals.</em>', dsa:'DSA <em>tracker.</em>', questions:'Interview <em>bank.</em>'
  };
  const descriptions = {
    backend:'Follow a Java-first path from SQL and HTTP to shipping a reliable service.',
    ai:'Work from ML fundamentals through retrieval, evaluation and production model serving.',
    dsa:'Work through interview problems by pattern, or follow a practice sheet.',
    questions:'Practice an answer aloud, then compare your reasoning and rate your recall.'
  };
  const intro = top(icon(s.icon,15)+' '+(isRoad(k)?'Roadmaps':'Practice'),titles[k],descriptions[k],
    k==='questions'?action('random','Mock interview','btn primary','shuffle')
    :k==='ai'?action('ai-mock','AI flashcards','btn secondary','cards'):'');
  const overview = isRoad(k) ? roadOverview(all,k,status,roadView)
    : k==='dsa' ? dsaOverview(all,status,filters.source)+dsaSources(all,filters.source)
    : '<div class="collection-info"><span>'+icon('chart',16)+n+' of '+t+' complete</span></div>';
  const sources = k==='dsa' ? '<details class="source-reference"><summary>About these sheets</summary><p>Includes all 75 Blind 75 problems, all 150 NeetCode problems and the unique problems on Striver’s 180 sheet. The A2Z and Babbar filters cover selected problems. One problem can appear on several sheets.</p><div>'
    +Object.values(problemSources).map(source=>'<a href="'+e(source.url)+'" target="_blank" rel="noopener noreferrer">'+e(source.name)+' '+icon('external',13)+'</a>').join('')+'</div></details>' : '';
  const changelog = k==='backend' ? '<div class="road-changelog">'+action('changes','Roadmap changelog','text-btn','book')+'</div>' : '';
  return '<div class="catalogue-page catalogue-'+k+'">'+intro+overview+filterBar(k)+'<div id="results">'+catalogueRows()+'</div>'+sources+changelog+'</div>';
}
function revision() {
  const due = dueItems(data, state), later = data.items.filter(i => rec(i.id).due > day()).sort((a, b) => rec(a.id).due.localeCompare(rec(b.id).due)),
  book = data.items.filter(i => rec(i.id).bookmark), flags = data.items.filter(i => rec(i.id).revisit || status(i.id) === 'Needs revision');
  const savedSolutions = data.sets.dsa.filter(i => rec(i.id).notes?.trim() || rec(i.id).code?.trim());
  const bucket = (title, list) => '<details class="branch"><summary><strong>' + title + '</strong><small>' + list.length
  + '</small>' + icon('down', 16) + '</summary><div class="branchitems">' + (list.length ? list.map(i => '<button class="itemrow" data-act="item" data-id="'
  + e(i.id) + '"><span>' + e(i.title) + '</span><small>' + e(rec(i.id).due ? nice(rec(i.id).due):sections[i.section].short)
  + '</small></button>').join(''):'<p class="empty">No items here yet.</p>') + '</div></details>';
  return top(icon('repeat', 15) + ' Review', 'Revision <em>queue.</em>', 'Rate your recall to schedule the next review. Overdue items come first.',
  due.length ? action('review-due', 'Start review', 'btn primary', 'cards'):'') + '<div class="home-grid"><div class="col"><section class="panel"><div class="panel-head"><h2>Due today</h2><span class="count">'
  + due.length + '</span></div>' + (due.length ? due.map(queueRow).join(''):'<p class="empty">You’re caught up. Open a topic or question to schedule another review.</p>')
  + '</section>' + bucket('Upcoming reviews', later) + bucket('Flagged for revision', flags) + bucket('Bookmarks', book) + bucket('Saved DSA notes & code', savedSolutions)
  + '</div><div class="col">' + heatmap() + progressBox() + '</div></div>';
}
function week() {
  const t = day(), n = gap(t, state.settings.target), days = n > 0 ? Math.min(7, n):7;
  return top(icon('today', 15) + ' Planner', 'Weekly <em>plan.</em>', 'Study time is split between a focused topic, independent practice, and cumulative recall.',
  action('settings', 'Edit schedule', 'btn secondary', 'settings')) +
  '<div class="collection-info"><span>' + icon('clock', 16) + state.settings.minutes + ' minutes per day</span><span>'
  + icon('target', 16) + 'Practice target · ' + nice(state.settings.target, {month:'long', day:'numeric', year:'numeric'})
  + '</span></div>' +
  Array.from( {length:days}, (_, i) => {
    const d = ahead(t, i), p = i === 0 ? todayPlan(data, state):makePlan(data, state, d, t);
    return '<section class="week-day panel"><div class="panel-head"><h2>' + e(nice(d, {weekday:'long'})) + '</h2><span class="muted">'
    + nice(d) + '</span></div>' + planRows(p, d, i === 0) + '</section>'
  }).join('');
}
function paint() {
  header();
  const prev = route;
  showTimerShortcut();
  if (sections[route] && !data.ready.has(route)) { main.innerHTML = '<p class="loading">Opening '+e(sections[route].name)+'…</p>'; return; }
  if (route==='prep') {
    main.innerHTML=renderPrep(prepPath(),state.records);
    document.title='Interview prep · Folio';
    return;
  }
  if (route==='java') {
    main.innerHTML=javaCourse(location.hash.slice(6),state.records);
    const contents=main.querySelector('.java-sidebar');
    if (contents && matchMedia('(max-width: 760px)').matches) contents.open=false;
    document.title='Core Java · Folio';
    return;
  }
  if (route==='focus') drawStudio();
  else main.innerHTML = route === 'today' ? home():route === 'revision' ? revision():route === 'week' ? week():catalogue();
  document.title = (sections[prev]?.name || ( {today:'Today', focus:'Focus', revision:'Revision', week:'Weekly plan'}[prev])) + ' · Folio';
}
function navigate() {
  requestId++;
  route = visibleRoute();
  menu = '';
  mock = null;
  current = '';
  if (sheet.open)sheet.close();
  filters = defaultFilters();
  const items = data.sets[route];
  openGroups = new Set(items?.length ? [items[0].group] : []);
  if (isRoad(route)) {
    const next = nextRoadTopic(items,status);
    if (next) openGroups.add(next.group);
  }
  paint();
  window.scrollTo(0, 0);
  if (route==='prep') {
    const hash=location.hash;
    loadPrepSubject(prepPath(hash).subject).then(()=>{
      if (location.hash===hash && main.querySelector('.loading')) paint();
    }).catch(()=>{
      if (location.hash===hash) main.innerHTML='<p class="empty">Could not load this subject.</p>'+action('retry-page','Retry','btn primary');
    });
  }
  const requested = route;
  if (sections[requested] && !data.ready.has(requested)) {
    data.ensure(requested).then(() => { if (route === requested) paint(); }).catch(err => {
      if (route === requested) main.innerHTML = '<p>'+e(err.message)+'</p>'+action('retry-page','Retry','btn primary');
    });
  }
}
function show(html) {
  const previous = sheet.open ? document.activeElement:null;
  const previousAction = previous?.dataset?.act;
  const previousId = previous?.id;
  body.innerHTML = '<div class="sheetbar"><span class="sheet-brand">' + icon('book', 16) + ' Folio</span><button class="round" data-act="close" aria-label="Close dialog">'
  + icon('close', 19) + '</button></div>' + html;
  sheet.setAttribute('aria-labelledby', 'dialog-title');
  if (!sheet.open) {
    sheet.showModal();
    sheet.scrollTop = 0
  }else if (previousId && document.getElementById(previousId)) {
    document.getElementById(previousId).focus( {preventScroll:true})
  }else if (previousAction) {
    const candidates = [...body.querySelectorAll('[data-act]')];
    const corresponding = candidates.find(b => b.dataset.act === previousAction && b.dataset.value === previous.dataset.value);
    (corresponding || body.querySelector('.rating-buttons button,[data-act=next-card],[data-act=reveal]') || body.querySelector('button')).focus( {preventScroll:true})
  }
}
function resourceLinks(it) {
  return '<div class="resources">' + (it.resources || []).map(r => '<a href="' + e(r.url) + '" rel="noopener noreferrer" target="_blank">'
  + icon('book', 15) + e(r.title) + icon('external', 13) + '</a>').join('') + '</div>';
}
function ratings(id) {
  const r = rec(id);
  return '<div class="rating-buttons">' + ['Hard', 'Medium', 'Easy'].map(v => action('rate', v + ' · ' + nextReview(r, v).interval
  + 'd', 'rate ' + ( {Hard:'clay', Medium:'gold', Easy:'green'}[v]), '', 'data-value="' + v + '" data-id="' + e(id)
  + '"')).join('') + '</div>';
}
function itemDetail(id, keep = false) {
  const it = data.index.get(id);
  if (!it)return;
  current = id;
  mock = null;
  const r = rec(id), s = sections[it.section];
  if (!keep)previewNotes = false;
  const mark = action('bookmark', r.bookmark ? 'Bookmarked':'Bookmark', 'btn small ' + (r.bookmark ? 'selected':'secondary'), 'bookmark',
  'aria-pressed="' + !!r.bookmark + '"');
  const title = '<div class="eyebrow">' + icon(s.icon, 15) + e(s.name) + (it.section === 'backend' ? ' · ' + e(id):'')
  + '</div><h2 id="dialog-title">' + e(it.title) + '</h2><div class="chips">' + tag(it.difficulty) + '<span class="subtle">'
  + e(it.group) + '</span></div>';
  const expanded = new Set(keep ? [...body.querySelectorAll('[data-skill-branch][open]')].map(el=>el.dataset.skillBranch) : []);
  const skills = it.children ? '<section class="detail-section"><div class="panel-head"><h3>Skill tree</h3><div class="skill-controls">'
    +action('skills-expand','Expand all','text-btn')+action('skills-collapse','Collapse all','text-btn')+'</div></div><div class="skill-tree">'
    +curriculumNodes(it.children,new Set(r.skills||[]),filters.query,expanded)+'</div></section>' : '';
  const checklist = it.checklist ? '<section class="detail-section"><h3>Topic exit check</h3><div class="checklist">'
  + it.checklist.map((v, i) => '<label><input type="checkbox" data-tick="' + i + '" ' + ((r.ticks || []).includes(i) ? 'checked':'')
  + '><span>' + e(v) + '</span></label>').join('') + '</div><h3>Resources</h3>' + resourceLinks(it) + '</section>':'';
  const memberships=(it.sources||[]).map(key=>'<span>'+e(problemSources[key].name)+'</span>').join('');
  const problem = it.url ? '<section class="detail-section">'+(memberships?'<div class="tags practice-detail-sheets">'+memberships+'</div>':'')+'<a class="btn primary" href="' + e(it.url) + '" target="_blank" rel="noopener noreferrer">'
  + icon('code', 17) + 'Open problem ' + icon('external', 14) + '</a><label class="solved-label">Solved date<input type="date" id="solved" value="'
  + e(r.solved || '') + '" max="' + day() + '"></label></section>':'';
  const answer = it.answer ? '<section class="detail-section"><h3>Short answer</h3><p class="answer">' + e(it.answer)
  + '</p><details class="deeper"><summary>Go deeper ' + icon('down', 15) + '</summary><p>' + e(it.deeper) + '</p></details><div class="tags">'
  + it.tags.map(v => '<span>' + e(v) + '</span>').join('') + '</div></section>':'';
  const notes = '<section class="detail-section"><div class="panel-head"><h3>My notes</h3>' + action('notes-mode', previewNotes ? 'Edit notes':'Preview',
  'quiet') + '</div>' + (previewNotes ? '<div class="markdown">' + (markdown(r.notes) || '<p class="muted">No notes yet.</p>')
  + '</div>':'<textarea id="notes" aria-label="My notes in Markdown" placeholder="Write an explanation, a query, or a reminder…">'
  + e(r.notes || '') + '</textarea><small class="muted">Markdown supported · Use triple backticks for code · Saved as you type</small>') + '</section>';
  const code = it.section==='dsa' ? '<section class="detail-section"><h3><label for="problem-code">My code</label></h3><textarea class="problem-code" id="problem-code" spellcheck="false" autocapitalize="off" placeholder="Paste your solution here…">'+e(r.code||'')+'</textarea><small class="muted">Saved as you type</small>'+'<details class="deeper" id="problem-code-preview"><summary>Preview saved code</summary><div></div></details>'+'</section>' : '';
  const live=clock.forWork();
  const context=live?.status==='running' && isStudy(live.mode) ? '<p class="session-context">'+icon('clock',15)+'Recording work in '+e(labels[live.mode])+'</p>' : '';
  show(title + context + '<div class="detail-controls"><label>Progress <select id="item-status">' + opts(statuses, status(id))
  + '</select></label>' + mark + '</div>' + skills + checklist + problem + answer + '<section class="detail-section"><div class="panel-head"><h3>Recall rating</h3><small>'
  + (r.due ? 'Next · ' + nice(r.due):'Schedule a review') + '</small></div>' + ratings(id) + '<label class="flagline"><input id="revisit" type="checkbox" '
  + (r.revisit ? 'checked':'') + '>Flag for revision</label></section>' + notes + code);
}
function startMock(items) {
  const unique = [...new Set(items.map(i => i?.id).filter(Boolean))];
  if (!unique.length) {
    message('No questions match your filters.');
    return
  }
  current = '';
  mock = {ids:unique, index:0, revealed:false, rated:false};
  drawMock();
}
function shuffled(a) {
  const list = [...a];
  for (let i = list.length-1;i > 0;i--) {
    const j = Math.floor(Math.random()*(i + 1));
    [list[i], list[j]] = [list[j], list[i]]
  }
  return list
}
function drawMock() {
  const m = mock;
  if (m.index >= m.ids.length) {
    show('<div class="eyebrow">' + icon('check', 15) + ' Session complete</div><h2 id="dialog-title">Recall complete.</h2><p>You reviewed '
    + m.ids.length + ' ' + (m.ids.length === 1 ? 'item':'items') + '. Your next reviews are scheduled.</p>' + action('close', 'Back to journal',
    'btn primary'));
    return
  }
  const it = data.index.get(m.ids[m.index]), r = rec(it.id);
  const answer = it.answer ? '<h3>Short answer</h3><p class="answer">' + e(it.answer) + '</p><details class="deeper"><summary>Go deeper '
  + icon('down', 15) + '</summary><p>' + e(it.deeper) + '</p></details>':it.checklist ? '<h3>What to recall</h3><ul class="recall-list">'
  + it.checklist.map(v => '<li>' + e(v) + '</li>').join('') + '</ul>':'<h3>Check your approach</h3><p>Explain your algorithm, its complexity, and an edge case. Compare it with your saved notes.</p><div class="markdown">'
  + (markdown(r.notes) || '<p>No saved notes yet.</p>') + '</div>' + (r.code ? '<details class="deeper"><summary>Show my saved code</summary>'+codeBlock(r.code)+'</details>' : '') + '<a class="quiet" rel="noopener noreferrer" target="_blank" href="'
  + e(it.url) + '">Open problem ' + icon('external', 14) + '</a>';
  show('<div class="eyebrow">' + icon('cards', 15) + ' Recall practice · ' + (m.index + 1) + ' / ' + m.ids.length
  + '</div><h2 id="dialog-title">' + e(it.title) + '</h2><div class="chips">' + tag(it.difficulty) + '<span class="subtle">'
  + e(it.group) + '</span></div>' + (m.revealed ? '<div class="detail-section">' + answer + '</div><div class="detail-section">'
  + (m.rated ? '<p class="muted">Next review · ' + nice(r.due) + '</p>' + action('next-card', m.index + 1 === m.ids.length ? 'Finish session':'Next item',
  'btn primary'): '<h3>How was your recall?</h3>' + ratings(it.id)) + '</div>':'<p class="mock-prompt">Answer aloud before checking your recall.</p>'
  + action('reveal', it.section === 'questions' ? 'Reveal answer':'Reveal checklist', 'btn primary', 'cards')));
}
function settings() {
  current = '';
  mock = null;
  show('<div class="eyebrow">' + icon('settings', 15) + ' Preferences</div><h2 id="dialog-title">Journal settings.</h2><form id="settings-form"><div class="form-grid"><label>Daily study minutes<input type="number" min="15" max="720" required id="minutes" value="'
  + state.settings.minutes + '"></label><label>Practice target<input type="date" required id="target-date" value="'
  + state.settings.target + '"></label></div><p class="hint">Choose a target date to set the pace of your practice plan.</p>'
  + action('apply-settings', 'Save schedule', 'btn primary') + '</form><div class="detail-section"><h3>Progress backup</h3><p>Progress belongs to this browser and address. Export a copy to move devices or recover your journal.</p><div class="button-line">'
  + action('export', 'Export JSON', 'btn secondary', 'folder') + '<label class="btn secondary import">Import JSON<input type="file" id="import" accept="application/json,.json"></label></div><div id="import-prompt"></div></div><p class="hint" id="offline-status">Checking offline availability…</p><div class="detail-section"><h3>Study plan sources</h3><p>The practice plan draws from the roadmaps, tracker and interview bank. Revision items come from your own activity.</p>'
  + action('changes', 'Read roadmap changelog', 'quiet') + '</div>');
  const setOffline = text => {
    const label = $('#offline-status');
    if (label)label.textContent = text
  };
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.getRegistration().then(reg => {
      if (reg?.active)setOffline('Available offline on this device.');
      else {
        setOffline('Open once online to prepare offline access.');
        navigator.serviceWorker.ready.then(() => setOffline('Available offline on this device.'))
      }
    }).catch (() => setOffline('Offline storage unavailable in this browser.'));
  }else setOffline('Offline storage unavailable in this browser.');
}
function changes() {
  current = '';
  mock = null;
  show('<div class="eyebrow">'+icon('tree',15)+' Curriculum</div><h2 id="dialog-title">Roadmap changelog.</h2>'
    +'<ul class="change-list"><li><strong>Connected the main path.</strong> Start with web fundamentals and SQL, continue through Java and Spring Boot, then work through API design, security, messaging and operations.</li>'
    +'<li><strong>Added production topics.</strong> Database migrations, cache invalidation, Spring transactions, Testcontainers, API evolution, the transactional outbox and service objectives now have separate checklists.</li>'
    +'<li><strong>Expanded the AI path.</strong> Cover Python data workflows, model validation, hybrid retrieval, tool calling, evaluation gates and production AI endpoints before the capstones.</li>'
    +'<li><strong>Separated extensions.</strong> Full-stack and data engineering have branches of their own. Each topic retains its ID, notes and saved progress.</li></ul>');
}
function setStatus(id, value, openDetails = true) {
  const r = record(id), old=status(id);
  r.status = value;
  if (value === 'Learning' || value === 'Not started') {
    r.revisit = false
  }
  if (value === 'Not started') {
    delete r.due;
    delete r.interval;
    delete r.rating;
    delete r.lastRated;
    delete r.solved;
    r.review = false
  }
  if (value === 'Needs revision') {
    r.revisit = true;
    r.review = true;
    r.due = day()
  }
  if (value === 'Done') {
    r.revisit = false;
    if (data.index.get(id).section === 'dsa')r.solved ??= day();
    if (!r.due || r.due <= day())Object.assign(r, nextReview(r, 'Medium'));
  }
  noteStatus(id,old,value);
  log();
  save();
  paint();
  if (openDetails) itemDetail(id, true);
}
function rate(id, value) {
  const r = record(id), old=status(id);
  Object.assign(r, nextReview(r, value));
  if (data.index.get(id).section === 'questions') {
    r.status = value === 'Easy' ? 'Done':value === 'Hard' ? 'Needs revision':'Learning'
  }
  if (value === 'Hard') {
    r.revisit = true
  }else {
    r.revisit = false;
    if (r.status === 'Needs revision')r.status = 'Learning'
  }
  noteStatus(id,old,status(id));
  const s=clock.forWork();
  const credited=s && entriesFor(state,s).some(entry=>entry.key==='item:'+id);
  noteWork(id,'review:'+id,'review',data.index.get(id).title,!credited);
  log();
  save();
  paint();
  if (mock) {
    mock.rated = true;
    drawMock()
  }else itemDetail(id, true);
  message('Next review · ' + nice(r.due));
}
function exportData() {
  const a = document.createElement('a'), url = URL.createObjectURL(new Blob([JSON.stringify({...state, focusSessions:clock.snapshot()}, null, 2)], {type:'application/json'}));
  a.href = url;
  a.download = 'folio-progress-' + day() + '.json';
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function applySettings() {
  const form = $('#settings-form');
  if (!form.reportValidity())return;
  const target = $('#target-date').value, minutes = Number($('#minutes').value);
  if (!validDate(target) || !Number.isInteger(minutes) || minutes < 15 || minutes > 720)return;
  if (state.settings.minutes !== minutes || state.settings.target !== target) {
    const t = day(), old = todayPlan(data, state, t);
    state.settings = {...state.settings, target, minutes};
    delete state.plans[t];
    const updated = todayPlan(data, state, t);
    state.checks[t] = (state.checks[t] || []).filter(k => old.some(b => b.kind === k && updated.some(n => n.kind === k
    && n.id === b.id)));
    save();
    paint()
  }
  sheet.close();
  message('Schedule saved');
}
async function routeAction(el) {
  const a = el.dataset.act, id = el.dataset.id;
  const ticket = ++requestId;
  const needed = a === 'item' ? [data.index.get(id)?.section] :
    a === 'planned-mock' || a === 'ai-mock' ? ['questions'] :
    a === 'review-due' ? [...new Set(dueItems(data,state).map(i=>i.section))] : [];
  if (needed.some(k => !data.ready.has(k))) {
    try { await Promise.all(needed.map(data.ensure)); } catch (err) { message(err.message); return; }
    if (ticket !== requestId) return;
  }
  if (a === 'retry-page') { navigate(); return; }
  if (a === 'menu') {
    menu = menu === el.dataset.menu ? '':el.dataset.menu;
    header();
    $('#header [data-menu="' + el.dataset.menu + '"]')?.focus();
    return
  }
  if (menu) {
    menu = '';
    header()
  }
  switch (a) {
    case 'prep-mode':
      prepFilter(prepPath().subject,'kind',el.dataset.value);
      paint();
      main.querySelector('[data-act="prep-mode"][aria-pressed="true"]')?.focus();
      break;
    case 'prep-more': {
      const subject=prepPath().subject;
      const previousCount=main.querySelectorAll('.prep-list li').length;
      prepMore(subject);
      $('#prep-results').innerHTML=prepResults(subject,state.records);
      main.querySelectorAll('.prep-list a')[previousCount]?.focus();
      break;
    }
    case 'prep-reviewed': {
      const done=prepReview(prepPath().subject,id,state.records);
      if (done===undefined) break;
      save();
      el.setAttribute('aria-pressed',String(done));
      el.textContent=done?'Reviewed':'Mark reviewed';
      break;
    }
    case 'java-done': {
      if (!javaLesson(id)) break;
      const key='java-'+id, done=state.records[key]?.status==='Done';
      state.records[key]={status:done?'Not started':'Done'};
      if (!done) log();
      save();
      el.setAttribute('aria-pressed',String(!done));
      el.textContent=done?'Mark complete':'Completed';
      const summary=main.querySelector('.java-sidebar summary');
      if (summary) {
        const refreshed=new DOMParser().parseFromString(javaCourse(id,state.records),'text/html').querySelector('.java-sidebar');
        summary.parentElement.innerHTML=refreshed.innerHTML;
      }
      break;
    }
    case 'java-copy': {
      const lesson=javaLesson(id);
      if (!lesson) break;
      try { await navigator.clipboard.writeText(exampleSource(lesson[3],lesson[7])); message('Main.java copied'); }
      catch { message('Clipboard unavailable. Select and copy the example text.'); }
      break;
    }
    case 'theme': {
      const v = document.documentElement.dataset.theme === 'dark' ? 'light':'dark';
      document.documentElement.dataset.theme = v;
      state.settings.theme = v;
      save();
      try {
        localStorage.setItem('folio-theme', v)
      }catch {
      }
      header();
      $('#header [data-act="theme"]')?.focus();
      break
    }
    case 'focus-report': {
      const range=el.dataset.range==='30'?30:7;
      show(focusReport(clock,state,range));
      body.querySelector('[data-range="'+range+'"]').focus();
      break;
    }
    case 'cycle-reset':
      if (!active(clock.history)) {
        state.settings.focus={...prefs(),cycleId:crypto.randomUUID()};
        selectedMode='pomodoro';
        save();paint();main.querySelector('[data-timer="start"]')?.focus();
      }
      break;
    case 'timer-settings':show(settingsForm(prefs()));break;
    case 'settings':settings();
    break;
    case 'changes':changes();
    break;
    case 'item':itemDetail(id);
    break;
    case 'close':sheet.close();
    break;
    case 'apply-settings':applySettings();
    break;
    case 'export':exportData();
    break;
    case 'import-confirm':if (editingBackup) {
      const {focusSessions, ...journal} = editingBackup;
      const applyJournal = () => {
        if (!focusSessions && !journal.focusWork && state.focusWork) journal.focusWork=state.focusWork;
        const raw=JSON.stringify(journal);
        localStorage.setItem(KEY, raw);
        persistedJournal=raw;
        state = journal;
        storageBlocked = false;
        if (state.settings.theme) {
          document.documentElement.dataset.theme = state.settings.theme;
          try { localStorage.setItem('folio-theme', state.settings.theme); } catch {}
        }
        previousTimer=null;selectedMode=suggestedMode(focusSessions||clock.history,prefs());
        editingBackup = null; sheet.close(); navigate(); message('Progress imported');
      };
      if (focusSessions) void clock.control('import',focusSessions,applyJournal);
      else try { applyJournal(); } catch { message('Import could not be saved.'); }

    }
    break;
    case 'road-view':
      roadView=el.dataset.view;
      paint();
      main.querySelector('[data-view="'+roadView+'"]')?.focus({preventScroll:true});
      break;
    case 'road-jump': {
      const stage = [...main.querySelectorAll('.road-stage')].find(node=>node.dataset.group===el.dataset.groupName);
      if (stage) {
        stage.open=true;
        openGroups.add(stage.dataset.group);
        stage.querySelector('summary').focus({preventScroll:true});
        stage.scrollIntoView({block:'start'});
      }
      break;
    }
    case 'skills-expand':
    case 'skills-collapse':
      for (const branch of body.querySelectorAll('[data-skill-branch]')) branch.open=el.dataset.act==='skills-expand';
      break;
    case 'dsa-source':
      filters.source=el.dataset.source;
      paint();
      main.querySelector('[data-source="'+filters.source+'"]')?.focus({preventScroll:true});
      break;
    case 'dsa-revisit':
      filters.revisit=!filters.revisit;
      paint();
      $('.filter-revisit')?.focus({preventScroll:true});
      break;
    case 'saved':filters.saved = !filters.saved;
    paint();
    $('.filter-save')?.focus();
    break;
    case 'bookmark':record(current).bookmark = !rec(current).bookmark;
    save();
    paint();
    itemDetail(current, true);
    break;
    case 'notes-mode':previewNotes = !previewNotes;
    itemDetail(current, true);
    break;
    case 'rate':rate(id, el.dataset.value);
    break;
    case 'plan-check': {
      const k = el.dataset.kind, t = day(), v = state.checks[t] ??= [];
      if (v.includes(k)) {
        state.checks[t] = v.filter(x => x !== k)
      }else {
        v.push(k);
        log()
      }
      const block=todayPlan(data,state,t).find(b=>b.kind===k);
      if (block) noteWork(block.id,'block:'+t+':'+k,'block',data.index.get(block.id).title,state.checks[t].includes(k));
      save();
      paint();
      main.querySelector('[data-kind="' + k + '"]')?.focus();
      break
    }
    case 'random':startMock(shuffled(data.sets.questions.filter(match)));
    break;
    case 'ai-mock':startMock(shuffled(data.sets.questions.filter(x => x.group === 'AI & ML')));
    break;
    case 'review-due':startMock(dueItems(data, state));
    break;
    case 'planned-mock': {
      const it = data.index.get(id), due = dueItems(data, state).filter(x => x.section === 'questions' && x.id !== id), used = new Set([id,
      ...due.map(x => x.id)]);
      const minutes = todayPlan(data, state).find(b => b.kind === 'recall').minutes;
      startMock([it, ...due, ...shuffled(data.sets.questions.filter(x => !used.has(x.id)))].slice(0, Math.max(1, Math.floor(minutes/5))));
      break
    }
    case 'reveal':mock.revealed = true;
    drawMock();
    break;
    case 'next-card':mock.index++;
    mock.rated = false;
    mock.revealed = false;
    drawMock();
    break;
  }
}
function updatePrepFilter(event) {
  if (route!=='prep') return;
  const control=event.target;
  const key={ 'prep-search':'query', 'prep-group':'group', 'prep-status':'status', 'prep-priority':'priority' }[control.id];
  if (!key) return;
  const subject=prepPath().subject;
  prepFilter(subject,key,key==='priority'?control.checked:control.value);
  $('#prep-results').innerHTML=prepResults(subject,state.records);
}
main.addEventListener('input',event=>{ if (event.target.id==='prep-search') updatePrepFilter(event); });
main.addEventListener('change',event=>{ if (event.target.id!=='prep-search') updatePrepFilter(event); });
document.addEventListener('click', evt => {
  const sessionAction=evt.target.closest('[data-session-edit],[data-session-delete]');
  if (sessionAction) {
    const id=sessionAction.dataset.sessionEdit || sessionAction.dataset.sessionDelete;
    const entry=clock.history.find(row=>row.status==='done' && sessionId(row)===id);
    if (!entry) return;
    const deleting=Boolean(sessionAction.dataset.sessionDelete);
    const fields=deleting
      ? '<p>Remove “'+e(sessionTitle(entry))+'” from your history and focus totals? Your tracker progress stays saved.</p>'
      : '<label class="session-title-field"><span>Session title</span><input name="title" type="text" maxlength="'+maxSessionTitle+'" value="'+e(entry.title || '')+'"></label>';
    show('<h2 id="dialog-title">'+(deleting?'Delete session':'Edit session title')+'</h2><form id="session-edit-form" data-id="'+e(id)+'" data-command="'+(deleting?'delete':'rename')+'">'+fields+'<div class="session-actions"><button type="submit" class="btn primary">'+(deleting?'Delete session':'Save title')+'</button><button type="button" class="btn secondary" data-act="close">Cancel</button></div></form>');
    return;
  }
  const ctl = evt.target.closest('[data-timer],[data-metric],[data-calendar]');
  if (ctl?.dataset.timer) {
    if (['start','resume'].includes(ctl.dataset.timer)) openAudio();
    const command = ctl.dataset.timer;
    const title = command === 'start' ? $('#session-title')?.value || '' : '';
    void clock.control(command,selectedMode,null,prefs(),title).then(()=>{
      if (command === 'start' && active(clock.history) && isStudy(active(clock.history).mode)) sessionTitleDraft = '';
    });
    return;
  }
  const chartDay=evt.target.closest('[data-focus-day]')?.dataset.focusDay;
  if (chartDay) {
    selectedFocusDay=chartDay;
    $('#focus-analytics').outerHTML=analytics(clock,state,selectedFocusDay);
    main.querySelector('[data-focus-day="'+chartDay+'"]').focus({preventScroll:true});
    return;
  }
  const mode=evt.target.closest('[data-mode]')?.dataset.mode;
  if (mode && !active(clock.history)) {selectedMode=mode;drawStudio();main.querySelector('[data-mode="'+mode+'"]').focus({preventScroll:true});return;}
  if (evt.target.closest('[data-history-more]')) {historyCount+=10;drawStudio();return;}
  if (ctl?.dataset.metric) { heatMetric = ctl.dataset.metric; refreshRhythm(); $('#rhythm [data-metric="'+heatMetric+'"]').focus(); return; }
  if (ctl?.dataset.calendar) { heatDate = ctl.dataset.calendar; refreshRhythm(); return; }
  if (evt.target.closest('.skip')) {
    evt.preventDefault();
    main.focus();
    return
  }
  const el = evt.target.closest('[data-act]');
  if (el) {
    routeAction(el);
    return
  }
  if (evt.target === sheet) {
    const b = sheet.getBoundingClientRect();
    if (evt.clientX < b.left || evt.clientX > b.right || evt.clientY < b.top || evt.clientY > b.bottom)sheet.close()
  }
  if (menu && !evt.target.closest('.navwrap')) {
    menu = '';
    header()
  }
});
document.addEventListener('keydown', ev => {
  if (ev.key === 'Escape' && menu) {
    const last = menu;
    menu = '';
    header();
    $('[data-menu="' + last + '"]')?.focus()
  }
});
main.addEventListener('toggle', ev => {
  const node = ev.target, g = node.dataset?.group;
  if (node.matches('[data-road-index]')) roadIndexOpen = node.open;
  if (g && node.open && route==='dsa') {
    const rows = node.querySelector('.practice-problems');
    if (rows && !rows.childElementCount) rows.innerHTML = dsaProblemRows(data.sets.dsa.filter(it=>it.group===g&&match(it)),status,rec);
  }
  if (g && !autoOpenGroups()) {
    if (ev.target.open)openGroups.add(g);
    else openGroups.delete(g)
  }
}, true);
function refreshCodePreview() {
  const panel = $('#problem-code-preview');
  if (!panel?.open) return;
  const source = $('#problem-code').value;
  panel.lastElementChild.innerHTML = source.trim() ? codeBlock(source) : '<p class="muted">No saved code yet.</p>';
}
document.addEventListener('toggle', event => {
  if (event.target.id === 'problem-code-preview') refreshCodePreview();
}, true);
document.addEventListener('input', ev => {
  if (ev.target.id === 'search') {
    filters.query = ev.target.value;
    $('#results').innerHTML = catalogueRows()
  }
  if (ev.target.id === 'notes' && current) {
    record(current).notes = ev.target.value;
    save()
  }
  if (ev.target.id==='problem-code' && data.index.get(current)?.section==='dsa') {
    record(current).code=ev.target.value;
    save();
    refreshCodePreview();
  }
});
document.addEventListener('input', ev => {
  const form=ev.target.form;
  if (form?.id!=='focus-form' || ev.target.name!=='rounds' || !ev.target.validity.valid) return;
  const rounds=Number(ev.target.value);
  const old=[...form.querySelectorAll('#timeline-fields input')].map(input=>input.value);
  const timeline=focusTimeline({...prefs(),rounds,timeline:undefined}).map((step,i)=>{
    const prior=step.mode==='longBreak'? old.at(-1):i<old.length-1?old[i]:undefined;
    return Number(prior) || step.minutes;
  });
  form.querySelector('#timeline-fields').innerHTML=timelineFields({...prefs(),rounds,timeline});
});
document.addEventListener('submit', ev => {
  if (ev.target.id === 'focus-form') {
    ev.preventDefault();
    const form=ev.target;
    if (!form.reportValidity()) return;
    const rounds=Number(form.elements.rounds.value);
    const timeline=[...form.querySelectorAll('#timeline-fields input')].map(input=>Number(input.value));
    const values={...prefs(), rounds, timeline, sound:form.elements.sound.checked,cycleId:crypto.randomUUID()};
    try {state.settings.focus=validatePrefs(values);}
    catch (err) {message(err.message);return;}
    if (!active(clock.history)) selectedMode=suggestedMode(clock.history,prefs());
    save();openAudio();sheet.close();paint();message('Timer settings saved');return;
  }
  if (ev.target.id === 'settings-form') {
    ev.preventDefault();
    applySettings()
  }
});
document.addEventListener('submit', async event => {
  const form = event.target;
  if (form.id !== 'session-edit-form') return;
  event.preventDefault();
  const button = form.querySelector('[type="submit"]');
  button.disabled = true;
  const result = await clock.control(form.dataset.command,form.dataset.id,null,prefs(),form.elements.title?.value || '');
  if (result && form.isConnected) {
    if (form.dataset.command==='delete' && state.focusWork?.[form.dataset.id]) {
      delete state.focusWork[form.dataset.id];
      save();
    }
    sheet.close();
  } else button.disabled = false;
});
document.addEventListener('change', event => {
  const box = event.target;
  const id = box.dataset.problemCheck;
  if (!id) return;
  setStatus(id,box.checked?'Done':'Not started',false);
  main.querySelector('[data-problem-check="'+id+'"]')?.focus({preventScroll:true});
});
document.addEventListener('change', async ev => {
  const el = ev.target, id = el.id;
  if (['group', 'status', 'difficulty'].includes(id)) {
    filters[id] = el.value;
    $('#results').innerHTML = catalogueRows();
    return
  }
  if (id==='history-filter') {historyFilter=el.value;historyCount=10;drawStudio();$('#history-filter').focus({preventScroll:true});return;}
  if (el.dataset.skill && current) {
    const r = record(current), skills = new Set(r.skills || []);
    if (el.checked) { skills.add(el.dataset.skill); log(); if(status(current)==='Not started') r.status='Learning'; }
    else skills.delete(el.dataset.skill);
    r.skills = [...skills];
    noteWork(current,'skill:'+el.dataset.skill,'skill',el.nextElementSibling.textContent,el.checked);
    for(const branch of body.querySelectorAll('.skill-branch')) {
      const boxes = [...branch.querySelectorAll('[data-skill]')];
      branch.querySelector('[data-branch-count]').textContent = boxes.filter(b=>b.checked).length+' / '+boxes.length;
    }
    $('#item-status').value = status(current);
    save(); paint(); return;
  }
  if (id === 'item-status') {
    setStatus(current, el.value);
    return
  }
  if (el.dataset.tick !== undefined && current) {
    const r = record(current), n = Number(el.dataset.tick), old = r.ticks || [];
    noteWork(current,'check:'+current+':'+n,'check',data.index.get(current).checklist[n],el.checked);
    r.ticks = el.checked ? [...new Set([...old, n])]:old.filter(x => x !== n);
    if (el.checked) {
      log();
      if (status(current) === 'Not started')r.status = 'Learning'
    }
    save();
    paint();
    const select = $('#item-status');
    if (select)select.value = status(current);
    return;
  }
  if (id === 'solved' && current) {
    if (!el.value) {
      delete record(current).solved;
      if (status(current) === 'Done')setStatus(current, 'Learning');
      else save()
    }else if (validDate(el.value) && el.value <= day()) {
      record(current).solved = el.value;
      if (el.value!==day()) noteWork(current,'item:'+current,'dsa',null,false);
      setStatus(current, 'Done')
    }else {
      message('Choose today or an earlier date.');
      el.value = rec(current).solved || ''
    }
    return
  }
  if (id === 'revisit') {
    const r = record(current);
    if (el.checked) noteStatus(current,status(current),'Needs revision');
    r.revisit = el.checked;
    if (el.checked) {
      r.review = true;
      r.due = day();
      r.status = 'Needs revision'
    }else if (r.status === 'Needs revision') {
      r.status = 'Learning';
      if (!r.lastRated)delete r.due
    }
    save();
    paint();
    itemDetail(current, true);
    return
  }
  if (id === 'import' && el.files[0]) {
    try {
      const f = el.files[0];
      if (f.size > 12*1024*1024)throw Error('Choose a backup smaller than 12 MB.');
      editingBackup = validate(JSON.parse(await f.text()));
      if (editingBackup.focusSessions !== undefined) validateSessions(editingBackup.focusSessions);
      $('#import-prompt').innerHTML = '<p>Replace this journal with the imported backup (' + Object.keys(editingBackup.records).length
      + ' tracked items)?</p>' + action('import-confirm', 'Replace with backup', 'btn primary')
    }catch (err) {
      editingBackup = null;
      $('#import-prompt').textContent = err instanceof SyntaxError ? 'Invalid JSON. Your journal is intact.':err.message
    }
    el.value = ''
  }
});
sheet.addEventListener('close', () => {
  current = '';
  mock = null;
  editingBackup = null
});
document.addEventListener('keydown', event => {
  const direction = {ArrowLeft:-7,ArrowRight:7,ArrowUp:-1,ArrowDown:1}[event.key];
  if (event.target.dataset.calendar && direction) {
    event.preventDefault();
    const next = ahead(event.target.dataset.calendar,direction);
    if ($('#rhythm [data-calendar="'+next+'"]')) {heatDate=next;refreshRhythm();}
  }
});
window.addEventListener('hashchange', () => {
  if (data) {
    navigate();
    main.focus( {preventScroll:true})
  }
});
window.addEventListener('storage', ev => {
  if (ev.key === KEY && ev.newValue && data) {
    try {
      clock.heartbeat(true);
      persistedJournal=localStorage.getItem(KEY);
      state = validate(JSON.parse(persistedJournal));
      paint();
      if (current && sheet.open && !['notes','problem-code'].includes(document.activeElement?.id))itemDetail(current, true)
    }catch {
    }
  }
  if (ev.key === 'folio-theme' && ['dark', 'light'].includes(ev.newValue)) {
    document.documentElement.dataset.theme = ev.newValue;
    header()
  }
});
function advanceDay() {
  if (data && day() !== currentDay) {
    if (selectedFocusDay===currentDay) selectedFocusDay=day();
    currentDay = day();
    if (!active(clock.history)) selectedMode = suggestedMode(clock.history,prefs());
    todayPlan(data, state);
    save();
    paint()
  }
}
document.addEventListener('visibilitychange', () => {
  if (!document.hidden)advanceDay()
});
setInterval(advanceDay, 60000);
async function boot() {
  try {
    data = await getData();
    state = initial();
    try {
      const raw = localStorage.getItem(KEY);
      if (raw)state = validate(JSON.parse(raw));
      persistedJournal=raw;
    }catch {
      storageBlocked = true;
      message('Saved progress could not be opened. Import a backup in Settings.')
    }
    selectedMode=suggestedMode(clock.history,prefs());
    state.settings.theme ??= document.documentElement.dataset.theme;
    todayPlan(data, state);
    save();
    navigate();
    if ('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch (() => {
    });
  }catch (err) {
    main.innerHTML = '<h1>Journal unavailable.</h1><p>Reconnect and reload to finish loading the study collection.</p><p>'
    + e(err.message) + '</p>'
  }
}
boot();
