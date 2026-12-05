import test from 'node:test';
import assert from 'node:assert/strict';
import {dailyFocus, elapsed, updateClock, validateSessions} from '../dist/focus.js';

test('paused spans and breaks do not count towards daily focus', () => {
  const midnight = new Date('2026-12-01T00:00:00').getTime();
  const history = validateSessions([
    {mode:'free', status:'done', spans:[[midnight-90000,midnight+120000],[midnight+180000,midnight+240000]]},
    {mode:'break', status:'done', spans:[[midnight+240000,midnight+540000]]}
  ]);
  const totals = dailyFocus(history, new Date(midnight-300000),new Date(midnight+600000));
  assert.deepEqual(totals,{'2026-11-30':90000,'2026-12-01':180000});
});

test('a sleeping tab caps a Pomodoro at its deadline', () => {
  const session = {mode:'pomodoro',status:'running',spans:[[1000,61000],[181000,181000]]};
  updateClock(session,8000000);
  assert.equal(elapsed(session),25*60000);
  assert.equal(session.status,'done');
  updateClock(session,9000000);
  assert.equal(elapsed(session),25*60000);
});

test('recovered paused timers accrue nothing while the browser is closed', () => {
  const session = {mode:'free',status:'paused',spans:[[1000,5000]]};
  updateClock(session,10000000);
  assert.equal(elapsed(session),4000);
});

test('reject backup intervals that overlap or exceed their timer', () => {
  assert.throws(()=>validateSessions([{mode:'free',status:'done',spans:[[100,200],[150,350]]}]));
  assert.throws(()=>validateSessions([{mode:'break',status:'done',spans:[[0,300001]]}]));
});

import {active, defaults, entriesFor, limit, plannedSession, suggestedMode, trackWork, validatePrefs, validateWork} from '../dist/session-model.js';
import {createClock, FOCUS_KEY} from '../dist/focus.js';
import {clockValue} from '../dist/study-view.js';
import {validate, initial} from '../dist/engine.js';

const problem = {key:'item:two-sum',itemId:'two-sum',kind:'dsa',title:'Two Sum'};
const runningStudy = () => ({id:'e460a782-1c00-4ce0-a8bd-318e46bd1205',mode:'pomodoro',limitMs:60000,status:'running',spans:[[1000,1000]]});

test('a checked problem is attributed once, undoable, and portable with its timestamp',()=>{
  const journal=initial(),session=runningStudy();
  trackWork(journal,session,problem,true,2000);
  trackWork(journal,session,problem,true,3000);
  assert.deepEqual(entriesFor(journal,session),[{...problem,at:2000}]);
  trackWork(journal,session,problem,false,4000);
  assert.deepEqual(entriesFor(journal,session),[]);
  trackWork(journal,session,problem,true,5000);
  const next={...session,id:'a26c078e-6c58-4d9e-966b-c3efec685395'};
  trackWork(journal,next,problem,false,5500);
  assert.equal(entriesFor(validate(JSON.parse(JSON.stringify(journal))),session)[0].at,5000);
  assert.deepEqual(entriesFor(journal,next),[]);
});
test('round deadline, paused time and both break types never earn new work credit',()=>{
  for (const [mode,status,at] of [['pomodoro','running',61000],['free','paused',2000],['longBreak','running',2000],['break','running',2000],['free','done',2000]]) {
    const s={...runningStudy(),mode,status};const journal={};
    trackWork(journal,s,problem,true,at);
    assert.deepEqual(entriesFor(journal,s),[]);
  }
});
test('custom cycles start fresh with legacy history and follow their own saved timeline',()=>{
  const now=new Date(2026,11,5,10).getTime();
  const prefs={...defaults,rounds:2,timeline:[1,2,3,4]};
  const legacy={mode:'pomodoro',status:'done',limitMs:60000,spans:[[now-60000,now]]};
  const book=[legacy];
  const next=(mode,time)=>plannedSession(book,mode,prefs,time);
  assert.equal(suggestedMode(book,prefs,now),'pomodoro');
  assert.equal(next('pomodoro',now).cycleStep,0);
  book.push({...legacy,...next('pomodoro',now),spans:[[now,now+10000]]});
  assert.equal(next('pomodoro',now+10000).cycleStep,0);
  book.push({...legacy,...next('pomodoro',now+10000),spans:[[now+10000,now+70000]]});
  assert.equal(suggestedMode(book,prefs,now+70000),'break');
  assert.equal(next('break',now+70000).limitMs,120000);
  assert.equal(next('pomodoro',now+70000).cycleStep,2);
  book.push({mode:'break',status:'done',...next('break',now+70000),spans:[[now+70000,now+190000]]});
  assert.equal(next('pomodoro',now+190000).limitMs,180000);
  book.push({...legacy,...next('pomodoro',now+190000),spans:[[now+190000,now+370000]]});
  assert.equal(suggestedMode(book,prefs,now+370000),'longBreak');
  assert.equal(next('longBreak',now+370000).limitMs,240000);
  assert.equal(next('pomodoro',now+370000).cycleStep,0);
  assert.equal(suggestedMode(book,{...prefs,cycleId:'e460a782-1c00-4ce0-a8bd-318e46bd1205'},now+370000),'pomodoro');
  assert.equal(next('pomodoro',now+86400000).cycleStep,0);
  assert.throws(()=>validatePrefs({...prefs,timeline:[1,65,3,4]}));
});
test('saved duration is independent of edits to the next session and legacy backups load',()=>{
  const prefs={...defaults,pomodoro:45};
  assert.equal(clockValue(null,'pomodoro',prefs),'45:00');
  const session={...runningStudy(),status:'paused',spans:[[1000,16000]]};
  assert.equal(clockValue(session,'pomodoro',prefs),'00:45');
  assert.equal(limit({mode:'pomodoro'}),1500000);
  assert.throws(()=>validateSessions([{...session,limitMs:2000}]));
  assert.throws(()=>validatePrefs({...prefs,rounds:0}));
  assert.throws(()=>validateWork({'s-123':{'item:bad':{...problem,at:-10}}}));
  assert.deepEqual(validate(initial()).version,1);
});
test('real controller survives pause, reload, resume, expiration and JSON restore',async t=>{
  const values=new Map(), handlers=new Map(),locks=new Set();
  let now=100000,errors=[];
  t.mock.method(Date,'now',()=>now);
  const globalStub=(key,value)=>{
    const previous=Object.getOwnPropertyDescriptor(globalThis,key);
    Object.defineProperty(globalThis,key,{configurable:true,value});
    t.after(()=>{if(previous)Object.defineProperty(globalThis,key,previous);else delete globalThis[key];});
  };
  globalStub('localStorage',{getItem:key=>values.get(key)??null,setItem:(key,value)=>values.set(key,value)});
  globalStub('window',{addEventListener:(key,fn)=>handlers.set(key,fn)});
  globalStub('document',{addEventListener(){}});
  globalStub('navigator',{locks:{request:async(key,opts,fn)=>{
    if (locks.has(key)) return fn(null);
    locks.add(key);try {return await fn({name:key});} finally {locks.delete(key);}
  }}});
  const clock=createClock(()=>{},text=>errors.push(text));
  const task=clock.control('start','pomodoro',null,{...defaults,pomodoro:1},'  SQL joins practice  ');
  assert.equal(clock.owns,true);
  now+=17000;clock.heartbeat(true);
  assert.equal(clock.snapshot()[0].status,'paused');
  assert.equal(clock.snapshot()[0].title,'SQL joins practice');
  assert.equal(active(clock.history).status,'running');
  const other=createClock(()=>{},text=>errors.push(text));
  assert.equal(other.owns,false);
  const journal=initial();trackWork(journal,other.forWork(),problem,true);
  assert.equal(entriesFor(journal,active(clock.history))[0].title,'Two Sum');
  handlers.get('pagehide')(); // The latest tab registered this handler, and does not own the clock.
  await clock.control('pause');await task;
  assert.equal(elapsed(active(clock.history)),17000);
  now+=600000;
  const resumed=other.control('resume');
  now+=100000;other.heartbeat();
  await resumed;
  const completed=other.history[0];
  assert.equal(completed.status,'done');
  assert.equal(elapsed(completed),60000);
  const data=JSON.parse(JSON.stringify({...journal,focusSessions:other.snapshot()}));
  assert.equal(data.focusSessions[0].title,'SQL joins practice');
  let restored=false;
  await clock.control('import',data.focusSessions,()=>{restored=!!validate(data);});
  assert.ok(restored);
  assert.deepEqual(JSON.parse(values.get(FOCUS_KEY)),data.focusSessions);
  assert.deepEqual(entriesFor(data,clock.history[0]),[{...problem,at:117000}]);
  assert.equal(await clock.control('rename',completed.id,null,defaults,' SQL review '),true);
  assert.equal(clock.snapshot()[0].title,'SQL review');
  assert.equal(elapsed(clock.snapshot()[0]),60000);
  assert.equal(await clock.control('delete',completed.id),true);
  assert.deepEqual(JSON.parse(values.get(FOCUS_KEY)),[]);
  assert.deepEqual(errors,[]);
});

test('an active round survives a reload and a change of day',()=>{
  const night=new Date(2026,11,4,23,55).getTime();
  const morning=new Date(2026,11,5,9).getTime();
  const prefs={...defaults,rounds:2};
  const book=[{mode:'pomodoro',status:'paused',cycleId:'default',cycleStep:2,limitMs:60000,spans:[[night,night+5000]]}];
  const restored=validateSessions(JSON.parse(JSON.stringify(book)));
  assert.equal(plannedSession(restored,'pomodoro',prefs,morning).cycleStep,2);
  assert.equal(suggestedMode(restored,prefs,morning),'pomodoro');
  restored[0].spans.push([morning,morning+55000]);
  restored[0].status='done';
  assert.equal(suggestedMode(restored,prefs,morning+55000),'longBreak');
  restored.push({mode:'longBreak',status:'done',cycleId:'default',cycleStep:3,limitMs:60000,spans:[[morning+55000,morning+56000]]});
  assert.equal(plannedSession(restored,'pomodoro',prefs,morning+56000).cycleStep,0);
});
