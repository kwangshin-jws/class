/* 필기판: 벡터 획 저장, 그리기, 지우기, 올가미, 확대·축소 */
const PAGE={w:1000,h:1414,box:{x:36,y:128,w:452}};
/* 필기도구 기본값. 설정에서 바꿀 수 있음 */
const TOOL={t:'pen',c:'#17211d',s:4,hs:22,ho:32,es:16,em:'stroke',pr:50,sm:15,finger:'off',fit:'w'};
const Ink={
  enc(s){let px=0,py=0;const d=s.pts.map(([x,y,p])=>{const X=Math.round(x*2),Y=Math.round(y*2);const r=(X-px).toString(36)+','+(Y-py).toString(36)+','+(10+Math.round((p??.5)*89));px=X;py=Y;return r}).join(' ');return [s.t,s.c,s.s,d].join('|')},
  dec(v){try{const [t,c,s,d]=v.split('|');let x=0,y=0;const pts=d.split(' ').map(k=>{const a=k.split(',');x+=parseInt(a[0],36);y+=parseInt(a[1],36);const n=+a[2];return [x/2,y/2,n>9?(n-10)/89:n/9]});
    if(pts.some(p=>!isFinite(p[0]+p[1])))return null;return Ink.fin({v,t,c:/^#[0-9a-f]{6}$/i.test(c)?c:'#111111',s:Math.min(80,Math.max(.5,+s||3)),pts})}catch{return null}},
  fin(o){let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const [x,y] of o.pts){a=Math.min(a,x);b=Math.min(b,y);c=Math.max(c,x);d=Math.max(d,y)}o.bb=[a,b,c,d];return o},
  hi:o=>o.t[0]==='h',alpha:o=>Ink.hi(o)?(+o.t.slice(1)||32)/100:1,
  /* 가운데 선을 부드럽게 잇고, 굵기가 같은 구간끼리 묶어서 그림. 필압 .5가 기준 굵기라 마우스·손가락은 늘 일정함 */
  runs(o){if(o.runs)return o.runs;const P=o.pts,n=P.length,hi=Ink.hi(o),q=Math.max(.12,o.s*.035),wd=p=>hi?o.s:Math.max(.4,Math.round(o.s*1.1*(1+1.2*(p-.5))/q)*q),mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2],R=[];let c=null,at=P[0];
    for(let i=0;i<n;i++){const w=wd(P[i][2]),e=i<n-1?mid(P[i],P[i+1]):P[i];if(!c||c.w!==w)R.push(c={w,d:[[at[0],at[1]]]});c.d.push([P[i][0],P[i][1],e[0],e[1]]);at=e}
    return o.runs=R},
  draw(ctx,o){ctx.strokeStyle=o.c;ctx.lineCap=ctx.lineJoin='round';ctx.globalAlpha=Ink.alpha(o);for(const r of Ink.runs(o)){if(!r.p){r.p=new Path2D();r.p.moveTo(...r.d[0]);for(let i=1;i<r.d.length;i++)r.p.quadraticCurveTo(...r.d[i])}ctx.lineWidth=r.w;ctx.stroke(r.p)}ctx.globalAlpha=1},
  sorted(map){return [...map.entries()].sort((a,b)=>a[0]<b[0]?-1:1)},
  boxH(img){return img?Math.min(1240,(PAGE.box.w-28)*img.height/img.width+28):300},
  page(ctx,pg){const b=PAGE.box;ctx.fillStyle='#fff';ctx.fillRect(0,0,PAGE.w,PAGE.h);
    ctx.fillStyle='#17211d';ctx.textBaseline='alphabetic';ctx.font='800 78px Pretendard,"Apple SD Gothic Neo","Malgun Gothic","Noto Sans CJK KR",sans-serif';ctx.fillText(pg.no||'',36,98);
    const w=ctx.measureText(pg.no||'').width;ctx.font='700 30px Pretendard,"Apple SD Gothic Neo","Malgun Gothic","Noto Sans CJK KR",sans-serif';ctx.fillText('번',44+w,98);
    if(pg.head){ctx.font='500 19px Pretendard,"Apple SD Gothic Neo","Malgun Gothic","Noto Sans CJK KR",sans-serif';ctx.textAlign='right';ctx.fillStyle='#5b6762';ctx.fillText(pg.head,964,1396);ctx.textAlign='left'}
    const H=Ink.boxH(pg.img);ctx.strokeStyle='#17211d';ctx.lineWidth=2;ctx.beginPath();ctx.roundRect?ctx.roundRect(b.x,b.y,b.w,H,10):ctx.rect(b.x,b.y,b.w,H);ctx.stroke();
    if(pg.img){let w=b.w-28,h=w*pg.img.height/pg.img.width;if(h>1212){h=1212;w=h*pg.img.width/pg.img.height}ctx.imageSmoothingQuality='high';ctx.drawImage(pg.img,b.x+14,b.y+14,w,h)}
    if(pg.photo){const q=Ink.photoBox(pg.photo);ctx.imageSmoothingQuality='high';ctx.drawImage(pg.photo,...q);ctx.strokeStyle='#cdd5d0';ctx.lineWidth=1.5;ctx.strokeRect(...q)}},
  /* 사진 풀이: 문제 칸 오른쪽에 붙음 */
  photoBox(im){const x=PAGE.box.x+PAGE.box.w+22,W=PAGE.w-x-30,k=Math.min(W/im.width,1240/im.height);return [x,PAGE.box.y,im.width*k,im.height*k]},
  id:(()=>{let n=0;return()=>Date.now().toString(36)+(n=(n+1)%1296).toString(36).padStart(2,'0')+Math.random().toString(36).slice(2,4)})()
};
const segD=(px,py,ax,ay,bx,by)=>{const dx=bx-ax,dy=by-ay,l=dx*dx+dy*dy;const t=l?Math.max(0,Math.min(1,((px-ax)*dx+(py-ay)*dy)/l)):0;return Math.hypot(px-ax-t*dx,py-ay-t*dy)};
const inPoly=(x,y,P)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const [a,b]=P[i],[d,e]=P[j];if((b>y)!==(e>y)&&x<(d-a)*(y-b)/(e-b)+a)c=!c}return c};
Board.clip=null;Board.liveMs=110;
function Board(el,o={}){
  const T=this;Object.assign(T,{el,o,strokes:new Map(),pg:{},s:1,x:0,y:0,other:new Map(),oL:{},hideOther:false,lv:false,sel:null,hist:{u:[],r:[]},locked:false});
  T.tool=o.tool||{...TOOL};
  el.classList.add('board');el._b=T;el.innerHTML='<canvas></canvas><canvas></canvas>';
  const [A,B]=el.querySelectorAll('canvas'),a=A.getContext('2d'),b=B.getContext('2d');
  let W=0,H=0,D=1,raf=0,dirty=0,cur=null,mode='',pid=null,rect=null,penSeen=false,last=null,lasso=null,work=null,drag=null,space=false,wasPen=0;
  const touches=new Map();let pinch=null;
  const ask=d=>{dirty|=d;raf||(raf=requestAnimationFrame(()=>{raf=0;const k=dirty;dirty=0;if(k&1)base();live()}))};
  T.redraw=()=>ask(3);
  const tf=c=>c.setTransform(T.s*D,0,0,T.s*D,T.x*D,T.y*D);
  function base(){a.setTransform(1,0,0,1,0,0);a.clearRect(0,0,A.width,A.height);tf(a);a.save();a.shadowColor='rgba(23,33,29,.18)';a.shadowBlur=14*D;a.shadowOffsetY=2*D;a.fillStyle='#fff';a.fillRect(0,0,PAGE.w,PAGE.h);a.restore();
    Ink.page(a,T.pg);a.save();a.beginPath();a.rect(0,0,PAGE.w,PAGE.h);a.clip();
    const v=[-T.x/T.s,-T.y/T.s,(W-T.x)/T.s,(H-T.y)/T.s];
    const layer=(map,mine)=>{for(const [id,s] of Ink.sorted(map)){if(mine&&drag&&T.sel?.has(id))continue;const q=s.bb,m=s.s;if(q[0]-m>v[2]||q[2]+m<v[0]||q[1]-m>v[3]||q[3]+m<v[1])continue;Ink.draw(a,s)}};
    if(o.otherUnder)layer(T.other);layer(work||T.strokes,true);if(!o.otherUnder&&!T.hideOther)layer(T.other);a.restore()}
  function live(){b.setTransform(1,0,0,1,0,0);b.clearRect(0,0,B.width,B.height);tf(b);
    if(!T.hideOther)for(const k in T.oL){const s=T.oL[k];if(s&&!T.other.has(s.id)&&!T.strokes.has(s.id))Ink.draw(b,s)}
    if(cur){cur.runs=null;Ink.draw(b,cur)}
    if(mode==='erase'&&last){b.strokeStyle='#17211d';b.lineWidth=1.2/T.s;b.beginPath();b.arc(last[0],last[1],er(),0,7);b.stroke()}
    if(lasso&&lasso.length>1){b.strokeStyle='#2f6fde';b.lineWidth=1.6/T.s;b.setLineDash([6/T.s,5/T.s]);b.beginPath();lasso.forEach((p,i)=>i?b.lineTo(p[0],p[1]):b.moveTo(p[0],p[1]));b.stroke();b.setLineDash([])}
    if(T.sel){const dx=drag?.dx||0,dy=drag?.dy||0;if(drag){b.save();b.translate(dx,dy);for(const id of T.sel){const s=T.strokes.get(id);s&&Ink.draw(b,s)}b.restore()}
      const q=T.selBox();if(q){b.strokeStyle='#2f6fde';b.fillStyle='rgba(47,111,222,.07)';b.lineWidth=1.5/T.s;b.setLineDash([6/T.s,4/T.s]);b.beginPath();b.rect(q[0]+dx,q[1]+dy,q[2]-q[0],q[3]-q[1]);b.fill();b.stroke();b.setLineDash([])}}
    o.onView?.()}
  const er=()=>T.tool.es/2/Math.sqrt(T.s)*1.2+2;
  T.selBox=()=>{if(!T.sel?.size)return null;let r=[1e9,1e9,-1e9,-1e9];for(const id of T.sel){const s=T.strokes.get(id);if(!s)continue;r=[Math.min(r[0],s.bb[0]),Math.min(r[1],s.bb[1]),Math.max(r[2],s.bb[2]),Math.max(r[3],s.bb[3])]}return r[0]>1e8?null:[r[0]-8,r[1]-8,r[2]+8,r[3]+8]};
  T.selScreen=()=>{const q=T.selBox();return q&&!drag?{x:(q[0]+q[2])/2*T.s+T.x,y:q[1]*T.s+T.y,b:q[3]*T.s+T.y}:null};
  const clamp=()=>{const pw=PAGE.w*T.s,ph=PAGE.h*T.s,m=60;T.x=pw<=W?(W-pw)/2:Math.min(m,Math.max(W-pw-m,T.x));T.y=ph<=H?Math.max(0,(H-ph)/2):Math.min(m,Math.max(H-ph-120,T.y))};
  T.zoomAt=(z,cx=W/2,cy=H/2)=>{z=Math.min(10,Math.max(Math.min(W/PAGE.w,H/PAGE.h)*.8,z));const k=z/T.s;T.x=cx-(cx-T.x)*k;T.y=cy-(cy-T.y)*k;T.s=z;clamp();ask(3)};
  T.fit=k=>{if(!W)return;const m=W<600?6:20;T.s=k==='page'?Math.min((W-2*m)/PAGE.w,(H-2*m)/PAGE.h):Math.min((W-2*m)/PAGE.w,1.5);T.x=(W-PAGE.w*T.s)/2;T.y=k==='page'?(H-PAGE.h*T.s)/2:m;ask(3)};
  /* 함께 보기: 선생님이 보는 범위 [가운데x, 가운데y, 너비, 높이] */
  T.viewRect=()=>W?[(W/2-T.x)/T.s,(H/2-T.y)/T.s,W/T.s,H/T.s].map(v=>Math.round(v)):null;
  T.showRect=r=>{if(!W||!r)return;T.s=Math.min(10,Math.min(W/r[2],H/r[3]));T.x=W/2-r[0]*T.s;T.y=H/2-r[1]*T.s;clamp();ask(3)};
  T.reveal=y=>{const q=y*T.s+T.y;if(q>H*.88||q<H*.08){T.y=H*.5-y*T.s;clamp();ask(3)}};
  const ro=new ResizeObserver(()=>{const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;const first=!W,k=w/(W||w);W=w;H=h;D=Math.min(2.5,window.devicePixelRatio||1);for(const c of [A,B]){c.width=w*D;c.height=h*D}
    if(first||o.onSize)first&&T.fit(),o.onSize?.();else{T.s*=k;T.x*=k;T.y*=k;clamp()}base();live()});ro.observe(el);
  T.destroy=()=>{ro.disconnect();cancelAnimationFrame(raf);window.removeEventListener('keydown',kd);window.removeEventListener('keyup',ku);window.removeEventListener('blur',ub)};
  T.load=(pg,strokes,hist,other)=>{T.cancel();T.pg=pg;T.strokes=strokes;T.other=other||new Map();T.oL={};T.hist=hist||{u:[],r:[]};T.sel=null;ask(3);o.onChange?.()};
  T.cancel=()=>{if(T.lv){T.lv=false;o.onLive?.(null)}cur=null;lasso=null;work=null;drag=null;mode='';pid=null;last=null};
  T.remote=(id,v)=>{const c=T.strokes.get(id);if(v==null){if(!c)return;T.strokes.delete(id);T.sel?.delete(id)}else{if(c?.v===v)return;const s=Ink.dec(v);if(!s)return;T.strokes.set(id,s)}ask(3)};
  /* 상대방(학생↔선생님) 획: 내 지우개와 올가미에는 걸리지 않음 */
  T.otherSet=(id,v)=>{if(v==null)T.other.delete(id);else{const s=Ink.dec(v);if(!s)return;T.other.set(id,s)}ask(3)};
  T.otherLive=(v,k='o')=>{T.oL[k]=v&&v.key===T.pg.key?v:null;ask(2)};
  let lt=0;const emit=()=>{const n=performance.now();if(!o.onLive||!cur||n-lt<Board.liveMs+cur.pts.length/3)return;lt=n;T.lv=true;o.onLive(cur.id+'~'+Ink.enc(cur))};
  function apply(ch,rec=true){const inv={},out={};let n=0;for(const id in ch){const old=T.strokes.get(id)?.v??null;if(old===ch[id])continue;n++;inv[id]=old;out[id]=ch[id];if(ch[id]==null)T.strokes.delete(id);else T.strokes.set(id,Ink.dec(ch[id]))}
    if(!n)return;if(rec){T.hist.u.push(inv);T.hist.u.length>200&&T.hist.u.shift();T.hist.r=[]}ask(3);o.onCommit?.(out);o.onChange?.();return inv}
  T.undo=()=>{if(T.locked)return;const c=T.hist.u.pop();if(!c)return;T.sel=null;const i=apply(c,false);i&&T.hist.r.push(i);o.onChange?.();ask(3)};
  T.redo=()=>{if(T.locked)return;const c=T.hist.r.pop();if(!c)return;T.sel=null;const i=apply(c,false);i&&T.hist.u.push(i);o.onChange?.();ask(3)};
  T.clear=()=>{const c={};for(const id of T.strokes.keys())c[id]=null;T.sel=null;apply(c)};
  T.desel=()=>{T.sel=null;ask(2);o.onChange?.()};
  T.copy=()=>{if(!T.sel?.size)return;Board.clip=Ink.sorted(T.strokes).filter(([i])=>T.sel.has(i)).map(([,s])=>s.v);Board.clipPg=T.pg.key;Board.clipN=0;o.onChange?.()};
  T.del=()=>{if(!T.sel?.size)return;const c={};for(const i of T.sel)c[i]=null;T.sel=null;apply(c)};
  T.cut=()=>{T.copy();T.del()};
  const mod=(s,f)=>Ink.enc({...s,...f(s)});
  T.recolor=c=>{const ch={};for(const i of T.sel||[]){const s=T.strokes.get(i);s&&(ch[i]=mod(s,()=>({c})))}apply(ch)};
  T.paste=()=>{if(!Board.clip?.length||T.locked)return;const L=Board.clip.map(Ink.dec);let r=[1e9,1e9,-1e9,-1e9];L.forEach(s=>{r=[Math.min(r[0],s.bb[0]),Math.min(r[1],s.bb[1]),Math.max(r[2],s.bb[2]),Math.max(r[3],s.bb[3])]});
    let cx=(W/2-T.x)/T.s,cy=(H/2-T.y)/T.s;const n=Board.clipN++*18;let dx=cx-(r[0]+r[2])/2+n,dy=cy-(r[1]+r[3])/2+n;dx=Math.max(-r[0]+5,Math.min(PAGE.w-r[2]-5,dx));dy=Math.max(-r[1]+5,Math.min(PAGE.h-r[3]-5,dy));
    const ch={},ids=[];for(const s of L){const id=Ink.id();ids.push(id);ch[id]=mod(s,s=>({pts:s.pts.map(p=>[p[0]+dx,p[1]+dy,p[2]])}))}apply(ch);T.sel=new Set(ids);ask(2);o.onChange?.()};
  function eraseSeg(p,q){const r=er();let ch=false;for(const [id,s] of [...work]){const m=r+s.s/2;if(s.bb[0]-m>Math.max(p[0],q[0])||s.bb[2]+m<Math.min(p[0],q[0])||s.bb[1]-m>Math.max(p[1],q[1])||s.bb[3]+m<Math.min(p[1],q[1]))continue;
      const D=[];s.pts.forEach((u,i)=>{if(i){const w=s.pts[i-1],n=Math.ceil(Math.hypot(u[0]-w[0],u[1]-w[1])/3);for(let k=1;k<n;k++)D.push([w[0]+(u[0]-w[0])*k/n,w[1]+(u[1]-w[1])*k/n,w[2]])}D.push(u)});
      const hit=D.map(u=>segD(u[0],u[1],p[0],p[1],q[0],q[1])<m);if(!hit.includes(true))continue;ch=true;work.delete(id);
      if(T.tool.em==='part'){let g=[],k=0;const fl=()=>{if(g.length>1)work.set(id.length>30?Ink.id():id+(k++).toString(36),Ink.dec(Ink.enc({t:s.t,c:s.c,s:s.s,pts:g})));g=[]};D.forEach((u,i)=>hit[i]?fl():g.push(u));fl()}}
    if(ch)ask(1)}
  const pos=e=>[(e.clientX-rect.left-T.x)/T.s,(e.clientY-rect.top-T.y)/T.s,e.pointerType==='pen'?e.pressure:-1];
  /* 필압: 닿는 순간의 값은 기기마다 튀므로 버리고, 처음 몇 점은 같은 굵기로 맞춘 뒤 부드럽게 따라감 */
  const pmap=q=>Math.max(.06,Math.min(1,.5+(q-.3)*1.4*(T.tool.pr??50)/100));
  const add=p=>{const l=cur.pts.at(-1),k=1-.8*(T.tool.sm??0)/100;cur.end=p;const x=l[0]+(p[0]-l[0])*k,y=l[1]+(p[1]-l[1])*k;let w=.5;
    if(p[2]>=0){const q=p[2]>0?p[2]:cur.q??.3;cur.n=(cur.n||0)+1;const early=cur.n<=6||performance.now()-cur.t0<50;cur.q=early||cur.q==null?q:cur.q+(q-cur.q)*.25;w=pmap(cur.q);if(early)for(const a of cur.pts)a[2]=w}
    if(Math.hypot(x-l[0],y-l[1])*T.s>=1.1)cur.pts.push(lim([x,y,w]))};
  const lim=p=>[Math.max(0,Math.min(PAGE.w,p[0])),Math.max(0,Math.min(PAGE.h,p[1])),p[2]];
  const finger=()=>T.tool.finger==='on'||(T.tool.finger==='auto'&&!penSeen);
  B.addEventListener('pointerdown',e=>{e.preventDefault();rect=el.getBoundingClientRect();const shut=o.onTouch?.();
    if(e.pointerType==='pen'){penSeen=true;wasPen=1;touches.clear();pinch=null}
    if(e.pointerType==='touch'){if(pid!==null&&wasPen)return;touches.set(e.pointerId,[e.clientX,e.clientY]);B.setPointerCapture(e.pointerId);
      if(touches.size===2){T.cancel();ask(3);const [p,q]=[...touches.values()];pinch={d:Math.hypot(p[0]-q[0],p[1]-q[1])||1,s:T.s,c:[(p[0]+q[0])/2,(p[1]+q[1])/2]};return}
      if(touches.size>2)return}
    if(pid!==null)return;B.setPointerCapture(e.pointerId);pid=e.pointerId;wasPen=e.pointerType==='pen';const p=pos(e);let t=T.tool.t;if(e.pointerType==='pen'&&(e.buttons&32))t='eraser';
    if(o.readonly||T.locked||t==='hand'||space||e.button===1||(e.pointerType==='touch'&&!finger())){if(e.pointerType==='touch'&&!penSeen&&!o.readonly&&!T.locked&&t!=='hand')o.onFinger?.();mode='pan';last=[e.clientX,e.clientY];return}
    if(t==='eraser'){mode='erase';work=new Map(T.strokes);last=p;T.sel=null;eraseSeg(p,p);ask(2);return}
    if(t==='lasso'){const q=T.selBox();if(q&&p[0]>q[0]&&p[0]<q[2]&&p[1]>q[1]&&p[1]<q[3]){mode='move';drag={sx:p[0],sy:p[1],dx:0,dy:0};ask(3);return}T.sel=null;mode='lasso';lasso=[p];o.onChange?.();ask(2);return}
    if(p[0]<0||p[1]<0||p[0]>PAGE.w||p[1]>PAGE.h){mode='pan';last=[e.clientX,e.clientY];return}
    T.sel=null;mode='draw';lt=performance.now()-60;cur={id:Ink.id(),t0:performance.now(),shut,t:t==='hi'?'h'+(T.tool.ho||32):'p',c:T.tool.c,s:t==='hi'?T.tool.hs:T.tool.s,pts:[[p[0],p[1],.5]]};ask(2)});
  B.addEventListener('pointermove',e=>{if(touches.has(e.pointerId)){touches.set(e.pointerId,[e.clientX,e.clientY]);
      if(pinch&&touches.size>=2){const [p,q]=[...touches.values()],c=[(p[0]+q[0])/2,(p[1]+q[1])/2];T.x+=c[0]-pinch.c[0];T.y+=c[1]-pinch.c[1];pinch.c=c;o.onUser?.();T.zoomAt(pinch.s*Math.hypot(p[0]-q[0],p[1]-q[1])/pinch.d,c[0]-rect.left,c[1]-rect.top);return}}
    if(e.pointerId!==pid)return;e.preventDefault();
    if(mode==='pan'){T.x+=e.clientX-last[0];T.y+=e.clientY-last[1];last=[e.clientX,e.clientY];clamp();ask(3);o.onUser?.();return}
    const ev=e.getCoalescedEvents?.()||[];for(const k of ev.length?ev:[e]){const p=pos(k);
      if(mode==='draw'){add(p);if(cur.pts.length>2500)return up(e)}
      else if(mode==='erase'){eraseSeg(last,p);last=p}
      else if(mode==='lasso')lasso.push(p);
      else if(mode==='move'){drag.dx=p[0]-drag.sx;drag.dy=p[1]-drag.sy}}
    if(mode==='draw')emit();ask(2)});
  function up(e){touches.delete(e.pointerId);if(pinch){if(touches.size<2)pinch=null;if(!touches.size)pid=null;return}if(e.pointerId!==pid)return;pid=null;const m=mode;mode='';
    if(e.type==='pointercancel'&&m!=='erase'){T.cancel();ask(3);return}
    if(m==='draw'){const s=cur;cur=null;if(s.end&&(T.tool.sm??0)>0){const l=s.pts.at(-1),q=lim(s.end);if(Math.hypot(q[0]-l[0],q[1]-l[1])>.6)s.pts.push([q[0],q[1],l[2]])}if(s.pts.length===1&&s.shut){ask(3);return}if(s.pts.length===1)s.pts.push([s.pts[0][0]+.5,s.pts[0][1],s.pts[0][2]]);apply({[s.id]:Ink.enc(s)})}
    else if(m==='erase'){const ch={};for(const id of T.strokes.keys())if(!work.has(id))ch[id]=null;for(const [id,s] of work)if(!T.strokes.has(id))ch[id]=s.v;work=null;last=null;apply(ch)}
    else if(m==='lasso'){const P=lasso;lasso=null;const S=new Set();if(P.length>4)for(const [id,s] of T.strokes){const n=s.pts.filter(p=>inPoly(p[0],p[1],P)).length;if(n>s.pts.length*.5)S.add(id)}T.sel=S.size?S:null;o.onChange?.()}
    else if(m==='move'){const {dx,dy}=drag;drag=null;if(Math.hypot(dx,dy)>1){const ch={};for(const i of T.sel){const s=T.strokes.get(i);s&&(ch[i]=mod(s,s=>({pts:s.pts.map(p=>[p[0]+dx,p[1]+dy,p[2]])})))}apply(ch)}o.onChange?.()}
    ask(3)}
  B.addEventListener('pointerup',up);B.addEventListener('pointercancel',up);
  B.addEventListener('contextmenu',e=>e.preventDefault());
  for(const n of ['touchstart','touchmove'])el.addEventListener(n,e=>e.target===B&&e.preventDefault(),{passive:false});
  el.addEventListener('wheel',e=>{e.preventDefault();o.onUser?.();const r=el.getBoundingClientRect();if(e.ctrlKey||e.metaKey)T.zoomAt(T.s*Math.exp(-e.deltaY*.0022),e.clientX-r.left,e.clientY-r.top);else{T.x-=e.shiftKey?e.deltaY:e.deltaX;T.y-=e.shiftKey?0:e.deltaY;clamp();ask(3)}},{passive:false});
  const typing=e=>/INPUT|TEXTAREA|SELECT/.test(e.target.tagName);
  const kd=e=>{if(typing(e)||!el.offsetParent||(o.active&&!o.active()))return;const k=e.key.toLowerCase(),c=e.ctrlKey||e.metaKey;
    if(e.key===' '&&e.target===document.body){space=true;e.preventDefault()}if(o.readonly||T.locked)return;
    if(c&&k==='z'){e.preventDefault();e.shiftKey?T.redo():T.undo()}else if(c&&k==='y'){e.preventDefault();T.redo()}
    else if(c&&k==='c'&&T.sel)T.copy();else if(c&&k==='x'&&T.sel)T.cut();else if(c&&k==='v')T.paste();
    else if((k==='delete'||k==='backspace')&&T.sel){e.preventDefault();T.del()}
    else if(!c){const t={p:'pen',h:'hi',e:'eraser',l:'lasso',m:'hand'}[k];t&&o.onKey?.(t)}};
  const ku=e=>{if(e.key===' ')space=false},ub=()=>space=false;
  window.addEventListener('keydown',kd);window.addEventListener('keyup',ku);window.addEventListener('blur',ub);
}
/* 긋는 중인 획: '문제~획id~내용' */
const liveDec=v=>{if(!v)return null;const [key,id,...r]=v.split('~'),s=Ink.dec(r.join('~'));return s?Object.assign(s,{key,id}):null};
