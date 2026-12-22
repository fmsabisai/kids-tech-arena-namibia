/* The block editor. Tap a block to add it, or drag it where you want it. Works with finger, mouse and keyboard. */
const BK={U:['go up','up','move'],D:['go down','down','move'],L:['go left','left','move'],R:['go right','right','move'],F:['walk','fwd','move'],l:['turn left','tl','turn'],r:['turn right','tr','turn'],
 rep:['repeat','rep','loop'],until:['repeat until flag','flag','loop'],if:['if','if','think'],'@':['my recipe','book','fn'],
 on:['switch','bulb','act'],wait:['wait','clock','time'],beep:['beep','note','act'],servo:['turn motor','gear','act'],show:['show','text','act'],drive:['drive','wheel','act'],ifs:['if','if','think'],
 fd:['draw','pen','move'],turn:['turn','tr','turn'],color:['colour','bulb','act'],size:['thickness','pen','act'],jump:['jump','fwd','time']};
const INK=['#ff2f6e','#ff8a1f','#ffc400','#19a65a','#1496d6','#6a3fd0','#2a2747','#ffffff'],INKN=['pink','orange','yellow','green','blue','purple','dark','white'];
class Blocks{
 constructor(el,o){this.el=el;Object.assign(this,{o,prog:o.prog||{m:[],f:[]},hist:[],sel:null});this.prog.f=this.prog.f||[];this.tag(this.prog.m);this.tag(this.prog.f);this.cur=[this.prog.m,this.prog.m.length];this.draw();}
 tag(l){(l||[]).forEach(b=>{b.i=nid();this.tag(b.b);this.tag(b.e)})}
 used(){return countBlocks(this.prog.m)+countBlocks(this.prog.f)}
 make(k){const ps=this.o.parts||[],P=f=>(ps.find(f)||{}).id;const outP=P(p=>['led','pump','fan'].includes(p.kind)),sen=P(p=>PARTS[p.kind].sense);const s=ps.find(p=>p.id===sen);const n={k,i:nid()};
  if(k==='rep')Object.assign(n,{n:3,b:[]});if(k==='until')n.b=[];if(k==='if')Object.assign(n,{c:'b',b:[]});
  if(k==='on')Object.assign(n,{p:outP,v:1});if(k==='wait')n.s=1;if(k==='beep')Object.assign(n,{p:P(p=>p.kind==='buzzer'),hz:880});if(k==='servo')Object.assign(n,{p:P(p=>p.kind==='servo'),a:90});
  if(k==='show')Object.assign(n,{p:P(p=>p.kind==='lcd'),src:'hi'});if(k==='drive')Object.assign(n,{p:P(p=>p.kind==='rover'),d:'go'});
  if(k==='ifs')Object.assign(n,{p:sen,...this.cond(s),b:[],e:[]});
  if(k==='fd'||k==='jump')n.n=40;if(k==='turn')n.a=90;if(k==='color')n.c=0;if(k==='size')n.n=4;return n}
 cond(s){if(!s)return{op:'1',n:0};const K=PARTS[s.kind];return K.digital?{op:'1',n:0}:{op:s.kind==='temp'?'>':'<',n:s.kind==='temp'?30:50}}
 snap(){this.hist.push(JSON.stringify(this.prog));if(this.hist.length>60)this.hist.shift()}
 undo(){if(!this.hist.length)return;this.prog=JSON.parse(this.hist.pop());this.sel=null;this.cur=[this.prog.m,this.prog.m.length];this.change()}
 clear(){this.snap();this.prog={m:[],f:[]};this.sel=null;this.cur=[this.prog.m,0];this.change()}
 change(){this.draw();this.o.onChange&&this.o.onChange(this.prog)}
 full(){return this.o.max&&this.used()>=this.o.max}
 add(k,at){if(this.full()){this.o.onFull&&this.o.onFull();return}const[l,i]=at||this.cur;if(k==='@'&&this.inFn(l)){this.o.say&&this.o.say('A recipe cannot use itself. Put this block in the main program.');return}
  this.snap();const n=this.make(k);l.splice(i,0,n);this.sel=n.i;this.cur=n.b?[n.b,0]:[l,i+1];this.change();sfx&&sfx.tap()}
 inFn(l){const f=(x)=>x===l||x.some(b=>(b.b&&f(b.b))||(b.e&&f(b.e)));return f(this.prog.f)}
 find(id,l=null){for(const L of l?[l]:[this.prog.m,this.prog.f]){for(let i=0;i<L.length;i++){if(L[i].i===id)return[L,i];for(const s of[L[i].b,L[i].e])if(s){const r=this.find(id,s);if(r)return r}}}return null}
 act(a){const r=this.find(this.sel);if(!r)return;const[l,i]=r,b=l[i];if(a==='copy'&&this.o.max&&this.used()+countBlocks([b])>this.o.max){this.o.onFull&&this.o.onFull();return}
  this.snap();if(a==='del'){l.splice(i,1);this.sel=null;this.cur=[l,i]}if(a==='up'&&i>0){l.splice(i,1);l.splice(i-1,0,b);this.cur=[l,i]}if(a==='down'&&i<l.length-1){l.splice(i,1);l.splice(i+1,0,b);this.cur=[l,i+2]}
  if(a==='copy'){const c=clone(b);this.tag([c]);l.splice(i+1,0,c);this.sel=c.i;this.cur=[l,i+2]}this.change()}
 sel_(id,opts,v,f){return`<select id="b${id}${f}" data-id="${id}" data-f="${f}" aria-label="${f}">${opts.map(([a,t])=>`<option value="${esc(a)}"${String(a)===String(v)?' selected':''}>${esc(t)}</option>`).join('')}</select>`}
 fields(b){const ps=this.o.parts||[],S=(f,o,v)=>this.sel_(b.i,o,v,f),pick=f=>ps.filter(f).map(p=>[p.id,p.label]),num=(a,z,s=1)=>{const r=[];for(let i=a;i<=z+1e-9;i+=s)r.push([+i.toFixed(1),+i.toFixed(1)]);return r};
  switch(b.k){case'rep':return S('n',num(2,b.n>12?20:12),b.n)+' times';case'if':return S('c',[['b','something is ahead'],...(this.o.look?[['l','left is open'],['r','right is open']]:[])],b.c);
   case'on':return S('p',pick(p=>['led','pump','fan'].includes(p.kind)),b.p)+S('v',[[1,'on'],[0,'off']],b.v);case'wait':return S('s',[.2,.5,1,1.5,2,3,4,5].map(x=>[x,x]),b.s)+' seconds';
   case'beep':return S('p',pick(p=>p.kind==='buzzer'),b.p)+S('hz',[[440,'low'],[660,'middle'],[880,'high'],[1320,'very high']],b.hz);case'servo':return S('p',pick(p=>p.kind==='servo'),b.p)+' to '+S('a',num(0,180,15),b.a)+'°';
   case'show':return S('src',[['hi','Hello Namibia'],['open','OPEN'],['shut','CLOSED'],...pick(p=>PARTS[p.kind].sense)],b.src);case'drive':return S('d',[['go','forward'],['left','turn left'],['right','turn right'],['stop','stop']],b.d);
   case'ifs':{const s=ps.find(p=>p.id===b.p),K=s&&PARTS[s.kind];return S('p',pick(p=>PARTS[p.kind].sense),b.p)+(K?K.digital?S('op',[['1',K.yes],['0',K.no]],b.op):S('op',[['<','is less than'],['>','is more than']],b.op)+S('n',s.kind==='temp'?num(5,45,5):s.kind==='dist'?num(10,200,10):num(5,95,5),b.n)+K.unit:'')}
   case'fd':case'jump':return S('n',num(5,200,5),b.n);case'turn':return S('a',[15,20,30,36,40,45,51.4,60,72,80,90,100,108,120,135,144,150,160,170,180].map(x=>[x,x+'°']),b.a);case'color':return S('c',INKN.map((n,i)=>[i,n]),b.c);case'size':return S('n',[1,2,4,6,8,12,16].map(x=>[x,x]),b.n)}return''}
 blk(b){const[t,i,c]=BK[b.k],on=b.i===this.sel?' sel':'';const head=`<span class="grip" data-grip="${b.i}">${ic(b.k==='servo'?'gear':i)}</span><span class="bt" data-sel="${b.i}">${t}</span>${this.fields(b)}`;
  const bar=on?`<span class="bar" role="toolbar" aria-label="Change this block">${[['up','up','Move up'],['down','down','Move down'],['copy','copy','Copy'],['del','bin','Remove']].map(x=>`<button type="button" data-act="${x[0]}" aria-label="${x[2]}">${ic(x[1])}</button>`).join('')}</span>`:'';
  if(!b.b)return`<li class="blk ${c}${on}" data-b="${b.i}" tabindex="0"><div class="bh">${head}</div>${bar}</li>`;
  return`<li class="blk box ${c}${on}" data-b="${b.i}" tabindex="0"><div class="bh">${head}</div>${bar}${this.stack(b.b,b.i+':b')}${b.e?`<div class="bh els">else</div>${this.stack(b.e,b.i+':e')}`:''}<div class="bf" data-after="${b.i}"></div></li>`}
 stack(l,key){const c=this.cur[0]===l,at=c?this.cur[1]:-1;return`<ol class="stack${l.length?'':' empty'}" data-l="${key}">${l.map((b,i)=>(i===at?'<li class="caret"></li>':'')+this.blk(b)).join('')}${at>=l.length&&c?'<li class="caret"></li>':''}${l.length?'':`<li class="ph">${key==='m'?'Tap a block to begin':key==='f'?'Put the steps of your recipe here':'Blocks go inside here'}</li>`}</ol>`}
 list(key){if(key==='m')return this.prog.m;if(key==='f')return this.prog.f;const[id,w]=key.split(':');const r=this.find(+id);return r&&r[0][r[1]][w]}
 draw(){const o=this.o,left=o.max?o.max-this.used():null;const sc=this.el.querySelector('.work'),st=sc?sc.scrollTop:0;
  this.el.innerHTML=`<div class="tray" role="group" aria-label="Blocks you can use">${o.pal.map(k=>`<button type="button" class="tb ${BK[k][2]}" data-add="${k}" ${left===0?'aria-disabled="true"':''}>${ic(BK[k][1])}<span>${BK[k][0]}</span></button>`).join('')}</div>
  <div class="work">${o.fn?`<div class="fnbox"><div class="fh">${ic('book')} My recipe</div>${this.stack(this.prog.f,'f')}</div>`:''}<div class="mainh">${o.title||'When Tok starts'}</div>${this.stack(this.prog.m,'m')}</div>
  <div class="ebar">${o.max?`<span class="bag" aria-live="polite">${left} ${left===1?'block':'blocks'} left</span>`:`<span class="bag">${this.used()} ${this.used()===1?'block':'blocks'}</span>`}<button type="button" data-u="undo" ${this.hist.length?'':'disabled'}>${ic('undo')} Undo</button><button type="button" data-u="clear" ${this.used()?'':'disabled'}>${ic('bin')} Clear</button></div>`;
  this.el.querySelector('.work').scrollTop=st;this.wire()}
 wire(){const e=this.el;
  e.querySelectorAll('[data-add]').forEach(t=>{t.onclick=()=>{if(!this.dragged)this.add(t.dataset.add)};t.onpointerdown=ev=>this.drag(ev,{k:t.dataset.add},t)});
  e.querySelectorAll('[data-grip]').forEach(t=>t.onpointerdown=ev=>this.drag(ev,{id:+t.dataset.grip},t.closest('.blk')));
  e.querySelectorAll('select').forEach(s=>s.onchange=()=>{const r=this.find(+s.dataset.id);if(!r)return;this.snap();const b=r[0][r[1]],f=s.dataset.f;b[f]=['p','op','c','src','d'].includes(f)&&b.k!=='color'?s.value:+s.value;if(b.k==='ifs'&&f==='p')Object.assign(b,this.cond(this.o.parts.find(p=>p.id===b.p)));const id=s.id;this.change();const q=document.getElementById(id);q&&q.focus()});
  e.querySelector('.work').onclick=ev=>{const t=ev.target;if(t.closest('select'))return;const a=t.closest('[data-act]');if(a)return this.act(a.dataset.act);if(this.dragged)return;const af=t.closest('[data-after]');if(af){const r=this.find(+af.dataset.after);this.cur=[r[0],r[1]+1];this.sel=null;return this.draw()}
   const st=t.closest('.stack'),bk=t.closest('.blk');if(bk&&(!st||!bk.contains(st)||bk===t)){const id=+bk.dataset.b,r=this.find(id);this.sel=this.sel===id?null:id;this.cur=[r[0],r[1]+1];return this.draw()}if(st){const l=this.list(st.dataset.l);this.cur=[l,l.length];this.sel=null;this.draw()}};
  e.querySelector('.work').onkeydown=ev=>{const b=ev.target.closest&&ev.target.classList.contains('blk')?ev.target:null;if(!b)return;const id=+b.dataset.b;const m={Delete:'del',Backspace:'del'}[ev.key]||(ev.altKey&&{ArrowUp:'up',ArrowDown:'down'}[ev.key]);if(m){ev.preventDefault();this.sel=id;this.act(m);const n=this.el.querySelector(`[data-b="${id}"]`);n&&n.focus()}else if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();const r=this.find(id);this.sel=id;this.cur=[r[0],r[1]+1];this.draw();this.el.querySelector(`[data-b="${id}"]`).focus()}};
  e.querySelectorAll('[data-u]').forEach(b=>b.onclick=()=>b.dataset.u==='undo'?this.undo():this.clear())}
 drag(ev,what,src){if(ev.button)return;this.dragged=false;const x0=ev.clientX,y0=ev.clientY;let g=null,slot=null,line=null;
  const move=e=>{if(!g){if(Math.hypot(e.clientX-x0,e.clientY-y0)<8)return;if(what.k&&this.full()){up();this.o.onFull&&this.o.onFull();return}this.dragged=true;g=src.cloneNode(true);g.classList.add('ghost');g.style.width=Math.min(src.offsetWidth,260)+'px';document.body.append(g);line=document.createElement('li');line.className='caret drop';if(what.id)src.classList.add('moving')}
   e.preventDefault();g.style.transform=`translate(${e.clientX-20}px,${e.clientY-20}px)`;slot=null;line.remove();let best=null;this.el.querySelectorAll('.stack').forEach(s=>{if(what.id&&s.closest('.moving'))return;const r=s.getBoundingClientRect();if(e.clientX>r.left-24&&e.clientX<r.right+24&&e.clientY>r.top-14&&e.clientY<r.bottom+(s.dataset.l==='m'?160:10))best=s});
   if(best){const kids=[...best.children].filter(c=>c.classList.contains('blk')&&!c.classList.contains('moving'));let i=kids.findIndex(c=>{const r=c.getBoundingClientRect();return e.clientY<r.top+r.height/2});const ref=i<0?null:kids[i];best.insertBefore(line,ref);slot={key:best.dataset.l,before:ref?+ref.dataset.b:null}}};
  const up=()=>{removeEventListener('pointermove',move);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);if(!g)return;g.remove();line.remove();setTimeout(()=>this.dragged=false,30);
   if(what.k){if(slot){const l=this.list(slot.key);const i=slot.before?l.findIndex(b=>b.i===slot.before):l.length;this.add(what.k,[l,i])}else this.draw();return}
   const r=this.find(what.id);if(!r)return;this.snap();const[b]=r[0].splice(r[1],1);if(slot){let l=this.list(slot.key);if(b.k==='@'&&this.inFn(l)){r[0].splice(r[1],0,b)}else{const i=slot.before?l.findIndex(q=>q.i===slot.before):l.length;l.splice(i,0,b);this.sel=b.i;this.cur=[l,i+1]}}else{this.sel=null;this.cur=[r[0],r[1]]}this.change()};
  addEventListener('pointermove',move,{passive:false});addEventListener('pointerup',up);addEventListener('pointercancel',up)}
 glow(id){this.el.querySelectorAll('.run').forEach(x=>x.classList.remove('run'));if(id){const n=this.el.querySelector(`[data-b="${id}"]`);if(n){n.classList.add('run');const w=this.el.querySelector('.work'),r=n.getBoundingClientRect(),q=w.getBoundingClientRect();if(r.top<q.top||r.top>q.bottom-30)w.scrollTop+=r.top-q.top-40}}}
}
