/* 화면: 공통 도구, 학생(Guest), 선생님(Teacher) */
const I={pen:'M4 20l1-4L16 5l3 3L8 19zM14 7l3 3',hi:'M5 20h14M8 16l-1-3 8-9 4 4-9 8z',eraser:'M9 19l-5-5a1.500 1.500 0 010-2l8-8a1.500 1.500 0 012 0l5 5a1.500 1.500 0 010 2l-8 8zM8 8l8 8M9 19h11',lasso:'M12 4c5 0 8 2 8 5s-3 5-8 5-8-2-8-5 3-5 8-5zM7 13c-2 2 0 4 1 4s2-1 1-2-3 1-3 5',hand:'M8 12V6a1.500 1.500 0 013 0v5V4.500a1.500 1.500 0 013 0V11V6a1.500 1.500 0 013 0v8c0 4-2 6-5 6s-4-1-6-4l-2-3c-1-2 1-3 2-2z',undo:'M8 5L4 9l4 4M4 9h10a5 5 0 010 10h-3',redo:'M16 5l4 4-4 4M20 9H10a5 5 0 000 10h3',l:'M15 5l-7 7 7 7',r:'M9 5l7 7-7 7',set:'M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4',fit:'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5',up:'M12 19V6M6 11l6-6 6 6',del:'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13',x:'M6 6l12 12M18 6L6 18',paste:'M8 5H5v15h14V5h-3M9 3h6v4H9z',out:'M14 4H5v16h9M10 12h10M17 8l4 4-4 4',check:'M5 12l5 5L20 7',img:'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4'};
const svg=n=>{const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('aria-hidden','true');const p=document.createElementNS(s.namespaceURI,'path');p.setAttribute('d',I[n]);s.append(p);return s};
function h(tag,p={},...k){const [t,...c]=tag.split('.'),e=document.createElement(t||'div');if(c.length)e.className=c.join(' ');if(t==='button')e.type='button';
  for(const n in p){const v=p[n];if(n.startsWith('on'))e.addEventListener(n.slice(2),v);else if(n==='css')e.style.cssText=v;else if(n in e&&n!=='list')e[n]=v;else if(v!=null&&v!==false)e.setAttribute(n,v)}
  e.append(...k.flat().filter(x=>x!=null&&x!==false));return e}
I.pdf='M12 4v11M7 11l5 5 5-5M5 20h14';I.eye='M3 12c3-5 6-7 9-7s6 2 9 7c-3 5-6 7-9 7s-6-2-9-7zM12 9a3 3 0 100 6 3 3 0 000-6';I.small='M4 5h16v14H4zM12 5v14';
I.cam='M4 8h3l2-3h6l2 3h3v11H4zM12 10a3.500 3.500 0 100 7 3.500 3.500 0 000-7';I.turn='M19 12a7 7 0 11-2-5M17 3v4h-4';
const icb=(n,label,f,c='')=>h('button.ic'+c,{title:label,ariaLabel:label,onclick:f},svg(n));
const store={get(k,d){try{return JSON.parse(localStorage.getItem('pg:'+k))??d}catch{return d}},set(k,v){try{v==null?localStorage.removeItem('pg:'+k):localStorage.setItem('pg:'+k,JSON.stringify(v))}catch{}}};
function toast(r,m,act,f){r.querySelector(':scope>.toast')?.remove();const t=h('div.toast',{role:'status'},m,act&&h('button.btn.y',{css:'color:var(--ink);margin-left:12px',onclick:()=>{t.remove();f()}},act));r.append(t);setTimeout(()=>t.remove(),act?6000:2800)}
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
function Tools(wrap,board,tool,save,extra=[]){let pop=null,kind='';const btn={};
  const set=(k,v)=>{tool[k]=v;save(k);sync();board.redraw()};
  const pick=t=>{if(tool.t===t&&['pen','hi','eraser'].includes(t))return pop?close():open('size');close();board.desel();set('t',t)};
  const close=()=>{const was=!!pop;pop?.remove();pop=null;kind='';return was};
  const key=()=>tool.t==='hi'?'hs':tool.t==='eraser'?'es':'s';
  function open(k){if(kind===k)return close();close();kind=k;pop=h('div.pop');wrap.append(pop);k==='color'?color():size()}
  function size(){const k=key(),R={s:[1,16,.5],hs:[8,60,1],es:[6,60,1]}[k];const dot=h('span',{css:'height:44px;width:60px;display:grid;place-items:center'}),num=h('b');const d=()=>{const z=tool[k];num.textContent=z;dot.replaceChildren(h('span.szd',{css:`width:${Math.min(44,z*1.1)}px;height:${Math.min(44,z*1.1)}px;color:${k==='es'?'#9aa6a0':tool.c};opacity:${k==='hs'?tool.ho/100:1}`}))};
    pop.replaceChildren(...(k==='es'?[h('div.seg',{},[['stroke','획 단위로 지우기'],['part','닿은 곳만 지우기']].map(([v,l])=>h('button'+(tool.em===v?'.on':''),{onclick:()=>{set('em',v);size()}},l)))]:[]),h('div.row',{},dot,h('span.grow',{},k==='es'?'지우개 크기':'펜 굵기'),num),h('input',{type:'range',min:R[0],max:R[1],step:R[2],value:tool[k],ariaLabel:'굵기',oninput:e=>{set(k,+e.target.value);d()}}),...(k==='hs'?[h('label',{},'진하기',h('input',{type:'range',min:10,max:80,step:5,value:tool.ho,oninput:e=>{set('ho',+e.target.value);d()}}))]:[]),
      ...(k==='es'?[h('button.btn.red',{onclick:async()=>{close();if(await dialog(wrap.closest('.app'),'이 문제의 필기를 모두 지울까요?',h('p.mut',{},'실행 취소로 되돌릴 수 있어요.'),[['취소',0],['모두 지우기',1,'.y']]))board.clear()}},'이 문제 필기 모두 지우기')]:[]));d()}
  function color(tab=tool.spec?'rgb':'basic'){const T=(v,l)=>h('button'+(tab===v?'.on':''),{onclick:()=>{tool.spec=v==='rgb';save('spec');color(v)}},l);const put=c=>{board.sel?board.recolor(c):0;set('c',c);if(tool.t==='eraser'||tool.t==='hand')set('t','pen')};
    const head=h('div.seg',{},T('basic','기본 색'),T('rgb','RGB 색상판'));
    if(tab==='basic')return pop.replaceChildren(head,h('div.cs',{},BASIC.map(c=>h('button'+(c===tool.c?'.on':''),{css:'--c:'+c,ariaLabel:'색 '+c,onclick:()=>{put(c);color(tab)}}))));
    let [H,S,B]=toHsv(tool.c);const dot=h('i'),sv=h('div.sv',{},dot),hu=h('input.hue',{type:'range',min:0,max:360,ariaLabel:'색상',value:H,oninput:e=>{H=+e.target.value;go()}}),N=['R','G','B'].map((n,i)=>h('input.inp',{type:'number',min:0,max:255,inputMode:'numeric',ariaLabel:n,oninput:()=>{const c=hex(...N.map(x=>+x.value||0));[H,S,B]=toHsv(c);hu.value=H;put(c);ui(false)}})),ch=h('span.swt',{css:'width:44px;height:44px'});
    const ui=(n=true)=>{const c=tool.c;sv.style.setProperty('--h',hsv2(H,1,1));dot.style.left=S*100+'%';dot.style.top=(1-B)*100+'%';ch.style.setProperty('--c',c);n&&rgb(c).forEach((v,i)=>N[i].value=v)},go=()=>{put(hsv2(H,S,B));ui()};
    const mv=e=>{const r=sv.getBoundingClientRect();S=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width));B=1-Math.max(0,Math.min(1,(e.clientY-r.top)/r.height));go()};
    sv.onpointerdown=e=>{sv.setPointerCapture(e.pointerId);sv.onpointermove=mv;mv(e)};sv.onpointerup=sv.onpointercancel=()=>sv.onpointermove=null;
    pop.replaceChildren(head,sv,hu,h('div.row',{},ch,h('div.rgb.grow',{},N.map((x,i)=>h('label',{},'RGB'[i],x)))));ui()}
  const B=(n,l,t)=>btn[t]=icb(n,l,()=>pick(t));
  const cb=h('button.ic',{title:'색',ariaLabel:'색 고르기',onclick:()=>open('color')},h('span.swt'));
  const dock=h('div.dock',{},B('pen','펜 (P)','pen'),B('hi','형광펜 (H)','hi'),B('eraser','지우개 (E)','eraser'),B('lasso','올가미: 골라서 옮기기·자르기 (L)','lasso'),B('hand','화면 옮기기 (M)','hand'),...extra,h('hr'),cb,h('hr'),btn.un=icb('undo','실행 취소',board.undo),btn.re=icb('redo','다시 실행',board.redo),btn.pa=icb('paste','붙여넣기',()=>{if(tool.t!=='lasso')pick('lasso');board.paste()}),btn.fit=icb('fit','화면에 맞추기',()=>{board._f=board._f==='page'?'w':'page';board.fit(board._f)}));
  const say1=m=>toast(wrap.closest('.app'),m),sb=h('div.selbar'),bars={sel:[['잘라내기',()=>{board.cut();say1('잘라냈어요. 다른 곳에 붙여넣을 수 있어요')},'없애고 기억해 둬요. 붙여넣기로 다시 쓸 수 있어요'],['복사',()=>{board.copy();say1('복사했어요. 다른 문제에도 붙여넣을 수 있어요')}],['붙여넣기',()=>board.paste()],['색',()=>open('color')],['삭제',board.del,'완전히 없애요. 붙여넣을 수 없어요']],paste:[['여기에 붙여넣기',()=>board.paste()]],photo:[['사진 삭제',board.dropPhoto],['처음 자리로',board.resetPhoto],['완료',()=>board.editPhoto(false)]]};let bk='';
  const bar=()=>{const k=board.phEdit?'photo':board.sel?.size?'sel'+(Board.clip?.length?1:0):board.pasteAt&&Board.clip?.length?'paste':'';if(k===bk)return;bk=k;sb.replaceChildren(...(bars[k.replace(/\d/,'')]||[]).filter(b=>b[0]!=='붙여넣기'||k==='sel1').map(([l,f,t])=>h('button',{onclick:f,title:t||l},l)))};
  wrap.append(dock,sb);
  const sync=()=>{for(const t of ['pen','hi','eraser','lasso','hand'])btn[t].classList.toggle('on',tool.t===t);cb.firstChild.style.setProperty('--c',tool.c);{const [r,g,b]=rgb(tool.c);dock.style.setProperty('--tc',tool.c);dock.style.setProperty('--tf',r*.3+g*.59+b*.11>160?'#17211d':'#fff')}btn.un.disabled=!board.hist.u.length;btn.re.disabled=!board.hist.r.length;btn.pa.disabled=!Board.clip?.length;dock.style.display=board.locked?'none':'';if(board.locked)close();bar();place()};
  const place=()=>{const p=board.locked?null:board.phScreen()||board.selScreen()||board.pasteScreen();sb.style.display=p&&bk?'flex':'none';if(p&&bk){const w=wrap.clientWidth,H=wrap.clientHeight,half=sb.offsetWidth/2+6,top=p.y>60?Math.min(H-90,p.y-8):Math.min(H-90,p.b+56);sb.style.left=Math.max(half,Math.min(w-half,p.x))+'px';sb.style.top=Math.max(54,top)+'px'}};
  sync();return {sync,place,pick,close}}

/* 화면 문구: 선생님이 바꿀 수 있음 */
const TXT={list:'교실 이름을 정해주세요.',listEx:'예: 2학년 3반 수업',ask:'어떻게 불러 드릴까요?',askEx:'예: 10203 또는 별명',askNote:'선생님과 같은 반 친구들에게 보여요. 번호나 별명을 써 주세요.',wait:'선생님이 준비하고 있어요',open:'문이 열렸어요',party:'{이름}, 모든 문제를 다 풀었어요!',party2:'{문제수}문제를 끝까지 해냈네요. 정말 멋져요!'};
const TXL=[['list','선생님 첫 화면: 안내 문구'],['listEx','선생님 첫 화면: 교실 이름 예시'],['ask','학생 입장: 질문'],['askEx','학생 입장: 이름 예시'],['askNote','학생 입장: 아래 설명'],['wait','학생 대기실: 문 열기 전 버튼'],['open','학생 대기실: 문 연 뒤 제목'],['party','완주 축하: 제목'],['party2','완주 축하: 내용']];
const say=(t,k,v={})=>(t?.[k]||TXT[k]).replace(/\{(이름|문제수)\}/g,(m,n)=>v[n]??m);
const textFields=o=>[h('p.mut',{css:'font-size:14px'},'비우면 처음 문구로 돌아가요. {이름}과 {문제수}는 자동으로 바뀌어요.'),...TXL.map(([k,l])=>h('label.sl',{},h('span',{},l),h('input.inp',{maxLength:80,placeholder:TXT[k],value:o[k]??TXT[k],oninput:e=>o[k]=e.target.value})))];
const textDiff=o=>{const d={};for(const [k] of TXL){const v=(o[k]||'').trim();if(v&&v!==TXT[k])d[k]=v}return Object.keys(d).length?d:null};
/* 사진 풀이 불러오기: 필기 목록의 '_photo' 값이 바뀔 때만 다시 받음 */
const Shots=(db,R)=>{const M=new Map();return (pid,uid,ver)=>{const k=pid+uid+ver;if(!M.has(k)){M.set(k,db.get(R()+`photo/${pid}/${uid}`).then(u=>u?loadImg(u):null).catch(()=>{M.delete(k);return null}));if(M.size>80)M.delete(M.keys().next().value)}return M.get(k)}};
const phVer=v=>v?v.split('|')[1]:null;
/* 사진 값이 바뀌면 필요한 때만 새로 받아 그림. 자리만 바뀌면 바로 반영 */
const setPic=(pg,v,load,redraw)=>{pg.phv=v||null;const n=phVer(v);if(!n){pg.pver=null;pg.photo=null;return redraw()}if(pg.pver===n&&pg.photo)return redraw();pg.pver=n;load(n).then(m=>{if(pg.pver===n){pg.photo=m;redraw()}})};
/* 설정 항목 묶음 */
const NUM=[['s','펜 굵기',1,16,.5,''],['hs','형광펜 굵기',8,60,1,''],['ho','형광펜 진하기',10,80,5,'%'],['es','지우개 크기',6,60,1,''],['pr','필압 세기 (0은 굵기 일정)',0,100,5,'%'],['sm','손떨림 보정',0,100,5,'%']];
const OPT=[['finger','손가락으로 필기',[['off','안 함'],['auto','자동'],['on','항상']]],['em','지우개 방식',[['stroke','획 단위'],['part','닿은 곳만']]],['fit','문제를 열 때',[['w','폭 맞춤'],['page','페이지 전체']]]];
const slide=(l,o,k,a,b,st,u,f)=>{const n=h('b',{},o[k]+u);return h('label.sl',{},h('span',{},l,n),h('input',{type:'range',min:a,max:b,step:st,value:o[k],ariaLabel:l,oninput:e=>{o[k]=+e.target.value;n.textContent=o[k]+u;f?.(k)}}))};
const choose=(l,o,k,L,f)=>{const s=h('div.seg'),d=()=>s.replaceChildren(...L.map(([v,t])=>h('button'+(o[k]===v?'.on':''),{onclick:()=>{o[k]=v;d();f?.(k)}},t)));d();return h('div.sl',{},h('span',{},l),s)};
const toolFields=(o,save,f)=>{const g=k=>{save(k);f?.()};return [...NUM.map(([k,l,a,b,s,u])=>slide(l,o,k,a,b,s,u,g)),...OPT.map(([k,l,L])=>choose(l,o,k,L,g))]};
const applyMeta=m=>{PAGE.box.w=(m.bw||45)*10;Board.liveMs=m.live||110};
const today=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
/* 파일을 만들고 저장 버튼을 보여 줌 */
async function makeFile(root,name,job,o={}){name=name.replace(/[\\/:*?"<>|]/g,'_');const t=h('p',{},'준비하는 중'),w=h('div.ov',{},h('div.dlg',{role:'dialog',ariaLabel:'파일 만들기'},h('h2',{},'PDF를 만들고 있어요'),t));root.append(w);
  try{const b=await job(m=>t.textContent=m);w.remove();if(!b)return;const u=URL.createObjectURL(b);let a;const go=()=>{a.click();toast(root,'저장했어요. 다운로드 폴더를 확인해 주세요')};
    const dl=o.demo&&window.claude?.use?await Promise.race([claude.use('downloads'),new Promise(r=>setTimeout(r,8000,null))]):null,sv=dl?()=>dl.save({filename:name,data:b}).catch(()=>toast(root,'저장을 취소했거나 저장하지 못했어요')):go;a=h('a',{href:u,download:name,hidden:true});root.append(a);
    if(await dialog(root,'PDF가 준비됐어요',h('p.mut',{css:'overflow-wrap:anywhere'},`${name} (${(b.size/1048576).toFixed(1)}MB)`),[['취소',0],['기기에 저장하기',1,'.y']]))await sv();setTimeout(()=>{URL.revokeObjectURL(u);a.remove()},60000)}
  catch(e){console.warn(e);w.remove();toast(root,'PDF를 만들지 못했어요. 인터넷 연결을 확인하고 다시 눌러 주세요')}}
/* 폭죽 (소리 없음) */
function confetti(root){if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;const c=h('canvas.party');root.append(c);const W=c.width=root.clientWidth,H=c.height=root.clientHeight,x=c.getContext('2d'),C=['#ffd24a','#e03131','#1c62d6','#1f8a5b','#e64980','#f08c00','#8a3ffc'],L=[];
  const pop=(X,Y,n,a,sp)=>{for(let i=0;i<n;i++){const r=a+(Math.random()-.5)*1.5,v=sp*(.45+Math.random()*.75);L.push({x:X,y:Y,u:Math.cos(r)*v,v:Math.sin(r)*v,r:Math.random()*6,w:(Math.random()-.5)*.3,s:6+Math.random()*7,c:C[i%7],k:i%3})}};
  const V=Math.sqrt(H)*.72;pop(0,H,90,-1.05,V);pop(W,H,90,-2.1,V);const t0=performance.now();let b=0;
  const f=t=>{const e=(t-t0)/1000;if(b<3&&e>.5+b*.55){pop(W*(.25+b*.25),H*.35,55,-1.57+(b-1)*.3,V*.55);b++}x.clearRect(0,0,W,H);x.globalAlpha=Math.max(0,Math.min(1,4.2-e));for(const p of L){p.v+=.32;p.u*=.985;p.v*=.985;p.x+=p.u;p.y+=p.v;p.r+=p.w;x.save();x.translate(p.x,p.y);x.rotate(p.r);x.scale(1,Math.cos(p.r*2));x.fillStyle=p.c;if(p.k)x.fillRect(-p.s/2,-p.s/4,p.s,p.s/2);else{x.beginPath();x.arc(0,0,p.s/2.4,0,7);x.fill()}x.restore()}e<4.2&&c.isConnected?requestAnimationFrame(f):c.remove()};requestAnimationFrame(f)}

/* ───────── 학생 ───────── */
function Guest(outer,db,code,o={}){
  const root=h('div.app'),pane=h('div.share',{hidden:true}),bar=h('div.split',{role:'separator',ariaLabel:'화면 크기 조절',tabIndex:0,hidden:true});outer.className='duo';outer.replaceChildren(pane,bar,root);let share=null,sh=null,big=true,just=false,stU={},fb=null,tl=null,seen=store.get('seen:'+code,{}),meta,mem,P=[],un=[],pU=null,cur=null,imgs={},inks={},st={},name='',view='',board,tools,ui={},conn=true;
  const R='rooms/'+code+'/',me=()=>db.uid,K='room:'+code;
  /* 내가 바꾼 값 > 선생님이 정한 기본값 > 처음 값 */
  const own=store.get('mytool',{}),tool={};const retool=()=>Object.assign(tool,TOOL,meta?.def||{},own,{t:tool.t||'pen'});retool();const keepTool=k=>{if(k&&k!=='t'){own[k]=tool[k];store.set('mytool',own)}};
  /* 보내지 못한 필기를 기기에 보관했다가 다시 보냄 */
  let pend=o.demo?{}:store.get('pend:'+code,{}),pt=0;const keep=()=>{if(o.demo)return;clearTimeout(pt);pt=setTimeout(()=>store.set('pend:'+code,Object.keys(pend).length?pend:null),150)};
  addEventListener('pagehide',()=>{o.demo||store.set('pend:'+code,Object.keys(pend).length?pend:null)});
  function send(pid,all){const {_photo,...ch}=all,m={},k=inks[pid],hasPic='_photo' in all;if(Object.keys(ch).length){pend[pid]={...pend[pid],...ch};keep()}for(const i in all)m[`${R}ink/${pid}/${me()}/${i}`]=all[i];
    if(hasPic){const n=phVer(_photo);if(!n||k.sv!==n)m[`${R}photo/${pid}/${me()}`]=n?k.pg.pics.get(n)?.src||null:null;k.sv=n}m[`${R}st/${pid}/${me()}/last`]=TS;if(board?.lv){board.lv=false;m[R+'live/'+me()]=null}
    return sent=db.update(m).then(()=>{const q=pend[pid];if(q){for(const i in ch)if(q[i]===ch[i])delete q[i];if(!Object.keys(q).length)delete pend[pid];keep()}return true}).catch(e=>{console.warn(e);if(hasPic){k.sv=null;toast(root,'사진을 저장하지 못했어요. 인터넷 연결을 확인해 주세요')}return false})}
  let sent=Promise.resolve(true);
  const shot=Shots(db,()=>R);
  const gate=(...k)=>{view='gate';root.replaceChildren(h('div.main',{},h('div.gate',{},h('form.card',{onsubmit:e=>e.preventDefault()},...k))))};
  async function boot(){gate(h('h2',{},'교실을 찾고 있어요'));meta=await db.get(R+'meta');if(!meta){for(const k of ['pend:','seen:','last:','room:'])store.set(k+code,null);pend={}}if(!meta)return gate(h('h2',{},'교실을 찾을 수 없어요'),h('p.mut',{},'코드가 맞는지 선생님께 확인해 주세요.'),o.back&&h('button.btn.g',{onclick:o.back},'코드 다시 입력'));
    const mine=await db.get(R+'members/'+me());name=mine?.name||store.get(K,{}).name||'';form()}
  function form(err){const i=h('input.inp',{id:'g-name',maxLength:12,placeholder:say(meta.txt,'askEx'),value:o.demo?'나':name,autocomplete:'off'});const b=h('button.btn.y.big',{type:'submit'},'교실에 들어가기');
    gate(h('div',{},h('p.mut',{},meta.title),h('h2',{},say(meta.txt,'ask'))),i,err&&h('p',{css:'color:var(--red)',role:'alert'},err),b,h('p.mut',{css:'font-size:14px'},say(meta.txt,'askNote')));
    root.querySelector('form').onsubmit=async e=>{e.preventDefault();const v=i.value.trim();if(!v)return i.focus();b.disabled=true;try{await join(v)}catch(x){console.warn(x);form('들어가지 못했어요. 인터넷 연결을 확인하고 다시 눌러 주세요.')}}}
  async function join(v){const old=await db.get(R+'members/'+me());name=v;await db.update({[R+'members/'+me()]:{...(old||{}),name:v,joined:old?.joined||TS,online:true}});
    const all=await db.get(R+'members');if(!old&&online(all)>(meta.max||40)){await db.update({[R+'members/'+me()]:null});return form(`교실이 가득 찼어요. (최대 ${meta.max||40}명)`)}
    store.set(K,{name:v});start()}
  function start(){un.forEach(f=>f());un=[];
    un.push(db.conn(c=>{conn=c;ui.net&&(ui.net.hidden=c);if(c){db.bye(R+`members/${me()}/online`,false);db.bye(R+'live/'+me(),null);if(mem)db.update({[R+`members/${me()}/online`]:true}).catch(()=>{})}}));
    un.push(db.value(R+'members',m=>{mem=m||{};if(!mem[me()])return kicked();handUI();draw()},kicked));
    un.push(db.value(R+'meta',m=>{if(!m)return kicked('수업이 끝나 교실이 닫혔어요');meta=m;applyMeta(m);retool();tools?.sync();board?.redraw();shareUI();
      if(m.open&&!pU){pU=db.value(R+'problems',x=>{P=probs(x).filter(p=>p.pub);watch();shareUI();if(view==='solve'){if(!P.some(p=>p.id===cur))P.length?go(P[0].id):lobby();else nav()}draw()},()=>{pU=null})}
      if(!m.open&&pU){pU();pU=null;P=[];if(view==='solve'){toast(root,'선생님이 문을 닫았어요');lobby()}}draw()}));
    un.push(db.value(R+'share',v=>{share=v;shareUI()}));
    un.push(db.value(R+'tlive/'+me(),v=>{tl=liveDec(v);board?.otherLive(tl)}));
    un.push(db.value(R+'fb/'+me(),v=>{const was=fb;fb=v||{};if(view==='solve'){if(was)for(const p in fb)if(fb[p]!==was[p]&&p!==cur){const n=P.find(x=>x.id===p)?.no;n&&toast(root,`선생님이 ${n}번에 첨삭을 남겼어요`)}nav()}}));
    for(const p in pend)send(p,pend[p]);lobby()}
  function kicked(m){if(view==='gate')return;stop();gate(h('h2',{},typeof m==='string'?m:'교실에서 나왔어요'),h('button.btn.g',{onclick:()=>o.back?o.back():boot()},'처음으로'))}
  function stop(){un.forEach(f=>f());un=[];for(const p in stU)stU[p]();stU={};st={};share=null;endShare();pU?.();pU=null;leave()}
  function leave(){board?.destroy();board=null;for(const p in inks)inks[p].off?.();inks={}}
  function lobby(){leave();view='lobby';setTimeout(shareUI);cur=null;const d=h('div.desks');ui={d:Desks(d),t:h('h2'),s:h('p'),b:h('button.btn.y.big',{onclick:()=>{const l=store.get('last:'+code,null);go(P.some(p=>p.id===l)?l:P[0].id)}},'입장하기')};
    root.replaceChildren(h('div.main',{},h('div.home',{},h('div.chalk',{},h('div.say',{},ui.s,ui.t,h('div.act',{},ui.b))),d)));draw();db.update({[R+`members/${me()}/cur`]:null}).catch(()=>{});}
  function draw(){if(view!=='lobby'||!mem)return;const n=online(mem),ok=meta.open&&P.length;ui.s.textContent=meta.title;ui.t.textContent=ok?say(meta.txt,'open'):`${n}명이 모였어요`;ui.b.disabled=!ok;ui.b.textContent=ok?'입장하기':say(meta.txt,'wait');ui.d(mem,meta.max,me(),meta.hide)}
  /* 모든 문제의 제출 상태를 지켜봄 */
  function watch(){for(const p of P)stU[p.id]||=db.value(R+`st/${p.id}/${me()}`,v=>{st[p.id]=v||{};if(cur===p.id&&board)lock();nav();if(just&&p.id===just&&v?.sub){just=false;if(meta.party!==false&&P.every(q=>st[q.id]?.sub))party()}})}
  async function go(pid){const p=P.find(x=>x.id===pid);if(!p)return;if(view!=='solve')build();cur=pid;store.set('last:'+code,pid);nav();db.update({[R+`members/${me()}/cur`]:pid}).catch(()=>{});
    const k=inks[pid]||=open(pid);board.load(Object.assign(k.pg,{no:p.no,img:imgs[pid]}),k.map,k.hist,k.other);board.anim=k.ready;board.otherLive(tl);board._f=tool.fit==='page'?'page':'w';board.fit(board._f);lock();marks();
    if(!imgs[pid]){try{const u=await db.get(R+'images/'+pid);if(u){imgs[pid]=await loadImg(u);if(cur===pid&&board){board.pg.img=imgs[pid];board.redraw()}}}catch{toast(root,'문제 그림을 불러오지 못했어요. 번호를 다시 눌러 주세요')}}}
  function open(pid){const k={map:new Map(),other:new Map(),hist:{u:[],r:[]},pg:{key:pid,pics:new Map()},ready:false};const mk=(i,v)=>{if(cur===pid&&board){board.otherSet(i,v);marks()}else if(v==null)k.other.delete(i);else{const s=Ink.dec(v);s&&k.other.set(i,s)}};const c=db.kids(R+`mark/${pid}/${me()}`,{set:mk,del:i=>mk(i,null),ready:()=>{k.ready=true;if(cur===pid&&board)board.anim=true}});for(const i in pend[pid]||{})pend[pid][i]&&k.map.set(i,Ink.dec(pend[pid][i]));
    const put=(i,v)=>{if(i==='_photo'){k.sv=phVer(v);return setPic(k.pg,v,n=>k.pg.pics.has(n)?Promise.resolve(k.pg.pics.get(n)):shot(pid,me(),n).then(m=>{m&&k.pg.pics.set(n,m);return m}),()=>cur===pid&&board?.redraw())}if(pend[pid]&&i in pend[pid]&&pend[pid][i]!==v)return;if(cur===pid&&board)board.remote(i,v);else if(v==null)k.map.delete(i);else{const s=Ink.dec(v);s&&k.map.set(i,s)}};
    const a=db.kids(R+`ink/${pid}/${me()}`,{set:put,del:i=>put(i,null)}),b=()=>{};k.off=()=>{a();b();c()};return k}
  function build(){view='solve';setTimeout(shareUI);const bd=h('div'),wrap=h('div',{css:'flex:1;min-height:0;position:relative;display:flex'},bd);bd.style.flex='1';
    ui={pills:h('div.pills'),nm:h('span.mut.hide-s',{css:'color:#cfe0d9;white-space:nowrap'},name),hand:h('button.btn',{css:'color:var(--ink)',onclick:()=>{const v=!mem[me()].hand;db.update({[R+`members/${me()}/hand`]:v||null}).catch(fail);toast(root,v?'선생님께 신호를 보냈어요':'손을 내렸어요')}},'손들기'),sub:h('button.btn.y',{css:'color:var(--ink)',onclick:submit},svg('check'),'제출'),
      done:h('div.done',{},'제출했어요',h('button.btn',{onclick:()=>db.update({[R+`st/${cur}/${me()}/sub`]:null}).catch(fail)},'다시 풀기'),ui.nx=h('button.btn.y',{onclick:()=>step(1)},'다음 문제')),net:h('div.net',{hidden:conn},'연결이 끊겼어요. 필기는 이 기기에 보관했다가 다시 보내요.')};
    ui.nx=ui.done.lastChild;
    ui.mk=h('button.btn.mk',{onclick:()=>{board.hideOther=!board.hideOther;board.redraw();marks()}});wrap.append(ui.done,ui.mk);root.replaceChildren(h('div.solve',{},h('div.top',{},icb('l','이전 문제',()=>step(-1),'.xs'),ui.pills,icb('r','다음 문제',()=>step(1),'.xs'),h('span.grow'),ui.nm,ui.hand,ui.sub,icb('pdf','PDF로 저장하기',savePdf),icb('set','설정',setting)),ui.net,wrap));
    board=new Board(bd,{tool,active:()=>!root.querySelector('.ov'),onCommit:ch=>send(cur,ch),onLive:v=>{if(conn)db.update({[R+'live/'+me()]:v&&cur+'~'+v}).catch(()=>{})},onChange:()=>tools?.sync(),onView:()=>tools?.place(),onTouch:()=>tools?.close(),onKey:t=>tools.pick(t),onFinger:()=>{if(hint)return;hint=true;toast(root,'손가락으로는 화면만 움직여요.','손가락 필기 켜기',()=>{tool.finger='on';keepTool('finger')})}});tools=Tools(wrap,board,tool,keepTool,[icb('cam','사진으로 풀이 올리기',photo)]);handUI()}
  /* 사진 풀이 */
  async function photo(){const pid=cur,k=inks[pid],has=k?.pg.photo;board.editPhoto(false);const r=await Photo.ask(root,has?'올린 사진을 어떻게 할까요?':'사진으로 풀이 올리기',has?'새 사진을 고르면 지금 사진을 바꾸거나 아래에 이어 붙일 수 있어요.':'종이에 푼 풀이를 찍으면 문제 오른쪽에 붙어요.',has);if(!r||cur!==pid||!board)return;
    if(r==='del'){board.dropPhoto();toast(root,'사진을 지웠어요. 실행 취소로 되돌릴 수 있어요');return}if(r==='edit')return board.editPhoto(true);
    let c=await Photo.edit(root,r,'풀이 부분만 남겨 주세요'),v0=null;if(!c)return;
    if(has){const a=await dialog(root,'사진을 어떻게 올릴까요?',[],[['취소',0],['아래에 이어 붙이기','add'],['바꾸기','new','.y']]);if(!a)return;if(a==='add')c=Photo.stack(has,c)}
    toast(root,'사진을 올리는 중이에요');const u=await Files.out(Photo.fit(c,1500,2600),420000),n=Date.now().toString(36);k.pg.pics.set(n,await loadImg(u));
    if(cur===pid&&board)board.commit({_photo:'P|'+n});else{setPic(k.pg,'P|'+n,async()=>k.pg.pics.get(n),()=>{});send(pid,{_photo:'P|'+n})}
    if(await sent)toast(root,'사진을 올렸어요. 길게 누르면 옮기거나 지울 수 있어요')}
  let hint=false;
  function handUI(){if(view!=='solve'||!ui.hand||!mem)return;const v=!!mem[me()]?.hand;ui.hand.classList.toggle('y',v);ui.hand.textContent=v?'손 내리기':'손들기'}
  function marks(){if(view!=='solve'||!board)return;const n=board.other.size;ui.mk.style.display=n?'':'none';ui.mk.textContent=board.hideOther?'첨삭 보기':'첨삭 숨기기';if(fb?.[cur]&&seen[cur]!==fb[cur]){seen[cur]=fb[cur];store.set('seen:'+code,seen)}}
  const fail=()=>toast(root,'전송하지 못했어요. 다시 눌러 주세요');
  function submit(){just=cur;db.update({[R+`st/${cur}/${me()}/sub`]:TS,[R+`st/${cur}/${me()}/last`]:TS}).catch(fail)}
  function step(d){const i=P.findIndex(p=>p.id===cur)+d;P[i]?go(P[i].id):toast(root,d>0?'지금 공개된 마지막 문제예요':'첫 문제예요')}
  function lock(){const s=!!st[cur]?.sub;board.locked=s;ui.done.style.display=s?'flex':'none';ui.sub.style.display=s?'none':'';ui.nx.style.display=P.at(-1)?.id===cur?'none':'';if(s)board.sel=null;tools.sync();board.redraw()}
  function nav(){if(view!=='solve')return;marks();ui.pills.replaceChildren(...P.map(p=>h('button'+(p.id===cur?'.on':'')+(st[p.id]?.sub?'.s':'')+(fb?.[p.id]&&seen[p.id]!==fb[p.id]?'.nw':''),{onclick:()=>go(p.id),ariaLabel:p.no+'번 문제'+(st[p.id]?.sub?' 제출함':'')},''+p.no)));const a=ui.pills.querySelector('.on');if(a)ui.pills.scrollLeft=a.offsetLeft-ui.pills.offsetLeft-60;lock2()}
  const lock2=()=>ui.nx&&(ui.nx.style.display=P.at(-1)?.id===cur?'none':'');
  async function setting(){const r=await dialog(root,'설정',[...toolFields(tool,keepTool,()=>{tools?.sync();board?.redraw()}),h('p.mut',{css:'font-size:14px'},'두 손가락으로 벌리면 언제나 확대돼요. [자동]은 펜을 한 번 쓰면 손가락 필기를 막아요.')],[['처음 값으로','reset'],['대기실로',1],['닫기',0,'.g']]);
    if(r===1)lobby();if(r==='reset'){for(const k in own)delete own[k];store.set('mytool',null);retool();tools?.sync();toast(root,'처음 값으로 돌렸어요')}}
  async function savePdf(){const t=meta.title,who=name;await makeFile(root,`${t}_${who}.pdf`,async step=>{const L=[];for(const p of P){step(`${p.no}번 문제 담는 중`);const [k,m]=await Promise.all([db.get(R+`ink/${p.id}/${me()}`),db.get(R+`mark/${p.id}/${me()}`)]);const all={...(k||{})};for(const i in pend[p.id]||{})pend[p.id][i]==null?delete all[i]:all[i]=pend[p.id][i];imgs[p.id]||=await db.get(R+'images/'+p.id).then(u=>u?loadImg(u):null);L.push({no:p.no,img:imgs[p.id],phv:all._photo,photo:all._photo?inks[p.id]?.pg.pics.get(phVer(all._photo))||await shot(p.id,me(),phVer(all._photo)):null,ink:all,mark:m||{},head:`${t} · ${who} · ${today()}`})}return Paper.pdf(L,`${t} ${who}`)},o)}
  function party(){confetti(root);dialog(root,say(meta.txt,'party',{이름:name}),h('p',{},say(meta.txt,'party2',{이름:name,문제수:P.length})),[['PDF로 저장하기','pdf'],['좋아요',0,'.y']]).then(v=>v==='pdf'&&savePdf())}
  /* ── 함께 보기: 왼쪽 공유 화면, 오른쪽 내 화면 ── */
  let ratio=store.get('ratio',.5);
  const layout=()=>{const col=outer.clientWidth<700;outer.classList.toggle('col',col);root.style.display=sh&&big?'none':'';bar.hidden=!sh||big;pane.hidden=!sh;pane.style.flex=big?'1':`0 0 calc(${ratio*100}% - 7px)`};
  const lro=new ResizeObserver(layout);lro.observe(outer);
  bar.onpointerdown=e=>{e.preventDefault();bar.setPointerCapture(e.pointerId);bar.onpointermove=e=>{const r=outer.getBoundingClientRect();ratio=Math.max(.2,Math.min(.8,outer.classList.contains('col')?(e.clientY-r.top)/r.height:(e.clientX-r.left)/r.width));layout()}};
  bar.onpointerup=bar.onpointercancel=()=>{bar.onpointermove=null;store.set('ratio',ratio)};
  bar.onkeydown=e=>{const d={ArrowLeft:-.04,ArrowUp:-.04,ArrowRight:.04,ArrowDown:.04}[e.key];if(d){e.preventDefault();ratio=Math.max(.2,Math.min(.8,ratio+d));layout();store.set('ratio',ratio)}};
  function endShare(){ui.my?.remove();ui.my=null;if(!sh)return;sh.off();sh.b.destroy();sh=null;pane.replaceChildren();layout()}
  function shareUI(){const on=share?.uid&&share?.pid&&meta?.open&&view!=='gate';
    if(!on||share.uid===me()){const had=!!sh;endShare();if(had&&view!=='gate')toast(root,'함께 보기가 끝났어요');if(on&&view!=='gate'){ui.my=h('div.net.mine',{},'선생님이 내 풀이를 모두와 함께 보고 있어요');root.prepend(ui.my)}return}
    ui.my?.remove();ui.my=null;
    if(!sh){board?.cancel();big=true;const bd=h('div.ro',{css:'flex:1'}),tt=h('h1'),fl=h('button.btn.y',{css:'color:var(--ink)',onclick:()=>{sh.follow=true;view1()}},'선생님 화면 따라가기'),sz=h('button.btn',{css:'color:var(--ink)',onclick:()=>{big=!big;layout();label()}});const label=()=>sz.replaceChildren(svg(big?'small':'fit'),big?'작게 보기':'크게 보기');label();
      const b=new Board(bd,{readonly:true,onUser:()=>{if(sh?.follow){sh.follow=false;sh.b.halt();fl.style.display=''}},onSize:()=>sh?.follow&&view1()});sh={b,tt,fl,follow:true,key:'',off(){}};pane.replaceChildren(h('div.top',{},svg('eye'),tt,h('span.grow'),fl,sz),bd);layout()}
    const {uid,pid}=share,p=P.find(x=>x.id===pid);sh.tt.textContent=`함께 보기${p?` · ${p.no}번 문제`:''}${share.name?` · ${share.name}`:''}`;
    if(sh.key!==uid+pid+!!p){sh.off();sh.key=uid+pid+!!p;sh.follow=true;const b=sh.b,K=sh.key,ok=f=>(...a)=>{if(sh&&sh.key===K)f(...a)};const pg={no:p?.no,img:imgs[pid],key:pid};b.load(pg,new Map());b.fit();sh.first=true;
      const U=[db.kids(R+`ink/${pid}/${uid}`,{set:ok((i,v)=>{if(i==='_photo')setPic(pg,v,n=>shot(pid,uid,n),ok(b.redraw));else b.remote(i,v)}),del:ok(i=>{if(i==='_photo')setPic(pg,null,null,b.redraw);else b.remote(i,null)}),ready:ok(()=>b.anim=true)}),db.kids(R+`mark/${pid}/${uid}`,{set:ok(b.otherSet),del:ok(i=>b.otherSet(i,null))}),db.value(R+'live/'+uid,ok(v=>{const l=liveDec(v);b.otherLive(l,'s');if(l&&l.key===pid&&sh.follow&&!share?.v)b.reveal(l.pts.at(-1)[1])})),db.value(R+'tlive/'+uid,ok(v=>b.otherLive(liveDec(v),'t')))];sh.off=()=>U.forEach(f=>f());
      if(p&&!imgs[pid])db.get(R+'images/'+pid).then(u=>u&&loadImg(u)).then(ok(m=>{if(m){imgs[pid]=m;b.pg.img=m;b.redraw()}})).catch(()=>{})}
    if(sh.follow)view1()}
  function view1(){if(!sh)return;sh.fl.style.display='none';if(share?.v){sh.b.showRect(share.v.split(',').map(Number),sh.first);sh.first=false}}
  boot();return {stop}}

/* ───────── 선생님 ───────── */
const ST={none:['시작 전',''],work:['푸는 중','work'],idle:['멈춤','idle'],sub:['제출','sub'],off:['연결 끊김','']};
function Teacher(root,db,o={}){
  root.className='app';let code=null,meta={},mem={},P=[],st={},share=null,un=[],tab='home',ui={},imgs={},tiles=new Map(),pid=null,single=null,clock=0;
  const pf=Object.assign({cols:3,rows:2,fit:'follow',sort:'join',mode:'prob'},store.get('mon',{}));const R=()=>'rooms/'+code+'/';const fail=e=>{console.warn(e);toast(root,'저장하지 못했어요. 인터넷 연결을 확인해 주세요')};const up=m=>db.update(m).catch(fail);
  const link=()=>location.href.split(/[?#]/)[0]+'?r='+code;
  let txt=null;const shot=Shots(db,R);
  async function roomList(){const L=await db.get('roomlist')||{};txt=L._cfg?.txt||null;delete L._cfg;return L}
  async function saveTexts(o){const L=await roomList();txt=textDiff(o);const m={'roomlist/_cfg':txt?{txt}:null};for(const c in L)m[`rooms/${c}/meta/txt`]=txt;await up(m)}
  const kill=async(c,t)=>{if(!await dialog(root,`‘${t}’ 교실을 지울까요?`,h('p',{},'문제, 학생 필기, 사진, 첨삭이 서버에서 모두 지워지고 되돌릴 수 없어요. 필요하면 먼저 PDF로 저장해 주세요.'),[['취소',0],['교실 지우기',1,'.y']]))return false;try{await db.update({['rooms/'+c]:null,['roomlist/'+c]:null});toast(root,'교실을 지웠어요');return true}catch(e){fail(e);return false}};
  async function rooms(){stop();code=null;ui={};let L;try{L=await roomList()}catch(e){return fail(e)}const E=Object.entries(L).sort((a,b)=>(b[1].at||0)-(a[1].at||0)),day=t=>t?new Date(t).toLocaleDateString('ko-KR',{month:'long',day:'numeric'}):'';const t=h('input.inp',{id:'t-title',maxLength:30,placeholder:say(txt,'listEx'),ariaLabel:'새 교실 이름'});
    root.replaceChildren(h('div.main',{},h('div.gate',{},h('div.card.wide',{},h('h2',{},say(txt,'list')),h('form.row',{onsubmit:async e=>{e.preventDefault();const v=t.value.trim()||'우리 반 교실';let c;do c=String(100000+crypto.getRandomValues(new Uint32Array(1))[0]%900000);while(L[c]);try{await db.update({['roomlist/'+c]:{title:v,at:TS},['rooms/'+c+'/meta']:{title:v,open:false,max:40,idle:2,at:TS,txt}});enter(c)}catch(x){fail(x)}}},t,h('button.btn.y',{type:'submit'},'새 교실')),
      E.length?h('div.rl',{},h('p.mut',{},'만들어 둔 교실'),...E.map(([c,r])=>h('div.row',{},h('button.btn.grow',{css:'justify-content:space-between',onclick:()=>enter(c)},h('span.el',{},r.title),h('span.mut',{css:'font-weight:500;font-size:14px'},`${day(r.at)} · ${c}`)),icb('del',r.title+' 교실 지우기',async()=>{if(await kill(c,r.title))rooms()})))):'',
      h('div.row',{css:'flex-wrap:wrap'},h('button.btn',{onclick:async()=>{const o={...(txt||{})};const r=await dialog(root,'화면 문구 바꾸기',textFields(o),[['처음 문구로','reset'],['취소',0],['저장',1,'.g']]);if(r){await saveTexts(r==='reset'?{}:o);rooms()}}},'문구 바꾸기'),h('button.btn',{onclick:storage},'저장 공간 정리'),o.out&&h('button.btn',{onclick:o.out},'로그아웃'))))))}
  /* 저장 공간: 교실마다 자료를 읽어 크기를 재고, 필요 없는 자료를 지움 */
  const size=v=>v==null?0:JSON.stringify(v).length,MB=n=>n<104857?`${Math.max(n?1:0,Math.round(n/1024))}KB`:`${(n/1048576).toFixed(1)}MB`;
  const junk=(c,r)=>{const m={},P=r.problems||{},U=r.members||{};let n=0;const add=(p,v)=>{m[`rooms/${c}/${p}`]=null;n+=size(v)};for(const k of ['images','ink','mark','st','photo'])for(const p in r[k]||{}){if(!P[p])add(`${k}/${p}`,r[k][p]);else if(k!=='images')for(const u in r[k][p])if(!U[u])add(`${k}/${p}/${u}`,r[k][p][u])}
    for(const u in r.fb||{})if(!U[u])add('fb/'+u,r.fb[u]);for(const k of ['live','tlive'])for(const u in r[k]||{})if(!U[u]?.online)add(`${k}/${u}`,r[k][u]);return {m,n}};
  async function storage(){if(!await dialog(root,'저장 공간을 확인할까요?',h('p',{},'교실 자료를 한 번 읽어서 크기를 재요. 읽은 만큼 이번 달 무료 전송량을 써요.'),[['취소',0],['확인하기',1,'.y']]))return;
    const box=h('div.st'),w=h('div.ov',{},h('div.dlg',{role:'dialog',ariaLabel:'저장 공간 정리'},h('h2',{},'저장 공간 정리'),box,h('div.act',{},h('button.btn.g',{onclick:()=>{w.remove();rooms()}},'닫기'))));root.append(w);const D={};
    try{const L=await roomList();for(const [i,c] of Object.keys(L).entries()){box.replaceChildren(h('p',{},`${i+1} / ${Object.keys(L).length}개 교실 확인 중`));const r=await db.get('rooms/'+c)||{},ph=size(r.photo),im=size(r.images),j=junk(c,r);D[c]={t:L[c].title,all:size(r),ph,im,j}}}catch(e){w.remove();return fail(e)}
    const draw=()=>{const E=Object.entries(D).sort((a,b)=>b[1].all-a[1].all),sum=E.reduce((a,[,d])=>a+d.all,0),jn=E.reduce((a,[,d])=>a+d.j.n,0),jm=Object.assign({},...E.map(([,d])=>d.j.m)),jc=Object.keys(jm).length;
      box.replaceChildren(h('p',{},h('b',{},MB(sum)),' 사용 중 (무료 1GB의 '+(sum/10737418.24).toFixed(1)+'%)'),h('div.pb',{},h('i',{css:`width:${Math.min(100,sum/10737418.24)}%`})),
        h('div.junk',{},h('div.grow',{},h('b',{},'찌꺼기 자료 '+(jc?MB(jn):'없음')),h('p.mut',{css:'font-size:14px'},'삭제한 문제나 내보낸 학생이 남긴 자료예요.')),h('button.btn.y',{disabled:!jc,onclick:async()=>{try{await db.update(jm);for(const [,d] of E){d.all-=d.j.n;d.j={m:{},n:0}}toast(root,'찌꺼기를 지웠어요');draw()}catch(e){fail(e)}}},'찌꺼기 지우기')),
        ...E.map(([c,d])=>h('div.sr',{},h('div.grow',{},h('b',{},d.t),h('p.mut',{css:'font-size:14px'},`${MB(d.all)} · 문제 ${MB(d.im)} · 사진 풀이 ${MB(d.ph)}`)),h('button.btn',{onclick:async()=>{if(!await dialog(root,`‘${d.t}’의 학생 자료를 지울까요?`,h('p',{},'필기, 사진, 첨삭, 제출 기록, 학생 목록이 지워지고 되돌릴 수 없어요. 교실과 문제는 남아요.'),[['취소',0],['학생 자료 지우기',1,'.y']]))return;try{await db.update(traces('rooms/'+c+'/'));const r=d.im;d.all=r;d.ph=0;d.j={m:{},n:0};draw()}catch(e){fail(e)}}},'학생 자료만 지우기'),icb('del',d.t+' 교실 지우기',async()=>{if(await kill(c,d.t)){delete D[c];draw()}}))))};draw()}
  const traces=r=>Object.fromEntries(['ink','st','mark','live','tlive','fb','photo','share','members'].map(k=>[r+k,null]));
  function stop(){un.forEach(f=>f());un=[];clearInterval(clock);closeSingle();clearTiles()}
  function enter(c){stop();code=c;meta={};mem={};P=[];st={};imgs={};pid=null;tab='home';const r=R();
    un.push(db.value(r+'meta',m=>{if(!m)return;meta=m;applyMeta(m);tiles.forEach(t=>t.draw());draw()}),db.value(r+'share',v=>{share=v;shareBar();single?.info()}),db.value(r+'members',m=>{const was=mem;mem=m||{};for(const u in mem)if(mem[u].hand&&!was[u]?.hand&&was[u])toast(root,mem[u].name+' 학생이 손을 들었어요');draw()}),db.value(r+'problems',p=>{P=probs(p);if(!P.some(x=>x.id===pid))pid=P[0]?.id||null;draw()}),db.value(r+'st',s=>{st=s||{};if(tab==='mon')monSoon(300)}));
    clock=setInterval(()=>tab==='mon'&&mon(),5000);frame()}
  function frame(){clearTiles();const T=(k,l)=>h('button'+(tab===k?'.on':''),{onclick:()=>{tab=k;frame()}},l);ui={cnt:h('span.cnt'),title:h('h1',{},meta.title||''),door:h('button.btn',{css:'color:var(--ink)',onclick:door}),main:h('div.main'),sb:h('div.sharebar',{hidden:true})};
    root.replaceChildren(h('div.top',{},icb('l','교실 목록',rooms),ui.title,h('div.tabs',{},T('home','대기실'),T('prep','문제 준비'),T('mon','모아보기')),h('span.grow'),ui.cnt,ui.door,icb('set','설정',setting)),ui.sb,ui.main);shareBar();
    ({home,prep,mon:monFrame})[tab]();draw()}
  /* 함께 보기 */
  const endShare=()=>up({[R()+'share']:null});
  function shareBar(){if(!ui.sb)return;ui.sb.hidden=!share?.uid;if(!share?.uid)return;ui.sb.replaceChildren(svg('eye'),h('b',{},`${mem[share.uid]?.name||'학생'} 풀이를 모두와 함께 보는 중`),h('span.grow'),h('button.btn',{onclick:()=>{if(!mem[share.uid])return;tab='mon';frame();openSingle(share.uid,share.pid)}},'보러 가기'),h('button.btn.y',{onclick:endShare},'함께 보기 끝내기'))}
  /* PDF */
  async function collect(us,step){const L=P.filter(p=>p.pub),D={};for(const p of L){step(`${p.no}번 문제 모으는 중`);const g=k=>us.length===1?db.get(R()+`${k}/${p.id}/${us[0]}`).then(v=>({[us[0]]:v})):db.get(R()+`${k}/${p.id}`);const [a,b,m]=await Promise.all([g('ink'),g('mark'),image(p.id)]);const f={};for(const u of us){const v=a?.[u]?._photo;if(v)f[u]=await shot(p.id,u,phVer(v))}D[p.id]={a:a||{},b:b||{},m,f}}
    return us.map(u=>({u,name:mem[u].name,any:L.some(p=>D[p.id].a[u]),pages:L.map(p=>({no:p.no,img:D[p.id].m,photo:D[p.id].f[u],phv:D[p.id].a[u]?._photo,ink:D[p.id].a[u]||{},mark:D[p.id].b[u]||{},head:`${meta.title} · ${mem[u].name} · ${today()}`}))}))}
  const pdfOne=u=>makeFile(root,`${meta.title}_${mem[u].name}.pdf`,async step=>{const [x]=await collect([u],step);return Paper.pdf(x.pages,`${meta.title} ${x.name}`)},o);
  async function pdfAll(){const us=Object.keys(mem).sort((a,b)=>cmpName(mem[a].name,mem[b].name));if(!us.length||!P.some(p=>p.pub))return toast(root,'저장할 풀이가 아직 없어요');const m=await dialog(root,'모든 학생 풀이 저장',h('p',{},'공개한 문제와 학생 풀이, 첨삭을 함께 담아요. 필기가 하나도 없는 학생은 빼요.'),[['취소',0],['한 PDF로 합치기','one'],['학생별 PDF (ZIP)','zip','.y']]);if(!m)return;
    makeFile(root,`${meta.title}_${today()}${m==='zip'?'.zip':'_전체.pdf'}`,async step=>{const X=(await collect(us,step)).filter(x=>x.any);if(!X.length){toast(root,'필기한 학생이 아직 없어요');return null}if(m==='one'){step(`${X.length}명 풀이를 합치는 중`);return Paper.pdf(X.flatMap(x=>x.pages),meta.title,step)}
      const F=[],used={};for(const [i,x] of X.entries()){step(`${i+1} / ${X.length}명 만드는 중`);let n=x.name.replace(/[\\/:*?"<>|]/g,'_');used[n]=(used[n]||0)+1;if(used[n]>1)n+=`(${used[n]})`;F.push([`${n}.pdf`,await Paper.pdf(x.pages,`${meta.title} ${x.name}`)])}return Paper.zip(F)},o)}
  async function door(){if(!meta.open&&!P.some(p=>p.pub)){if(await dialog(root,'공개할 문제가 없어요',h('p',{},'문제를 올리고 공개를 켜면 문을 열 수 있어요.'),[['닫기',0],['문제 준비로',1,'.y']])){tab='prep';frame()}return}
    if(meta.open&&!await dialog(root,'문을 닫을까요?',h('p',{},'풀고 있던 학생도 대기실로 돌아가요. 필기는 그대로 남아요.'),[['취소',0],['문 닫기',1,'.y']]))return;
    const v=!meta.open;await up({[R()+'meta/open']:v,...(v?{}:{[R()+'share']:null})});if(v)toast(root,'문을 열었어요. 학생이 [입장하기]를 누르면 들어와요')}
  function draw(){if(!ui.cnt)return;ui.title.textContent=meta.title||'';ui.cnt.textContent=`${online(mem)} / ${meta.max||40}명`;const n=P.filter(p=>p.pub).length;ui.door.textContent=meta.open?'문 닫기':'문 열기';ui.door.className='btn'+(meta.open?'':' y');ui.door.title=meta.open?'':`문제 ${n}개 공개`;
    if(tab==='home'){ui.h.textContent=meta.open?'문이 열려 있어요':`${online(mem)}명이 모였어요`;ui.sub.textContent=P.length?`준비한 문제 ${P.length}개 중 ${n}개를 공개해요.`:'아직 준비한 문제가 없어요.';ui.desks(mem,meta.max)}
    if(tab==='prep')cards();if(tab==='mon')ui.em===undefined?mon():monSoon(60)}
  async function home(){const d=h('div.desks'),im=h('img',{alt:'학생 입장용 QR 코드',width:152,height:152});ui.h=h('h2');ui.sub=h('p');ui.desks=Desks(d,async(u,v)=>{const a=await dialog(root,v.name,h('p.mut',{},v.online?'접속 중이에요.':'지금은 연결이 끊겨 있어요.'),[['내보내기','out','.red'],['필기 보기','see'],['닫기',0,'.g']]);if(a==='out')up({[R()+'members/'+u]:null,...(share?.uid===u?{[R()+'share']:null}:{})});if(a==='see'){if(!P.length)return toast(root,'아직 문제가 없어요');tab='mon';frame();openSingle(u)}});
    const big=()=>dialog(root,'QR 코드로 들어오세요',[h('img',{src:im.src,alt:'QR 코드',css:'width:min(100%,420px);margin:auto;image-rendering:pixelated'}),h('p',{css:'text-align:center;font-size:40px;font-weight:800;letter-spacing:.06em'},code)],[['닫기',0,'.g']]);
    ui.main.replaceChildren(h('div.home',{},h('div.chalk',{},h('button.qr',{ariaLabel:'QR 코드 크게 보기',onclick:big},im),h('div.say',{},ui.h,ui.sub,h('div.row',{css:'margin-top:10px;flex-wrap:wrap'},h('span',{},'교실 코드'),h('span.code',{},code)),h('div.act',{},h('button.btn.y',{onclick:async()=>{try{await navigator.clipboard.writeText(link());toast(root,'주소를 복사했어요')}catch{dialog(root,'입장 주소',h('input.inp',{value:link(),readOnly:true}),[['닫기',0,'.g']])}}},'입장 주소 복사'),h('button.btn',{onclick:()=>{tab='prep';frame()}},'문제 준비')))),d));
    im.src=await V.QRCode.toDataURL(link(),{margin:1,scale:10})}
  /* 문제 준비 */
  function prep(){const f=h('input',{type:'file',accept:'.pdf,application/pdf,image/*',multiple:true,hidden:true,onchange:()=>{add([...f.files]);f.value=''}});const z=h('div.drop',{ondragover:e=>{e.preventDefault();z.classList.add('over')},ondragleave:()=>z.classList.remove('over'),ondrop:e=>{e.preventDefault();z.classList.remove('over');add([...e.dataTransfer.files])}},ui.dm=h('div',{},h('b',{},'문제 파일을 여기에 놓으세요'),h('p.mut',{css:'font-size:14px'},'TEST_01.pdf처럼 번호순으로 정렬돼요. 바깥 여백은 자동으로 잘라요.')),h('button.btn.g',{onclick:()=>f.click()},svg('up'),'파일 고르기'),h('button.btn',{onclick:snap},svg('cam'),'사진 찍기'),f,h('div.auto-row',{},sw('자동 인식',Auto.pref.on,v=>{Auto.pref.on=v;Auto.save();ui.ah.textContent=hint()}),ui.ah=h('span.mut',{css:'font-size:14px'})),o.demo&&h('button.btn',{onclick:async()=>place(await Auto.review(root,[{name:'문제집 예시.pdf',canvas:Auto.sample()}]))},'예시 문제집으로 해 보기'));const hint=()=>Auto.pref.on?'한 페이지의 여백을 보고 문제를 하나씩 나눠요. 넣기 전에 확인할 수 있어요.':'꺼져 있으면 한 페이지가 한 문제로 들어가요.';ui.ah.textContent=hint();
    ui.pl=h('div.plist');ui.key='';ui.main.replaceChildren(h('div.prep',{},z,ui.pl))}
  const noTop=()=>P.length?Math.max(...P.map(p=>p.no)):0;
  async function place(L){if(!L?.length)return;let no=noTop();const pub=!meta.open;try{for(const x of L){const id='p'+Ink.id();no++;toast(root,no+'번 문제 넣는 중');await db.update({[R()+'problems/'+id]:{no,title:x.title,pub},[R()+'images/'+id]:x.url})}toast(root,meta.open?`${L.length}문제를 넣었어요. [공개]를 켜면 학생에게 보여요`:`${L.length}문제를 넣었어요`)}catch(e){fail(e)}}
  async function snap(){const f=await Photo.ask(root,'사진으로 문제 만들기','문제집이나 종이를 찍고 필요한 부분만 잘라요.');if(!f)return;const c=await Photo.edit(root,f,'문제 부분만 남겨 주세요');if(!c)return;if(Auto.pref.on)return place(await Auto.review(root,[{name:'사진',canvas:c}]));toast(root,'문제를 만드는 중이에요');place([{title:'사진 문제',url:await Files.out(Photo.fit(c,1200,2600))}])}
  async function add(files){files.sort((a,b)=>cmpName(a.name,b.name));if(!files.length)return;if(Auto.pref.on)return place(await Auto.review(root,files));let no=P.length?Math.max(...P.map(p=>p.no)):0,n=0;for(const f of files){toast(root,f.name+' 읽는 중');try{const L=await Files.read(f);const m={};L.forEach((u,i)=>{const id='p'+Ink.id();no++;n++;m[R()+'problems/'+id]={no,title:f.name.replace(/\.[^.]+$/,'')+(L.length>1?` ${i+1}쪽`:''),pub:!meta.open};m[R()+'images/'+id]=u});await db.update(m)}catch(e){console.warn(e);await dialog(root,f.name,h('p',{},e?.name==='PasswordException'?'암호가 걸린 PDF는 열 수 없어요.':/[가-힣]/.test(e?.message)?e.message:'파일을 열거나 저장하지 못했어요.'),[['확인',0,'.g']])}}
    if(n)toast(root,meta.open?`${n}문제를 올렸어요. [공개]를 켜면 학생에게 보여요`:`${n}문제를 올렸어요`)}
  const image=p=>imgs[p]||=db.get(R()+'images/'+p).then(u=>u?loadImg(u):null).catch(()=>{delete imgs[p];return null});
  const order=L=>{const m={};L.forEach((p,i)=>m[R()+`problems/${p.id}/no`]=i+1);return m};
  function cards(){const k=JSON.stringify(P);if(k===ui.key)return;ui.key=k;ui.pl.replaceChildren(...P.map((p,i)=>{const th=h('div.th');image(p.id).then(m=>m&&th.append(h('img',{src:m.src,alt:p.no+'번 문제'})));const mv=d=>{const L=[...P];[L[i],L[i+d]]=[L[i+d],L[i]];up(order(L))};
    return h('div.pcard'+(p.pub?'':'.hid'),{},h('div.no',{},p.no+'번',h('small',{},p.title)),th,h('div.f',{},sw('공개',p.pub,v=>up({[R()+`problems/${p.id}/pub`]:v,...(!v&&share?.pid===p.id?{[R()+'share']:null}:{})})),h('span.grow'),i?icb('l','앞으로',()=>mv(-1)):'',i<P.length-1?icb('r','뒤로',()=>mv(1)):'',icb('del','삭제',async()=>{if(await dialog(root,p.no+'번 문제를 삭제할까요?',h('p',{},'이 문제에 쓴 학생 필기도 함께 지워지고, 되돌릴 수 없어요.'),[['취소',0],['삭제',1,'.y']]))up({[R()+'problems/'+p.id]:null,[R()+'images/'+p.id]:null,[R()+'ink/'+p.id]:null,[R()+'st/'+p.id]:null,[R()+'mark/'+p.id]:null,[R()+'photo/'+p.id]:null,...order(P.filter(x=>x!==p))})})))}))}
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
    ui.sg=h('div.seg');ui.sm=h('div.sum');ui.mw=h('div.mon',{},ui.g,h('div.bar',{},ui.sg,ui.sm,ui.nv=h('div.nav',{},icb('l','이전 문제 (←)',()=>turn(-1)),ui.no,icb('r','다음 문제 (→)',()=>turn(1))),ui.pr,h('div.row',{css:'flex-wrap:wrap'},...ui.gs,S('보기','fit',[['follow','필기 따라가기'],['page','페이지 전체']]),S('정렬','sort',[['join','입장 순'],['name','이름 순'],['stuck','도움 필요한 순'],['done','제출한 순']]),h('button.btn',{onclick:pdfAll},svg('pdf'),'모두 저장'))));ui.main.replaceChildren(ui.mw);save();modes()}
  function modes(){ui.sg.replaceChildren(...[['prob','문제별'],['gaze','학생 시선']].map(([v,l])=>h('button'+(pf.mode===v?'.on':''),{title:v==='gaze'?'학생마다 지금 보고 있는 문제를 보여 줘요':'모두 같은 문제를 보여 줘요',onclick:()=>{pf.mode=v;store.set('mon',pf);modes();mon()}},l)));ui.nv.style.display=pf.mode==='gaze'?'none':'';ui.sm.style.display=pf.mode==='gaze'?'':'none'}
  function turn(d){if(single)return single.turn(d);if(pf.mode==='gaze')return;const i=P.findIndex(p=>p.id===pid)+d;if(!P[i])return;pid=P[i].id;mon()}
  const steps=(u,k)=>P.filter(p=>p.pub).map(p=>h('i'+(st[p.id]?.[u]?.sub?'.s':st[p.id]?.[u]?.last?'.w':'')+(p.id===k?'.c':'')));
  /* 소식이 몰려와도 표시는 한 번에 모아서 갱신 */
  let mt=0,md=0;const monSoon=ms=>{const due=performance.now()+ms;if(mt&&md<=due)return;clearTimeout(mt);md=due;mt=setTimeout(()=>{mt=0;if(tab==='mon'&&code)mon()},ms)};
  function mon(){if(!ui.g)return;ui.em??=null;const p=P.find(x=>x.id===pid),L=list();if(pf.mode==='gaze'){const n={};let w=0;for(const u of L){if(!mem[u].online)continue;const k=pidOf(u);k?n[k]=(n[k]||0)+1:w++}ui.sm.replaceChildren(...P.filter(x=>n[x.id]).map(x=>h('span',{},h('b',{},x.no+'번'),` ${n[x.id]}명`)),w?h('span.mut',{},`대기실 ${w}명`):'')}ui.no.textContent=p?`${p.no}번 문제`:'문제 없음';
    if(!p||!L.length){if(!ui.em){tiles.forEach(t=>t.kill());tiles.clear();ui.g.style.display='none';ui.em=h('div.empty.grow');ui.g.before(ui.em)}ui.em.replaceChildren(h('h2',{},p?'아직 들어온 학생이 없어요':'아직 문제가 없어요'),h('button.btn.g',{onclick:()=>{tab=p?'home':'prep';frame()}},p?'QR 코드 보기':'문제 올리기'));ui.pr.replaceChildren();return}
    if(ui.em){ui.em.remove();ui.em=null;ui.g.style.display=''}
    const c={sub:0,work:0,idle:0,none:0,off:0};for(const u of L){c[state(u)]++;let t=tiles.get(u);if(!t){t=Tile(u);tiles.set(u,t);ui.g.append(t.el);ui.io.observe(t.el)}t.info()}
    for(const [u,t] of tiles)if(!mem[u]){t.kill();t.el.remove();tiles.delete(u)}
    L.forEach((u,i)=>{const e=tiles.get(u).el,c=ui.g.children[i];if(c!==e)ui.g.insertBefore(e,c||null)});
    const C={sub:'var(--ok)',work:'var(--blue)',idle:'var(--red)',none:'#b3beb8',off:'#dbe2de'},n=L.length;
    const sig=JSON.stringify(c);if(sig!==ui.sig||!ui.pr.firstChild)ui.sig=sig,ui.pr.replaceChildren(h('div.pb',{},Object.keys(c).map(k=>h('i',{css:`width:${c[k]/n*100}%;background:${C[k]}`}))),...['sub','work','idle','none'].map(k=>h('span.tag'+(ST[k][1]?'.'+ST[k][1]:''),{},`${ST[k][0]} ${c[k]}`)));single?.info()}
  const layerSub=(k,u,p,put,ready)=>db.kids(R()+`${k}/${p}/${u}`,{set:put,del:i=>put(i,null),ready});
  /* 학생 한 칸: 완성된 필기는 따로 그려 두고(cache), 매 순간에는 긋는 중인 획만 얹음 */
  function Tile(u){const cv=h('canvas'),box=h('div.cv',{},cv),nm=h('b'),tg=h('span.tag'),wh=h('span.mut',{css:'font-size:13px'}),sp=h('div.steps'),hd=h('div.hand',{hidden:true},'손들었어요');let map=new Map(),mk=new Map(),pg={},at,off=null,vis=false,raf=0,y=0,lastY=0,tm=0,cache=null,dirty=true,add=[],wait=0,pt=0,sg='';
    const el=h('button.tile',{ondblclick:()=>openSingle(u),onkeydown:e=>e.key==='Enter'&&openSingle(u),title:'더블 클릭하면 크게 볼 수 있어요'},hd,box,sp,h('div.ft',{},nm,h('span.grow'),wh,tg));el.dataset.u=u;
    const draw=()=>{raf||(raf=requestAnimationFrame(paint))},fl=Flow(draw,(id,s)=>{const k=map.get(id);if(k)add.push(k);draw()}),stale=()=>{dirty=true;draw()};
    function paint(t){raf=0;const w=box.clientWidth,H=box.clientHeight;if(!w||!H||!vis||!at)return;const d=Math.min(2,devicePixelRatio||1),cw=Math.round(w*d),ch=Math.round(H*d),s=pf.fit==='page'?Math.min(w/PAGE.w,H/PAGE.h):w/PAGE.w,k=s*d;
      const c=cv.getContext('2d');if(cv.width!==cw||cv.height!==ch){cv.width=cw;cv.height=ch}
      if(!cache||cache.k!==k){cache=Files.canvas(Math.ceil(PAGE.w*k),Math.ceil(PAGE.h*k));cache.k=k;dirty=true}
      const g=cache.getContext('2d');g.setTransform(k,0,0,k,0,0);
      if(dirty&&!wait){dirty=false;add=[];Ink.page(g,{...pg,no:P.find(p=>p.id===at)?.no});for(const [i,q] of Ink.sorted(map))fl.has(i)||Ink.draw(g,q);for(const [,q] of Ink.sorted(mk))Ink.draw(g,q)}else if(!wait){for(const q of add)Ink.draw(g,q);add=[]}
      const dt=Math.min(60,Math.max(0,t-pt));pt=t;let x=0,ty=0;if(pf.fit==='page')x=(w-PAGE.w*s)/2;else{const vh=H/s;ty=y;if(lastY>T.ty+vh*.88||lastY<T.ty+vh*.12)T.ty=lastY-vh*.6;T.ty=Math.max(0,Math.min(Math.max(0,PAGE.h-vh),T.ty));const dy=T.ty-y;if(Math.abs(dy)<.7||T.jump){y=T.ty;T.jump=false}else{y+=dy*(1-Math.exp(-dt/130));draw()}}
      const oy=pf.fit==='page'?0:-y*k;c.setTransform(1,0,0,1,0,0);c.fillStyle='#eef1ef';c.fillRect(0,0,cw,ch);c.drawImage(cache,x*d,oy);if(!wait){c.setTransform(k,0,0,k,x*d,oy);fl.draw(c)}}
    const T={el,ty:0,jump:true,draw:stale,sub(){off?.();off=null;map=new Map();mk=new Map();pg={};fl.clear();add=[];lastY=0;const p=at=pidOf(u);box.classList.toggle('wait',!p);if(!vis||!p)return;let anim=false;
      /* 새 자료가 다 올 때까지 이전 그림을 남겨 깜박임을 막음 */
      const my=wait={},go=()=>{if(wait!==my)return;wait=0;T.jump=true;T.ty=0;stale()};setTimeout(go,900);let n=2;const one=()=>{if(--n===0)go()};
      image(p).then(m=>{if(p===at){pg.img=m;stale()}one()});
      const G=pg,ink=(i,v)=>{if(at!==p)return;if(i==='_photo')return setPic(G,v,n=>shot(p,u,n),stale);if(v==null){map.delete(i);return stale()}const s=Ink.dec(v);if(!s)return;const nw=!map.has(i);map.set(i,s);lastY=(s.bb[1]+s.bb[3])/2;if(!nw)return stale();if(!fl.fin(i,s,anim)){if(anim){add.push(s);draw()}else stale()}},mark=(i,v)=>{if(at!==p)return;if(v==null)mk.delete(i);else{const s=Ink.dec(v);s&&mk.set(i,s)}stale()};
      const U=[layerSub('ink',u,p,ink,()=>{anim=true;one()}),layerSub('mark',u,p,mark),db.value(R()+'live/'+u,v=>{const l=liveDec(v),ok=l&&l.key===p&&!map.has(l.id);if(ok)lastY=l.pts.at(-1)[1];fl.set(ok?l:null)})];off=()=>U.forEach(f=>f())},
      /* 잠깐 화면 밖으로 나간 칸은 15초 동안 연결을 유지 */
      show(v){clearTimeout(tm);if(!v){vis=false;tm=setTimeout(()=>{off?.();off=null;cache=null;cv.width=cv.height=0},15000);return}if(vis)return;vis=true;off&&at===pidOf(u)?stale():T.sub()},kill(){clearTimeout(tm);off?.();fl.stop();ro.disconnect();cancelAnimationFrame(raf);vis=false},
      info(){if(pidOf(u)!==at)T.sub();const s=state(u),m=mem[u],cp=P.find(p=>p.id===m.cur),w=cp&&m.online&&(pf.mode==='gaze'||cp.id!==pid)?pf.mode==='gaze'?cp.no+'번':`지금 ${cp.no}번`:'',tt=pf.mode==='gaze'&&!at&&m.online?'대기실':ST[s][0],S=steps(u,at),g=[m.name,s,w,tt,!!m.hand,S.map(e=>e.className)].join();if(g===sg)return;sg=g;nm.textContent=m.name;tg.className='tag '+ST[s][1];tg.textContent=tt;el.classList.toggle('idle',s==='idle');el.classList.toggle('sub',s==='sub');hd.hidden=!m.hand;wh.textContent=w;sp.replaceChildren(...S)}};
    const ro=new ResizeObserver(stale);ro.observe(box);return T}
  /* 한 명 크게 보기 + 첨삭 */
  const ttool={...TOOL,c:'#e03131',...store.get('ttool2',{})};const keepT=()=>store.set('ttool2',ttool);
  function openSingle(u,first){closeSingle();if(ttool.t==='lasso'||ttool.t==='hand')ttool.t='pen';
    const bd=h('div',{css:'flex:1'}),wrap=h('div',{css:'flex:1;min-height:0;position:relative;display:flex'},bd),nm=h('h1'),tg=h('span.cnt.hide-s'),no=h('span'),pub=()=>P.some(p=>p.id===at&&p.pub),shb=h('button.btn',{css:'color:var(--ink)',onclick:()=>{if(share?.uid===single.u)return endShare();if(!pub()||!meta.open)return toast(root,meta.open?'공개한 문제만 함께 볼 수 있어요':'문을 먼저 열어 주세요');const v=b.viewRect();up({[R()+'share']:{uid:single.u,pid:at,v:v&&v.join(),name:meta.sn?mem[single.u].name:null}});toast(root,'모든 학생 화면에 보여 주고 있어요')}}),hists=new Map();let tools=null,offs=[],at=null,follow=pf.mode==='gaze',write=false;
    const hb=h('button.btn.y',{css:'color:var(--ink)',onclick:()=>up({[R()+`members/${single.u}/hand`]:null})},'손 내려주기'),wb=h('button.btn',{css:'color:var(--ink)',onclick:()=>{write=!write;mode()}}),fo=h('button.btn.hide-s',{css:'color:var(--ink)',title:'학생이 문제를 옮기면 같이 넘어가요',onclick:()=>{follow=!follow;single.info()}});
    const w=h('div.solve',{},h('div.top.tw',{},icb('x','닫기 (Esc)',closeSingle),icb('l','이전 학생',()=>sib(-1)),nm,icb('r','다음 학생',()=>sib(1)),tg,h('span.grow'),hb,wb,shb,fo,icb('pdf','이 학생 풀이를 PDF로 저장',()=>pdfOne(single.u)),h('div.nav',{},icb('l','이전 문제',()=>single.turn(-1)),no,icb('r','다음 문제',()=>single.turn(1)))),wrap);
    const b=new Board(bd,{tool:ttool,otherUnder:true,active:()=>!root.querySelector('.ov'),onChange:()=>tools?.sync(),onView:()=>{tools?.place();cast()},onTouch:()=>tools?.close(),onKey:t=>tools.pick(t),
      onLive:v=>db.update({[R()+'tlive/'+single.u]:v&&at+'~'+v}).catch(()=>{}),
      onCommit:ch=>{const m={[R()+`fb/${single.u}/${at}`]:b.strokes.size?TS:null};if(b.lv){b.lv=false;m[R()+'tlive/'+single.u]=null}for(const i in ch)m[R()+`mark/${at}/${single.u}/${i}`]=ch[i];up(m)}});b.locked=true;
    /* 함께 보는 중이면 선생님이 보는 위치도 학생에게 전달 */
    let ct=0,cl='';const cast=()=>{if(share?.uid!==single?.u||ct)return;ct=setTimeout(()=>{ct=0;if(!single||share?.uid!==single.u||share.pid!==at)return;const v=b.viewRect()?.join();if(v&&v!==cl){cl=v;db.update({[R()+'share/v']:v}).catch(()=>{})}},200)};
    const mode=()=>{b.locked=!write;b.sel=null;bd.classList.toggle('ro',!write);wb.textContent=write?'첨삭 끝내기':'첨삭하기';wb.classList.toggle('y',write);tools.sync();b.redraw()};
    const sib=d=>{const L=list(),i=L.indexOf(single.u)+d;if(L[i]){b.cancel();single.u=L[i];single.reload();single.info()}else toast(root,'더 이상 없어요')};
    const want=()=>follow&&P.some(p=>p.id===mem[single.u]?.cur)?mem[single.u].cur:at||first||pid;
    single={u,kill(){b.cancel();offs.forEach(f=>f());b.destroy();w.remove();clearTimeout(ct);if(share?.uid===single.u)db.update({[R()+'share/v']:null}).catch(()=>{})},
      reload(p=want()){b.cancel();offs.forEach(f=>f());at=p;cl='';if(share?.uid===single.u&&share.pid!==p&&P.some(x=>x.id===p&&x.pub))up({[R()+'share/pid']:p});const u=single.u,k=u+p,hs=hists.get(k)||{u:[],r:[]};hists.set(k,hs);let lv=null;const pg={no:P.find(x=>x.id===p)?.no,key:p};b.load(pg,new Map(),hs,new Map());b.fit();image(p).then(m=>{if(p===at&&single){b.pg.img=m;b.redraw()}});
        offs=[layerSub('mark',u,p,b.remote),layerSub('ink',u,p,(i,v)=>{if(i!=='_photo')return b.otherSet(i,v);setPic(pg,v,n=>shot(p,u,n),b.redraw)},()=>b.anim=true),db.value(R()+'live/'+u,v=>b.otherLive(liveDec(v)))]},
      turn(d){const i=P.findIndex(p=>p.id===at)+d;if(!P[i])return toast(root,'더 이상 없어요');follow=false;if(pf.mode==='prob'){pid=P[i].id}single.reload(P[i].id);mon()},
      info(){const m=mem[single.u];if(!m||!P.some(p=>p.id===at))return closeSingle();if(want()!==at)single.reload();const s=state(single.u,at);nm.textContent=m.name;tg.textContent=ST[s][0];hb.style.display=m.hand?'':'none';shb.textContent=share?.uid===single.u?'함께 보기 끝내기':share?.uid?'이 풀이로 바꾸기':'함께 보기';shb.classList.toggle('y',share?.uid===single.u);fo.textContent=follow?'따라가는 중':'따라가기';fo.classList.toggle('y',follow);no.textContent=(P.find(p=>p.id===at)?.no||'')+'번'}};
    root.append(w);tools=Tools(wrap,b,ttool,keepT);single.reload();mode();single.info()}
  function closeSingle(){single?.kill();single=null}
  addEventListener('keydown',e=>{if(!root.offsetParent&&root.offsetWidth===0)return;if(/INPUT|SELECT/.test(e.target.tagName)||root.querySelector('.ov')||tab!=='mon'||!code||(o.demo&&!root.contains(e.target)&&e.target!==document.body))return;if(e.key==='ArrowLeft')turn(-1);if(e.key==='ArrowRight')turn(1);if(e.key==='Escape')closeSingle()});
  async function setting(){const F=(l,x)=>h('label.fld',{},h('span',{},l),x),S=(t,op,...k)=>{const d=h('details',{},h('summary',{},t),h('div.sec',{},...k));d.open=op;return d};
    const t=h('input.inp.w',{maxLength:30,value:meta.title}),n={max:meta.max||40,idle:meta.idle||2,bw:meta.bw||45,live:meta.live||110},m={hide:!!meta.hide,sn:!!meta.sn,party:meta.party!==false},v={...pf},a={gap:Auto.pref.gap,gut:Auto.pref.gut,num:Auto.pref.num},def={...TOOL,...(meta.def||{})},mine={...ttool},tx={...(meta.txt||{})};
    const T=(l,k,x)=>h('div.fld',{},h('span',{},l),sw(x,m[k],q=>m[k]=q));
    const r=await dialog(root,'설정',[
      S('교실',true,F('교실 이름',t),slide('최대 인원',n,'max',1,60,1,'명'),slide('필기가 없으면 멈춤으로 표시',n,'idle',1,30,1,'분'),slide('문제 칸 너비 (바꾸면 이미 쓴 필기와 겹칠 수 있어요)',n,'bw',30,65,1,'%'),slide('긋는 중인 획을 보내는 간격 (짧을수록 부드러움)',n,'live',60,500,10,'ms'),T('대기실에서 다른 학생 이름','hide','숨기기'),T('함께 볼 때 학생 이름','sn','보여 주기'),T('모든 문제를 제출하면 폭죽','party','켜기')),
      S('학생 필기 기본값',false,h('p.mut',{css:'font-size:14px'},'학생이 직접 바꾼 값은 학생 것이 우선이에요.'),...toolFields(def,()=>{})),
      S('내 첨삭 도구',false,...toolFields(mine,()=>{})),
      S('모아보기',false,slide('가로 칸',v,'cols',1,8,1,'칸'),slide('세로 칸',v,'rows',1,5,1,'칸'),choose('보기',v,'fit',[['follow','필기 따라가기'],['page','페이지 전체']])),
      S('문제 자동 인식',false,slide('문제 사이 여백',a,'gap',2,50,.5,'mm'),slide('좌우 단 사이 여백',a,'gut',1,20,.5,'mm'),h('div.fld',{},h('span',{},'문제 번호도 참고'),sw('켜기',a.num,q=>a.num=q))),
      S('화면 문구',false,...textFields(tx)),
      S('자료 지우기',false,h('div.row',{css:'flex-wrap:wrap'},h('button.btn.red',{onclick:wipe},'학생 필기 모두 지우기'),h('button.btn.red',{onclick:drop},'교실 지우기')))],[['처음 값으로','reset'],['취소',0],['저장',1,'.g']]);
    if(!r)return;if(r==='reset'){if(!await dialog(root,'설정을 처음 값으로 돌릴까요?',h('p',{},'교실 이름과 문제, 필기는 그대로 있어요.'),[['취소',0],['처음 값으로',1,'.y']]))return;Object.assign(n,{max:40,idle:2,bw:45,live:110});Object.assign(m,{hide:false,sn:false,party:true});Object.assign(v,{cols:3,rows:2,fit:'follow'});Object.assign(a,{gap:9,gut:4,num:true});Object.assign(def,TOOL);Object.assign(mine,TOOL,{c:'#e03131'});for(const k in tx)delete tx[k]}
    const ti=t.value.trim()||meta.title,d={};for(const [k] of [...NUM,...OPT])if(def[k]!==TOOL[k])d[k]=def[k];Object.assign(pf,v);store.set('mon',pf);Object.assign(Auto.pref,a);Auto.save();Object.assign(ttool,mine);keepT();const q=R()+'meta/';
    up({[q+'title']:ti,['roomlist/'+code+'/title']:ti,...Object.fromEntries(Object.entries(n).map(([k,x])=>[q+k,x])),[q+'hide']:m.hide||null,[q+'sn']:m.sn||null,[q+'party']:m.party,[q+'def']:Object.keys(d).length?d:null});if(JSON.stringify(textDiff(tx))!==JSON.stringify(meta.txt||null))saveTexts(tx);if(tab==='mon')frame();toast(root,'설정을 저장했어요')}
  async function wipe(){if(await dialog(root,'학생 필기를 모두 지울까요?',h('p',{},'모든 문제의 필기와 제출 기록, 대기실 학생 목록이 지워지고 되돌릴 수 없어요. 문제는 남아요.'),[['취소',0],['모두 지우기',1,'.y']])){root.querySelector('.ov')?.remove();up(traces(R()))}}
  async function drop(){if(await kill(code,meta.title)){root.querySelector('.ov')?.remove();rooms()}}
  if(o.room)enter(o.room);else rooms();return {stop}}
