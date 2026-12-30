'use strict';
// A leaf is addressed by its position in the existing four-branch diagram.
// Links, exercise order and completion status always come from the reader.
const guide=(()=>{
 const modes=[
  ['all','概览','全部',''],
  ['defs','定义','重要定义','book'],
  ['theorems','定理','定理与条件','layers'],
  ['formulas','公式','核心公式','note'],
  ['steps','解法','解题方法','bulb']
 ];
 const two=n=>String(n+1).padStart(2,'0');
 const group=n=>Math.floor(n/3);
 let ch=null,mapMode='all',mode='all',pos=0,entries,dlg,body,nav,query,small,obsFrame,anchor,reflow;
 const leaf=n=>reviewMaps[ch].branches[group(n)].leaves[n%3];
 function buttons(map){
  return modes.map(([key,brief,long])=>`<button data-view="${key}" aria-pressed="false"><span>${map&&key==='all'?'思路概览':long}</span><span>${map?brief:key==='all'?'全部':brief}</span></button>`).join('');
 }
 function mark(el,key){
  for(const b of el.querySelectorAll('[data-view]'))b.setAttribute('aria-pressed',String(b.dataset.view===key));
 }
 function setChapter(next){
  if(ch===next)return;
  ch=next;mapMode='all';mark($('#map-modes'),mapMode);
 }
 function preview(ch,n,headline,detail,links){
  const item=guideData[ch][n],tab=mapMode,all=tab==='all';
  const title=all?headline:item.title;
  let summary=inline(detail);
  if(tab==='steps')summary=inline(item.steps[0]);
  else if(tab==='formulas'){
   const [name,tex]=item.formulas[0];
   summary=`<span class="formula-caption">${inline(name)}</span><span class="formula-preview" tabindex="0">${math(tex,false)}</span>`;
  }else if(!all){
   const [name,value]=item[tab][0];
   summary=`<strong>${inline(name)}</strong>　${inline(value)}`;
  }
  return `<section class="method"><div class="method-head">
   <h4><button class="open-leaf" data-leaf="${n}" aria-haspopup="dialog" aria-label="${all?title+'，查看':''}${item.title}详解">${title}<span>详解${icon('right')}</span></button></h4>
   <div class="ex-links">${links}</div></div><p>${summary}</p></section>`;
 }
 function renderTopic(d,n){
  const b=group(n),[headline,summary,ids]=leaf(n);
  const blocks=modes.slice(1).map(([key,,name,symbol])=>{
   const parts=d[key].map((pair,i)=>{
    const marker=`data-place="${key}-${i}"`;
    if(key==='steps')return `<li ${marker}>${inline(pair)}</li>`;
    const [title,description]=pair;
    const content=key==='formulas'?`<div class="math-line">${math(description,true)}</div>`:inline(description);
    return `<div class="guide-pair" ${marker}><dt>${inline(title)}</dt><dd>${content}</dd></div>`;
   }).join('');
   const list=key==='steps'?`<ol>${parts}</ol><div class="guide-tip" data-place="pitfall"><b>${icon('info')}易错点</b>${inline(d.pitfall)}</div>`:`<dl>${parts}</dl>`;
   return `<section class="guide-part g-${key}" data-part="${key}"><h4>${icon(symbol)}${name}</h4>${list}</section>`;
  }).join('');
  const links=ids.map(num=>{
   const q=byId.get(ch+'.'+num);
   return `<a href="#q/${q.id}" data-practice="${q.id}" title="${esc(q.title)}" aria-label="习题 ${q.id} ${esc(q.title)}">${isDone(q)?icon('check'):''}${q.id}${icon('right')}</a>`;
  }).join('');
  return `<article data-topic-index="${n}" class="guide-topic ink-${b}">
   <div class="topic-line"><span>${two(n)}　${reviewMaps[ch].branches[b].name}</span></div>
   <h3>${d.title}</h3>
   <div class="guide-ref">教材${d.refs.map(([sec,page])=>`<span>§${sec}（第 ${page} 页起）</span>`).join('')}</div>
   <div class="guide-idea" data-part="all"><b>${headline}</b>${inline(summary)}</div>
   ${blocks}<div class="guide-links"><strong>对应习题</strong><div class="ex-links">${links}</div></div>
  </article>`;
 }
 // Search terms, formula names, text, book sections and exercise numbers.
 function matches(d,n,key){
  if(!key)return {};
  const [headline,summary,ids]=leaf(n);
  if(/^\d+\.\d+$/.test(key)){
   if(ids.some(id=>ch+'.'+id===key))return {hint:'习题 '+key};
   return;
  }
  if(clean([d.title,headline,summary,...d.refs.map(v=>'§'+v[0]),reviewMaps[ch].branches[group(n)].name].join(' ')).includes(key))return {};
  for(const [field,,label] of modes.slice(1)){
   const i=d[field].findIndex(pair=>clean([pair].flat().join(' ').replace(/\\[a-zA-Z]+/g,' ')).includes(key));
   if(i>=0)return {field,place:field+'-'+i,hint:field==='steps'?label:d[field][i][0]};
  }
  if(clean(d.pitfall).includes(key))return {field:'steps',place:'pitfall',hint:'易错点'};
 }
 function directories(){
  const key=clean(query.value.trim());$('#guide-clear').hidden=!query.value;
  let count=0;
  const result=reviewMaps[ch].branches.map(({name,leaves},b)=>{
   const items=leaves.map((_,i)=>{
    const n=b*3+i,d=guideData[ch][n],hit=matches(d,n,key);
    if(!hit)return '';
    ++count;
    return `<button data-pick="${n}" data-field="${hit.field||''}" data-target="${hit.place||''}" aria-current="${pos===n}"><span>${two(n)}</span><span>${d.title}${hit.hint?`<small>${inline(hit.hint)}</small>`:''}</span></button>`;
   }).join('');
   return items?`<div class="guide-group ink-${b}"><h3>${name}</h3>${items}</div>`:'';
  }).join('');
  nav.innerHTML=(key?`<div role="status" class="guide-hit">${count?'找到 '+count+' 个主题':'本章没有匹配的主题，请换个关键词。'}</div>`:'')+result;
 }
 function menu(open){
  $('#guide-menu').setAttribute('aria-expanded',String(open));
  dlg.classList.toggle('show-index',open);
  if(open)syncNav(pos,true);
 }
 function syncNav(n,force=false){
  if(pos===n&&!force)return;
  pos=n;
  for(const btn of nav.querySelectorAll('[data-pick]'))btn.setAttribute('aria-current',String(+btn.dataset.pick===pos));
  const btn=nav.querySelector('[aria-current=true]');
  if(!btn||!nav.clientHeight||query===document.activeElement)return;
  const item=btn.getBoundingClientRect(),box=nav.getBoundingClientRect();
  if(item.top<box.top+5||item.bottom>box.bottom-5)nav.scrollTop+=item.top-box.top-nav.clientHeight*.32;
 }
 function onScroll(){
  if(!dlg.open||!body.clientHeight)return;
  const edge=body.getBoundingClientRect().top+56;
  const n=entries.findLastIndex(el=>el.getBoundingClientRect().top<=edge);
  syncNav(body.scrollTop+body.clientHeight>=body.scrollHeight-2?entries.length-1:Math.max(0,n));
 }
 // Webfonts and hiding the page scrollbar can reflow several earlier topics.
 // Keep the requested heading aligned until the reader starts scrolling.
 function align(){
  if(!anchor||!dlg.open||!body.clientHeight)return;
  if(Math.abs(body.scrollTop-anchor.at)>2){anchor=null;return}
  const delta=anchor.el.getBoundingClientRect().top-body.getBoundingClientRect().top-anchor.inset;
  if(Math.abs(delta)>.75)body.scrollTop+=delta;
  anchor.at=body.scrollTop;
 }
 function fit(){
  if(!dlg.open||!body.clientWidth)return;
  fitFormulas(body);align();
 }
 function jump(n,place){
  const target=place&&entries[n].querySelector('[data-place="'+place+'"]');
  const current=target||entries[n];
  anchor={el:current,inset:target?48:0,at:body.scrollTop};align();
  if(target){
   body.querySelector('.found')?.classList.remove('found');
   target.classList.add('found');
  }
  syncNav(n,true);
 }
 function setMode(key,n,place){
  mode=key;mark($('#guide-modes'),mode);
  body.querySelector('.found')?.classList.remove('found');
  body.querySelectorAll('[data-part]').forEach(el=>el.hidden=mode!=='all'&&el.dataset.part!==mode);
  fit();jump(n,place);
 }
 function open(n=0,key='all',value='',offset){
  const c=chapter(ch);anchor=null;
  $('#guide-title').textContent=c.num+'　'+c.name;
  query.value=value;pos=n;
  body.innerHTML=guideData[ch].map(renderTopic).join('')+`<footer>根据林元烈《应用随机过程》（清华大学出版社，2002 年）与本章习题整理。页码为相关小节的印刷起始页。</footer>`;
  entries=[...body.querySelectorAll('article')];
  directories();menu(false);dlg.showModal();
  setMode(key,n);
  entries.forEach(el=>reflow.observe(el));
  if(Number.isFinite(offset)){
   anchor={el:entries[n],inset:offset,at:body.scrollTop};align();
  }
 }
 function init(){
  dlg=$('#guide');body=$('#guide-body');nav=$('#guide-nav');query=$('#guide-query');
  small=matchMedia('(max-width:760px)');
  $('#map-modes div').innerHTML=buttons(true);
  $('#guide-modes').innerHTML=buttons(false);
  $('#map-modes').onclick=e=>{
   const btn=e.target.closest('[data-view]');if(!btn)return;
   mapMode=btn.dataset.view;mark($('#map-modes'),mapMode);renderBranch();
  };
  $('#guide-open').onclick=()=>open(branchIndex(ch)*3,mapMode);
  $('#methods').addEventListener('click',e=>{
   const btn=e.target.closest('[data-leaf]');
   if(btn)open(+btn.dataset.leaf,mapMode);
  });
  $('#guide-menu').onclick=()=>{
   menu(!dlg.classList.contains('show-index'));
   if(!dlg.classList.contains('show-index')){fit();jump(pos)}
  };
  $('#guide-close').onclick=()=>dlg.close();
  dlg.addEventListener('cancel',e=>{
   if(small.matches&&dlg.classList.contains('show-index')){
    e.preventDefault();menu(false);fit();jump(pos);$('#guide-menu').focus();
   }
  });
  dlg.addEventListener('close',()=>{if(!dlg.open){reflow.disconnect();anchor=null;body.replaceChildren();entries=[]}});
  dlg.addEventListener('click',e=>{
   if(e.target===dlg){dlg.close();return}
   const btn=e.target.closest('button,a');if(!btn)return;
   const data=btn.dataset;
   if(data.view)setMode(data.view,pos);
   if(data.pick!==undefined){
    menu(false);
    const key=data.field&&mode!=='all'&&data.field!==mode?'all':mode;
    setMode(key,+data.pick,data.target);
    if(small.matches)body.focus({preventScroll:true});
   }
   if(data.practice){
    if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;
    e.preventDefault();
    const n=+btn.closest('article').dataset.topicIndex;
    const snap={n,key:mode,term:query.value,offset:entries[n].getBoundingClientRect().top-body.getBoundingClientRect().top};
    dlg.close();selectBranch(group(n));openQuestion(data.practice,true,snap);
   }
  });
  query.oninput=directories;
  query.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();nav.querySelector('[data-pick]')?.click()}};
  $('#guide-clear').onclick=()=>{query.value='';directories();query.focus()};
  body.addEventListener('scroll',()=>{
   if(anchor&&Math.abs(body.scrollTop-anchor.at)>2)anchor=null;
   cancelAnimationFrame(obsFrame);obsFrame=requestAnimationFrame(onScroll);
  },{passive:true});
  reflow=new ResizeObserver(align);
  const resize=new ResizeObserver(()=>{if(dlg.open&&body.clientWidth)fit()});
  resize.observe(body);document.fonts?.addEventListener('loadingdone',fit);
 }
 return {init,preview,setChapter,restore:({n,key,term,offset})=>open(n,key,term,offset)};
})();
