'use strict';
const $=s=>document.querySelector(s);
const iMap={
 tree:'<rect x="2" y="9" width="6" height="6" rx="1.5"/><rect x="16" y="2" width="6" height="5" rx="1.5"/><rect x="16" y="17" width="6" height="5" rx="1.5"/><path d="M8 12h2q2 0 2-2V6.5a2 2 0 0 1 2-2h2m-6 7.5q2 0 2 2v3.5a2 2 0 0 0 2 2h2"/>',
 list:'<path d="M8 5h13M8 12h13M8 19h13"/><path stroke-width="3" d="M3 5h.01M3 12h.01M3 19h.01"/>',
 focus:'<path d="M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5"/>',
 shrink:'<path d="M9 3v6H3m12-6v6h6M9 21v-6H3m12 6v-6h6"/>',
 link:'<path d="m9 15 6-6M7 10l-2.5 2.5a5 5 0 1 0 7 7L14 17m3-3 2.5-2.5a5 5 0 0 0-7-7L10 7"/>',
 blank:'<circle cx="12" cy="12" r="9"/>',
 flag:'<path d="M4 21V4c6-5 10 5 16 0v11c-6 5-10-5-16 0"/>',
 right:'<path d="m9 6 6 6-6 6"/>',

 book:'<path d="M12 6C9 4 6 3.5 2 4.5v15c4-1 7-.5 10 1.5 3-2 6-2.5 10-1.5v-15C18 3.5 15 4 12 6v15"/>',
 bookmark:'<path d="M5 5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16l-7-4.8L5 21z"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
 search:'<circle cx="10.7" cy="10.7" r="7.4"/><path d="m16.4 16.4 4.4 4.4"/>',
 x:'<path d="m6 6 12 12M6 18 18 6"/>',
 moon:'<path d="M20.9 13.2a9 9 0 0 1-10-10.1A9 9 0 1 0 20.9 13.2Z"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5m13 13L20 20M4 20l1.5-1.5m13-13L20 4"/>',
 menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
 down:'<path d="m6 9 6 6 6-6"/>',up:'<path d="m6 15 6-6 6 6"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.5v.1"/>',
 chart:'<path d="M4 20V12m7 8V4m7 16V8" stroke-width="3"/>',
 device:'<rect width="19" height="13" rx="2" x="2.5" y="3.5"/><path d="M8 20h8m-4 0v-3.5"/>',
 library:'<path d="M4 4v16m4-16v16m4-14v14m3-16 5 15"/>',
 dice:'<rect width="18" height="18" x="3" y="3" rx="4"/><path stroke-width="2.7" d="M8 8h.1m7.9 0h.1M12 12h.1m-4 4h.1m7.9 0h.1"/>',
 check:'<path d="m4.5 12 5 5L20 6"/>',
 circle:'<circle cx="12" cy="12" r="9"/><path d="m8.1 12 2.5 2.5 5.2-5.2"/>',
 note:'<rect x="4" y="3" width="16" height="18" rx="2.5"/><path d="M8 8h8m-8 4h8m-8 4h4"/>',
 layers:'<path d="m12 3 10 5-10 5L2 8l10-5ZM2 12l10 5 10-5M2 16l10 5 10-5"/>',
 bulb:'<path d="M9 18h6m-5 3h4m-5-6c0-2-3.8-2.8-3.8-7a6.8 6.8 0 0 1 13.6 0c0 4.2-3.8 5-3.8 7Z"/>'
};
function icon(name){return `<svg class="glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${iMap[name]}</svg>`}
document.querySelectorAll('[data-icon]').forEach(e=>e.outerHTML=icon(e.dataset.icon));
const chapters=[
 [1,'第一章','预备知识与基本概念','预备知识与随机过程的基本概念','30–35'],
 [2,'第二章','泊松过程及其推广','泊松过程及其推广','74–77'],
 [3,'第三章','马尔可夫链','马尔可夫链','124–129'],
 [6,'第六章','连续参数马尔可夫链','连续参数马尔可夫链','271–277'],
 [0,'课堂练习','作业补充题','作业补充题','']
].map(([id,num,name,full,pages])=>({id,num,name,full,pages,items:BANK.filter(q=>q.ch===id)}));
const chapter=id=>chapters.find(c=>c.id===id);
const byId=new Map(BANK.map(q=>[q.id,q]));
const clean=s=>s.normalize('NFKC').toLowerCase().replace(/\s+|[\\{}$]/g,'').replaceAll('马尔科夫','马尔可夫').replaceAll('波松','泊松').replaceAll('poisson','泊松').replaceAll('markov','马尔可夫');
for(const q of BANK)q.key=clean([q.id,q.title,q.q,chapter(q.ch).num,chapter(q.ch).full,q.hw?'第'+q.hw+'次作业':''].join(' '));
let prefs={stars:[],done:[],recent:[],quiz:false};let canSave=true;
try{Object.assign(prefs,JSON.parse(localStorage.getItem('sp26-notebook')||'{}'))}catch(e){canSave=false}
for (const k of ['stars','done','recent'])prefs[k]=Array.isArray(prefs[k])?prefs[k].filter(id=>byId.has(id)):[];
function save(){
 try{localStorage.setItem('sp26-notebook',JSON.stringify(prefs))}catch(e){canSave=false}
 if(!canSave)$('.local-info span').textContent='当前仅保留本次会话进度';
}
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
let noticeTime;
function notify(msg){
 const box=$('#toast');box.textContent=msg;box.hidden=false;
 clearTimeout(noticeTime);noticeTime=setTimeout(()=>box.hidden=true,1750);
}
function themeIcon(){
 const dark=document.documentElement.dataset.theme==='dark';$('#theme').innerHTML=icon(dark?'sun':'moon');$('#theme').title=dark?'切换浅色模式':'切换深色模式';$('#theme').setAttribute('aria-label',$('#theme').title);
}
$('#theme').onclick=()=>{
 const v=document.documentElement.dataset.theme==='dark'?'light':'dark';document.documentElement.dataset.theme=v;themeIcon();
 try{localStorage.setItem('sp26-theme',v)}catch(e){}
};themeIcon();
function math(tex,display){
 try{return katex.renderToString(tex.trim(),{throwOnError:true,trust:false,strict:'ignore',displayMode:display,output:'htmlAndMathml'})}
 catch(e){return esc(tex)}
}
function textMarkup(t){return esc(t).replace(/\\(?:qquad|quad)\b/g,'　').replace(/\\%/g,'%').replace(/\n+/g,' ')}
function inline(t){
 const parts=t.split(/(\$[^$]+?\$)/g);
 return parts.map(v=>v.startsWith('$')&&v.endsWith('$')?'<span class="inline">'+math(v.slice(1,-1),false)+'</span>':textMarkup(v)).join('').replace(/\*\*(.*?)\*\*/gs,'<strong>$1</strong>');
}
function prose(t){
 return t.split(/(\$\$[\s\S]+?\$\$|@@\d+@@|%%[\s\S]*?%%)/g).map(v=>{
  if(v.startsWith('$$'))return '<div class="math-line">'+math(v.slice(2,-2),true)+'</div>';
  if(v.startsWith('@@'))return `<button class="figure" data-act="figure" aria-label="放大状态转移图"><img class="diagram" src="figures/chain-${v.slice(2,-2)}.svg" alt="本题的马尔可夫链状态转移图"><span>${icon('focus')}放大转移图</span></button>`;
  if(v.startsWith('%%'))return '<div class="note"><strong>校注　</strong>'+inline(v.slice(2,-2))+'</div>';
  return v.split(/\n\s*\n/).map(raw=>raw.trim()).filter(Boolean).map(p=>'<p>'+inline(p)+'</p>').join('');
 }).join('');
}
// 复习分类只用于检索，题号与题解沿用教材题库。
const topics={
 1:[
 ['概率基础','1 2 5 11 13'],['σ 域与可测性','3 4 7 8 9'],['极限与收敛','6 10'],
 ['分布与变换','12 15 16 17 18 19 23 24 25 26 27 34'],['期望与方差','14 20 21 22 28'],
 ['随机过程','29 30 31 32 33']],
 2:[
 ['泊松过程','1 2 3 5 6 10 18 25 26 27 29 30'],['分布与变换','4 9 22 23 24'],
 ['非时齐过程','7 8'],['复合与混合','11 12 28'],['排队模型','13 15'],['更新过程','14 16 17 19 20 21']],
 3:[
 ['首达与首返','1 4 5 8 20 21'],['转移概率','2 3 13 17'],['平稳分布','6 7'],
 ['随机游动','9 10 11 14 18 19'],['状态分类','12 15 16']],
 6:[
 ['转移概率','1 2 23 24 25 26'],['泊松过程','3 4'],['生灭过程','5 6 7 8 16 17 18'],
 ['排队模型','9 10 12 13 14'],['可逆性','11'],['停时与首达','15 19 20 21 22 27']],
 0:[['更新过程','5-A 5-B 5-C 5-D 5-E 5-F'],['状态分类','7-1 7-2'],['生灭过程','10-1 10-2'],['排队模型','10-3']]
};
const colors=new Map();
for(const c of chapters) for(const [index,[name,ids]] of topics[c.id].entries()){
 if(!colors.has(name))colors.set(name,index);
 for(const n of ids.split(' ')){
  const q=byId.get(c.id?c.id+'.'+n:n);
  q.topic=name;q.key+=clean(name);
 }
}
const input=$('#search');
const course=BANK.filter(q=>q.ch);
const isDone=q=>prefs.done.includes(q.id);
const isStar=q=>prefs.stars.includes(q.id);
const countDone=rows=>rows.filter(isDone).length;
const filters={all:()=>true,hw:q=>!!q.hw,undone:q=>!isDone(q),done:isDone};
const choices={all:'全部', hw:'作业题',undone:'未掌握',done:'已掌握'};
const defaultView={mode:'bank',ch:1,filter:'all',query:'',topic:'',open:null};
let state={...defaultView}, visible=[], sequence=[], shown=false, focused=false;
function baseRows(){
 if(state.query){
  const term=state.query.replace(/^习题\s*/,'');
  const val=clean(term).toUpperCase(), exact=byId.get(val);
  if(exact)return [exact];
  if(/^\d+[.-]\w*$/.test(val))return BANK.filter(q=>q.id.startsWith(val));
  const words=term.split(/\s+/).map(clean);
  return BANK.filter(q=>words.every(w=>q.key.includes(w)));
 }
 if(state.mode==='bank')return chapter(state.ch).items;
 return prefs[state.mode].map(k=>byId.get(k)).filter(Boolean);
}
function listTitle(){
 if(state.query)return '搜索结果';
 if(state.mode==='bank')return chapter(state.ch).full;
 return state.mode==='recent'?'最近浏览':'我的收藏';
}
function meter(label,rows){
 const n=countDone(rows),total=rows.length;
 return '<div class="ratio"><span>'+label+'</span><span><b>'+n+'</b> / '+total+'</span></div><div class="bar" role="progressbar" aria-label="'+label+'" aria-valuenow="'+n+'" aria-valuemin="0" aria-valuemax="'+total+'"><span style="width:'+n*100/total+'%"></span></div>';
}
function progress(){
 const c=chapter(state.ch),rows=baseRows();
 const book=state.mode==='bank'&&!state.query;
 $('#progress').innerHTML=meter('教材已掌握',course)+(rows.length?meter((book?(c.id?c.num:'补充题'):'当前列表')+'已掌握',rows):'');
 $('#mprogress').textContent='已掌握 '+countDone(course)+' / '+course.length;
}
function topNav(){
 for(const b of document.querySelectorAll('#nav button')){
  if(b.dataset.mode===state.mode&&!state.query)b.setAttribute('aria-current','page');
  else b.removeAttribute('aria-current');
 }
 $('#cancel-search').hidden=(!state.query||!!state.open)&&!document.documentElement.classList.contains('searching');
 $('.searchbox kbd').hidden=!!state.query&&!state.open;
 for(const el of document.querySelectorAll('.quiz'))el.setAttribute('aria-checked',String(!!prefs.quiz));
}
function chapterNav(){
 $('#chapterlist').innerHTML=chapters.map(c=>{
  const active=state.mode==='bank'&&state.ch===c.id&&!state.query;
  return (c.id?'':'<div class="divider"></div>')+`<button data-ch="${c.id}" class="chapter" ${active?'aria-current="true"':''} aria-label="${c.num} ${c.full}，${c.items.length} 题"><span class="ch-icon">${c.id?String(c.id).padStart(2,'0'):icon('layers')}</span><span>${c.name}</span><span class="ch-num">${c.items.length}</span></button>`;
 }).join('');
}
// 章首插图。图层独立于题干中的教材插图。
const artwork=new Map();
function cover(ch){
 if(artwork.has(ch))return artwork.get(ch);
 const round=n=>Math.round(n*10)/10;
 const path=(points,color,width,opacity,extra='')=>`<path d="M${points.join('L')}" fill="none" stroke="${color}" stroke-width="${width}" opacity="${opacity}" ${extra}/>`;
 const dot=(x,y,r=3)=>`<circle cx="${x}" cy="${y}" r="${r+5}" fill="#ddfaff" opacity=".15"/><circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/>`;
 let svg=`<svg viewBox="0 0 490 164" fill="none" xmlns="http://www.w3.org/2000/svg"><defs>
 <linearGradient id="ridge" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#88edff" stop-opacity=".35"/><stop offset="1" stop-color="#4468f2" stop-opacity=".03"/></linearGradient>
 <linearGradient id="ink"><stop stop-color="#78a9ff" stop-opacity=".1"/><stop offset=".47" stop-color="#cdfaff"/><stop offset=".82" stop-color="#ffffff"/><stop offset="1" stop-color="#a2e3ff"/></linearGradient>
 <pattern id="graph" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M0 24V0H24" stroke="#effaff" stroke-opacity=".15"/><circle cx="0" cy="0" r="1.6" fill="#dbf5ff" opacity=".55"/></pattern></defs>
 <rect width="490" height="164" fill="url(#graph)"/>`;
 let seed=587;
 const random=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
 if(ch===2){
  for(let j=0;j<8;j++){
   let y=151, x=66, points=[[35,y]],nodes='';
   while(x<500){
    x+=14+random()*49;
    points.push([round(x),y]);
    y-=10;
    points.push([round(x),y]);
    if(j===7&&x>105)nodes+=dot(round(x),y,2.6);
   }
   svg+=path(points,j===7?'#ffffff':j===5?'#82fff2':'#bce7ff',j===7?2.15:1.25,j===7?1:.4)+nodes;
  }
 }else if(ch===3||ch===6){
  const nodes=ch===3?[[124,96],[219,41],[245,127],[340,84],[419,33],[454,124]]:[[110,96],[198,96],[286,96],[374,96],[462,96]];
  const edges=ch===3?[[0,1],[0,2],[1,2],[1,3],[3,2],[3,4],[3,5],[4,5]]:[[0,1],[1,2],[2,3],[3,4]];
  for(const [a,b] of edges){
   const [x,y]=nodes[a],[X,Y]=nodes[b];
   for(const k of [-1,1]){
    const cx=(x+X)/2-(Y-y)*k*.32, cy=(y+Y)/2+(X-x)*k*.32;
    svg+=`<path d="M${x} ${y} Q${cx} ${cy} ${X} ${Y}" stroke="#e6faff" opacity=".72" stroke-width="1.4"/>`;
    svg+=dot((x+2*cx+X)/4,(y+2*cy+Y)/4,1.7);
   }
  }
  for(const [x,y] of nodes)svg+=`<circle cx="${x}" cy="${y}" r="17" fill="#558ffc" stroke="#bdedff" stroke-width="1.3"/>`+dot(x,y,4);
 }else{
  const pt=(u,t)=>{
   const x=u+125*t;
   const h=107*Math.exp(-(((u-210)/59)**2))+37*Math.exp(-(((u-394)/46)**2));
   return [round(x),round(112+59*t-.052*(u-170)-h*(1-.66*t*t))];
  };
  for(let j=0;j<=27;j++){
   const t=j/28,points=[];
   for(let u=-80;u<530;u+=3)points.push(pt(u,t));
   svg+=`<path d="M${points.join('L')}L640 242H-80Z" fill="url(#ridge)" opacity="${j===0?1:.12}"/>`;
   svg+=path(points,'url(#ink)',j%9===0?1.6:.95,j%9===0?.97:.66);
  }
  for(let i=0;i<=445;i+=11){
   const pts=[];
   for(let j=0;j<=27;j++)pts.push(pt(i,j/28));
   svg+=path(pts,'#bbf6ff',.8,.36);
  }
  for(const [u,t] of [[99,.3],[163,.62],[207,.22],[257,.62],[395,0],[329,.4],[152,.04]]){
   const [x,y]=pt(u,t);
   svg+=path([[x,y],[x,y+85]],'#effbff',1,.65,'stroke-dasharray="3 4"')+dot(x,y,2.9);
  }
 }
 svg+='</svg>';artwork.set(ch,svg);return svg;
}
function banner(rows){
 const c=chapter(state.ch),book=state.mode==='bank'&&!state.query,head=listTitle();
 $('#banner').classList.toggle('compact',!book);
 $('#art').innerHTML=cover(book?c.id:0);
 $('#eyebrow').textContent=state.query?'全站搜索':book?c.num:'我的练习';
 $('#heading').textContent=head;document.title=head+' · 随机过程习题室';
 const right=book&&c.id?'教材第 '+c.pages+' 页':book?'第 5、7、10 次作业':state.query?'“'+esc(Array.from(state.query).slice(0,18).join(''))+(Array.from(state.query).length>18?'…':'')+'”':'已掌握 '+countDone(rows)+' 道';
 $('#stats').innerHTML=`<span>${icon('note')}${rows.length} 道习题</span><i></i><span>${icon(book?'book':state.query?'search':'circle')}${right}</span>`;
}
function listControls(rows){
 const names=[...new Set(rows.map(q=>q.topic))];
 if(!names.includes(state.topic))state.topic='';
 const subset=rows.filter(q=>!state.topic||q.topic===state.topic);
 const keys=Object.keys(choices).filter(k=>k!=='hw'||(rows.some(q=>q.hw)&&!rows.every(q=>q.hw)));
 if(!keys.includes(state.filter))state.filter='all';
 $('#tabs').innerHTML=keys.map(k=>`<button data-filter="${k}" aria-pressed="${state.filter===k}">${choices[k]}<span>${subset.filter(filters[k]).length}</span></button>`).join('');
 $('#topic').innerHTML='<option value="">全部知识点</option>'+names.map(name=>`<option value="${name}">${name}</option>`).join('');
 $('#topic').value=state.topic;
 $('#topic-name').textContent=state.topic||'知识点';
 $('.topic-select').classList.toggle('picked',!!state.topic);
 visible=subset.filter(filters[state.filter]);
 $('[data-act=random]').disabled=!visible.length;
 $('#tablehead').hidden=rows.length===0;
}
function bookmark(q){
 const on=isStar(q);
 return `<button class="icon star" data-act="star" data-id="${q.id}" title="${on?'取消收藏':'收藏本题'}" aria-pressed="${on}" aria-label="${on?'取消收藏':'收藏'}习题 ${q.id}">${icon('bookmark')}</button>`;
}
function mastery(q,full=false){
 const on=isDone(q);
 return `<button class="master ${full?'full':'icon'}" data-act="master" data-id="${q.id}" title="${on?'取消已掌握':'标为掌握'}" aria-pressed="${on}" aria-label="${on?'取消已掌握':'标为掌握'}习题 ${q.id}">${icon(on||full?'circle':'blank')}${full?(on?'已掌握':'标为掌握'):''}</button>`;
}
function row(q){
 return `<div class="grid-row entry" data-row="${q.id}">
 <span class="num">${q.id}</span><div class="row-name"><a class="question-link" href="#q/${q.id}" data-question="${q.id}" aria-label="习题 ${q.id} ${esc(q.title)}">${esc(q.title)}</a>${q.hw&&q.ch?'<span class="homework" title="第 '+q.hw+' 次作业">作业</span>':''}</div>
 <div class="topic-cell"><button class="tag tag-${colors.get(q.topic)}" data-topic="${q.topic}" title="筛选${q.topic}">${q.topic}</button>${q.hw&&q.ch?'<span class="homework">作业</span>':''}</div>
 <span class="page-col">${q.page||'—'}</span>${mastery(q)}${bookmark(q)}</div>`;
}
function empty(rows){
 const [symbol,h,p,button]=rows.length?['circle','当前筛选下没有习题','可以切换回全部习题继续练习。','清除筛选']:state.query?['search','没有找到匹配的题目','试试题号 6.17，或搜索“生灭过程”。','清空搜索']:state.mode==='stars'?['bookmark','还没有收藏习题','点击习题右侧的书签，即可留到这里复习。','去做练习']:['clock','还没有浏览记录','读过的习题会按浏览时间保存在这里。','去做练习'];
 return `<div class="empty">${icon(symbol)}<h3>${h}</h3><p>${p}</p><button class="primary" data-act="recover">${button}</button></div>`;
}
// The review tree reuses the reader and its history. Only display preferences
// live in the notebook. No exercise text is duplicated in the diagram.
const tree=$('#map-tree'),branchList=$('#branches'),methodList=$('#methods');
const branchPrefs=(prefs.reviewBranches ??= {});
const foldedMaps=(prefs.foldedMaps ??= {});
function branchIndex(ch){
 const i=Number(branchPrefs[ch]);
 return Number.isInteger(i)&&reviewMaps[ch]?.branches[i]?i:0;
}
function selectedBranch(ch){return reviewMaps[ch].branches[branchIndex(ch)]}
function renderMap(){
 const {ch,mode,query}=state;
 const data=reviewMaps[ch],panel=$('#review');
 panel.hidden=mode!=='bank'||!!query||!data;
 if(panel.hidden)return;
 const open=!foldedMaps[ch];
 tree.hidden=$('#map-modes').hidden=!open;
 guide.setChapter(ch);
 $('#map-toggle').setAttribute('aria-expanded',String(open));
 $('#map-toggle').innerHTML=(open?'收起':'展开')+icon(open?'up':'down');
 if(!open)return;
 $('#map-root').textContent=data.root;
 if(branchList.dataset.chapter!==String(ch)){
  branchList.dataset.chapter=ch;
  branchList.innerHTML=data.branches.map((b,i)=>{
   const count=b.leaves.reduce((n,row)=>n+row[2].length,0);
   return `<button data-branch="${i}" class="branch ink-${i}" aria-controls="methods" aria-label="${b.name}，${count} 道题"><span class="branch-label">${b.name}</span><span class="branch-mini">${b.short}</span><span class="branch-count">${count}</span></button>`;
  }).join('');
 }
 renderBranch();
}
function renderBranch(){
 const ch=state.ch,i=branchIndex(ch),branch=selectedBranch(ch);
 for(const button of branchList.children)button.setAttribute('aria-pressed',String(+button.dataset.branch===i));
 methodList.className='ink-'+i;
 methodList.innerHTML=`<span class="branch-summary">${branch.name}</span>`+branch.leaves.map(([headline,detail,numbers],j)=>{
  const links=numbers.map(n=>{
   const q=byId.get(ch+'.'+n),done=isDone(q);
   const description='习题 '+q.id+' '+esc(q.title)+(done?'，已掌握':'');
   return `<a href="#q/${q.id}" data-question="${q.id}" aria-label="${description}" title="${description}">${done?icon('check'):''}${q.id}</a>`;
  }).join('');
  return guide.preview(ch,i*3+j,headline,detail,links);
 }).join('');
 scheduleTree();
}
function selectBranch(i){
 if(i===branchIndex(state.ch))return;
 branchPrefs[state.ch]=i;save();renderBranch();
}
function foldMap(){
 const ch=state.ch;foldedMaps[ch]=!foldedMaps[ch];save();renderMap();
}
// Connect the actual element centers, so resizing, font changes and formula
// wrapping never require fixed-height labels or a raster version of the map.
let drawFrame;
function scheduleTree(){
 cancelAnimationFrame(drawFrame);
 drawFrame=requestAnimationFrame(drawTree);
}
function drawTree(){
 if(!tree.offsetWidth)return;
 fitFormulas(methodList);
 const board=tree.getBoundingClientRect(),root=$('#map-root');
 const stacked=getComputedStyle(tree).getPropertyValue('--stacked').trim()==='1';
 const box=el=>{
  const {left,top,width,height}=el.getBoundingClientRect();
  const l=left-board.left,t=top-board.top;
  return {l,t,r:l+width,b:t+height,x:l+width/2,y:t+height/2};
 };
 const stem=box(root);
 const active=branchIndex(state.ch);
 let svg='';
 function curve(path,i,faint=false){
  svg+=`<path class="ink-${i}" d="${path}" stroke-opacity="${faint ? .53 : .88}" stroke-width="${faint?1.45:1.9}"/>`;
 }
 function join(a,b,i,faint=false){
  const k=(b.l-a.r)*.55;
  curve(`M${a.r-1},${a.y}C${a.r+k},${a.y} ${b.l-k},${b.y} ${b.l+1},${b.y}`,i,faint);
 }
 const branches=[...branchList.children].map(box);
 branches.forEach((b,i)=>{
  if(!stacked){join(stem,b,i,i!==active);return}
  const y=(stem.b+b.t)/2;
  curve(`M${stem.x},${stem.b-1}C${stem.x},${y+7} ${b.x},${y-7} ${b.x},${b.t+1}`,i,i!==active);
 });
 const source=branches[active];
 const endNodes=[...methodList.querySelectorAll('.method')].map(el=>box(el.querySelector('h4')));
 if(stacked){
  const x=endNodes[0].l-17;
  curve(`M${source.x},${source.b-1}v5q0 10 -10 10H${x+10}q-10 0 -10 10V${endNodes.at(-1).y-9}`,active);
 }
 endNodes.forEach((b,n)=>{
  const x=b.l-9;
  if(stacked){
   const start=x-8;
   curve(n===endNodes.length-1?`M${start},${b.y-9}q0 9 8 9`:`M${start},${b.y}H${x}`,active);
  }else join(source,{l:x,y:b.y},active);
  svg+=`<circle class="ink-${active}" cx="${x}" cy="${b.y}" r="3.4"/>`;
 });
 $('#connectors').innerHTML=svg;
}
const reviewObserver=new ResizeObserver(scheduleTree);
[tree,branchList,methodList].forEach(el=>reviewObserver.observe(el));
document.fonts?.addEventListener('loadingdone',scheduleTree);

function overview(){
 const rows=baseRows();
 chapterNav();progress();banner(rows);renderMap();listControls(rows);
 $('#list').innerHTML=visible.length?visible.map(row).join(''):empty(rows);
 $('#announce').textContent='共 '+visible.length+' 道匹配的习题';
 $('#foot').hidden=!visible.length;
 $('#foot').innerHTML=`<span>共 ${visible.length} 道习题</span><button data-act="top">回到顶部</button>`;
}
// 阅读器只渲染当前一题。每次切题都沿用进入阅读器时的顺序。
function fitMath(){
 if(!state.open)return;
 fitFormulas($('#paper'));
}
function fitFormulas(container){
 const spans=Array.from(container.querySelectorAll('.inline'));
 spans.forEach(el=>el.classList.remove('long'));
 const wide=spans.filter(el=>el.scrollWidth>el.parentElement.clientWidth-2);
 wide.forEach(el=>el.classList.add('long'));
 for(const el of container.querySelectorAll('.math-line,.inline.long')){
  if(el.scrollWidth>el.clientWidth+1){el.tabIndex=0;el.title='左右滑动查看完整公式'}
  else{el.removeAttribute('tabindex');el.removeAttribute('title')}
 }
}
let fitFrame;
function scheduleFit(){
 cancelAnimationFrame(fitFrame);fitFrame=requestAnimationFrame(fitMath);
}
window.addEventListener('resize',scheduleFit);
document.fonts?.addEventListener('loadingdone',scheduleFit);
function numberParts(el){
 for(const p of el.querySelectorAll('p')){
  const first=p.firstChild?.nodeType===3?p.firstChild:p.querySelector(':scope > strong:first-child')?.firstChild;
  if(first?.nodeType!==3)continue;
  const match=first.data.match(/^[（(](\d{1,2})[）)]\s*/);
  if(!match)continue;
  first.deleteData(0,match[0].length);
  p.classList.add('part');
  const number=document.createElement('span');number.className='part-no';number.textContent=match[1];
  p.prepend(number);
 }
}
const viewer=$('#figure-view');
let zoom=1;
function resizeDiagram(value){
 const frame=$('#canvas');
 const middle=(frame.scrollLeft+frame.clientWidth/2)/zoom;
 zoom=Math.min(4,Math.max(1,value));
 $('#canvas img').style.width=(zoom*100)+'%';
 frame.scrollLeft=middle*zoom-frame.clientWidth/2;
 $('#smaller').disabled=zoom===1;
 $('#larger').disabled=zoom===4;
}
function showDiagram(source){
 $('#figure-title').textContent='习题 '+state.open+' · 状态转移图';
 $('#canvas img').src=source.src;viewer.showModal();
 zoom=1;$('#canvas').scrollTo(0,0);
 resizeDiagram(innerWidth<=620?2:1);
}
$('#larger').onclick=()=>resizeDiagram(zoom+.5);
$('#smaller').onclick=()=>resizeDiagram(zoom-.5);
$('#fit').onclick=()=>resizeDiagram(1);
$('#close-figure').onclick=()=>viewer.close();
viewer.onclick=e=>{if(e.target===viewer)viewer.close()};
function solution(){
 const q=byId.get(state.open);
 const source=q.hw?'第 '+q.hw+' 次作业':q.provided?'已有详解':'补写解答';
 $('#answer-btn').innerHTML=`<span>${icon('bulb')}参考解答</span><small>${source}</small><span class="show-title">${shown?'收起解答':'查看解答'}${icon(shown?'up':'down')}</span>`;
 $('#answer-btn').setAttribute('aria-expanded',String(shown));
 const body=$('#answer-text');body.hidden=!shown;
 if(shown&&!body.hasChildNodes()){body.innerHTML=prose(q.a);numberParts(body)}
 scheduleFit();
}
function sequenceFor(q){
 if(visible.length===1&&state.query&&byId.get(clean(state.query.replace(/^习题\s*/,'')).toUpperCase())===q)return chapter(q.ch).items;
 return visible.includes(q)?visible:chapter(q.ch).items;
}
function navList(q){
 const standalone=state.query&&sequence===chapter(q.ch).items;
 const title=standalone?chapter(q.ch).full:listTitle();
 const caption=state.trail?(state.fromGuide?'本章讲义 · ':'复习思路图 · ')+esc(state.trail):standalone?(q.ch?chapter(q.ch).num:'补充题'):[state.topic,state.filter==='all'?'':choices[state.filter]].filter(Boolean).join(' · ');
 $('#navcontext').innerHTML=`<h2>${title}</h2><span>${caption?caption+' · ':''}${sequence.length} 道习题</span>`;
 const index=$('#adjacent');
 index.innerHTML=sequence.map(n=>`<a href="#q/${n.id}" data-question="${n.id}" ${q===n?'aria-current="true"':''}><span class="num">${n.id}</span><span>${esc(n.title)}</span>${isDone(n)?'<i class="marked" title="已掌握">'+icon('circle')+'</i>':isStar(n)?'<i class="saved" title="已收藏">'+icon('bookmark')+'</i>':''}</a>`).join('');
 scrollMenu();
}
function scrollMenu(){
 const box=$('#adjacent'),current=$('#adjacent [aria-current]');
 if(current&&box.clientHeight){
  const y=current.offsetTop-box.scrollTop;
  if(y<0||y+current.offsetHeight>box.clientHeight)box.scrollTop=current.offsetTop-(box.clientHeight-current.offsetHeight)/2;
 }
}
function dock(q){
 const idx=sequence.indexOf(q);
 $('#dock').innerHTML=`<button data-act="prev" ${idx<=0?'disabled':''} title="上一题（左方向键）">上一题</button><span class="count">${idx+1} / ${sequence.length}</span><button data-act="next" class="primary" ${idx===sequence.length-1?'disabled':''} title="下一题（右方向键）">下一题</button><div class="spacer"></div>${mastery(q,true)}<button data-act="top" class="icon" title="回到题干" aria-label="回到题干">${icon('up')}</button>`;
}
function setFocus(value){
 focused=value;
 document.body.classList.toggle('focused',focused);
 $('#focus').setAttribute('aria-pressed',String(focused));
 $('#focus').innerHTML=icon(focused?'shrink':'focus')+'<span>'+(focused?'退出专注':'专注阅读')+'</span>';
 scheduleFit();scrollMenu();
}
function reader(q){
 for(const back of document.querySelectorAll('[data-act="return"]')){
  back.innerHTML=state.fromGuide?icon('book')+'返回讲义':icon(state.trail?'tree':'list')+(state.trail?'返回思路图':'返回列表');
 }
 const c=chapter(q.ch);
 document.title='习题 '+q.id+' '+q.title+' · 随机过程习题室';
 $('#crumb').innerHTML=`<span>${c.id?c.num:'作业补充题'}</span>${icon('right')}<span>习题 ${q.id}</span>`;
 const desc=q.ch?'教材第 '+q.page+' 页'+(q.hw?'　·　第 '+q.hw+' 次作业':''):'第 '+q.hw+' 次作业　·　补充题';
 $('#paper').innerHTML=`<div class="paper-head">
 <div class="head-tools">${bookmark(q)}<button class="icon" data-act="link" title="复制本题链接" aria-label="复制本题链接">${icon('link')}</button></div>
 <h1 tabindex="-1"><span class="label-no">${q.id}</span>${esc(q.title)}</h1>
 <div class="paper-info"><span class="tag tag-${colors.get(q.topic)}">${q.topic}</span><span>${desc}</span></div>
 </div>
 <div class="prose question">${prose(q.q)}</div>
 <section class="answer"><button id="answer-btn" data-act="answer" aria-controls="answer-text"></button><div class="prose" id="answer-text"></div></section>`;
 numberParts($('.question'));solution();navList(q);dock(q);
 $('#announce').textContent='习题 '+q.id+(shown?' 与参考解答':'');
}
function drawer(open){
 document.body.classList.toggle('drawer',open);$('#shade').hidden=!open;
 $('#drawer-btn').setAttribute('aria-expanded',String(open));
 $('.mobile-directory').setAttribute('aria-expanded',String(open));
 $('main').inert=open;$('.top').inert=open;
 if(open){
  $('#side').scrollTop=0;
  $(state.open?'.navigator [data-close]':'.chapters [data-close]').focus({preventScroll:true});
  scrollMenu();
 }
}
matchMedia('(max-width: 900px)').addEventListener('change',e=>{drawer(false);if(e.matches)setFocus(false);scrollMenu()});
function render(){
 const q=byId.get(state.open);
 drawer(false);
 document.body.classList.toggle('reading',!!q);
 $('#overview').hidden=!!q;$('#reader').hidden=!q;
 if(input!==document.activeElement)input.value=q?'':state.query;topNav();
 if(q)reader(q);
 else{setFocus(false);overview();sequence=[];$('#paper').innerHTML='';$('#adjacent').innerHTML=''}
}
function listHash(){
 const path=state.mode==='bank'?'chapter/'+state.ch:state.mode;
 const params=new URLSearchParams();
 if(state.query)params.set('search',state.query);
 if(state.filter!=='all')params.set('filter',state.filter);
 if(state.topic)params.set('topic',state.topic);
 return '#'+path+(params.size?'?'+params:'');
}
function rememberList(notes){
 history.replaceState({view:{...state,open:null},scroll:scrollY,notes},'',listHash());
}
function closeSearchUI(){
 document.documentElement.classList.remove('searching');input.blur();
}
function navigate(mode,ch=state.ch){
 closeSearchUI();
 if(!state.open)rememberList();
 state={...defaultView,mode,ch};
 if(location.hash!==listHash())history.pushState(null,'',listHash());
 render();window.scrollTo(0,0);rememberList();
}
function openQuestion(id,fromMap=false,notes){
 const q=byId.get(id);if(!q)return;
 closeSearchUI();
 const first=!state.open;
 if(first){
  rememberList(notes);
  if(fromMap){
   const branch=selectedBranch(q.ch);
   state.trail=branch.name;state.fromGuide=!!notes;
   sequence=branch.leaves.flatMap(([, ,numbers])=>numbers.map(n=>byId.get(q.ch+'.'+n)));
  }else{delete state.fromGuide;delete state.trail;sequence=sequenceFor(q)}
 }
 const parent=first||!!history.state?.fromList;
 state.open=id;shown=!prefs.quiz;
 prefs.recent=[id,...prefs.recent.filter(i=>i!==id)];save();
 history[first?'pushState':'replaceState']({view:{...state},fromList:parent,sequence:sequence.map(i=>i.id)},'','#q/'+id);
 render();window.scrollTo(0,0);$('#paper h1').focus({preventScroll:true});
}
function returnList(){
 if(!state.open)return;
 if(history.state?.fromList){history.back();return}
 const id=state.open;
 state.open=null;delete state.trail;render();rememberList();
 const el=$('[data-row="'+id+'"]');
 if(el)el.scrollIntoView({block:'center'});else window.scrollTo(0,0);
}
function route(){
 $('dialog[open]')?.close();closeSearchUI();const h=history.state;
 const [path,options]=location.hash.slice(1).split('?');
 const [where,n]=path.split('/'), params=new URLSearchParams(options||'');
 const q=where==='q'?byId.get(n):null;
 const ch=q?q.ch:where==='chapter'&&chapter(Number(n))?Number(n):1;
 const f=params.get('filter');
 // 旧书签和浏览历史可能指向已移除的章节。
 if((where==='chapter'&&!chapter(Number(n)))||(where==='q'&&!q)){
  state={...defaultView};render();window.scrollTo(0,0);rememberList();return;
 }
 state={...defaultView,ch,mode:['stars','recent'].includes(where)?where:'bank',
  query:params.get('search')||'',topic:params.get('topic')||'',filter:Object.hasOwn(filters,f)?f:'all',...(chapter(h?.view?.ch)?h.view:{}),open:q?.id||null};
 if(q){
  sequence=h?.sequence?.map(id=>byId.get(id)).filter(Boolean)||chapter(q.ch).items;
  if(!sequence.includes(q))sequence=chapter(q.ch).items;
  prefs.recent=[q.id,...prefs.recent.filter(i=>i!==q.id)];save();shown=!prefs.quiz;
 }
 render();window.scrollTo(0,q?0:h?.scroll||0);
 if(!q && h?.notes && !$('#review').hidden){
  guide.restore(h.notes);
  rememberList();
 }
}
history.scrollRestoration='manual';
window.addEventListener('popstate',route);
function move(step){
 const index=sequence.findIndex(q=>q.id===state.open);
 if(sequence[index+step])openQuestion(sequence[index+step].id);
}
function toggle(key,id){
 const was=prefs[key].includes(id);
 prefs[key]=was?prefs[key].filter(k=>k!==id):[id,...prefs[key]];save();
 const q=byId.get(id),star=key==='stars';
 notify(star?(was?'已取消收藏':'已收藏习题 '+id):(was?'已移回未掌握':'已标为掌握'));
 if(state.open){
  if(star)$('#paper .star').outerHTML=bookmark(q);
  else dock(q);
  navList(q);
 }else{
  overview();
  const b=$('[data-row="'+id+'"] '+(star?'.star':'.master'));
  b?.focus({preventScroll:true});rememberList();
 }
}
function updateFilter(key,value){
 state[key]=value;overview();rememberList();
 if($('.bank').getBoundingClientRect().top<$('.top').offsetHeight)window.scrollBy(0,$('.bank').getBoundingClientRect().top-$('.top').offsetHeight);
}
function search(){
 const query=input.value.trim();
 if(state.open){
  state={...defaultView,ch:byId.get(state.open).ch};
  history.pushState(null,'',listHash());
 }
 state.query=query;state.filter='all';state.topic='';
 render();window.scrollTo(0,0);rememberList();
}
function focusSearch(){
 if(matchMedia('(max-width:740px)').matches)document.documentElement.classList.add('searching');
 topNav();input.focus();input.select();
}
function clearSearch(){
 closeSearchUI();
 if(state.open){topNav();return}
 input.value='';search();
}
async function copyLink(){
 try{await navigator.clipboard.writeText(location.href);notify('已复制习题链接')}
 catch{window.prompt('复制本题链接',location.href)}
}
document.addEventListener('click',e=>{
 const hit=e.target.closest('a,button');
 if(!hit||hit.disabled)return;
 const d=hit.dataset,act=d.act;
 if(d.question){
  if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;
  e.preventDefault();openQuestion(d.question,!!hit.closest("#methods"));return;
 }
 if(d.branch!==undefined)selectBranch(Number(d.branch));
 if(act==='fold-map')foldMap();
 if(act==='skip-map'){
  const bank=$('.bank');
  bank.focus({preventScroll:true});
  window.scrollBy(0,bank.getBoundingClientRect().top-$('.top').offsetHeight-6);
 }
 if(d.mode)navigate(d.mode,byId.get(state.open)?.ch??state.ch);
 if(d.ch)navigate('bank',Number(d.ch));
 if(d.filter)updateFilter('filter',d.filter);
 if(d.topic)updateFilter('topic',state.topic===d.topic?'':d.topic);
 if(hit.hasAttribute('data-close'))drawer(false);
 if(hit.classList.contains('quiz')){
  prefs.quiz=!prefs.quiz;save();topNav();
  if(state.open){shown=!prefs.quiz;solution()}
  notify(prefs.quiz?'已开启自测，解答默认隐藏':'点击题目即可查看完整解答');
 }
 if(act==='star')toggle('stars',d.id);
 if(act==='master')toggle('done',d.id);
 if(act==='return')returnList();
 if(act==='link')copyLink();
 if(act==='figure')showDiagram(hit.querySelector('img'));
 if(act==='prev')move(-1);
 if(act==='next')move(1);
 if(act==='directory')drawer(true);
 if(act==='random'&&visible.length)openQuestion(visible[Math.floor(Math.random()*visible.length)].id);
 if(act==='top')window.scrollTo(0,0);
 if(act==='answer'){
  shown=!shown;solution();
  const btn=$('#answer-btn');
  if(btn.getBoundingClientRect().top<0||btn.getBoundingClientRect().top>innerHeight*.55)btn.scrollIntoView({block:'start'});
 }
 if(act==='recover'){
  if(state.filter!=='all'||state.topic){state.filter='all';updateFilter('topic','')}
  else if(state.query)clearSearch();else navigate('bank');
 }
});
$('#brand').onclick=e=>{e.preventDefault();navigate('bank',1)};
$('#topic').onchange=e=>updateFilter('topic',e.target.value);
$('#focus').onclick=()=>setFocus(!focused);
$('#drawer-btn').onclick=$('#mprogress').onclick=()=>drawer(true);
$('#shade').onclick=()=>drawer(false);
$('#about').onclick=$('#source').onclick=()=>$('#info').showModal();
$('#info-close').onclick=$('#info-ok').onclick=()=>$('#info').close();
$('#info').onclick=e=>{if(e.target===$('#info'))$('#info').close()};
input.oninput=e=>{if(!e.isComposing)search()};
input.addEventListener('compositionend',search);
$('#open-search').onclick=focusSearch;
$('#cancel-search').onclick=clearSearch;
input.onkeydown=e=>{
 if(e.key==='Enter'&&!e.isComposing){
  closeSearchUI();topNav();
  if(visible.length===1&&!state.open)openQuestion(visible[0].id);
 }
};
document.addEventListener('keydown',e=>{
 if(e.isComposing||$('dialog[open]')||e.ctrlKey||e.metaKey||e.altKey)return;
 if(e.key==='Escape'){
  e.preventDefault();
  if(document.body.classList.contains('drawer')){drawer(false);$(state.open?'.mobile-directory':'#drawer-btn').focus({preventScroll:true})}
  else if(document.activeElement===input||document.documentElement.classList.contains('searching'))clearSearch();
  else if(focused)setFocus(false);
  else if(state.open)returnList();
  else if(state.query)clearSearch();
  return;
 }
 if(document.activeElement===input||document.activeElement===$('#topic')||document.body.classList.contains('drawer'))return;
 if(e.key==='/'){e.preventDefault();focusSearch();return}
 if(state.open&&!e.target.closest('.math-line,.inline.long')&&!getSelection()?.toString()){
  if(e.key==='ArrowLeft')move(-1);
  if(e.key==='ArrowRight')move(1);
 }
});
guide.init();route();save();
