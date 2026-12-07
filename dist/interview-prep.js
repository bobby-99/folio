import {escape as e} from './engine.js';
import {codeBlock} from './markdown.js';
import {icon} from './icons.js';

const subjects = {
  sql: {
    name: 'SQL',
    description: 'Review 200 concept questions and work through 50 query problems, from fundamentals to advanced analytics.',
    icon: 'layers',
    language: 'sql',
    problemLabel: 'Query problems',
    referenceLabel: 'Sample tables',
    load: () => import('./prep/sql.js')
  }
};
const loaded = new Map();
const filterState = new Map();
const pageSize = 20;
const modes = {concepts:'Concept questions', problems:'Practice problems'};
const route = (subject, item) => '#prep' + (subject ? '/'+subject+(item ? '/'+item : '') : '');
const recordKey = (subject, item) => 'prep-'+subject+'-'+item;
const isDone = (records, subject, item) => records[recordKey(subject,item)]?.status === 'Done';

export function prepPath(hash = location.hash) {
  const [, subject, item] = hash.slice(1).split('/');
  return {subject,item};
}

export async function loadPrepSubject(subject) {
  if (!Object.hasOwn(subjects,subject) || loaded.has(subject)) return;
  const data = (await subjects[subject].load()).default;
  for (const item of data.items) {
    item.search = [item.label,item.title,item.group,...item.prompt.map(block=>block.text)].join(' ').toLowerCase();
  }
  loaded.set(subject,data);
}

function filtersFor(subject) {
  if (!filterState.has(subject)) filterState.set(subject,{kind:'concepts', query:'', group:'', status:'', priority:false, limit:pageSize});
  return filterState.get(subject);
}

function matches(item, filters, records, subject) {
  return item.kind===filters.kind
    && (!filters.group || item.group===filters.group)
    && (!filters.priority || item.priority)
    && (filters.status==='' || isDone(records,subject,item.id)===(filters.status==='reviewed'))
    && filters.query.trim().toLowerCase().split(/\s+/).every(word=>item.search.includes(word));
}

function textBlocks(blocks, language) {
  let html = '';
  let list = [];
  const flush = () => {
    if (list.length) html += '<ul>'+list.map(text=>'<li>'+e(text)+'</li>').join('')+'</ul>';
    list = [];
  };
  for (const {type,text} of blocks) {
    if (type==='list') list.push(text);
    else {
      flush();
      html += type==='code' ? codeBlock(text,language) : '<p>'+e(text)+'</p>';
    }
  }
  flush();
  return html;
}

function progress(records, subject, items) {
  const count = items.filter(item=>isDone(records,subject,item.id)).length;
  return '<div class="prep-progress"><progress value="'+count+'" max="'+Math.max(1,items.length)
    +'" aria-label="Reviewed entries"></progress><span>'+count+' / '+items.length+' reviewed</span></div>';
}

function reference(data, info) {
  if (!data.schema) return '';
  return '<details class="prep-reference"><summary>'+e(info.referenceLabel || 'Reference')+'</summary>'
    +(data.practiceNote?'<p>'+e(data.practiceNote)+'</p>':'')
    +codeBlock(data.schema,'text')+'</details>';
}

const entryType = item => item.kind==='concepts' ? 'Question' : 'Problem';
const priorityBadge = item => item.priority ? '<span class="prep-priority">★ Priority</span>' : '';
const selectOption = (value, title, selected) => '<option value="'+e(value)+'" '+(value===selected?'selected':'')+'>'+e(title)+'</option>';

function subjectHome(records) {
  return '<div class="prep-page"><div class="prep-intro"><h1>Interview prep</h1><p>Pick a subject to review concepts and work through practice problems.</p></div>'
    +'<section class="prep-subjects" aria-label="Subjects">'+Object.entries(subjects).map(([id,subject])=>{
      const items = loaded.get(id)?.items;
      return '<a class="prep-subject" href="'+route(id)+'">'+icon(subject.icon,24)
        +'<h2>'+e(subject.name)+'</h2><p>'+e(subject.description)+'</p>'
        +(items ? progress(records,id,items) : '')
        +'<span class="prep-open">Open subject '+icon('right',17)+'</span></a>';
    }).join('')+'</section><a class="prep-text-link" href="#questions">Browse the original interview bank</a></div>';
}

export function prepResults(subject, records) {
  const data = loaded.get(subject);
  const filters = filtersFor(subject);
  const items = data.items.filter(item=>matches(item,filters,records,subject));
  return '<p class="prep-count" role="status">'+items.length+' '+(items.length===1?'result':'results')+'</p>'
    +(items.length?'<ol class="prep-list">'+items.slice(0,filters.limit).map(item=>{
      const done = isDone(records,subject,item.id);
      return '<li><a href="'+route(subject,item.id)+'"><span class="prep-id">'+e(item.label)+'</span><span class="prep-row-title"><strong>'
        +e(item.title)+'</strong><small>'+e(item.group)+'</small></span>'+priorityBadge(item)
        +(done?'<span class="prep-reviewed">Reviewed</span>':'')+icon('right',16)+'</a></li>';
    }).join('')+'</ol>':'<p class="empty">No entries match these filters.</p>')
    +(items.length>filters.limit?'<button class="btn secondary prep-more" data-act="prep-more">Show '+Math.min(pageSize,items.length-filters.limit)+' more</button>':'');
}

function subjectList(subject, info, data, records) {
  const filters = filtersFor(subject);
  const groups = [...new Set(data.items.filter(item=>item.kind===filters.kind).map(item=>item.group))];
  return '<div class="prep-intro"><h1>'+e(info.name)+' interview prep</h1><p>'+e(info.description)+'</p>'
    +progress(records,subject,data.items)+'</div><div class="prep-study">'
    +'<div class="prep-controls"><div class="prep-modes" role="group" aria-label="Entry type">'
    +Object.entries(modes).map(([kind,label])=>'<button type="button" data-act="prep-mode" data-value="'+kind
      +'" aria-pressed="'+(filters.kind===kind)+'">'+e(kind==='problems' && info.problemLabel ? info.problemLabel : label)+' <span>'
      +data.items.filter(item=>item.kind===kind).length+'</span></button>').join('')+'</div>'
    +'<div class="prep-filters"><label>Search <input id="prep-search" type="search" placeholder="Search titles or numbers" value="'+e(filters.query)+'"></label>'
    +'<label>'+(filters.kind==='concepts'?'Topic':'Difficulty')+'<select id="prep-group">'
    +selectOption('','All',filters.group)+groups.map(group=>selectOption(group,group,filters.group)).join('')+'</select></label>'
    +'<label>Review status<select id="prep-status">'+[['','All'],['unreviewed','To review'],['reviewed','Reviewed']].map(([value,label])=>selectOption(value,label,filters.status)).join('')+'</select></label></div>'
    +(filters.kind==='concepts'?'<label class="prep-check"><input type="checkbox" id="prep-priority" '+(filters.priority?'checked':'')+'> Priority questions only</label>':'')
    +reference(data,info)+'</div><div id="prep-results">'+prepResults(subject,records)+'</div></div>';
}

function entryDetail(subject, info, data, item, records) {
  const filters = filtersFor(subject);
  const matching = data.items.filter(entry=>matches(entry,filters,records,subject));
  const sequence = matching.includes(item) ? matching : data.items.filter(entry=>entry.kind===item.kind);
  const index = sequence.indexOf(item);
  const previous = sequence[index-1], following = sequence[index+1];
  const done = isDone(records,subject,item.id);
  return '<article class="prep-detail"><div class="prep-entry-meta">'+e(info.name)+' · '+e(entryType(item))+' '+e(item.label.slice(1))
    +' · '+e(item.group)+priorityBadge(item)+'</div><h1>'+e(item.title)+'</h1>'
    +'<div class="prep-copy">'+textBlocks(item.prompt,info.language)+'</div>'+reference(data,info)
    +'<details class="prep-answer"><summary>'+(item.kind==='concepts'?'Reveal answer':'Reveal solution')+'</summary>'
    +'<div class="prep-copy">'+textBlocks(item.solution,info.language)+'</div></details>'
    +'<button type="button" class="btn primary" data-act="prep-reviewed" data-id="'+e(item.id)+'" aria-pressed="'+done+'">'
    +(done?'Reviewed':'Mark reviewed')+'</button>'
    +'<nav class="prep-entry-nav" aria-label="Question navigation">'
    +(previous?'<a href="'+route(subject,previous.id)+'">Previous · '+e(previous.label)+'</a>':'<a href="'+route(subject)+'">Back to '+e(info.name)+'</a>')
    +(following?'<a href="'+route(subject,following.id)+'">Next · '+e(following.label)+'</a>':'<a href="'+route(subject)+'">All '+e(info.name)+' entries</a>')
    +'</nav></article>';
}

export function renderPrep({subject,item}, records) {
  const info = Object.hasOwn(subjects,subject) ? subjects[subject] : undefined;
  if (!info) return subjectHome(records);
  const data = loaded.get(subject);
  const entry = item && data?.items.find(value=>value.id===item);
  if (entry && filtersFor(subject).kind!==entry.kind) prepFilter(subject,'kind',entry.kind);
  return '<div class="prep-page"><nav class="prep-breadcrumb" aria-label="Interview prep breadcrumb"><a href="#prep">Interview prep</a>'
    +(item?' / <a href="'+route(subject)+'">'+e(info.name)+'</a>':'')+'</nav>'
    +(!data?'<p class="loading">Opening '+e(info.name)+'…</p>'
      :entry?entryDetail(subject,info,data,entry,records)
      :item?'<p>Entry unavailable. <a href="'+route(subject)+'">Browse '+e(info.name)+'</a></p>'
      :subjectList(subject,info,data,records))+'</div>';
}

export function prepFilter(subject, key, value) {
  const filters = filtersFor(subject);
  filters[key] = value;
  if (key==='kind') Object.assign(filters,{group:'',priority:false});
  filters.limit = pageSize;
}

export function prepMore(subject) {
  filtersFor(subject).limit += pageSize;
}

export function prepReview(subject, item, records) {
  if (!loaded.get(subject)?.items.some(entry=>entry.id===item)) return;
  const done = !isDone(records,subject,item);
  records[recordKey(subject,item)] = {status:done?'Done':'Not started'};
  return done;
}
