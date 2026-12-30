/* 화면: 공통 도구, 학생(Guest), 선생님(Teacher) */
const I={pen:'M4 20l1-4L16 5l3 3L8 19zM14 7l3 3',hi:'M5 20h14M8 16l-1-3 8-9 4 4-9 8z',eraser:'M9 19l-5-5a1.500 1.500 0 010-2l8-8a1.500 1.500 0 012 0l5 5a1.500 1.500 0 010 2l-8 8zM8 8l8 8M9 19h11',lasso:'M12 4c5 0 8 2 8 5s-3 5-8 5-8-2-8-5 3-5 8-5zM7 13c-2 2 0 4 1 4s2-1 1-2-3 1-3 5',hand:'M8 12V6a1.500 1.500 0 013 0v5V4.500a1.500 1.500 0 013 0V11V6a1.500 1.500 0 013 0v8c0 4-2 6-5 6s-4-1-6-4l-2-3c-1-2 1-3 2-2z',undo:'M8 5L4 9l4 4M4 9h10a5 5 0 010 10h-3',redo:'M16 5l4 4-4 4M20 9H10a5 5 0 000 10h3',l:'M15 5l-7 7 7 7',r:'M9 5l7 7-7 7',set:'M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4',fit:'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5',up:'M12 19V6M6 11l6-6 6 6',del:'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13',x:'M6 6l12 12M18 6L6 18',paste:'M8 5H5v15h14V5h-3M9 3h6v4H9z',out:'M14 4H5v16h9M10 12h10M17 8l4 4-4 4',check:'M5 12l5 5L20 7',img:'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4'};
const svg=n=>{const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('aria-hidden','true');const p=document.createElementNS(s.namespaceURI,'path');p.setAttribute('d',I[n]);s.append(p);return s};
function h(tag,p={},...k){const [t,...c]=tag.split('.'),e=document.createElement(t||'div');if(c.length)e.className=c.join(' ');if(t==='button')e.type='button';
  for(const n in p){const v=p[n];if(n.startsWith('on'))e.addEventListener(n.slice(2),v);else if(n==='css')e.style.cssText=v;else if(n in e&&n!=='list')e[n]=v;else if(v!=null&&v!==false)e.setAttribute(n,v)}
  e.append(...k.flat().filter(x=>x!=null&&x!==false));return e}
const icb=(n,label,f,c='')=>h('button.ic'+c,{title:label,ariaLabel:label,onclick:f},svg(n));
const store={get(k,d){try{return JSON.parse(localStorage.getItem('pg:'+k))??d}catch{return d}},set(k,v){try{v==null?localStorage.removeItem('pg:'+k):localStorage.setItem('pg:'+k,JSON.stringify(v))}catch{}}};
function toast(r,m){r.querySelector(':scope>.toast')?.remove();const t=h('div.toast',{role:'status'},m);r.append(t);setTimeout(()=>t.remove(),2800)}
function dialog(r,title,body,acts){return new Promise(ok=>{const back=document.activeElement,end=v=>{o.remove();back?.focus?.();ok(v)};const o=h('div.ov',{onclick:e=>e.target===o&&end(null),onkeydown:e=>e.key==='Escape'&&(e.stopPropagation(),end(null))},h('div.dlg',{role:'dialog',ariaModal:'true',ariaLabel:title},h('h2',{},title),...[].concat(body||[]),h('div.act',{},acts.map(([l,v,c])=>h('button.btn'+(c||''),{onclick:()=>end(v)},l)))));r.append(o);(o.querySelector('input')||o.querySelector('.act .btn:last-child')).focus()})}
const sw=(label,on,f)=>{const b=h('button.sw',{role:'switch',onclick:()=>{on=!on;b.setAttribute('aria-checked',on);f(on)}},h('i'),label);b.setAttribute('aria-checked',on);return b};
const HUES=['#3f7fd1','#d9633f','#4c9a63','#8a63c9','#c94f7c','#3a9aa6','#b98323','#6b7a86'];
const hue=s=>HUES[[...s].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,7)%HUES.length];
const probs=P=>Object.entries(P||{}).map(([id,p])=>({id,...p})).sort((a,b)=>a.no-b.no);
const cmpName=new Intl.Collator('ko',{numeric:true}).compare;
/* 교실 책상 그림 */
function Desks(el,click){const seen=new Set();let first=true;return (mem,max,me,hide)=>{const L=Object.entries(mem||{}).sort((a,b)=>(a[1].joined||0)-(b[1].joined||0));const n=Math.max(max||40,L.length);
  el.replaceChildren(...Array.from({length:n},(_,i)=>{const m=L[i];if(!m)return h('div.desk');const [u,v]=m,nw=!seen.has(u);seen.add(u);
    return h((click?'button':'div')+'.desk.in'+(nw&&!first?'.new':'')+(v.online?'':'.off')+(u===me?'.me':''),{css:'--c:'+hue(u),title:click?v.name+' 관리':'',onclick:click?()=>click(u,v):()=>{}},h('i'),h('b',{},u===me?'나':hide?'':v.name))}));first=false}}
const online=m=>Object.values(m||{}).filter(x=>x.online).length;

/* 펜 도구 묶음 */
const BASIC=['#17211d','#e03131','#1c62d6','#1f8a5b','#f08c00','#8a3ffc','#6b7a86','#e64980','#0c8599','#82c91e','#fcc419','#a0522d'];
const hex=(r,g,b)=>'#'+[r,g,b].map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');
const rgb=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
const hsv2=(H,S,B)=>{const f=n=>{const k=(n+H/60)%6;return 255*(B-B*S*Math.max(0,Math.min(k,4-k,1)))};return hex(f(5),f(3),f(1))};
const toHsv=c=>{const [r,g,b]=rgb(c).map(v=>v/255),M=Math.max(r,g,b),d=M-Math.min(r,g,b);const H=!d?0:M===r?((g-b)/d+6)%6:M===g?(b-r)/d+2:(r-g)/d+4;return [H*60,M?d/M:0,M]};
function Tools(wrap,board,tool,save){let pop=null,kind='';const btn={};
  const set=(k,v)=>{tool[k]=v;save();sync();board.redraw()};
  const pick=t=>{if(tool.t===t&&['pen','hi','eraser'].includes(t))return pop?close():open('size');close();board.desel();set('t',t)};
  const close=()=>{pop?.remove();pop=null;kind=''};
  const key=()=>tool.t==='hi'?'hs':tool.t==='eraser'?'es':'s';
  function open(k){if(kind===k)return close();close();kind=k;pop=h('div.pop');wrap.append(pop);k==='color'?color():size()}
  function size(){const k=key(),R={s:[1,16,.5],hs:[8,60,1],es:[6,60,1]}[k];const dot=h('span',{css:'height:44px;width:60px;display:grid;place-items:center'}),num=h('b');const d=()=>{const z=tool[k];num.textContent=z;dot.replaceChildren(h('span.szd',{css:`width:${Math.min(44,z*1.1)}px;height:${Math.min(44,z*1.1)}px;color:${k==='es'?'#9aa6a0':tool.c};opacity:${k==='hs'?.4:1}`}))};
    pop.replaceChildren(...(k==='es'?[h('div.seg',{},[['stroke','획 단위로 지우기'],['part','닿은 곳만 지우기']].map(([v,l])=>h('button'+(tool.em===v?'.on':''),{onclick:()=>{set('em',v);size()}},l)))]:[]),h('div.row',{},dot,h('span.grow',{},k==='es'?'지우개 크기':'펜 굵기'),num),h('input',{type:'range',min:R[0],max:R[1],step:R[2],value:tool[k],ariaLabel:'굵기',oninput:e=>{set(k,+e.target.value);d()}}),
      ...(k==='es'?[h('button.btn.red',{onclick:async()=>{close();if(await dialog(wrap.closest('.app'),'이 문제의 필기를 모두 지울까요?',h('p.mut',{},'실행 취소로 되돌릴 수 있어요.'),[['취소',0],['모두 지우기',1,'.y']]))board.clear()}},'이 문제 필기 모두 지우기')]:[]));d()}
  function color(tab=tool.spec?'rgb':'basic'){const T=(v,l)=>h('button'+(tab===v?'.on':''),{onclick:()=>{tool.spec=v==='rgb';save();color(v)}},l);const put=c=>{board.sel?board.recolor(c):0;set('c',c);if(tool.t==='eraser'||tool.t==='hand')set('t','pen')};
    const head=h('div.seg',{},T('basic','기본 색'),T('rgb','RGB 색상판'));
    if(tab==='basic')return pop.replaceChildren(head,h('div.cs',{},BASIC.map(c=>h('button'+(c===tool.c?'.on':''),{css:'--c:'+c,ariaLabel:'색 '+c,onclick:()=>{put(c);color(tab)}}))));
    let [H,S,B]=toHsv(tool.c);const dot=h('i'),sv=h('div.sv',{},dot),hu=h('input.hue',{type:'range',min:0,max:360,ariaLabel:'색상',value:H,oninput:e=>{H=+e.target.value;go()}}),N=['R','G','B'].map((n,i)=>h('input.inp',{type:'number',min:0,max:255,inputMode:'numeric',ariaLabel:n,oninput:()=>{const c=hex(...N.map(x=>+x.value||0));[H,S,B]=toHsv(c);hu.value=H;put(c);ui(false)}})),ch=h('span.swt',{css:'width:44px;height:44px'});
    const ui=(n=true)=>{const c=tool.c;sv.style.setProperty('--h',hsv2(H,1,1));dot.style.left=S*100+'%';dot.style.top=(1-B)*100+'%';ch.style.setProperty('--c',c);n&&rgb(c).forEach((v,i)=>N[i].value=v)},go=()=>{put(hsv2(H,S,B));ui()};
    const mv=e=>{const r=sv.getBoundingClientRect();S=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width));B=1-Math.max(0,Math.min(1,(e.clientY-r.top)/r.height));go()};
    sv.onpointerdown=e=>{sv.setPointerCapture(e.pointerId);sv.onpointermove=mv;mv(e)};sv.onpointerup=sv.onpointercancel=()=>sv.onpointermove=null;
    pop.replaceChildren(head,sv,hu,h('div.row',{},ch,h('div.rgb.grow',{},N.map((x,i)=>h('label',{},'RGB'[i],x)))));ui()}
  const B=(n,l,t)=>btn[t]=icb(n,l,()=>pick(t));
  const cb=h('button.ic',{title:'색',ariaLabel:'색 고르기',onclick:()=>open('color')},h('span.swt'));
  const dock=h('div.dock',{},B('pen','펜 (P)','pen'),B('hi','형광펜 (H)','hi'),B('eraser','지우개 (E)','eraser'),B('lasso','올가미: 골라서 옮기기·자르기 (L)','lasso'),B('hand','화면 옮기기 (M)','hand'),h('hr'),cb,h('hr'),btn.un=icb('undo','실행 취소',board.undo),btn.re=icb('redo','다시 실행',board.redo),btn.pa=icb('paste','붙이기',()=>{pick('lasso');board.paste()}),btn.fit=icb('fit','화면에 맞추기',()=>{board._f=board._f==='page'?'w':'page';board.fit(board._f)}));
  const sb=h('div.selbar',{hidden:true},h('button',{onclick:board.cut},'자르기'),h('button',{onclick:board.copy},'복사'),h('button',{onclick:()=>open('color')},'색'),h('button',{onclick:board.del},'지우기'));
  wrap.append(dock,sb);
  const sync=()=>{for(const t of ['pen','hi','eraser','lasso','hand'])btn[t].classList.toggle('on',tool.t===t);cb.firstChild.style.setProperty('--c',tool.c);btn.un.disabled=!board.hist.u.length;btn.re.disabled=!board.hist.r.length;btn.pa.style.display=Board.clip?.length?'':'none';dock.style.display=board.locked?'none':'';if(board.locked)close();place()};
  const place=()=>{const p=board.locked?null:board.selScreen();sb.style.display=p?'flex':'none';if(p){const w=wrap.clientWidth,top=p.y>60?p.y-8:Math.min(wrap.clientHeight-80,p.b+56);sb.style.left=Math.max(120,Math.min(w-120,p.x))+'px';sb.style.top=top+'px'}};
  sync();return {sync,place,pick,close}}

/* ───────── 학생 ───────── */
function Guest(root,db,code,o={}){
  root.className='app';let fb=null,tl=null,seen=store.get('seen:'+code,{}),meta,mem,P=[],un=[],pU=null,cur=null,imgs={},inks={},st={},name='',view='',board,tools,ui={},conn=true;
  const R='rooms/'+code+'/',me=()=>db.uid,K='room:'+code;
  const tool=store.get('tool',null)||{t:'pen',c:'#17211d',s:4,hs:22,es:16,em:'stroke',finger:'auto'};if(tool.t==='lasso'||tool.t==='hand')tool.t='pen';
  /* 보내지 못한 필기를 기기에 보관했다가 다시 보냄 */
  let pend=o.demo?{}:store.get('pend:'+code,{}),pt=0;const keep=()=>{if(o.demo)return;clearTimeout(pt);pt=setTimeout(()=>store.set('pend:'+code,Object.keys(pend).length?pend:null),150)};
  addEventListener('pagehide',()=>{o.demo||store.set('pend:'+code,Object.keys(pend).length?pend:null)});
  function send(pid,ch){pend[pid]={...pend[pid],...ch};keep();const m={};for(const i in ch)m[`${R}ink/${pid}/${me()}/${i}`]=ch[i];m[`${R}st/${pid}/${me()}/last`]=TS;if(board?.lv){board.lv=false;m[R+'live/'+me()]=null}
    return db.update(m).then(()=>{const q=pend[pid];if(!q)return;for(const i in ch)if(q[i]===ch[i])delete q[i];if(!Object.keys(q).length)delete pend[pid];keep()}).catch(()=>{})}
  const gate=(...k)=>{view='gate';root.replaceChildren(h('div.main',{},h('div.gate',{},h('form.card',{onsubmit:e=>e.preventDefault()},...k))))};
  async function boot(){gate(h('h2',{},'교실을 찾고 있어요'));meta=await db.get(R+'meta');if(!meta)return gate(h('h2',{},'교실을 찾을 수 없어요'),h('p.mut',{},'코드가 맞는지 선생님께 확인해 주세요.'),o.back&&h('button.btn.g',{onclick:o.back},'코드 다시 입력'));
    const mine=await db.get(R+'members/'+me());name=mine?.name||store.get(K,{}).name||'';form()}
  function form(err){const i=h('input.inp',{id:'g-name',maxLength:12,placeholder:'예: 10203 또는 별명',value:o.demo?'나':name,autocomplete:'off'});const b=h('button.btn.y.big',{type:'submit'},'교실에 들어가기');
    gate(h('div',{},h('p.mut',{},meta.title),h('h2',{},'어떻게 불러 드릴까요?')),i,err&&h('p',{css:'color:var(--red)',role:'alert'},err),b,h('p.mut',{css:'font-size:14px'},'선생님과 같은 반 친구들에게 보여요. 번호나 별명을 써 주세요.'));
    root.querySelector('form').onsubmit=async e=>{e.preventDefault();const v=i.value.trim();if(!v)return i.focus();b.disabled=true;try{await join(v)}catch(x){console.warn(x);form('들어가지 못했어요. 인터넷 연결을 확인하고 다시 눌러 주세요.')}}}
  async function join(v){const old=await db.get(R+'members/'+me());name=v;await db.update({[R+'members/'+me()]:{...(old||{}),name:v,joined:old?.joined||TS,online:true}});
    const all=await db.get(R+'members');if(!old&&online(all)>(meta.max||40)){await db.update({[R+'members/'+me()]:null});return form(`교실이 가득 찼어요. (최대 ${meta.max||40}명)`)}
    store.set(K,{name:v});start()}
  function start(){un.forEach(f=>f());un=[];
    un.push(db.conn(c=>{conn=c;ui.net&&(ui.net.hidden=c);if(c){db.bye(R+`members/${me()}/online`,false);db.bye(R+'live/'+me(),null);if(mem)db.update({[R+`members/${me()}/online`]:true}).catch(()=>{})}}));
    un.push(db.value(R+'members',m=>{mem=m||{};if(!mem[me()])return kicked();draw()},kicked));
    un.push(db.value(R+'meta',m=>{if(!m)return kicked('수업이 끝나 교실이 닫혔어요');meta=m;
      if(m.open&&!pU){pU=db.value(R+'problems',x=>{P=probs(x).filter(p=>p.pub);if(view==='solve'){if(!P.some(p=>p.id===cur))P.length?go(P[0].id):lobby();else nav()}draw()},()=>{pU=null})}
      if(!m.open&&pU){pU();pU=null;P=[];if(view==='solve'){toast(root,'선생님이 문을 닫았어요');lobby()}}draw()}));
    un.push(db.value(R+'tlive/'+me(),v=>{tl=liveDec(v);board?.otherLive(tl)}));
    un.push(db.value(R+'fb/'+me(),v=>{const was=fb;fb=v||{};if(view==='solve'){if(was)for(const p in fb)if(fb[p]!==was[p]&&p!==cur){const n=P.find(x=>x.id===p)?.no;n&&toast(root,`선생님이 ${n}번에 첨삭을 남겼어요`)}nav()}}));
    for(const p in pend)send(p,pend[p]);lobby()}
  function kicked(m){if(view==='gate')return;stop();gate(h('h2',{},typeof m==='string'?m:'교실에서 나왔어요'),h('button.btn.g',{onclick:()=>o.back?o.back():boot()},'처음으로'))}
  function stop(){un.forEach(f=>f());un=[];pU?.();pU=null;leave()}
  function leave(){board?.destroy();board=null;for(const p in inks)inks[p].off?.();inks={}}
  function lobby(){leave();view='lobby';cur=null;const d=h('div.desks');ui={d:Desks(d),t:h('h2'),s:h('p'),b:h('button.btn.y.big',{onclick:()=>{const l=store.get('last:'+code,null);go(P.some(p=>p.id===l)?l:P[0].id)}},'입장하기')};
    root.replaceChildren(h('div.main',{},h('div.home',{},h('div.chalk',{},h('div.say',{},ui.s,ui.t,h('div.act',{},ui.b))),d)));draw();db.update({[R+`members/${me()}/cur`]:null}).catch(()=>{});}
  function draw(){if(view!=='lobby'||!mem)return;const n=online(mem),ok=meta.open&&P.length;ui.s.textContent=meta.title;ui.t.textContent=ok?'문이 열렸어요':`${n}명이 모였어요`;ui.b.disabled=!ok;ui.b.textContent=ok?'입장하기':'선생님이 준비하고 있어요';ui.d(mem,meta.max,me(),meta.hide)}
  async function go(pid){const p=P.find(x=>x.id===pid);if(!p)return;if(view!=='solve')build();cur=pid;store.set('last:'+code,pid);nav();db.update({[R+`members/${me()}/cur`]:pid}).catch(()=>{});
    const k=inks[pid]||=open(pid);board.load({no:p.no,img:imgs[pid],key:pid},k.map,k.hist,k.other);board.otherLive(tl);board.fit();lock();marks();
    if(!imgs[pid]){try{const u=await db.get(R+'images/'+pid);if(u){imgs[pid]=await loadImg(u);if(cur===pid&&board){board.pg.img=imgs[pid];board.redraw()}}}catch{toast(root,'문제 그림을 불러오지 못했어요. 번호를 다시 눌러 주세요')}}}
  function open(pid){const k={map:new Map(),other:new Map(),hist:{u:[],r:[]}};const mk=(i,v)=>{if(cur===pid&&board){board.otherSet(i,v);marks()}else if(v==null)k.other.delete(i);else{const s=Ink.dec(v);s&&k.other.set(i,s)}};const c=db.kids(R+`mark/${pid}/${me()}`,{set:mk,del:i=>mk(i,null)});for(const i in pend[pid]||{})pend[pid][i]&&k.map.set(i,Ink.dec(pend[pid][i]));
    const put=(i,v)=>{if(pend[pid]&&i in pend[pid]&&pend[pid][i]!==v)return;if(cur===pid&&board)board.remote(i,v);else if(v==null)k.map.delete(i);else{const s=Ink.dec(v);s&&k.map.set(i,s)}};
    const a=db.kids(R+`ink/${pid}/${me()}`,{set:put,del:i=>put(i,null)}),b=db.value(R+`st/${pid}/${me()}`,v=>{st[pid]=v||{};if(cur===pid)lock();nav()});k.off=()=>{a();b();c()};return k}
  function build(){view='solve';const bd=h('div'),wrap=h('div',{css:'flex:1;min-height:0;position:relative;display:flex'},bd);bd.style.flex='1';
    ui={pills:h('div.pills'),nm:h('span.mut.hide-s',{css:'color:#cfe0d9;white-space:nowrap'},name),hand:h('button.btn',{css:'color:var(--ink)',onclick:()=>{const v=!mem[me()].hand;db.update({[R+`members/${me()}/hand`]:v||null});ui.hand.classList.toggle('y',v);ui.hand.textContent=v?'손 내리기':'손들기';toast(root,v?'선생님께 신호를 보냈어요':'손을 내렸어요')}},'손들기'),sub:h('button.btn.y',{css:'color:var(--ink)',onclick:submit},svg('check'),'다 풀었어요'),
      done:h('div.done',{},'제출했어요',h('button.btn',{onclick:()=>db.update({[R+`st/${cur}/${me()}/sub`]:null}).catch(fail)},'다시 풀기'),ui.nx=h('button.btn.y',{onclick:()=>step(1)},'다음 문제')),net:h('div.net',{hidden:conn},'연결이 끊겼어요. 필기는 이 기기에 보관했다가 다시 보내요.')};
    ui.nx=ui.done.lastChild;
    ui.mk=h('button.btn.mk',{onclick:()=>{board.hideOther=!board.hideOther;board.redraw();marks()}});wrap.append(ui.done,ui.mk);root.replaceChildren(h('div.solve',{},h('div.top',{},icb('l','이전 문제',()=>step(-1),'.xs'),ui.pills,icb('r','다음 문제',()=>step(1),'.xs'),h('span.grow'),ui.nm,ui.hand,ui.sub,icb('set','설정',setting)),ui.net,wrap));
    board=new Board(bd,{tool,active:()=>!root.querySelector('.ov'),onCommit:ch=>send(cur,ch),onLive:v=>{if(conn)db.update({[R+'live/'+me()]:v&&cur+'~'+v}).catch(()=>{})},onChange:()=>tools?.sync(),onView:()=>tools?.place(),onTouch:()=>tools?.close(),onKey:t=>tools.pick(t)});tools=Tools(wrap,board,tool,()=>store.set('tool',tool))}
  function marks(){if(view!=='solve'||!board)return;const n=board.other.size;ui.mk.style.display=n?'':'none';ui.mk.textContent=board.hideOther?'첨삭 보기':'첨삭 숨기기';if(fb?.[cur]&&seen[cur]!==fb[cur]){seen[cur]=fb[cur];store.set('seen:'+code,seen)}}
  const fail=()=>toast(root,'전송하지 못했어요. 다시 눌러 주세요');
  function submit(){db.update({[R+`st/${cur}/${me()}/sub`]:TS,[R+`st/${cur}/${me()}/last`]:TS}).catch(fail)}
  function step(d){const i=P.findIndex(p=>p.id===cur)+d;P[i]?go(P[i].id):toast(root,d>0?'지금 공개된 마지막 문제예요':'첫 문제예요')}
  function lock(){const s=!!st[cur]?.sub;board.locked=s;ui.done.style.display=s?'flex':'none';ui.sub.style.display=s?'none':'';ui.nx.style.display=P.at(-1)?.id===cur?'none':'';if(s)board.sel=null;tools.sync();board.redraw()}
  function nav(){if(view!=='solve')return;marks();ui.pills.replaceChildren(...P.map(p=>h('button'+(p.id===cur?'.on':'')+(st[p.id]?.sub?'.s':'')+(fb?.[p.id]&&seen[p.id]!==fb[p.id]?'.nw':''),{onclick:()=>go(p.id),ariaLabel:p.no+'번 문제'+(st[p.id]?.sub?' 제출함':'')},''+p.no)));const a=ui.pills.querySelector('.on');if(a)ui.pills.scrollLeft=a.offsetLeft-ui.pills.offsetLeft-60;lock2()}
  const lock2=()=>ui.nx&&(ui.nx.style.display=P.at(-1)?.id===cur?'none':'');
  async function setting(){const seg=h('div.seg');const d=()=>seg.replaceChildren(...[['auto','자동'],['on','항상'],['off','안 함']].map(([v,l])=>h('button'+(tool.finger===v?'.on':''),{onclick:()=>{tool.finger=v;store.set('tool',tool);d()}},l)));d();
    if(await dialog(root,'설정',[h('b',{},'손가락으로 필기'),seg,h('p.mut',{css:'font-size:14px'},'자동은 펜을 한 번 쓰면 손바닥과 손가락 필기를 막고 화면 이동에만 씁니다. 두 손가락으로 벌리면 확대돼요.')],[['교실로 돌아가기',1],['닫기',0,'.g']]))lobby()}
  boot();return {stop}}

/* ───────── 선생님 ───────── */
const ST={none:['시작 전',''],work:['푸는 중','work'],idle:['멈춤','idle'],sub:['제출','sub'],off:['연결 끊김','']};
function Teacher(root,db,o={}){
  root.className='app';let code=null,meta={},mem={},P=[],st={},un=[],tab='home',ui={},imgs={},tiles=new Map(),pid=null,single=null,clock=0;
  const pf=Object.assign({cols:3,rows:2,fit:'follow',sort:'join',mode:'prob'},store.get('mon',{}));const R=()=>'rooms/'+code+'/';const fail=e=>{console.warn(e);toast(root,'저장하지 못했어요. 인터넷 연결을 확인해 주세요')};const up=m=>db.update(m).catch(fail);
  const link=()=>location.href.split(/[?#]/)[0]+'?r='+code;
  async function rooms(){stop();code=null;const L=await db.get('roomlist')||{};const E=Object.entries(L).sort((a,b)=>b[1].at-a[1].at);const t=h('input.inp',{id:'t-title',maxLength:30,placeholder:'예: 2학년 3반 수업'});
    root.replaceChildren(h('div.main',{},h('div.gate',{},h('div.card',{},h('h2',{},'어느 교실로 갈까요?'),...E.map(([c,r])=>h('button.btn',{css:'justify-content:space-between',onclick:()=>enter(c)},r.title,h('span.mut',{},c))),h('form.row',{onsubmit:async e=>{e.preventDefault();const v=t.value.trim()||'우리 반 교실';let c;do c=String(100000+crypto.getRandomValues(new Uint32Array(1))[0]%900000);while(L[c]);try{await db.update({['roomlist/'+c]:{title:v,at:TS},['rooms/'+c+'/meta']:{title:v,open:false,max:40,idle:2,at:TS}});enter(c)}catch(x){fail(x)}}},t,h('button.btn.y',{type:'submit'},'새 교실')),o.out&&h('button.btn',{onclick:o.out},'로그아웃')))))}
  function stop(){un.forEach(f=>f());un=[];clearInterval(clock);closeSingle();clearTiles()}
  function enter(c){stop();code=c;meta={};mem={};P=[];st={};imgs={};pid=null;tab='home';const r=R();
    un.push(db.value(r+'meta',m=>{if(!m)return;meta=m;draw()}),db.value(r+'members',m=>{const was=mem;mem=m||{};for(const u in mem)if(mem[u].hand&&!was[u]?.hand&&was[u])toast(root,mem[u].name+' 학생이 손을 들었어요');draw()}),db.value(r+'problems',p=>{P=probs(p);if(!P.some(x=>x.id===pid))pid=P[0]?.id||null;draw()}),db.value(r+'st',s=>{st=s||{};if(tab==='mon')mon()}));
    clock=setInterval(()=>tab==='mon'&&mon(),5000);frame()}
  function frame(){clearTiles();const T=(k,l)=>h('button'+(tab===k?'.on':''),{onclick:()=>{tab=k;frame()}},l);ui={cnt:h('span.cnt'),title:h('h1',{},meta.title||''),door:h('button.btn',{css:'color:var(--ink)',onclick:door}),main:h('div.main')};
    root.replaceChildren(h('div.top',{},o.demo?'':icb('l','교실 목록',rooms),ui.title,h('div.tabs',{},T('home','대기실'),T('prep','문제 준비'),T('mon','모아보기')),h('span.grow'),ui.cnt,ui.door,icb('set','설정',setting)),ui.main);
    ({home,prep,mon:monFrame})[tab]();draw()}
  async function door(){if(!meta.open&&!P.some(p=>p.pub)){if(await dialog(root,'공개할 문제가 없어요',h('p',{},'문제를 올리고 공개를 켜면 문을 열 수 있어요.'),[['닫기',0],['문제 준비로',1,'.y']])){tab='prep';frame()}return}
    if(meta.open&&!await dialog(root,'문을 닫을까요?',h('p',{},'풀고 있던 학생도 대기실로 돌아가요. 필기는 그대로 남아요.'),[['취소',0],['문 닫기',1,'.y']]))return;
    const v=!meta.open;await up({[R()+'meta/open']:v});if(v)toast(root,'문을 열었어요. 학생이 [입장하기]를 누르면 들어와요')}
  function draw(){if(!ui.cnt)return;ui.title.textContent=meta.title||'';ui.cnt.textContent=`${online(mem)} / ${meta.max||40}명`;const n=P.filter(p=>p.pub).length;ui.door.textContent=meta.open?'문 닫기':'문 열기';ui.door.className='btn'+(meta.open?'':' y');ui.door.title=meta.open?'':`문제 ${n}개 공개`;
    if(tab==='home'){ui.h.textContent=meta.open?'문이 열려 있어요':`${online(mem)}명이 모였어요`;ui.sub.textContent=P.length?`준비한 문제 ${P.length}개 중 ${n}개를 공개해요.`:'아직 준비한 문제가 없어요.';ui.desks(mem,meta.max)}
    if(tab==='prep')cards();if(tab==='mon')mon()}
  async function home(){const d=h('div.desks'),im=h('img',{alt:'학생 입장용 QR 코드',width:152,height:152});ui.h=h('h2');ui.sub=h('p');ui.desks=Desks(d,async(u,v)=>{const a=await dialog(root,v.name,h('p.mut',{},v.online?'접속 중이에요.':'지금은 연결이 끊겨 있어요.'),[['내보내기','out','.red'],['필기 보기','see'],['닫기',0,'.g']]);if(a==='out')up({[R()+'members/'+u]:null});if(a==='see'){if(!P.length)return toast(root,'아직 문제가 없어요');tab='mon';frame();openSingle(u)}});
    const big=()=>dialog(root,'QR 코드로 들어오세요',[h('img',{src:im.src,alt:'QR 코드',css:'width:min(100%,420px);margin:auto;image-rendering:pixelated'}),h('p',{css:'text-align:center;font-size:40px;font-weight:800;letter-spacing:.06em'},code)],[['닫기',0,'.g']]);
    ui.main.replaceChildren(h('div.home',{},h('div.chalk',{},h('button.qr',{ariaLabel:'QR 코드 크게 보기',onclick:big},im),h('div.say',{},ui.h,ui.sub,h('div.row',{css:'margin-top:10px;flex-wrap:wrap'},h('span',{},'교실 코드'),h('span.code',{},code)),h('div.act',{},h('button.btn.y',{onclick:async()=>{try{await navigator.clipboard.writeText(link());toast(root,'주소를 복사했어요')}catch{dialog(root,'입장 주소',h('input.inp',{value:link(),readOnly:true}),[['닫기',0,'.g']])}}},'입장 주소 복사'),h('button.btn',{onclick:()=>{tab='prep';frame()}},'문제 준비')))),d));
    im.src=await V.QRCode.toDataURL(link(),{margin:1,scale:10})}
  /* 문제 준비 */
  function prep(){const f=h('input',{type:'file',accept:'.pdf,application/pdf,image/*',multiple:true,hidden:true,onchange:()=>{add([...f.files]);f.value=''}});const z=h('div.drop',{ondragover:e=>{e.preventDefault();z.classList.add('over')},ondragleave:()=>z.classList.remove('over'),ondrop:e=>{e.preventDefault();z.classList.remove('over');add([...e.dataTransfer.files])}},ui.dm=h('div',{},h('b',{},'문제 파일을 여기에 놓으세요'),h('p.mut',{css:'font-size:14px'},'TEST_01.pdf처럼 번호순으로 정렬돼요. 바깥 여백은 자동으로 잘라요.')),h('button.btn.g',{onclick:()=>f.click()},svg('up'),'파일 고르기'),f,h('div.auto-row',{},sw('자동 인식',Auto.pref.on,v=>{Auto.pref.on=v;Auto.save();ui.ah.textContent=hint()}),ui.ah=h('span.mut',{css:'font-size:14px'})),o.demo&&h('button.btn',{onclick:async()=>place(await Auto.review(root,[{name:'문제집 예시.pdf',canvas:Auto.sample()}]))},'예시 문제집으로 해 보기'));const hint=()=>Auto.pref.on?'한 페이지의 여백을 보고 문제를 하나씩 나눠요. 넣기 전에 확인할 수 있어요.':'꺼져 있으면 한 페이지가 한 문제로 들어가요.';ui.ah.textContent=hint();
    ui.pl=h('div.plist');ui.key='';ui.main.replaceChildren(h('div.prep',{},z,ui.pl))}
  const noTop=()=>P.length?Math.max(...P.map(p=>p.no)):0;
  async function place(L){if(!L?.length)return;let no=noTop();const pub=!meta.open;try{for(const x of L){const id='p'+Ink.id();no++;toast(root,no+'번 문제 넣는 중');await db.update({[R()+'problems/'+id]:{no,title:x.title,pub},[R()+'images/'+id]:x.url})}toast(root,meta.open?`${L.length}문제를 넣었어요. [공개]를 켜면 학생에게 보여요`:`${L.length}문제를 넣었어요`)}catch(e){fail(e)}}
  async function add(files){files.sort((a,b)=>cmpName(a.name,b.name));if(!files.length)return;if(Auto.pref.on)return place(await Auto.review(root,files));let no=P.length?Math.max(...P.map(p=>p.no)):0,n=0;for(const f of files){toast(root,f.name+' 읽는 중');try{const L=await Files.read(f);const m={};L.forEach((u,i)=>{const id='p'+Ink.id();no++;n++;m[R()+'problems/'+id]={no,title:f.name.replace(/\.[^.]+$/,'')+(L.length>1?` ${i+1}쪽`:''),pub:!meta.open};m[R()+'images/'+id]=u});await db.update(m)}catch(e){console.warn(e);await dialog(root,f.name,h('p',{},e?.name==='PasswordException'?'암호가 걸린 PDF는 열 수 없어요.':/[가-힣]/.test(e?.message)?e.message:'파일을 열거나 저장하지 못했어요.'),[['확인',0,'.g']])}}
    if(n)toast(root,meta.open?`${n}문제를 올렸어요. [공개]를 켜면 학생에게 보여요`:`${n}문제를 올렸어요`)}
  const image=p=>imgs[p]||=db.get(R()+'images/'+p).then(u=>u?loadImg(u):null).catch(()=>{delete imgs[p];return null});
  const order=L=>{const m={};L.forEach((p,i)=>m[R()+`problems/${p.id}/no`]=i+1);return m};
  function cards(){const k=JSON.stringify(P);if(k===ui.key)return;ui.key=k;ui.pl.replaceChildren(...P.map((p,i)=>{const th=h('div.th');image(p.id).then(m=>m&&th.append(h('img',{src:m.src,alt:p.no+'번 문제'})));const mv=d=>{const L=[...P];[L[i],L[i+d]]=[L[i+d],L[i]];up(order(L))};
    return h('div.pcard'+(p.pub?'':'.hid'),{},h('div.no',{},p.no+'번',h('small',{},p.title)),th,h('div.f',{},sw('공개',p.pub,v=>up({[R()+`problems/${p.id}/pub`]:v})),h('span.grow'),i?icb('l','앞으로',()=>mv(-1)):'',i<P.length-1?icb('r','뒤로',()=>mv(1)):'',icb('del','삭제',async()=>{if(await dialog(root,p.no+'번 문제를 삭제할까요?',h('p',{},'이 문제에 쓴 학생 필기도 함께 지워지고, 되돌릴 수 없어요.'),[['취소',0],['삭제',1,'.y']]))up({[R()+'problems/'+p.id]:null,[R()+'images/'+p.id]:null,[R()+'ink/'+p.id]:null,[R()+'st/'+p.id]:null,[R()+'mark/'+p.id]:null,[R()+'photo/'+p.id]:null,...order(P.filter(x=>x!==p))})})))}))}
  /* 모아보기 */
  /* 문제별: 고른 문제 / 학생 시선: 학생이 지금 보고 있는 문제 */
  const pidOf=u=>pf.mode==='gaze'?(P.some(p=>p.id===mem[u]?.cur)?mem[u].cur:null):pid;
  const state=(u,p=pidOf(u))=>{const s=st[p]?.[u],m=mem[u];if(s?.sub)return 'sub';if(!m?.online)return 'off';if(!s?.last)return 'none';return db.now()-s.last>(meta.idle||2)*6e4?'idle':'work'};
  function list(){const E=Object.entries(mem),w={idle:0,work:1,none:2,off:3,sub:4};const by={join:(a,b)=>a[1].joined-b[1].joined,name:(a,b)=>cmpName(a[1].name,b[1].name),stuck:(a,b)=>!!b[1].hand-!!a[1].hand||w[state(a[0])]-w[state(b[0])]||a[1].joined-b[1].joined,done:(a,b)=>w[state(b[0])]-w[state(a[0])]||a[1].joined-b[1].joined};return E.sort(by[pf.sort]||by.join).map(e=>e[0])}
  function clearTiles(){tiles.forEach(t=>t.kill());tiles.clear();ui.io?.disconnect();ui.io=null}
  const save=()=>{store.set('mon',pf);ui.g.style.setProperty('--cols',pf.cols);ui.g.style.setProperty('--rows',pf.rows);tiles.forEach(t=>t.draw())};
  function monFrame(){ui.g=h('div.grid');ui.io=new IntersectionObserver(E=>E.forEach(e=>tiles.get(e.target.dataset.u)?.show(e.isIntersecting)),{root:ui.g,rootMargin:'120px'});
    const S=(l,k,opts)=>h('select.sel',{ariaLabel:l,title:l,onchange:e=>{pf[k]=isNaN(e.target.value)?e.target.value:+e.target.value;save();mon()}},opts.map(([v,t])=>h('option',{value:v,selected:pf[k]==v},t)));const N=(a,b,s)=>Array.from({length:b-a+1},(_,i)=>[a+i,s+' '+(a+i)]);
    ui.no=h('span');ui.pr=h('div.prog');ui.gs=[S('가로 칸 수','cols',N(1,8,'가로')),S('세로 칸 수','rows',N(1,5,'세로'))];
    ui.sg=h('div.seg');ui.sm=h('div.sum');ui.mw=h('div.mon',{},ui.g,h('div.bar',{},ui.sg,ui.sm,ui.nv=h('div.nav',{},icb('l','이전 문제 (←)',()=>turn(-1)),ui.no,icb('r','다음 문제 (→)',()=>turn(1))),ui.pr,h('div.row',{css:'flex-wrap:wrap'},...ui.gs,S('보기','fit',[['follow','필기 따라가기'],['page','페이지 전체']]),S('정렬','sort',[['join','입장 순'],['name','이름 순'],['stuck','도움 필요한 순'],['done','제출한 순']]))));ui.main.replaceChildren(ui.mw);save();modes()}
  function modes(){ui.sg.replaceChildren(...[['prob','문제별'],['gaze','학생 시선']].map(([v,l])=>h('button'+(pf.mode===v?'.on':''),{title:v==='gaze'?'학생마다 지금 보고 있는 문제를 보여 줘요':'모두 같은 문제를 보여 줘요',onclick:()=>{pf.mode=v;store.set('mon',pf);modes();mon()}},l)));ui.nv.style.display=pf.mode==='gaze'?'none':'';ui.sm.style.display=pf.mode==='gaze'?'':'none'}
  function turn(d){if(single)return single.turn(d);if(pf.mode==='gaze')return;const i=P.findIndex(p=>p.id===pid)+d;if(!P[i])return;pid=P[i].id;mon()}
  const steps=(u,k)=>P.filter(p=>p.pub).map(p=>h('i'+(st[p.id]?.[u]?.sub?'.s':st[p.id]?.[u]?.last?'.w':'')+(p.id===k?'.c':'')));
  function mon(){if(!ui.g)return;const p=P.find(x=>x.id===pid),L=list();if(pf.mode==='gaze'){const n={};let w=0;for(const u of L){if(!mem[u].online)continue;const k=pidOf(u);k?n[k]=(n[k]||0)+1:w++}ui.sm.replaceChildren(...P.filter(x=>n[x.id]).map(x=>h('span',{},h('b',{},x.no+'번'),` ${n[x.id]}명`)),w?h('span.mut',{},`대기실 ${w}명`):'')}ui.no.textContent=p?`${p.no}번 문제`:'문제 없음';
    if(!p||!L.length){if(!ui.em){tiles.forEach(t=>t.kill());tiles.clear();ui.g.style.display='none';ui.em=h('div.empty.grow');ui.g.before(ui.em)}ui.em.replaceChildren(h('h2',{},p?'아직 들어온 학생이 없어요':'아직 문제가 없어요'),h('button.btn.g',{onclick:()=>{tab=p?'home':'prep';frame()}},p?'QR 코드 보기':'문제 올리기'));ui.pr.replaceChildren();return}
    if(ui.em){ui.em.remove();ui.em=null;ui.g.style.display=''}
    const c={sub:0,work:0,idle:0,none:0,off:0};for(const u of L){c[state(u)]++;let t=tiles.get(u);if(!t){t=Tile(u);tiles.set(u,t);ui.g.append(t.el);ui.io.observe(t.el)}t.info()}
    for(const [u,t] of tiles)if(!mem[u]){t.kill();t.el.remove();tiles.delete(u)}
    const now=[...ui.g.children].map(e=>e.dataset.u).join();if(now!==L.join())L.forEach(u=>ui.g.append(tiles.get(u).el));
    const C={sub:'var(--ok)',work:'var(--blue)',idle:'var(--red)',none:'#b3beb8',off:'#dbe2de'},n=L.length;
    ui.pr.replaceChildren(h('div.pb',{},Object.keys(c).map(k=>h('i',{css:`width:${c[k]/n*100}%;background:${C[k]}`}))),...['sub','work','idle','none'].map(k=>h('span.tag'+(ST[k][1]?'.'+ST[k][1]:''),{},`${ST[k][0]} ${c[k]}`)));single?.info()}
  const layerSub=(k,u,p,put)=>db.kids(R()+`${k}/${p}/${u}`,{set:put,del:i=>put(i,null)});
  function Tile(u){const cv=h('canvas'),box=h('div.cv',{},cv),nm=h('b'),tg=h('span.tag'),wh=h('span.mut',{css:'font-size:13px'}),sp=h('div.steps'),hd=h('div.hand',{hidden:true},'손들었어요');let map=new Map(),mk=new Map(),lv=null,at,off=null,vis=false,img=null,raf=0,y=0,lastY=0;
    const el=h('button.tile',{ondblclick:()=>openSingle(u),onkeydown:e=>e.key==='Enter'&&openSingle(u),title:'더블 클릭하면 크게 볼 수 있어요'},hd,box,sp,h('div.ft',{},nm,h('span.grow'),wh,tg));el.dataset.u=u;
    const paint=()=>{raf=0;const w=box.clientWidth,H=box.clientHeight;if(!w||!H||!vis)return;const d=Math.min(2,devicePixelRatio||1);if(cv.width!==Math.round(w*d)||cv.height!==Math.round(H*d)){cv.width=Math.round(w*d);cv.height=Math.round(H*d)}const c=cv.getContext('2d');c.setTransform(1,0,0,1,0,0);c.fillStyle='#eef1ef';c.fillRect(0,0,cv.width,cv.height);
      let s=w/PAGE.w,x=0,oy=0;if(pf.fit==='page'){s=Math.min(w/PAGE.w,H/PAGE.h);x=(w-PAGE.w*s)/2}else{const vh=H/s;if(lastY>y+vh*.88||lastY<y+vh*.12)y=lastY-vh*.6;y=Math.max(0,Math.min(Math.max(0,PAGE.h-vh),y));oy=-y*s}
      c.setTransform(s*d,0,0,s*d,x*d,oy*d);Ink.page(c,{no:P.find(p=>p.id===at)?.no,img});for(const [,k] of Ink.sorted(map))Ink.draw(c,k);if(lv&&lv.key===at&&!map.has(lv.id))Ink.draw(c,lv);for(const [,k] of Ink.sorted(mk))Ink.draw(c,k)};
    const T={el,draw:()=>{raf||(raf=requestAnimationFrame(paint))},sub(){off?.();off=null;map=new Map();mk=new Map();lv=null;y=lastY=0;img=null;const p=at=pidOf(u);box.classList.toggle('wait',!p);if(!vis||!p)return;image(p).then(m=>{if(p===at){img=m;T.draw()}});
      const put=(M,mine)=>(i,v)=>{if(at!==p)return;if(v==null)M.delete(i);else{const s=Ink.dec(v);if(!s)return;M.set(i,s);if(mine)lastY=(s.bb[1]+s.bb[3])/2}T.draw()};
      const U=[layerSub('ink',u,p,put(map,1)),layerSub('mark',u,p,put(mk)),db.value(R()+'live/'+u,v=>{lv=liveDec(v);if(lv&&lv.key===p)lastY=lv.pts.at(-1)[1];T.draw()})];off=()=>U.forEach(f=>f());T.draw()},
      show(v){if(v===vis)return;vis=v;T.sub()},kill(){off?.();ro.disconnect();cancelAnimationFrame(raf)},info(){if(pidOf(u)!==at)T.sub();const s=state(u),m=mem[u],cp=P.find(p=>p.id===m.cur);nm.textContent=m.name;tg.className='tag '+ST[s][1];tg.textContent=pf.mode==='gaze'&&!at&&m.online?'대기실':ST[s][0];el.classList.toggle('idle',s==='idle');el.classList.toggle('sub',s==='sub');hd.hidden=!m.hand;wh.textContent=cp&&m.online&&(pf.mode==='gaze'||cp.id!==pid)?pf.mode==='gaze'?cp.no+'번':`지금 ${cp.no}번`:'';sp.replaceChildren(...steps(u,at))}};
    const ro=new ResizeObserver(()=>T.draw());ro.observe(box);return T}
  /* 한 명 크게 보기 + 첨삭 */
  const ttool=store.get('ttool',null)||{t:'pen',c:'#e03131',s:4,hs:22,es:16,em:'stroke',finger:'auto'};
  function openSingle(u){closeSingle();if(ttool.t==='lasso'||ttool.t==='hand')ttool.t='pen';
    const bd=h('div',{css:'flex:1'}),wrap=h('div',{css:'flex:1;min-height:0;position:relative;display:flex'},bd),nm=h('h1'),tg=h('span.cnt.hide-s'),no=h('span'),hists=new Map();let tools=null,offs=[],at=null,follow=pf.mode==='gaze',write=false;
    const hb=h('button.btn.y',{css:'color:var(--ink)',onclick:()=>up({[R()+`members/${single.u}/hand`]:null})},'손 내려주기'),wb=h('button.btn',{css:'color:var(--ink)',onclick:()=>{write=!write;mode()}}),fo=h('button.btn.hide-s',{css:'color:var(--ink)',title:'학생이 문제를 옮기면 같이 넘어가요',onclick:()=>{follow=!follow;single.info()}});
    const w=h('div.solve',{},h('div.top',{},icb('x','닫기 (Esc)',closeSingle),icb('l','이전 학생',()=>sib(-1)),nm,icb('r','다음 학생',()=>sib(1)),tg,h('span.grow'),hb,wb,fo,h('div.nav',{},icb('l','이전 문제',()=>single.turn(-1)),no,icb('r','다음 문제',()=>single.turn(1)))),wrap);
    const b=new Board(bd,{tool:ttool,otherUnder:true,active:()=>!root.querySelector('.ov'),onChange:()=>tools?.sync(),onView:()=>tools?.place(),onTouch:()=>tools?.close(),onKey:t=>tools.pick(t),
      onLive:v=>db.update({[R()+'tlive/'+single.u]:v&&at+'~'+v}).catch(()=>{}),
      onCommit:ch=>{const m={[R()+`fb/${single.u}/${at}`]:b.strokes.size?TS:null};if(b.lv){b.lv=false;m[R()+'tlive/'+single.u]=null}for(const i in ch)m[R()+`mark/${at}/${single.u}/${i}`]=ch[i];up(m)}});b.locked=true;
    const mode=()=>{b.locked=!write;b.sel=null;bd.classList.toggle('ro',!write);wb.textContent=write?'첨삭 끝내기':'첨삭하기';wb.classList.toggle('y',write);tools.sync();b.redraw()};
    const sib=d=>{const L=list(),i=L.indexOf(single.u)+d;if(L[i]){b.cancel();single.u=L[i];single.reload();single.info()}else toast(root,'더 이상 없어요')};
    const want=()=>follow&&P.some(p=>p.id===mem[single.u]?.cur)?mem[single.u].cur:at||pid;
    single={u,kill(){b.cancel();offs.forEach(f=>f());b.destroy();w.remove()},
      reload(p=want()){b.cancel();offs.forEach(f=>f());at=p;const u=single.u,k=u+p,hs=hists.get(k)||{u:[],r:[]};hists.set(k,hs);let lv=null;b.load({no:P.find(x=>x.id===p)?.no,key:p},new Map(),hs,new Map());b.fit();image(p).then(m=>{if(p===at&&single){b.pg.img=m;b.redraw()}});
        offs=[layerSub('mark',u,p,b.remote),layerSub('ink',u,p,(i,v)=>b.otherSet(i,v)),db.value(R()+'live/'+u,v=>b.otherLive(liveDec(v)))]},
      turn(d){const i=P.findIndex(p=>p.id===at)+d;if(!P[i])return toast(root,'더 이상 없어요');follow=false;if(pf.mode==='prob'){pid=P[i].id}single.reload(P[i].id);mon()},
      info(){const m=mem[single.u];if(!m||!P.some(p=>p.id===at))return closeSingle();if(want()!==at)single.reload();const s=state(single.u,at);nm.textContent=m.name;tg.textContent=ST[s][0];hb.style.display=m.hand?'':'none';fo.textContent=follow?'따라가는 중':'따라가기';fo.classList.toggle('y',follow);no.textContent=(P.find(p=>p.id===at)?.no||'')+'번'}};
    root.append(w);tools=Tools(wrap,b,ttool,()=>store.set('ttool',ttool));single.reload();mode();single.info()}
  function closeSingle(){single?.kill();single=null}
  addEventListener('keydown',e=>{if(!root.offsetParent&&root.offsetWidth===0)return;if(/INPUT|SELECT/.test(e.target.tagName)||root.querySelector('.ov')||tab!=='mon'||!code||(o.demo&&!root.contains(e.target)&&e.target!==document.body))return;if(e.key==='ArrowLeft')turn(-1);if(e.key==='ArrowRight')turn(1);if(e.key==='Escape')closeSingle()});
  async function setting(){const F=(l,x)=>h('label.fld',{},h('span',{},l),x),t=h('input.inp.w',{maxLength:30,value:meta.title}),mx=h('input.inp',{type:'number',min:1,max:60,value:meta.max||40}),id=h('input.inp',{type:'number',min:1,max:30,value:meta.idle||2});let hide=!!meta.hide;const S=(k,b)=>h('input.inp',{type:'number',min:1,max:b,value:pf[k]}),co=S('cols',8),ro=S('rows',5),ag=h('input.inp',{type:'number',min:2,max:50,step:.5,value:Auto.pref.gap}),au=h('input.inp',{type:'number',min:1,max:20,step:.5,value:Auto.pref.gut});
    const a=await dialog(root,'설정',[F('교실 이름',t),F('최대 인원',mx),F('필기가 없으면 멈춤으로 표시 (분)',id),h('div.fld',{},h('span',{},'대기실에서 다른 학생 이름'),sw('숨기기',hide,v=>hide=v)),F('모아보기 가로 칸',co),F('모아보기 세로 칸',ro),F('자동 인식: 문제 사이 여백 (mm)',ag),F('자동 인식: 좌우 단 사이 여백 (mm)',au),h('div.row',{css:'flex-wrap:wrap'},h('button.btn.red',{onclick:wipe},'학생 필기 모두 지우기'),o.demo?'':h('button.btn.red',{onclick:drop},'교실 삭제'))],[['취소',0],['저장',1,'.g']]);if(!a)return;
    const n=(e,lo,hi,d)=>Math.min(hi,Math.max(lo,Math.round(+e.value)||d)),ti=t.value.trim()||meta.title;pf.cols=n(co,1,8,3);pf.rows=n(ro,1,5,2);store.set('mon',pf);Auto.pref.gap=Math.min(50,Math.max(2,+ag.value||9));Auto.pref.gut=Math.min(20,Math.max(1,+au.value||4));Auto.save();up({[R()+'meta/title']:ti,['roomlist/'+code+'/title']:ti,[R()+'meta/max']:n(mx,1,60,40),[R()+'meta/idle']:n(id,1,30,2),[R()+'meta/hide']:hide||null});if(tab==='mon')frame()}
  async function wipe(){if(await dialog(root,'학생 필기를 모두 지울까요?',h('p',{},'모든 문제의 필기와 제출 기록, 대기실 학생 목록이 지워지고 되돌릴 수 없어요. 문제는 남아요.'),[['취소',0],['모두 지우기',1,'.y']])){root.querySelector('.ov')?.remove();up({[R()+'ink']:null,[R()+'st']:null,...Object.fromEntries(['mark','live','tlive','fb','photo','share'].map(k=>[R()+k,null])),[R()+'members']:null})}}
  async function drop(){if(await dialog(root,'교실을 삭제할까요?',h('p',{},'문제와 학생 필기가 모두 지워지고 되돌릴 수 없어요.'),[['취소',0],['교실 삭제',1,'.y']])){try{await db.update({['rooms/'+code]:null,['roomlist/'+code]:null});rooms()}catch(e){fail(e)}}}
  if(o.room)enter(o.room);else rooms();return {stop}}
