import {escape as e} from './engine.js';
import {icon} from './icons.js';

export const problemSources = {
  blind75: {name:'Blind 75', short:'B75', url:'https://neetcode.io/practice?tab=blind75'},
  neetcode150: {name:'NeetCode 150', short:'NC150', url:'https://neetcode.io/practice/practice/neetcode150'},
  striver180: {name:'Striver 180', short:'S180', url:'https://takeuforward.org/prep-hub/strivers-180-master-dsa-patterns'},
  striverA2Z: {name:'Striver A2Z', short:'A2Z', url:'https://takeuforward.org/prep-hub/strivers-a2z-dsa-sheet'},
  babbar: {name:'Babbar 450', short:'B450', url:'https://www.geeksforgeeks.org/dsa/dsa-sheet-by-love-babbar/'}
};

const roadDescriptions = {
  'Foundations':'Git, Linux, networking and the request lifecycle.',
  'Databases & SQL':'Model data, query it, and keep it consistent under load.',
  'Java core':'Build fluency in collections, OOP, testing and concurrency.',
  'Spring ecosystem':'Build and test a service with Spring Boot and PostgreSQL.',
  'API design & architecture':'Define reliable contracts and choose service boundaries.',
  'Application security':'Protect identities, permissions and application data.',
  'Messaging & distributed systems':'Handle asynchronous work, partial failures and retries.',
  'Delivery & operations':'Ship, observe and troubleshoot a service.',
  'Engineering practice':'Build and explain a project you can own end to end.',
  'Full-stack extension':'Connect a backend to a browser application.',
  'Data engineering extension':'Move, transform and validate data at scale.',
  'ML foundations':'Frame a problem, train a baseline and evaluate it honestly.',
  'Neural networks & language models':'Understand training, attention and model inference.',
  'Retrieval & RAG':'Build search, retrieval and tool-assisted features.',
  'Evaluation & responsible AI':'Measure quality and design for production failure cases.',
  'Serving & engineering':'Deploy, monitor and integrate models into backend services.',
  'Projects':'Ship a prediction service or a grounded study assistant.'
};
const optionalStage = group => group.endsWith('extension');
const slug = text => text.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/-$/,'');
const stageId = group => 'stage-' + slug(group);
const completed = (items,getStatus) => items.filter(item=>getStatus(item.id)==='Done').length;
function grouped(items) {
  const result = new Map();
  for (const item of items) {
    if (!result.has(item.group)) result.set(item.group, []);
    result.get(item.group).push(item);
  }
  return result;
}

function bar(count,total,label) {
  return '<progress class="catalogue-meter" value="'+count+'" max="'+Math.max(1,total)+'" aria-label="'+e(label)+'"></progress>';
}

export function nextRoadTopic(items,getStatus) {
  return items.find(item=>!optionalStage(item.group)&&getStatus(item.id)==='Learning')
    || items.find(item=>!optionalStage(item.group)&&getStatus(item.id)==='Not started')
    || items.find(item=>getStatus(item.id)==='Needs revision')
    || items.find(item=>getStatus(item.id)!=='Done');
}

export function roadOverview(items,section,getStatus,view) {
  const main = items.filter(item=>!optionalStage(item.group));
  const done = completed(main,getStatus);
  const next = nextRoadTopic(items,getStatus);
  return '<div class="road-overview"><div class="road-progress"><strong>'+done+' <span>/ '+main.length+'</span></strong><span>'
    +(section==='backend'?'Main path complete':'Topics complete')+'</span>'+bar(done,main.length,'Roadmap progress')+'</div>'
    +(next?'<button type="button" class="road-next" data-act="item" data-id="'+e(next.id)+'"><span><small>'
      +(getStatus(next.id)==='Needs revision'?'Review next':'Continue learning')+'</small><strong>'+e(next.title)+'</strong></span>'+icon('right',18)+'</button>':'')
    +'<div class="catalogue-switch" role="group" aria-label="Roadmap view">'
    +[['map','Map'],['list','List']].map(([key,label])=>'<button type="button" data-act="road-view" data-view="'+key+'" aria-pressed="'+(view===key)+'">'+icon(key==='map'?'tree':'list',16)+label+'</button>').join('')
    +'</div></div>';
}

const statusClass = {'Not started':'unstarted','Learning':'learning','Done':'complete','Needs revision':'review'};
export function roadResults(items,all,getStatus,skillSummary,isBookmarked,openGroups,filtering,view,indexOpen) {
  if (!items.length) return '<p class="empty">No topics match these filters.</p>';
  const groups = grouped(items), allGroups = grouped(all);
  const index = [...groups].map(([group])=>{
    const full = allGroups.get(group), done = completed(full,getStatus);
    return '<li><button type="button" data-act="road-jump" data-group-name="'+e(group)+'">'
      +'<span>'+e(group)+'</span><small>'+done+'/'+full.length+'</small></button></li>';
  }).join('');
  const stages = [...groups].map(([group,list])=>{
    const full = allGroups.get(group), done = completed(full,getStatus), show = openGroups.has(group)||filtering;
    const topics = list.map(item=>{
      const status = getStatus(item.id);
      return '<button type="button" class="map-topic '+statusClass[status]+'" data-act="item" data-id="'+e(item.id)+'">'
        +'<span class="map-topic-title"><span class="map-topic-dot" aria-hidden="true">'+(status==='Done'?icon('check',13):'')+'</span>'
        +'<strong>'+e(item.title)+'</strong>'+(isBookmarked(item.id)?icon('bookmark',14):'')+'</span>'
        +'<span class="map-topic-meta"><span>'+e(status)+'</span>'+skillSummary(item)+'</span></button>';
    }).join('');
    return '<details class="road-stage'+(optionalStage(group)?' is-extension':'')+'" data-group="'+e(group)+'" id="'+stageId(group)+'" '+(show?'open':'')+'>'
      +'<summary><span class="stage-node">'+icon(done===full.length?'check':optionalStage(group)?'layers':'tree',18)+'</span>'
      +'<span class="stage-heading"><strong>'+e(group)+'</strong><small>'+e(roadDescriptions[group]||'')+'</small></span>'
      +'<span class="stage-count">'+done+' / '+full.length+'</span>'+icon('down',17)+'</summary>'
      +'<div class="map-topics">'+topics+'</div></details>';
  }).join('');
  return '<div class="catalogue-results-count" role="status">'+items.length+' '+(items.length===1?'topic':'topics')+'</div>'
    +'<div class="road-workspace view-'+view+'"><aside class="road-index"><details data-road-index '+(indexOpen?'open':'')+'><summary>Jump to a stage</summary><ol>'+index+'</ol></details></aside>'
    +'<div class="road-stages">'+stages+'</div></div>';
}

export function dsaOverview(items,getStatus,source) {
  const relevant = source ? items.filter(item=>item.sources?.includes(source)) : items;
  const done = completed(relevant,getStatus);
  const levels = ['Easy','Medium','Hard'].map(level=>{
    const rows = relevant.filter(item=>item.difficulty===level);
    const count = completed(rows,getStatus);
    return '<div class="practice-level level-'+level.toLowerCase()+'"><span>'+level+'</span><strong>'+count+'<small> / '+rows.length+'</small></strong>'
      +bar(count,rows.length,level+' problems completed')+'</div>';
  }).join('');
  const title = source ? problemSources[source].name : 'All problems';
  return '<div class="practice-overview"><div class="practice-total"><span>'+e(title)+'</span><strong>'+done+'<small> / '+relevant.length+'</small></strong>'
    +bar(done,relevant.length,title+' completed')+'</div>'+levels+'</div>';
}

export function dsaSources(items,selected) {
  return '<div class="practice-sources" role="group" aria-label="Problem sheet">'
    +[['','All sheets',items.length],...Object.entries(problemSources).map(([key,value])=>
      [key,value.name,items.filter(item=>item.sources?.includes(key)).length])]
    .map(([key,name,count])=>'<button type="button" data-act="dsa-source" data-source="'+key+'" aria-pressed="'+(selected===key)+'">'
      +e(name)+' <small>'+count+'</small></button>').join('')+'</div>';
}

export function dsaProblemRows(problems,getStatus,getRecord) {
  return problems.map(item=>{
    const {bookmark,revisit,notes,code}=getRecord(item.id), status=getStatus(item.id), checked=status==='Done';
    const sourceNames = (item.sources||[]).map(key=>problemSources[key].name);
    return '<div class="practice-row'+(checked?' is-solved':'')+'"><label class="tracker-check">'
      +'<input type="checkbox" data-problem-check="'+e(item.id)+'" aria-label="Completed: '+e(item.title)+'" '+(checked?'checked':'')+'></label>'
      +'<button type="button" class="practice-problem" data-act="item" data-id="'+e(item.id)+'">'
      +'<span class="practice-problem-title"><strong>'+e(item.title)+'</strong>'
      +(bookmark?'<span title="Bookmarked">'+icon('bookmark',14)+'</span>':'')+(notes?.trim()||code?.trim()?'<span title="Saved notes or code">'+icon('book',14)+'</span>':'')
      +(revisit?'<span title="Flagged to revisit">'+icon('flag',14)+'</span>':'')+'</span>'
      +'<span class="practice-row-meta">'
      +(sourceNames.length?'<small class="practice-source-count" title="'+e(sourceNames.join(', '))+'">'+sourceNames.length+(sourceNames.length===1?' sheet':' sheets')+'</small>':'')
      +(['Learning','Needs revision'].includes(status)?'<small class="practice-status">'+e(status)+'</small>':'')
      +'<span class="practice-difficulty level-'+item.difficulty.toLowerCase()+'">'+e(item.difficulty)+'</span>'+icon('right',14)+'</span></button></div>';
  }).join('');
}

export function dsaResults(items,all,getStatus,getRecord,openGroups,filtering) {
  if (!items.length) return '<p class="empty">No problems match these filters.</p>';
  const full = grouped(all);
  return '<div class="catalogue-results-count" role="status">'+items.length+' '+(items.length===1?'problem':'problems')+'</div>'
    +'<div class="practice-groups">'+[...grouped(items)].map(([group,problems])=>{
      const total = full.get(group).length, done = completed(full.get(group),getStatus);
      const open = filtering || openGroups.has(group);
      return '<details class="practice-pattern" data-group="'+e(group)+'" '+(open?'open':'')+'>'
        +'<summary><span class="pattern-icon">'+icon('code',17)+'</span><strong>'+e(group)+'</strong>'
        +'<span class="pattern-progress"><small>'+done+' / '+total+' solved</small>'+bar(done,total,group+' solved')+'</span>'+icon('down',17)+'</summary>'
        +'<div class="practice-problems">'+(open?dsaProblemRows(problems,getStatus,getRecord):'')+'</div></details>';
    }).join('')+'</div>';
}
