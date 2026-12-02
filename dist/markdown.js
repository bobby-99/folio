import MarkdownIt from './vendor/markdown-it.js';
import Prism from './vendor/prism.js';

const parser = new MarkdownIt({html:false, breaks:true});
const aliases = {py:'python', js:'javascript', ts:'typescript', sh:'bash', shell:'bash', yml:'yaml', html:'markup', xml:'markup'};
const escape = parser.utils.escapeHtml;

function inferLanguage(source) {
  if (/^\s*(?:(?:async )?def \w+\s*\(|from \w+ import |class \w+(?:\([^\n]*\))?:)/m.test(source)) return 'python';
  if (/\b(?:public class|public static|System\.out\.)/.test(source)) return 'java';
  if (/^\s*(?:SELECT|WITH)\s.+\bFROM\b/ims.test(source)) return 'sql';
  if (/^\s*(?:const |let |function |export )/m.test(source)) return 'javascript';
  return '';
}

export function codeBlock(source, hint='') {
  const key=hint.trim().split(/\s+/)[0].toLowerCase();
  const language=(Object.hasOwn(aliases,key)?aliases[key]:key) || inferLanguage(source);
  const grammar=Object.hasOwn(Prism.languages,language) ? Prism.languages[language] : null;
  const highlighted=grammar && typeof grammar==='object' && source.length<=30000
    ? Prism.highlight(source,grammar,language)
    : escape(source);
  const label=language==='markup' ? (key==='xml'?'XML':'HTML') : language || 'Plain text';
  return '<div class="md-code"><div class="md-code-label">'+escape(label)+'</div><pre tabindex="0"><code>'+highlighted+'</code></pre></div>';
}
parser.renderer.rules.fence = (tokens,index) => codeBlock(tokens[index].content,tokens[index].info);
parser.renderer.rules.code_block = (tokens,index) => codeBlock(tokens[index].content);

parser.core.ruler.after('inline','task_lists',state=>{
  for (let i=2;i<state.tokens.length;i++) {
    const inline=state.tokens[i], item=state.tokens[i-2];
    const text=inline.children?.[0];
    if (inline.type!=='inline' || item.type!=='list_item_open' || text?.type!=='text') continue;
    const mark=/^\[([ xX])\](?:[ \t]+|$)/.exec(text.content);
    if (!mark) continue;
    item.attrJoin('class','md-task');
    text.content=text.content.slice(mark[0].length);
    const box=new state.Token('html_inline','',0);
    box.content='<input type="checkbox" disabled aria-label="Task completed"'+(mark[1]!==' '?' checked':'')+'> ';
    inline.children.unshift(box);
  }
});

// Older notes can contain a multiline snippet surrounded by single backticks.
parser.block.ruler.before('fence','legacy_code',(state,start,end,silent)=>{
  const line=state.src.slice(state.bMarks[start]+state.tShift[start],state.eMarks[start]);
  if (!line.startsWith('`') || line.startsWith('``') || line.slice(1).includes('`')) return false;
  for (let next=start+1;next<end;next++) {
    const text=state.src.slice(state.bMarks[next],state.eMarks[next]);
    if (!text.includes('`')) continue;
    if (!/^[^`]*`\s*$/.test(text)) return false;
    if (!silent) {
      const token=state.push('code_block','code',0);
      token.content=state.src.slice(state.bMarks[start]+state.tShift[start]+1,state.eMarks[next]).replace(/`\s*$/,'');
      token.map=[start,next+1];
      state.line=next+1;
    }
    return true;
  }
  return false;
});

export function markdown(raw) {
  return parser.render(String(raw||''));
}
