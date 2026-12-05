import {day, ahead, nice, escape as e} from './engine.js';
import {active, defaults, duration, limit, elapsed, elapsedAt, entriesFor, isStudy, labels, focusTimeline, plannedSession, timerMax, sessionId, workKinds, maxSessionTitle, sessionTitle} from './session-model.js';
import {dailyFocus} from './focus.js';
import {clockValue, face, minutes} from './study-view.js';
import {icon} from './icons.js';

const time = ms => new Date(ms).toLocaleTimeString(undefined,{hour:'numeric',minute:'2-digit'});
const when = ms => nice(day(new Date(ms)),{month:'short',day:'numeric',year:'numeric'});
const dateTitle = d => nice(d,{weekday:'long',month:'short',day:'numeric'});
const exact = ms => ms < 60000 ? Math.floor(ms/1000)+' sec' : minutes(ms);
const plural = (n,s) => n+' '+s+(n===1?'':'s');
const ctl = (action,label,primary=false) => '<button type="button" class="btn '+(primary?'primary':'secondary')+'" data-timer="'+action+'">'+label+'</button>';
const pct = (s,now,mode) => !s ? (mode==='free'?0:100) : s.mode==='free' ? (elapsedAt(s,now)%3600000)/36000 : Math.max(0,100-100*elapsedAt(s,now)/limit(s));
export function updateDial(s) {
  const meter = document.querySelector('.focus-cycle-meter');
  if (meter && s?.cycleStep!==undefined && meter.hasAttribute('data-active-step')) {
    meter.value = Number(meter.dataset.offset) + Math.min(limit(s),elapsedAt(s,Date.now()))/60000;
  }
  const dial = document.querySelector('.dial');
  if (!dial) return;
  dial.style.setProperty('--sweep',pct(s,Date.now())+'%');
  const output = dial.querySelector('#clock-value');
  if (s) {
    output.textContent = clockValue(s,s.mode);
    output.classList.toggle('long-time',output.textContent.length>5);
  }
}
function timer(clock,selected,prefs,draftTitle) {
  const s=active(clock.history), mode=s?.mode||selected, foreign=s?.status==='running'&&!clock.owns;
  const running=s?.status==='running', study=isStudy(mode);
  const planned = plannedSession(clock.history,mode,prefs);
  const steps = focusTimeline(prefs);
  const step = s ? (s.cycleId===(prefs.cycleId??'default') ? s.cycleStep : undefined) : planned.cycleStep;
  const minutes = (s?limit(s):planned.limitMs??duration(mode,prefs))/60000;
  const display = clockValue(s,selected,{...prefs,[mode]:minutes});
  const total = steps.reduce((sum,item)=>sum+item.minutes,0);
  const offset = step===undefined ? 0 : steps.slice(0,step).reduce((sum,item)=>sum+item.minutes,0);
  const played = s && step!==undefined ? elapsedAt(s,Date.now())/60000 : 0;
  let edge = 0;
  const ticks = steps.slice(0,-1).map(item=>{
    edge += item.minutes;
    return '<i style="left:'+(100*edge/total)+'%"></i>';
  }).join('');
  const next = step===undefined ? undefined : steps[step+1];
  const track = '<div class="focus-cycle-track"><progress class="focus-cycle-meter" aria-label="Pomodoro cycle progress" max="'+total+'" value="'+(offset+played)+'" data-offset="'+offset+'" '+(s&&step!==undefined?'data-active-step':'')+'></progress>'
    +'<span class="focus-cycle-ticks" aria-hidden="true">'+ticks+'</span></div>'
    +'<div class="focus-cycle-caption"><span>'+total+' min planned</span>'
    +(step===undefined?'': '<span>'+(next?'Next: '+(next.mode==='pomodoro'?'Round '+next.round:labels[next.mode])+' · '+next.minutes+' min':'Final step')+'</span>')+'</div>';
  const controls = foreign ? '<p class="other-clock">Timer controls are open in another tab.</p>' : s
    ? (running?ctl('pause','Pause',true):ctl('resume','Resume',true))+ctl('finish',study?'Finish session':'End break')
    : ctl('start',study?'Start focus':'Start break',true);
  const title = s?.title ? '<strong class="session-name">'+e(s.title)+'</strong>'
    : !s && study ? '<label class="session-title-field"><span>Session title <small>(optional)</small></span><input id="session-title" type="text" maxlength="'+maxSessionTitle+'" value="'+e(draftTitle)+'" placeholder="What are you working on?"></label>'
    : '';
  return '<section class="desk-timer"><div class="mode-bar" role="group" aria-label="Timer mode">'+Object.entries(labels).map(([key,label])=>
    '<button type="button" data-mode="'+key+'" aria-pressed="'+(mode===key)+'" '+(s&&mode!==key?'disabled':'')+'>'+label+'</button>').join('')+
    '</div><div class="dial" style="--sweep:'+pct(s,Date.now(),mode)+'%"><div class="dial-inner"><span class="dial-status">'+
    (s?running?'In progress':'Paused':'Ready')+'</span><span id="clock-value" class="'+(display.length>5?'long-time':'')+'" role="timer">'+display+'</span><span class="dial-label">'+
    (mode==='free'?'Counting up':minutes+' minute '+(study?'focus':'break'))+
    '</span></div></div>'+title+'<div class="studio-controls">'+controls+'</div>'+
    '<div class="focus-timeline"><div class="studio-section-heading"><div><h2>Timeline</h2>'
    +(step===undefined?'':'<small>'+(mode==='pomodoro'?'Round '+steps[step].round+' of '+prefs.rounds:labels[mode])+'</small>')+'</div>'
    +'<button class="btn secondary" type="button" data-act="cycle-reset" '+(s?'disabled':'')+'>Start new cycle</button></div>'
    +track+'</div></section>';
}
function workList(work) {
  return '<ul class="work-list">'+work.map(v=>'<li><span class="work-check">'+icon('check',12)+'</span><button data-act="item" data-id="'+e(v.itemId)+'"><strong>'+e(v.title)+'</strong><small>'+e(workKinds[v.kind])+' · '+e(time(v.at))+'</small></button></li>').join('')+'</ul>';
}
function workPane(clock,journal,plan,data) {
  const current=active(clock.history), recent=clock.history.findLast(s=>isStudy(s.mode));
  const s=current&&isStudy(current.mode)?current:recent;
  const work=s?entriesFor(journal,s):[], live=current&&isStudy(current.mode);
  return '<section class="studio-card work-pane"><div class="studio-section-heading"><h2>'+(live?'This session':s?'Last focus session':'Session plan')+'</h2>'+icon('list',19)+'</div>'+
    (s?'<p class="section-note">'+e(sessionTitle(s))+' · '+e(time(s.spans[0][0]))+' · '+(live?(current.status==='paused'?'Paused':'Recording'):'Finished')+'</p>':'')+
    (work.length?workList(work):'<p class="work-empty">'+(s&&!live?(s.id?'No work was checked off during this session.':'This session predates work tracking.'):live&&current.status==='paused'?'Resume to record more work.':'Check off a topic, skill or problem while the timer runs. It appears here with its completion time.')+'</p>')+
    '<div class="study-links"><small>From today’s plan</small>'+plan.map(b=>{const it=data.index.get(b.id);return '<button data-act="item" data-id="'+e(it.id)+'">'+icon(b.kind==='practice'?'code':b.kind==='recall'?'cards':'book',15)+'<span>'+e(it.title)+'</span>'+icon('right',14)+'</button>';}).join('')+'</div></section>';
}
export function analytics(clock,journal,selectedDay=day()) {
  const now=new Date(), today=day(now), first=ahead(today,-6);
  const timed=clock.history.slice(), s=active(timed);
  if (s?.status==='running') {const copy=structuredClone(s);copy.spans.at(-1)[1]+=elapsedAt(s)-elapsed(s);timed[timed.length-1]=copy;}
  const totals=dailyFocus(timed,new Date(first+"T00:00:00"),now), days=Array.from({length:7},(_,i)=>ahead(first,i));
  const week=days.reduce((sum,d)=>sum+(totals[d]||0),0), high=Math.max(60000,...Object.values(totals));
  const completed=timed.flatMap(entry=>entriesFor(journal,entry)).filter(v=>v.kind!=='review'&&day(new Date(v.at))===today).length;
  const goal=journal.settings.minutes;
  const selected=days.includes(selectedDay)?selectedDay:today;
  const dayEntries=timed.flatMap(entry=>entriesFor(journal,entry)).filter(v=>day(new Date(v.at))===selected);
  const checked=dayEntries.filter(v=>v.kind!=='review').length;
  const reviews=dayEntries.length-checked;
  const finished=timed.filter(row=>isStudy(row.mode)&&row.status==='done'&&day(new Date(row.spans.at(-1)[1]))===today).length;
  return '<section class="studio-card" id="focus-analytics"><div class="studio-section-heading"><h2>Study time</h2><button type="button" class="round" data-act="focus-report" aria-label="Open study analytics" title="Open study analytics">'+icon('chart',19)+'</button>'+'</div>'+
    '<div class="today-total"><strong>'+e(minutes(totals[today]||0))+'</strong><span>today / '+goal+' min goal</span></div><div class="goal-track"><span style="width:'+Math.min(100,(totals[today]||0)/(goal*600))+'%"></span></div>'+
    '<p class="stats-line">'+plural(finished,'session')+' finished · '+plural(completed,'item')+' checked off today</p>'+
    '<div class="week-title"><span>Last 7 days</span><strong>'+e(minutes(week))+'</strong></div><div class="week-bars">'+days.map(d=>
    '<button type="button" data-focus-day="'+d+'" aria-pressed="'+(selected===d)+'" aria-label="'+e(dateTitle(d)+' · '+exact(totals[d]||0))+'"><span class="bar-field"><i style="height:'+Math.max(0,100*(totals[d]||0)/high)+'%"></i></span><small aria-hidden="true" class="'+(d===today?'current':'')+'">'+nice(d,{weekday:'short'})+'</small><span class="sr-only">'+e(dateTitle(d)+', '+exact(totals[d]||0))+'</span></button>').join('')+'</div><p class="day-detail"><strong>'+e(nice(selected,{month:'short',day:'numeric'}))+'</strong> · '+e(exact(totals[selected]||0))+' focus · '+plural(checked,'completion')+(reviews?' · '+plural(reviews,'review'):'')+'</p></section>';
}
function historyPanel(clock,journal,filter,count) {
  const finished=clock.history.filter(s=>s.status==='done'&&(filter==='all'||(filter==='focus')===isStudy(s.mode))).reverse();
  return '<section class="studio-history"><div class="history-head"><h2>Session history</h2><label><span class="sr-only">Filter sessions</span><select id="history-filter">'+[['all','All sessions'],['focus','Focus only'],['breaks','Breaks only']].map(([v,l])=>'<option value="'+v+'" '+(filter===v?'selected':'')+'>'+l+'</option>').join('')+'</select></label></div>'+
    (finished.length?finished.slice(0,count).map(s=>{
      const work=entriesFor(journal,s),start=s.spans[0][0], end=s.spans.at(-1)[1];
      const note=!isStudy(s.mode)?'Break time is excluded from focus totals.':s.id?'No items checked off.':'This session predates work tracking.';
      return '<details class="history-row" data-history="'+e(sessionId(s))+'"><summary><span class="history-icon">'+icon(isStudy(s.mode)?'clock':'leaf',18)+'</span><span class="history-name"><strong>'+e(sessionTitle(s))+'</strong><small>'+(s.title?e(labels[s.mode])+' · ':'')+e(when(start)+' · '+time(start))+'</small></span><span class="history-numbers"><strong>'+face(elapsed(s))+'</strong><small>'+(isStudy(s.mode)?work.length+(work.length===1?' entry':' entries'):'Break')+'</small></span>'+icon('down',15)+'</summary><div class="history-body"><p class="section-note">'+e(time(start)+' – '+(day(new Date(start))===day(new Date(end))?'':when(end)+' ')+time(end))+' · '+plural(s.spans.length-1,'pause')+'</p><div class="session-actions"><button type="button" class="btn secondary" data-session-edit="'+e(sessionId(s))+'">Edit title</button><button type="button" class="btn secondary" data-session-delete="'+e(sessionId(s))+'">Delete</button></div>'+(work.length?workList(work):'<p>'+note+'</p>')+'</div></details>';
    }).join(''):'<p class="history-empty">'+(filter==='breaks'?'Your finished breaks will appear here.':'Finish a session to see its time and work here.')+'</p>')+
    (finished.length>count?'<button class="btn secondary" data-history-more>Show more sessions</button>':'')+'</section>';
}
export function focusPage(clock,state,selected,plan,data,filter,count,selectedDay,draftTitle='') {
  const prefs=state.settings.focus||defaults;
  return '<div class="studio"><div class="studio-intro"><div><div class="eyebrow">'+icon('clock',15)+e(nice(day(),{weekday:'long',month:'long',day:'numeric'}))+'</div><h1>Focus</h1></div><button class="btn secondary" data-act="timer-settings">'+icon('settings',16)+'Timer settings</button></div>'+
    '<div class="studio-grid">'+timer(clock,selected,prefs,draftTitle)+'<aside>'+workPane(clock,state,plan,data)+analytics(clock,state,selectedDay)+'</aside></div>'+historyPanel(clock,state,filter,count)+'</div>';
}
export function timelineFields(prefs) {
  return focusTimeline(prefs).map(({mode,minutes,round},index)=>'<label>'
    +(mode==='pomodoro'?'Round '+round+' focus':mode==='break'?'Break after round '+round:'Long break')
    +'<input name="step-'+index+'" type="number" min="1" max="'+timerMax[mode]+'" value="'+minutes+'" required></label>').join('');
}
export function settingsForm(prefs) {
  return '<h2 id="dialog-title">Timer settings</h2><p class="section-note">Set the number of rounds and each step’s length in minutes. Saving starts a fresh cycle after any active timer.</p>'
    +'<form id="focus-form"><div class="focus-inputs"><label>Rounds<input name="rounds" type="number" min="1" max="12" required value="'+prefs.rounds+'"></label></div>'
    +'<h3>Timeline durations</h3><div class="focus-inputs" id="timeline-fields">'+timelineFields(prefs)+'</div>'
    +'<label class="flagline"><input type="checkbox" name="sound" '+(prefs.sound?'checked':'')+'>Play a chime when the timer ends</label>'
    +'<button type="submit" class="btn primary">Save timer settings</button></form>';
}

export function focusReport(clock,journal,range=7,now=new Date()) {
  const today=day(now), start=ahead(today,1-range);
  const from=new Date(start+'T00:00:00');
  const history=clock.history.map(session=>{
    if (session.status!=='running') return session;
    const copy=structuredClone(session);
    copy.spans.at(-1)[1]+=elapsedAt(session,now.getTime())-elapsed(session);
    return copy;
  });
  const totals=dailyFocus(history,from,now);
  const days=Array.from({length:range},(_,i)=>ahead(start,i));
  const total=days.reduce((sum,date)=>sum+(totals[date]||0),0);
  const goal=journal.settings.minutes, peak=Math.max(goal*60000,...Object.values(totals),1);
  const work=new Map();
  for (const session of history.filter(s=>isStudy(s.mode))) {
    for (const entry of entriesFor(journal,session)) {
      if (entry.at>=from.getTime() && entry.at<=now.getTime()) work.set(entry.kind,(work.get(entry.kind)||0)+1);
    }
  }
  const maxWork=Math.max(1,...work.values());
  return '<h2 id="dialog-title">Study analytics</h2><div class="session-actions" aria-label="Date range">'+[7,30].map(n=>
    '<button type="button" class="btn '+(n===range?'primary':'secondary')+'" data-act="focus-report" data-range="'+n+'" aria-pressed="'+(n===range)+'">Last '+n+' days</button>').join('')+
    '</div><p><strong>'+e(minutes(total))+'</strong> focused · '+days.filter(d=>(totals[d]||0)>=goal*60000).length+' of '+range+' days reached your current goal</p>'+
    '<section class="detail-section"><h3>Daily focus time</h3><ul class="report-bars" aria-label="Daily focus time">'+days.map(d=>{
      const value=totals[d]||0;
      return '<li><span>'+e(nice(d,{month:'short',day:'numeric'}))+'</span><span class="report-track" aria-hidden="true"><i style="width:'+value/peak*100+'%"></i><b style="left:'+goal*60000/peak*100+'%"></b></span><strong>'+e(exact(value))+'</strong></li>';
    }).join('')+'</ul><small class="muted">The marker shows your current daily goal. Breaks and pauses are excluded.</small></section>'+
    '<section class="detail-section"><h3>Work logged during focus</h3>'+(work.size?'<ul class="report-bars work-bars">'+[...work].sort((a,b)=>b[1]-a[1]).map(([kind,count])=>
      '<li><span>'+e(workKinds[kind]||kind)+'</span><span class="report-track" aria-hidden="true"><i style="width:'+count/maxWork*100+'%"></i></span><strong>'+count+'</strong></li>').join('')+
      '</ul>':'<p class="muted">No work was logged during focus in this range.</p>')+'</section>';
}
