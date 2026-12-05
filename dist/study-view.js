import {defaults, duration, limit, elapsedAt, isStudy, sessionTitle, sessionId, workKinds} from './session-model.js';
import {day, ahead, dateObj, nice, escape as e} from './engine.js';
import {active, elapsed, dailyFocus} from './focus.js';
import {icon} from './icons.js';

export function minutes(ms) {
  if (ms > 0 && ms < 60000) return '<1 min';
  const n = Math.floor(ms / 60000);
  return n < 60 ? n + ' min' : Math.floor(n / 60) + 'h ' + String(n % 60).padStart(2,'0') + 'm';
}
export function face(ms) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return (s >= 3600 ? Math.floor(s / 3600) + ':' : '') +
    String(Math.floor(s / 60) % 60).padStart(2,'0') + ':' + String(s % 60).padStart(2,'0');
}
export function clockValue(session, selected, prefs = defaults) {
  const mode = session?.mode || selected;
  const ms = session ? elapsedAt(session) : 0;
  const length = session ? limit(session) : duration(mode,prefs);
  return face(mode === 'free' ? ms : Math.ceil((length - ms) / 1000) * 1000);
}
export function timerPanel(clock) {
  const session = active(clock.history);
  return '<a class="panel focus-entry" id="focus-panel" href="#focus"><span class="focus-entry-icon">'+icon('clock',24)+'</span><span><strong>Focus</strong><small>'+
    (session ? e(sessionTitle(session)+' · '+session.status) : 'Pomodoro, open timer & session history')+'</small></span>'+icon('right',18)+'</a>';
}
function rhythmInsights(book, totals, today, goal, focusWork) {
  const days = Array.from({length:7},(_,i)=>totals[ahead(today,-i)]||0);
  const total = days.reduce((sum,value)=>sum+value,0);
  const previous = Array.from({length:7},(_,i)=>totals[ahead(today,-7-i)]||0).reduce((sum,value)=>sum+value,0);
  const activeDays = days.filter(Boolean).length;
  const goalDays = days.filter(value=>value>=goal*60000).length;
  const cutoff = new Date(ahead(today,-6)+'T00:00:00').getTime();
  const breakdown = new Map();
  for (const session of book.filter(entry=>isStudy(entry.mode))) {
    for (const entry of Object.values(focusWork?.[sessionId(session)] || {})) {
      if (entry.at>=cutoff) breakdown.set(entry.kind,(breakdown.get(entry.kind)||0)+1);
    }
  }
  const comparison = total===previous ? 'Same as the previous 7 days'
    : minutes(Math.abs(total-previous))+(total>previous?' more':' less')+' than the previous 7 days';
  return '<div class="rhythm-insights"><h3>Last 7 days in detail</h3><p>'+e(comparison)+'</p><dl>'+
    '<div><dt>Study days</dt><dd>'+activeDays+' / 7</dd></div>'+
    '<div><dt>Goal reached</dt><dd>'+goalDays+' / 7 days</dd></div>'+
    '<div><dt>Average per study day</dt><dd>'+e(minutes(activeDays ? total/activeDays : 0))+'</dd></div>'+
    '<div><dt>Best day</dt><dd>'+e(minutes(Math.max(...days)))+'</dd></div></dl>'+
    '<h4>Work logged during focus</h4>'+
    (breakdown.size ? '<ul>'+[...breakdown].sort((a,b)=>b[1]-a[1]).map(([kind,count])=>
      '<li><span>'+e(workKinds[kind]||kind)+'</span><strong>'+count+'</strong></li>').join('')+'</ul>'
      : '<p>Check off work during a focus session to see a breakdown here.</p>')+'</div>';
}
export function rhythm(book, activity, goal, metric, selectedDate, focusWork) {
  const today = day(), weekday = (dateObj(today).getDay()+6)%7;
  const from = ahead(today,-weekday-7*15), start = new Date(from+'T00:00:00');
  const totals = dailyFocus(book,start,new Date());
  const current = selectedDate && selectedDate>=from && selectedDate<=today ? selectedDate : today;
  const marks = [], months = [];
  let month = '';
  for(let col=0;col<16;col++) {
    const monday = ahead(from,col*7), m = nice(monday,{month:'short'});
    if(m!==month) { if(col<15) months.push('<span style="grid-column:'+(col+1)+'">'+m+'</span>'); month=m; }
    for(let row=0;row<7;row++) {
      const d=ahead(monday,row);
      if(d>today) { marks.push('<i class="future"></i>'); continue; }
      const ms=totals[d]||0,n=activity[d]||0;
      const level=metric==='time'?(ms===0?0:ms<15*60000?1:ms<30*60000?2:ms<60*60000?3:4):Math.min(4,n);
      const hint=nice(d,{weekday:'long',month:'short',day:'numeric'})+' · '+minutes(ms)+' focus · '+n+' actions';
      marks.push('<button type="button" data-calendar="'+d+'" class="day-square l'+level+(d===current?' chosen':'')+'" aria-pressed="'+(d===current)+'" tabindex="'+(d===current?'0':'-1')+'" title="'+e(hint)+'" aria-label="'+e(hint)+'"></button>');
    }
  }
  const week = Array.from({length:7},(_,i)=>totals[ahead(today,-i)]||0).reduce((a,b)=>a+b,0);
  const history = book.filter(s=>s.status==='done'&&isStudy(s.mode)).slice(-7).reverse();
  const dateLabel = d => nice(d,{weekday:'short',month:'short',day:'numeric'});
  return '<section class="panel activity" id="rhythm"><div class="panel-head"><h2>Study rhythm</h2><button type="button" class="round" data-act="focus-report" aria-label="Open study analytics" title="Open study analytics">'+icon('chart',19)+'</button>'+'</div>'+
    '<div class="time-stats"><div><small>Focus today</small><strong>'+e(minutes(totals[today]||0))+'</strong></div><div><small>Last 7 days</small><strong>'+e(minutes(week))+'</strong></div></div>'+
    '<div class="goal-track"><span style="width:'+Math.min(100,100*(totals[today]||0)/(goal*60000))+'%"></span></div><small>Daily goal · '+goal+' min</small>'+
    '<div class="calendar-head"><span>Last 16 weeks</span><div class="segmented">'+['time','actions'].map(k=>'<button type="button" data-metric="'+k+'" aria-pressed="'+(k===metric)+'">'+(k==='time'?'Time':'Activity')+'</button>').join('')+'</div></div>'+
    '<div class="calendar"><div class="months">'+months.join('')+'</div><div class="weekdays" aria-hidden="true"><span>Mon</span><span>Wed</span><span>Fri</span></div><div class="squares" role="group" aria-label="Daily study calendar. Use arrow keys to explore.">'+marks.join('')+'</div></div>'+
    '<div class="cal-caption">'+dateLabel(current)+' · '+e(minutes(totals[current]||0))+' focus · '+(activity[current]||0)+' actions</div>'+
    '<div class="cal-key">'+(metric==='time'?'Focus minutes':'Study actions')+['0',metric==='time'?'&lt;15':'1',metric==='time'?'15+':'2',metric==='time'?'30+':'3',metric==='time'?'60+':'4+'].map((v,i)=>'<span><i class="day-square l'+i+'"></i>'+v+'</span>').join('')+'</div>'+
    rhythmInsights(book,totals,today,goal,focusWork)+
    '<details class="session-log"><summary>Recent focus sessions</summary>'+(history.length?history.map(s=>'<div><span>'+dateLabel(day(new Date(s.spans[0][0])))+' · '+e(sessionTitle(s))+'</span><strong>'+e(minutes(elapsed(s)))+'</strong></div>').join(''):'<p>Finish a focus session to add it here.</p>')+'</details></section>';
}
export function curriculumNodes(nodes, checked, query='', expanded=new Set()) {
  const q=query.trim().toLowerCase();
  function subtree(node) {
    if(!node.children) return '<label class="skill-leaf"><input type="checkbox" data-skill="'+e(node.id)+'" '+(checked.has(node.id)?'checked':'')+'><span>'+e(node.title)+'</span></label>';
    const descendants=leaves(node),count=descendants.filter(n=>checked.has(n.id)).length;
    const open=expanded.has(node.id)||(q&&searchTitles([node]).some(title=>title.toLowerCase().includes(q)));
    return '<details class="skill-branch" data-skill-branch="'+e(node.id)+'" '+(open?'open':'')+'><summary><span>'+e(node.title)+'</span><small data-branch-count>'+count+' / '+descendants.length+'</small>'+icon('down',14)+'</summary><div class="skill-children">'+node.children.map(subtree).join('')+
      (node.sources||[]).map(src=>'<a class="skill-source" href="'+e(src.url)+'" target="_blank" rel="noopener noreferrer">'+e(src.title)+' '+icon('external',12)+'</a>').join('')+'</div></details>';
  }
  return nodes.map(subtree).join('');
}
export function leaves(node) { return node.children ? node.children.flatMap(leaves) : [node]; }
export function searchTitles(nodes) { return nodes.flatMap(n=>[n.title,...(n.children?searchTitles(n.children):[])]); }
