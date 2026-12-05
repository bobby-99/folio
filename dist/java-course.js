import {escape as e} from './engine.js';
import {codeBlock, markdown} from './markdown.js';
import foundations from './java/foundations.js';
import objects from './java/objects.js';
import collections from './java/collections.js';
import modern from './java/modern.js';
import runtime from './java/runtime.js';

export const units = [
  ['Language foundations', foundations],
  ['Objects and contracts', objects],
  ['Collections and functional Java', collections],
  ['Modern Java and design', modern],
  ['Runtime, concurrency and delivery', runtime]
];
export const lessons = units.flatMap(([, items]) => items);
export const javaLesson = id => lessons.find(([slug]) => slug === id);
const link = id => '#java/' + id;
export function exampleSource(body,members='') {
  return 'public class Main {\n'+(members?members.split('\n').map(line=>'    '+line).join('\n')+'\n\n':'')+'    public static void main(String[] args) throws Exception {\n'
    + body.split('\n').map(line => '        '+line).join('\n') + '\n    }\n}';
}

export function javaCourse(id, records) {
  const lesson = javaLesson(id);
  const position = lessons.indexOf(lesson);
  const done = slug => records['java-'+slug]?.status === 'Done';
  const count = lessons.filter(([slug]) => done(slug)).length;
  const next = lessons.find(([slug]) => !done(slug));
  const contents = units.map(([title, items]) => '<section><h3>'+e(title)+'</h3><ul>'
    +items.map(([slug,name])=>'<li><a href="'+link(slug)+'" '+(slug===id?'aria-current="page"':'')+'>'
      +e(name)+(done(slug)?' <span aria-label="Completed">✓</span>':'')+'</a></li>').join('')+'</ul></section>').join('');
  const overview = '<div class="java-overview"><h1>Core Java</h1><p>Work through Java 21 with runnable examples, output checks and short practice tasks.</p>'
    +'<div class="java-progress"><progress max="'+lessons.length+'" value="'+count+'" aria-label="Completed lessons"></progress><span>'+count+' of '+lessons.length+' complete</span></div></div>';
  const index = '<div class="java-index"><a class="btn primary" href="'+link(next?.[0] ?? lessons[0][0])+'">'+(count===0?'Start learning':next?'Continue learning':'Review first lesson')+'</a>'
    +'<div class="java-units">'+contents+'</div></div>';
  if (!lesson) return '<div class="java-course">'+overview+index+'</div>';

  const [slug,title,intro,example,output,explanation,exercise,solution,members] = lesson;
  const unit = units.find(([, items]) => items.includes(lesson))[0];
  const prev = lessons[position-1], following = lessons[position+1];
  const copy = '<button class="btn secondary" type="button" data-act="java-copy" data-id="'+slug+'">Copy Main.java</button>';
  return '<div class="java-course"><div class="java-lesson-layout"><details class="java-sidebar" open><summary>Course contents · '+count+'/'+lessons.length+'</summary><a href="#java">Core Java overview</a>'+contents+'</details>'
    +'<article class="java-article"><div class="eyebrow">'+e(unit)+' · Lesson '+(position+1)+' of '+lessons.length+'</div><h1>'+e(title)+'</h1>'
    +'<div class="markdown java-prose">'+markdown(intro)+'</div><h2>Read the code</h2><p>Predict the output, then check your answer.</p>'
    +codeBlock(members||slug==='hello'?exampleSource(example,members):example,'java')+'<div class="java-example-tools">'+copy+'</div>'
    +'<details class="java-reveal"><summary>Show expected output</summary>'+codeBlock(output,'text')+'</details>'
    +'<h2>How it works</h2><div class="markdown java-prose">'+markdown(explanation)+'</div>'
    +'<section class="java-exercise"><h2>Try it</h2><p>'+e(exercise)+'</p><details class="java-reveal"><summary>Show solution</summary>'
    +(solution.includes('\n')||/^(System\.|Counter\(|record |class |int |var )/.test(solution)?codeBlock(solution,'java'):'<p>'+e(solution)+'</p>')+'</details></section>'
    +'<button type="button" class="btn primary" aria-pressed="'+done(slug)+'" data-act="java-done" data-id="'+slug+'">'+(done(slug)?'Completed':'Mark complete')+'</button>'
    +'<nav class="java-lesson-links" aria-label="Lesson navigation">'+(prev?'<a href="'+link(prev[0])+'">Previous · '+e(prev[1])+'</a>':'<a href="#java">Course overview</a>')
    +(following?'<a href="'+link(following[0])+'">Next · '+e(following[1])+'</a>':'<a href="#java">Course overview</a>')+'</nav></article></div></div>';
}
