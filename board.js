/* 필기판: 벡터 획 저장, 그리기, 지우기, 올가미, 확대·축소 */
const PAGE={w:1000,h:1414,box:{x:36,y:128,w:452},rule:{on:true,v:true,c:'#dfe4e1',g:8.5}};
/* 필기도구 기본값. 설정에서 바꿀 수 있음 */
const TOOL={t:'pen',c:'#17211d',s:3,hs:22,ho:32,es:16,em:'stroke',pr:50,sm:15,finger:'off',fe:'on',fit:'w',tgap:16};
const Ink={theme:'#23409a',
  /* 획 좌표는 1/100칸까지 저장('*'로 시작). 긋는 중에도 같은 눈금에 맞춰, 펜을 떼어도 모양이 그대로임.
     예전 획은 1/2칸 눈금이라 잔물결이 있어서, 읽을 때 촘촘한 점만 살짝 고르게 폄 */
  Q:100,snap:([x,y,p])=>[Math.round(x*100)/100,Math.round(y*100)/100,Math.round((p??.5)*89)/89],
  calm(P){const n=P.length;if(n<4)return P;let L=P;for(let k=0;k<2;k++)L=L.map((p,i)=>{if(!i||i===n-1)return p;const a=L[i-1],b=L[i+1];return Math.hypot(p[0]-a[0],p[1]-a[1])>4||Math.hypot(p[0]-b[0],p[1]-b[1])>4?p:[(a[0]+2*p[0]+b[0])/4,(a[1]+2*p[1]+b[1])/4,p[2]]});return L},
  /* 도장 메뉴 지우개의 반지름(화면 px). 커서 동그라미와 같은 크기 */
  WR:12,
  /* 도장과 이미지는 획이 아니라 한 덩어리로 다룸 */
  big:s=>s.t==='S'||s.t==='I',maxW:s=>s.t==='I'?PAGE.w:600,halfH:(s,w=s.w)=>s.t==='I'?w*s.r/2:s.n===5?w*.38:w/2,
  enc(s){if(s.t==='I')return ['I',s.ver,Math.round(s.pts[0][0]),Math.round(s.pts[0][1]),Math.round(s.w),s.r].join('|');if(s.t==='S')return ['S',s.n,Math.round(s.pts[0][0]),Math.round(s.pts[0][1]),Math.round(s.w),s.rot,s.op,s.a,s.b,...(s.f?['1']:[])].join('|');let px=0,py=0;const d=s.pts.map(([x,y,p])=>{const X=Math.round(x*Ink.Q),Y=Math.round(y*Ink.Q);const r=(X-px).toString(36)+','+(Y-py).toString(36)+','+(10+Math.round((p??.5)*89));px=X;py=Y;return r}).join(' ');return [s.t,s.c,s.s,'*'+d].join('|')},
  dec(v){if(v&&v[0]==='D'&&v[1]==='|'){Pic.take(v);return null}if(v&&v[0]==='I'){const a=v.split('|'),[x,y,w,r]=a.slice(2,6).map(Number);if(![x,y,w,r].every(isFinite)||w<10||w>PAGE.w||r<=0)return null;return {v,t:'I',ver:a[1],x,y,w,r,c:'#000000',s:0,pts:[[x,y,.5]],bb:[x-w/2,y-w*r/2,x+w/2,y+w*r/2]}}if(v&&v[0]==='S'){const a=v.split('|'),[n,x,y,w,rot,op]=a.slice(1,7).map(Number);if(![n,x,y,w,rot,op].every(isFinite)||w<10||w>1000)return null;return {v,t:'S',n,x,y,w,rot,op,a:(a[7]||'').slice(0,5),b:(a[8]||'').slice(0,5),f:a[9]==='1',c:'#ff0000',s:w*.7,pts:[[x,y,.5]],bb:[x-w/2,y-w/2,x+w/2,y+w/2]}}try{const [t,c,s,d]=v.split('|');let x=0,y=0;const fine=d[0]==='*',z=fine?Ink.Q:2;let pts=(fine?d.slice(1):d).split(' ').map(k=>{const a=k.split(',');x+=parseInt(a[0],36);y+=parseInt(a[1],36);const n=+a[2];return [x/z,y/z,n>9?(n-10)/89:n/9]});
    if(pts.some(p=>!isFinite(p[0]+p[1])))return null;if(!fine)pts=Ink.calm(pts);return Ink.fin({v,t,c:/^#[0-9a-f]{6}$/i.test(c)?c:'#111111',s:Math.min(80,Math.max(.5,+s||3)),pts})}catch{return null}},
  fin(o){let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const [x,y] of o.pts){a=Math.min(a,x);b=Math.min(b,y);c=Math.max(c,x);d=Math.max(d,y)}o.bb=[a,b,c,d];return o},
  hi:o=>o.t[0]==='h',alpha:o=>Ink.hi(o)?(+o.t.slice(1)||32)/100:1,
  /* 가운데 선을 부드럽게 잇고, 굵기가 같은 구간끼리 묶어서 그림. 필압 .5가 기준 굵기라 마우스·손가락은 늘 일정함 */
  runs(o){if(o.runs)return o.runs;const P=o.pts,n=P.length,hi=Ink.hi(o),q=Math.max(.12,o.s*.035),wd=p=>hi?o.s:Math.max(.4,Math.round(o.s*1.1*(1+1.2*(p-.5))/q)*q),mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2],R=[];let c=null,at=P[0];
    for(let i=0;i<n;i++){const w=wd(P[i][2]),e=i<n-1?mid(P[i],P[i+1]):P[i];if(!c||c.w!==w)R.push(c={w,d:[[at[0],at[1]]]});c.d.push([P[i][0],P[i][1],e[0],e[1]]);at=e}
    return o.runs=R},
  draw(ctx,o){if(o.t==='S')return Stamp.draw(ctx,o);if(o.t==='I')return Pic.draw(ctx,o);ctx.strokeStyle=o.c;ctx.lineCap=ctx.lineJoin='round';ctx.globalAlpha=Ink.alpha(o);for(const r of Ink.runs(o)){if(!r.p){r.p=new Path2D();r.p.moveTo(...r.d[0]);for(let i=1;i<r.d.length;i++)r.p.quadraticCurveTo(...r.d[i])}ctx.lineWidth=r.w;ctx.stroke(r.p)}ctx.globalAlpha=1},
  /* 가까이 모여 있는 획을 한 묶음으로 봄. 도장은 따로 다룸 */
  inkAt(M,p,tol=16,strict){const L=[...M].filter(([,s])=>!Ink.big(s)),near=([,s])=>{const m=tol+s.s/2;if(p[0]<s.bb[0]-m||p[0]>s.bb[2]+m||p[1]<s.bb[1]-m||p[1]>s.bb[3]+m)return false;return s.pts.some((q,i)=>segD(p[0],p[1],...(s.pts[i-1]||q).slice(0,2),q[0],q[1])<m)},area=s=>(s.bb[2]-s.bb[0]+1)*(s.bb[3]-s.bb[1]+1);
    return L.find(near)||(strict?null:L.filter(([,s])=>p[0]>s.bb[0]-tol&&p[0]<s.bb[2]+tol&&p[1]>s.bb[1]-tol&&p[1]<s.bb[3]+tol).sort((a,b)=>area(a[1])-area(b[1]))[0])||null},
  groupAt(M,p,tol){const f=Ink.inkAt(M,p,tol);if(!f)return null;const L=[...M].filter(([,s])=>!Ink.big(s));
    const S=new Set([f[0]]),Q=[f[1].bb];while(Q.length){const a=Q.pop();for(const [i,s] of L){if(S.has(i))continue;const b=s.bb,dx=Math.max(0,b[0]-a[2],a[0]-b[2]),dy=Math.max(0,b[1]-a[3],a[1]-b[3]);if(dx<40&&dy<32){S.add(i);Q.push(b)}}}return [...S]},
  /* 길게 누른 자리에서 집을 것: 도장, 획 묶음, 이미지 순. 이미지 위에 쓴 글씨는 글씨가 먼저 잡힘 */
  holdAt(M,p,tol,ink){const i=Ink.stampAt(M,p),I=i&&M.get(i).t==='I';if(i&&!I)return [i];if(ink&&(!i||Ink.inkAt(M,p,tol,true))){const g=Ink.groupAt(M,p,tol);if(g)return g}return i?[i]:null},
  /* 도장 메뉴의 지우개: a에서 b까지 지나간 자리에 닿은 첨삭 획과, 한가운데를 지난 도장 */
  wipe(M,a,b,r){const out=[],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/Math.max(2,r*.7))),Q=Array.from({length:n+1},(_,i)=>[a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n]),moved=a!==b;
    for(const [id,s] of M){if(s.t==='I')continue;if(s.t==='S'){if(moved&&segD(s.x,s.y,a[0],a[1],b[0],b[1])<s.w*.25)out.push(id);continue}const m=r+s.s/2,q=s.bb;if(Q.some(p=>p[0]>q[0]-m&&p[0]<q[2]+m&&p[1]>q[1]-m&&p[1]<q[3]+m&&s.pts.some((t,i)=>{const o=s.pts[i-1]||t;return segD(p[0],p[1],o[0],o[1],t[0],t[1])<m})))out.push(id)}return out},
  /* 기억해 둔 것을 (x,y)가 가운데로 오게 옮긴 새 획들 */
  place(clip,x,y,H){const L=clip.map(Ink.dec).filter(Boolean);let r=[1e9,1e9,-1e9,-1e9];L.forEach(s=>{r=[Math.min(r[0],s.bb[0]),Math.min(r[1],s.bb[1]),Math.max(r[2],s.bb[2]),Math.max(r[3],s.bb[3])]});const dx=Math.max(-r[0]+5,Math.min(PAGE.w-r[2]-5,x-(r[0]+r[2])/2)),dy=Math.max(-r[1]+5,Math.min(H-r[3]-5,y-(r[1]+r[3])/2)),ch={};for(const s of L)ch[Ink.id()]=Ink.shift({...s,f:false},dx,dy);return ch},
  shift:(s,dx,dy)=>Ink.enc({...s,pts:s.pts.map(p=>[p[0]+dx,p[1]+dy,p[2]])}),
  stampAt:(M,p)=>Ink.sorted(M).reverse().find(([,s])=>Ink.big(s)&&Math.abs(s.x-p[0])<s.w*.5&&Math.abs(s.y-p[1])<Ink.halfH(s))?.[0],
  sorted(map){return [...map.entries()].sort((a,b)=>a[0]<b[0]?-1:1)},
  /* 학생이 고른 번호(_mc)와 이어 붙인 종이 수(_pg)는 필기와 같은 자리에 저장함 */
  meta(pg,id,v){if(id!=='_mc'&&id!=='_pg')return false;const n=parseInt((v||'').split('|')[1])||0;if(id==='_mc')pg.pick=n>=1&&n<=5?n:0;else pg.ex=Math.max(0,Math.min(Ink.MAXP,n));return true},
  raw:(pg,id)=>id==='_mc'?pg.pick?'M|'+pg.pick:null:pg.ex?'N|'+pg.ex:null,MAXP:4,NUMS:['','①','②','③','④','⑤'],
  boxH(img,mc){const m=mc?1150:1240;return img?Math.min(m,(PAGE.box.w-28)*img.height/img.width+28):300},
  /* 객관식 번호: 문제 칸 아래에 고르게 놓음 */
  mcSpot(pg){const b=PAGE.box,y=b.y+Ink.boxH(pg.img,true)+42;return [1,2,3,4,5].map(i=>[b.x+b.w*(i-.5)/5,y])},
  pickAt(pg,p){if(!pg.mc)return 0;return Ink.mcSpot(pg).findIndex(q=>Math.abs(q[0]-p[0])<Math.min(42,PAGE.box.w/10)&&Math.abs(q[1]-p[1])<34)+1},
  drawMc(ctx,pg){const F='Pretendard,"Apple SD Gothic Neo","Malgun Gothic","Noto Sans CJK KR",sans-serif';ctx.save();ctx.textAlign='center';Ink.mcSpot(pg).forEach(([x,y],k)=>{const i=k+1,on=pg.pick===i,r=21;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fillStyle=on?'#17211d':'#fff';ctx.fill();ctx.strokeStyle='#17211d';ctx.lineWidth=2;ctx.stroke();ctx.fillStyle=on?'#fff':'#17211d';ctx.font='700 25px '+F;ctx.fillText(i,x,y+9);
    if(pg.ans===i){ctx.strokeStyle='#e03131';ctx.lineWidth=4;ctx.beginPath();ctx.arc(x,y,r+7,0,7);ctx.stroke();ctx.fillStyle='#e03131';ctx.font='800 17px '+F;ctx.fillText('정답',x,y+r+28)}});ctx.restore()},
  /* 줄 노트: 문제 칸 아래와 오른쪽에 옅은 밑줄, 두 단 사이에 구분선 */
  rules(ctx,pg){const q=PAGE.rule;if(!q||!q.on&&!q.v)return;const g=q.g/210*PAGE.w,b=PAGE.box,nt=Ink.note(pg),X=b.x+b.w,L=[b.x+8,X-8],R=[X+22,PAGE.w-36];ctx.strokeStyle=q.c;ctx.lineWidth=1.5;ctx.beginPath();for(let k=0;k<=(pg.ex||0);k++){const top=k*PAGE.h+b.y,free=k||nt?0:b.y+Ink.boxH(pg.img,pg.mc)+(pg.mc?86:0)+g*.6;if(q.v){ctx.moveTo(X+7,k||nt?k*PAGE.h+28:b.y+Ink.boxH(pg.img,pg.mc)+18);ctx.lineTo(X+7,(k+1)*PAGE.h-28)}if(q.on)for(let y=top;y<(k+1)*PAGE.h-50;y+=g){if(y>free){ctx.moveTo(L[0],y);ctx.lineTo(L[1],y)}ctx.moveTo(R[0],y);ctx.lineTo(R[1],y)}}ctx.stroke()},
  /* 문제 없는 빈 쪽: 번호 자리에 'Note'가 들어옴 */
  note:pg=>pg?.no==='Note',
  page(ctx,pg){const b=PAGE.box,note=Ink.note(pg);ctx.fillStyle='#fff';ctx.fillRect(0,0,PAGE.w,Ink.pageH(pg));
    ctx.fillStyle='#17211d';ctx.textBaseline='alphabetic';ctx.font='800 78px Pretendard,"Apple SD Gothic Neo","Malgun Gothic","Noto Sans CJK KR",sans-serif';if(!note)ctx.fillText(pg.no||'',36,98);
    const w=ctx.measureText(pg.no||'').width;ctx.font='700 30px Pretendard,"Apple SD Gothic Neo","Malgun Gothic","Noto Sans CJK KR",sans-serif';if(!note)ctx.fillText('번',44+w,98);else{ctx.fillStyle='#5b6762';ctx.font='600 24px Pretendard,"Apple SD Gothic Neo","Malgun Gothic","Noto Sans CJK KR",sans-serif';ctx.fillText('Note',36,70)}
    Ink.rules(ctx,pg);const F='Pretendard,"Apple SD Gothic Neo","Malgun Gothic","Noto Sans CJK KR",sans-serif';for(let k=1;k<=(pg.ex||0);k++){const y=k*PAGE.h;if(!pg.cut){ctx.strokeStyle='#9fb0a8';ctx.lineWidth=2;ctx.setLineDash([12,9]);ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(PAGE.w,y);ctx.stroke();ctx.setLineDash([])}if(note){ctx.fillStyle='#5b6762';ctx.font='600 24px '+F;ctx.fillText(`Note ${k+1}쪽`,36,y+70);continue}ctx.fillStyle='#17211d';ctx.font='800 40px '+F;ctx.fillText(`${pg.no||''}번`,36,y+92);const w=ctx.measureText(`${pg.no||''}번`).width;ctx.fillStyle='#5b6762';ctx.font='600 24px '+F;ctx.fillText(`이어서 ${k+1}쪽`,48+w,y+91)}
    if(pg.head?.text)for(let k=0;k<=(pg.ex||0);k++){const q=pg.head,al=q.align,y0=k*PAGE.h;ctx.font='500 19px Pretendard,"Apple SD Gothic Neo","Malgun Gothic","Noto Sans CJK KR",sans-serif';ctx.textAlign=al;ctx.fillStyle='#5b6762';ctx.fillText(q.text,al==='left'?36:al==='center'?PAGE.w/2:964,q.pos==='top'?y0+33:(k<(pg.ex||0)?y0+PAGE.h:Ink.pageH(pg))-18,928);ctx.textAlign='left'}
    const H=Ink.boxH(pg.img,pg.mc);if(!note){ctx.fillStyle='#fff';ctx.strokeStyle='#17211d';ctx.lineWidth=2;ctx.beginPath();ctx.roundRect?ctx.roundRect(b.x,b.y,b.w,H,10):ctx.rect(b.x,b.y,b.w,H);ctx.stroke();if(pg.mc)Ink.drawMc(ctx,pg)}
    if(pg.img){let w=b.w-28,h=w*pg.img.height/pg.img.width;if(h>H-28){h=H-28;w=h*pg.img.width/pg.img.height}ctx.imageSmoothingQuality='high';ctx.drawImage(pg.img,b.x+14,b.y+14,w,h)}
    if(pg.sol){const q=Ink.solBox(pg),B=Ink.base(pg);ctx.fillStyle='#f1f5f3';ctx.fillRect(0,B,PAGE.w,72);ctx.fillStyle=Ink.theme;ctx.font='800 34px Pretendard,"Apple SD Gothic Neo","Malgun Gothic","Noto Sans CJK KR",sans-serif';ctx.fillText('해설',36,B+49);ctx.imageSmoothingQuality='high';ctx.drawImage(pg.sol,...q)}
    if(pg.photo){const q=Ink.photoBox(pg.photo,pg.phv);ctx.imageSmoothingQuality='high';ctx.drawImage(pg.photo,...q);ctx.strokeStyle='#cdd5d0';ctx.lineWidth=1.5;ctx.strokeRect(...q)}},
  /* 해설이 공개되면 쪽이 아래로 길어지고 그 자리에 붙음 */
  base:pg=>PAGE.h*(1+(pg?.ex||0)),
  solBox(pg){const m=pg.sol,w=Math.min(760,2600*m.width/m.height);return [36,Ink.base(pg)+92,w,w*m.height/m.width]},
  pageH:pg=>pg?.sol?Math.ceil(Ink.base(pg)+92+Ink.solBox(pg)[3]+60):Ink.base(pg),
  /* 사진 풀이: 문제 칸 오른쪽에 붙음 */
  photoBox(im,v){const a=(v||'').split('|').slice(2).map(Number);if(a.length===3&&a.every(isFinite))return [a[0],a[1],a[2],a[2]*im.height/im.width];const x=PAGE.box.x+PAGE.box.w+22,W=PAGE.w-x-30,k=Math.min(W/im.width,1240/im.height);return [x,PAGE.box.y,im.width*k,im.height*k]},
  id:(()=>{let n=0;return()=>Date.now().toString(36)+(n=(n+1)%1296).toString(36).padStart(2,'0')+Math.random().toString(36).slice(2,4)})()
};
/* 지우개 커서: 지워지는 크기의 동그라미 */
const ring=Ink.ring=r=>{r=Math.max(3,Math.round(r));if(r>60)return 'crosshair';if(ring.r!==r){const n=r*2+4,c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d');x.beginPath();x.arc(r+2,r+2,r,0,7);x.strokeStyle='#fff';x.lineWidth=3;x.stroke();x.strokeStyle='#17211d';x.lineWidth=1.4;x.stroke();ring.r=r;ring.c=`url(${c.toDataURL()}) ${r+2} ${r+2}, crosshair`}return ring.c};
/* 긋는 중인 획을 도착한 만큼 한꺼번에 보여 주지 않고, 실제로 쓰는 속도로 이어서 재생 */
function Flow(frame,done){const M=new Map();let raf=0,t0=0,burst=[];
  const kick=()=>{if(!raf){t0=performance.now();raf=requestAnimationFrame(tick)}};
  const tick=t=>{raf=0;const dt=Math.min(60,Math.max(0,t-t0));t0=t;let on=false;for(const [id,q] of M){const L=q.s.t==='S'?10:q.s.pts.length;q.n=Math.min(L,q.n+q.v*dt);if(q.n>=L&&(q.done||(q.end&&t-q.end>600))){M.delete(id);done(id,q.s);continue}if(q.n<L||q.end||q.done)on=true}frame();if(on&&!raf)raf=requestAnimationFrame(tick)};
  return {has:id=>M.has(id),get size(){return [...M.values()].filter(q=>!q.done).length},clear(){M.clear()},stop(){M.clear();cancelAnimationFrame(raf)},
    set(v){const now=performance.now();for(const [id,q] of M)if(!q.done&&id!==v?.id&&!q.end)q.end=now;if(v){let q=M.get(v.id);if(!q)M.set(v.id,q={n:1,g:150});else if(q.done)return;else q.g=Math.min(400,Math.max(80,now-q.at));q.at=now;q.s=v;q.end=0;q.v=Math.max(.01,(v.pts.length-q.n)/(q.g*1.1))}kick()},
    /* 완성된 획: 재생 중이면 끝까지 이어 그림. fresh면 짧은 획도 그려지듯 나타남 */
    fin(id,s,fresh){if(s.t==='I')return false;let q=M.get(id);if(!q){const now=performance.now();if(!fresh||document.hidden||id.length!==12)return false;burst=burst.filter(t=>now-t<40);burst.push(now);if(burst.length>4)return false;M.set(id,q={n:1})}q.s=s;q.done=true;if(s.t==='S'){q.n=0;q.v=10/200}else q.v=Math.max(.02,(s.pts.length-q.n)/140);kick();return true},
    draw(c){for(const q of M.values()){if(q.s.t==='S'){const r=1-q.n/10;Stamp.draw(c,q.s,1+r*r*1.1,1-r*.6);continue}const P=q.s.pts,k=Math.max(1,Math.floor(q.n)),pts=P.slice(0,k),f=q.n-k;if(k<P.length&&f>0){const a=P[k-1],b=P[k];pts.push([a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,a[2]])}Ink.draw(c,{t:q.s.t,c:q.s.c,s:q.s.s,pts})}}}}
const segD=(px,py,ax,ay,bx,by)=>{const dx=bx-ax,dy=by-ay,l=dx*dx+dy*dy;const t=l?Math.max(0,Math.min(1,((px-ax)*dx+(py-ay)*dy)/l)):0;return Math.hypot(px-ax-t*dx,py-ay-t*dy)};
const inPoly=(x,y,P)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const [a,b]=P[i],[d,e]=P[j];if((b>y)!==(e>y)&&x<(d-a)*(y-b)/(e-b)+a)c=!c}return c};
Board.clip=null;Board.liveMs=110;
function Board(el,o={}){
  const T=this;Object.assign(T,{el,o,strokes:new Map(),pg:{},s:1,x:0,y:0,other:new Map(),F:{},anim:false,phEdit:false,pasteAt:null,hideOther:false,lv:false,sel:null,hist:{u:[],r:[]},locked:false});
  T.tool=o.tool||{...TOOL};
  el.classList.add('board');el._b=T;el.innerHTML='<canvas></canvas><canvas></canvas>';
  const [A,B]=el.querySelectorAll('canvas'),a=A.getContext('2d'),b=B.getContext('2d');
  let W=0,H=0,D=1,raf=0,dirty=0,cur=null,mode='',pid=null,rect=null,penSeen=false,last=null,lasso=null,work=null,drag=null,space=false,wasPen=0;
  const touches=new Map();let pinch=null,pk=null;
  /* 손가락 지우개: soft면 손가락으로 지우는 중. 두 번째 손가락이나 펜이 곧 닿을 수 있어서 잠깐(80ms) 모아 두었다가 지우기 시작함 */
  let soft=false,softQ=null,softT=0,penAt=-1e5;const softGo=()=>{clearTimeout(softT);const q=softQ;softQ=null;if(!q||mode!=='erase')return;last=q[0];eraseSeg(last,last);for(const p of q){eraseSeg(last,p);last=p}ask(2)};
  const ask=d=>{dirty|=d;raf||(raf=requestAnimationFrame(()=>{raf=0;const k=dirty;dirty=0;if(k&1)base();live();setCur()}))};
  T.redraw=()=>ask(3);
  const tf=c=>c.setTransform(T.s*D,0,0,T.s*D,T.x*D,T.y*D);
  const PH=()=>Ink.pageH(T.pg);
  const playing=id=>{for(const k in T.F)if(T.F[k].has(id))return true;return false},flow=k=>T.F[k]||=Flow(()=>ask(2),()=>ask(3));
  T.liveCount=()=>Object.values(T.F).reduce((a,f)=>a+f.size,0);
  /* 지우개로 훑는 동안 지워질 것 */
  let wp=null;const wiping=()=>o.tapping?.()&&o.wiping?.();
  function base(){a.setTransform(1,0,0,1,0,0);a.clearRect(0,0,A.width,A.height);tf(a);a.save();a.shadowColor='rgba(23,33,29,.18)';a.shadowBlur=14*D;a.shadowOffsetY=2*D;a.fillStyle='#fff';a.fillRect(0,0,PAGE.w,PH());a.restore();
    Ink.page(a,T.phTmp?{...T.pg,phv:T.phTmp}:T.pg);a.save();a.beginPath();a.rect(0,0,PAGE.w,PH());a.clip();
    const v=[-T.x/T.s,-T.y/T.s,(W-T.x)/T.s,(H-T.y)/T.s];
    const layer=(map,mine)=>{for(const [id,s] of Ink.sorted(map)){if((mine&&(wp?.S.has(id)||drag&&T.sel?.has(id)))||playing(id))continue;const q=s.bb,m=s.s;if(q[0]-m>v[2]||q[2]+m<v[0]||q[1]-m>v[3]||q[3]+m<v[1])continue;Ink.draw(a,s)}};
    if(o.otherUnder)layer(T.other);layer(work||T.strokes,true);if(!o.otherUnder&&!T.hideOther)layer(T.other);a.restore()}
  /* 펜 끝까지 이은 점들: 긋는 중에도, 저장할 때도 똑같이 씀 */
  const tail=s=>{const P=s.pts;if(!s.end||!((T.tool.sm??0)>0))return P;const l=P.at(-1),q=lim(s.end);return Math.hypot(q[0]-l[0],q[1]-l[1])>.6?[...P,Ink.snap([q[0],q[1],l[2]])]:P};
  function live(){b.setTransform(1,0,0,1,0,0);b.clearRect(0,0,B.width,B.height);tf(b);
    if(!T.hideOther)for(const k in T.F)T.F[k].draw(b);
    if(cur)Ink.draw(b,{...cur,runs:null,pts:tail(cur)})
    if(mode==='erase'&&last){b.strokeStyle='#17211d';b.lineWidth=1.2/T.s;b.beginPath();b.arc(last[0],last[1],er(),0,7);b.stroke()}
    if(lasso&&lasso.length>1){b.strokeStyle='#2f6fde';b.lineWidth=1.6/T.s;b.setLineDash([6/T.s,5/T.s]);b.beginPath();lasso.forEach((p,i)=>i?b.lineTo(p[0],p[1]):b.moveTo(p[0],p[1]));b.stroke();b.setLineDash([])}
    if(T.sel){const dx=drag?.dx||0,dy=drag?.dy||0;if(drag){b.save();b.translate(dx,dy);for(const id of T.sel){const s=T.strokes.get(id);s&&Ink.draw(b,drag.w?{...s,w:drag.w}:s)}b.restore()}
      let q=T.selBox();const ss=stW();if(q&&drag?.w){const z=drag.w/2+8,zy=(ss.t==='I'?Ink.halfH(ss,drag.w):drag.w/2)+8;q=[ss.x-z,ss.y-zy,ss.x+z,ss.y+zy]}if(q){b.strokeStyle='#2f6fde';b.fillStyle='rgba(47,111,222,.07)';b.lineWidth=1.5/T.s;b.setLineDash([6/T.s,4/T.s]);b.beginPath();b.rect(q[0]+dx,q[1]+dy,q[2]-q[0],q[3]-q[1]);b.fill();b.stroke();b.setLineDash([]);if(ss){b.fillStyle='#fff';b.lineWidth=2/T.s;for(const [x,y] of [[q[0],q[1]],[q[2],q[1]],[q[0],q[3]],[q[2],q[3]]]){b.beginPath();b.arc(x+dx,y+dy,8/T.s,0,7);b.fill();b.stroke()}}}}
    if(T.phEdit&&T.pg.photo){const q=phBox(),r=9/T.s;b.strokeStyle='#2f6fde';b.lineWidth=2/T.s;b.strokeRect(...q);for(const [x,y] of corners(q)){b.fillStyle='#fff';b.beginPath();b.arc(x,y,r,0,7);b.fill();b.stroke()}}
    o.onView?.()}
  /* 사진 편집: 길게 누르면 시작, 옮기기와 크기 조절 */
  const ver=v=>v?.split('|')[1],phBox=()=>T.pg.photo?Ink.photoBox(T.pg.photo,T.phTmp||T.pg.phv):null,corners=q=>[[q[0],q[1]],[q[0]+q[2],q[1]],[q[0],q[1]+q[3]],[q[0]+q[2],q[1]+q[3]]],inBox=(p,q)=>q&&p[0]>q[0]&&p[0]<q[0]+q[2]&&p[1]>q[1]&&p[1]<q[1]+q[3];let hold=0,holdAt=null,ps=null,tapP=null;
  /* 도장 옮기기(선생님): 길게 누르면 잡히고, 끌어서 옮기거나 지움 */
  const hitS=p=>o.stampEdit&&Ink.stampAt(T.strokes,p);
  let st0=null;
  /* 길게 누르기 전 자리와 크기로 되돌리고 끝냄 */
  T.resetStamp=()=>{const ch={};for(const i of T.sel||[]){const s=T.strokes.get(i),q=st0?.get(i);if(s&&q){const v=mod(s,()=>({w:q.w,pts:q.pts}));if(v!==s.v)ch[i]=v}}apply(ch);T.editStamp(null)};
  T.editStamp=ids=>{const L=(ids==null?[]:[].concat(ids)).filter(i=>T.strokes.has(i));if(!L.length&&!T.stEdit)return false;T.stEdit=!!L.length;T.sel=L.length?new Set(L):null;st0=new Map(L.map(i=>[i,T.strokes.get(i)]));T.pasteAt=null;ask(3);o.onChange?.();return true};
  const hands=()=>o.stampEdit&&(T.locked||!!o.tapping?.());
  /* 모서리를 끌면 가운데를 그대로 두고 크기만 바뀜 */
  const stW=()=>{const s=T.stEdit&&T.sel&&T.strokes.get([...T.sel][0]);return s&&Ink.big(s)?s:null},stCor=p=>{const s=stW(),q=s&&T.selBox();if(!q)return false;const r=Math.max(12,Math.min(26,s.w*T.s*.35));return [[q[0],q[1]],[q[2],q[1]],[q[0],q[3]],[q[2],q[3]]].some(c=>Math.hypot(c[0]-p[0],c[1]-p[1])*T.s<r)};
  T.stampN=()=>stW()?.n||0;
  /* 다른 도장으로 바꾸기. 자동 채점 도장은 직접 찍은 것으로 바뀌어 다시 채점해도 그대로 남음 */
  T.swapStamp=n=>{const s=stW(),id=s&&[...T.sel][0];if(!s||s.n===n)return;const to=id==='auto'?Ink.id():id,ch={[to]:mod(s,()=>({n}))};if(to!==id)ch[id]=null;if(st0?.has(id)){st0.set(to,st0.get(id))}apply(ch);T.sel=new Set([to]);T.stEdit=true;ask(3);o.onChange?.()};
  T.dropStamp=()=>{T.stEdit=false;T.del();o.onChange?.()};
  T.editPhoto=v=>{v=!!(v&&T.pg.photo&&!T.locked&&!o.readonly);if(v===T.phEdit)return;T.phEdit=v;T.phTmp=null;T.sel=null;T.pasteAt=null;ask(3);o.onChange?.()};
  T.phScreen=()=>{const q=T.phEdit&&phBox();return q&&!ps?{x:(q[0]+q[2]/2)*T.s+T.x,y:q[1]*T.s+T.y,b:(q[1]+q[3])*T.s+T.y}:null};
  T.dropPhoto=()=>{T.editPhoto(false);apply({_photo:null})};T.resetPhoto=()=>{T.phTmp=null;apply({_photo:'P|'+ver(T.pg.phv)})};
  const place=(x,y,w)=>{const r=T.pg.photo.height/T.pg.photo.width;w=Math.max(90,Math.min(PAGE.w,PH()/r,w));T.phTmp=`P|${ver(T.pg.phv)}|${Math.round(Math.max(0,Math.min(PAGE.w-w,x)))}|${Math.round(Math.max(0,Math.min(PH()-w*r,y)))}|${Math.round(w)}`;ask(3)};
  const grab=(p,moveOnly)=>{const q=phBox(),i=moveOnly?-1:corners(q).findIndex(c=>Math.hypot(c[0]-p[0],c[1]-p[1])*T.s<26);ps={p,q,i};mode='photo'};
  const er=()=>Math.max(T.tool.es/2/Math.sqrt(T.s)*1.2+2,soft?12/T.s:0);
  T.selBox=()=>{if(!T.sel?.size)return null;let r=[1e9,1e9,-1e9,-1e9];for(const id of T.sel){const s=T.strokes.get(id);if(!s)continue;r=[Math.min(r[0],s.bb[0]),Math.min(r[1],s.bb[1]),Math.max(r[2],s.bb[2]),Math.max(r[3],s.bb[3])]}return r[0]>1e8?null:[r[0]-8,r[1]-8,r[2]+8,r[3]+8]};
  T.selScreen=()=>{const q=T.selBox();return q&&!drag?{x:(q[0]+q[2])/2*T.s+T.x,y:q[1]*T.s+T.y,b:q[3]*T.s+T.y}:null};
  const clamp=()=>{const pw=PAGE.w*T.s,ph=PH()*T.s,m=60;T.x=pw<=W?(W-pw)/2:Math.min(m,Math.max(W-pw-m,T.x));T.y=ph<=H?Math.max(0,(H-ph)/2):Math.min(m,Math.max(H-ph-150,T.y))};
  T.clamp=()=>{clamp();ask(3)};T.at=(x,y)=>[T.x+x*T.s,T.y+y*T.s,W,H];
  T.zoomAt=(z,cx=W/2,cy=H/2)=>{z=Math.min(10,Math.max(Math.min(W/PAGE.w,H/PAGE.h)*.8,z));const k=z/T.s;T.x=cx-(cx-T.x)*k;T.y=cy-(cy-T.y)*k;T.s=z;clamp();ask(3)};
  T.fit=k=>{if(!W)return;const m=W<600?6:20;T.s=k==='page'?Math.min((W-2*m)/PAGE.w,(H-2*m)/PAGE.h):Math.min((W-2*m)/PAGE.w,1.5);T.x=(W-PAGE.w*T.s)/2;T.y=k==='page'?(H-PAGE.h*T.s)/2:m;ask(3)};
  /* 함께 보기: 선생님이 보는 범위 [가운데x, 가운데y, 너비, 높이] */
  T.viewRect=()=>W?[(W/2-T.x)/T.s,(H/2-T.y)/T.s,W/T.s,H/T.s].map(v=>Math.round(v)):null;
  /* 화면을 목표 위치까지 부드럽게 옮김 */
  let gl=null,gr=0,gt=0;const gstep=t=>{gr=0;if(!gl)return;const k=1-Math.exp(-Math.min(60,t-gt)/90);gt=t;let far=0;for(const n of ['s','x','y']){const d=gl[n]-T[n];far=Math.max(far,Math.abs(n==='s'?d*W:d));T[n]+=d*k}if(far<.6){Object.assign(T,gl);gl=null}else gr=requestAnimationFrame(gstep);ask(3)};
  const glide=(s,x,y,now)=>{const o=[T.s,T.x,T.y];[T.s,T.x,T.y]=[s,x,y];clamp();const g={s:T.s,x:T.x,y:T.y};if(now){gl=null;ask(3);return}[T.s,T.x,T.y]=o;gl=g;if(!gr){gt=performance.now();gr=requestAnimationFrame(gstep)}};
  T.showRect=(r,now)=>{if(!W||!r)return;const s=Math.min(10,Math.min(W/r[2],H/r[3]));glide(s,W/2-r[0]*s,H/2-r[1]*s,now)};
  T.reveal=y=>{const q=y*(gl?.s??T.s)+(gl?.y??T.y);if(q>H*.88||q<H*.08)glide(T.s,T.x,H*.5-y*T.s)};T.halt=()=>{gl=null};T.goto=y=>glide(T.s,T.x,14-y*T.s);T.top=()=>-T.y/T.s;
  const ro=new ResizeObserver(()=>{const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;const first=!W,k=w/(W||w);W=w;H=h;D=Math.min(2.5,window.devicePixelRatio||1);for(const c of [A,B]){c.width=w*D;c.height=h*D}
    if(first||o.onSize)first&&T.fit(),o.onSize?.();else{T.s*=k;T.x*=k;T.y*=k;clamp()}base();live()});ro.observe(el);
  T.destroy=()=>{gl=null;clearTimeout(hold);for(const k in T.F)T.F[k].stop();ro.disconnect();cancelAnimationFrame(raf);window.removeEventListener('keydown',kd);window.removeEventListener('keyup',ku);window.removeEventListener('blur',ub)};
  T.load=(pg,strokes,hist,other)=>{T.cancel();gl=null;T.phEdit=false;T.stEdit=false;T.phTmp=null;T.pasteAt=null;T.anim=false;for(const k in T.F)T.F[k].clear();T.pg=pg;T.strokes=strokes;T.other=other||new Map();T.hist=hist||{u:[],r:[]};T.sel=null;ask(3);o.onChange?.()};
  T.cancel=()=>{if(wp){wp=null;ask(3)}if(T.lv){T.lv=false;o.onLive?.(null)}cur=null;lasso=null;work=null;soft=false;softQ=null;clearTimeout(softT);drag=null;mode='';pid=null;last=null;ps=null;tapP=null;T.phTmp=null;clearTimeout(hold)};
  T.remote=(id,v)=>{const c=T.strokes.get(id);if(v==null){if(!c)return;T.strokes.delete(id);T.sel?.delete(id)}else{if(c?.v===v)return;const s=Ink.dec(v);if(!s)return;const nw=!c;T.strokes.set(id,s);nw&&flow('s').fin(id,s,T.anim)}ask(3)};
  /* 상대방(학생↔선생님) 획: 내 지우개와 올가미에는 걸리지 않음 */
  T.otherSet=(id,v)=>{if(v==null)T.other.delete(id);else{const c=T.other.get(id);if(c?.v===v)return;const s=Ink.dec(v);if(!s)return;T.other.set(id,s);if(!c){let hit=false;for(const k in T.F)if(T.F[k].has(id)){T.F[k].fin(id,s);hit=true}hit||flow('o').fin(id,s,T.anim)}}ask(3)};
  T.otherLive=(v,k='o')=>flow(k).set(v&&v.key===T.pg.key&&!T.other.has(v.id)&&!T.strokes.has(v.id)?v:null);
  let lt=0;const emit=()=>{const n=performance.now();if(!o.onLive||!cur||n-lt<Board.liveMs+cur.pts.length/3)return;lt=n;T.lv=true;o.onLive(cur.id+'~'+Ink.enc(cur))};
  function apply(ch,rec=true){const inv={},out={};let n=0;for(const id in ch){if(id==='_photo'){const old=T.pg.phv??null,v=ch[id];if(old===v)continue;n++;inv[id]=old;out[id]=v;T.phTmp=null;T.pg.phv=v;T.pg.pver=ver(v)||null;T.pg.photo=v?T.pg.pics?.get(ver(v))||T.pg.photo:null;if(!v)T.phEdit=false;continue}if(id==='_mc'||id==='_pg'){const old=Ink.raw(T.pg,id),v=ch[id]??null;if(old===v)continue;n++;inv[id]=old;out[id]=v;Ink.meta(T.pg,id,v);if(id==='_pg'){T.sel=null;clamp()}continue}const old=T.strokes.get(id)?.v??null;if(old===ch[id])continue;n++;inv[id]=old;out[id]=ch[id];if(ch[id]==null)T.strokes.delete(id);else T.strokes.set(id,Ink.dec(ch[id]))}
    if(!n)return;if(rec&&!o.ext){T.hist.u.push(inv);T.hist.u.length>200&&T.hist.u.shift();T.hist.r=[]}ask(3);o.onCommit?.(out,inv);o.onChange?.();return inv}
  T.commit=ch=>apply(ch);
  T.undo=()=>{if(o.ext)return o.ext.undo();if(T.locked)return;T.editPhoto(false);T.pasteAt=null;const c=T.hist.u.pop();if(!c)return;T.sel=null;const i=apply(c,false);i&&T.hist.r.push(i);o.onChange?.();ask(3)};
  T.redo=()=>{if(o.ext)return o.ext.redo();if(T.locked)return;T.editPhoto(false);T.pasteAt=null;const c=T.hist.r.pop();if(!c)return;T.sel=null;const i=apply(c,false);i&&T.hist.u.push(i);o.onChange?.();ask(3)};
  /* 종이 이어 붙이기·떼기. 해설에 겹쳐 쓴 내 필기는 해설을 따라 함께 옮김 */
  T.addPage=()=>{const n=T.pg.ex||0;if(T.locked||n>=Ink.MAXP)return false;T.editPhoto(false);const y=Ink.base(T.pg),ch={_pg:'N|'+(n+1)};if(T.pg.sol)for(const [i,s] of T.strokes)if(s.bb[1]>=y)ch[i]=mod(s,s=>({pts:s.pts.map(p=>[p[0],p[1]+PAGE.h,p[2]])}));apply(ch);T.goto(y);return true};
  T.lastPage=()=>{const n=T.pg.ex||0,a=PAGE.h*n,b=a+PAGE.h,on=M=>[...M.values()].filter(s=>(s.bb[1]+s.bb[3])/2>=a&&(s.bb[1]+s.bb[3])/2<b).length;return {n,ink:on(T.strokes),mark:on(T.other)}};
  T.dropPage=()=>{const n=T.pg.ex||0;if(T.locked||!n)return;T.editPhoto(false);const a=PAGE.h*n,b=a+PAGE.h,ch={_pg:n>1?'N|'+(n-1):null};for(const [i,s] of T.strokes){const m=(s.bb[1]+s.bb[3])/2;if(m>=b)ch[i]=mod(s,s=>({pts:s.pts.map(p=>[p[0],p[1]-PAGE.h,p[2]])}));else if(m>=a)ch[i]=null}const q=phBox();if(q&&q[1]+q[3]>a)ch._photo='P|'+ver(T.pg.phv);apply(ch)};
  /* 전체 또는 k쪽만 지움. 해설 위에 쓴 것은 마지막 쪽으로 침 */
  T.curPage=()=>Math.max(0,Math.min(T.pg.ex||0,Math.floor((H/2-T.y)/T.s/PAGE.h)));T.marker=!!o.stampEdit;
  T.clear=k=>{const c={},n=T.pg.ex||0;for(const [id,s] of T.strokes){const m=(s.bb[1]+s.bb[3])/2;if(k==null||((k===0||m>=k*PAGE.h)&&(k===n||m<(k+1)*PAGE.h)))c[id]=null}if(!Object.keys(c).length)return false;T.sel=null;apply(c);return true};
  T.desel=()=>{T.sel=null;T.stEdit=false;T.pasteAt=null;T.editPhoto(false);ask(2);o.onChange?.()};
  T.copy=()=>{if(!T.sel?.size)return;Board.clip=Ink.sorted(T.strokes).filter(([i])=>T.sel.has(i)).map(([,s])=>s.v);Board.clipPg=T.pg.key;Board.clipN=0;o.onChange?.()};
  T.del=()=>{if(!T.sel?.size)return;const c={};for(const i of T.sel)c[i]=null;T.sel=null;apply(c)};
  T.cut=()=>{const q=T.selBox();if(!q)return;T.copy();T.del();T.pasteAt=[(q[0]+q[2])/2,(q[1]+q[3])/2];ask(2);o.onChange?.()};
  T.pasteScreen=()=>T.pasteAt&&Board.clip?.length?{x:T.pasteAt[0]*T.s+T.x,y:T.pasteAt[1]*T.s+T.y,b:T.pasteAt[1]*T.s+T.y}:null;
  const mod=(s,f)=>Ink.enc({...s,...f(s)});
  T.recolor=c=>{const ch={};for(const i of T.sel||[]){const s=T.strokes.get(i);s&&(ch[i]=mod(s,()=>({c})))}apply(ch)};
  T.paste=()=>{if(!Board.clip?.length||(T.locked&&!o.stampEdit))return;let cx=(W/2-T.x)/T.s,cy=(H/2-T.y)/T.s;const sb=T.selBox();if(!T.pasteAt&&o.stampEdit&&hv)T.pasteAt=[(hv[0]-T.x)/T.s,(hv[1]-T.y)/T.s];if(T.pasteAt)[cx,cy]=T.pasteAt;else if(sb){cx=(sb[0]+sb[2])/2+26;cy=(sb[1]+sb[3])/2+26}else{const n=Board.clipN++*18;cx+=n;cy+=n}T.pasteAt=null;T.editPhoto(false);
    const ch=Ink.place(Board.clip,cx,cy,PH()),ids=Object.keys(ch);apply(ch);if(hands())T.editStamp(ids);else{T.stEdit=false;T.sel=new Set(ids)}ask(2);o.onChange?.()};
  function eraseSeg(p,q){const r=er();let ch=false;for(const [id,s] of [...work]){if(s.t==='I'||soft&&s.t==='S')continue;const m=r+s.s/2;if(s.bb[0]-m>Math.max(p[0],q[0])||s.bb[2]+m<Math.min(p[0],q[0])||s.bb[1]-m>Math.max(p[1],q[1])||s.bb[3]+m<Math.min(p[1],q[1]))continue;
      const D=[];s.pts.forEach((u,i)=>{if(i){const w=s.pts[i-1],n=Math.ceil(Math.hypot(u[0]-w[0],u[1]-w[1])/3);for(let k=1;k<n;k++)D.push([w[0]+(u[0]-w[0])*k/n,w[1]+(u[1]-w[1])*k/n,w[2]])}D.push(u)});
      const hit=D.map(u=>segD(u[0],u[1],p[0],p[1],q[0],q[1])<m);if(!hit.includes(true))continue;ch=true;work.delete(id);
      if(T.tool.em==='part'){let g=[],k=0;const fl=()=>{if(g.length>1)work.set(id.length>30?Ink.id():id+(k++).toString(36),Ink.dec(Ink.enc({t:s.t,c:s.c,s:s.s,pts:g})));g=[]};D.forEach((u,i)=>hit[i]?fl():g.push(u));fl()}}
    if(ch)ask(1)}
  /* 커서: 고른 것 위에서는 손, 모서리에서는 크기 화살표, 지우개는 지워지는 크기의 동그라미, 나머지는 십자 */
  let hv=null,cs='';
  const curAt=p=>{if(mode==='pan'||mode==='move'||(mode==='photo'&&ps?.i<0))return 'grabbing';const dia=(x,y,m)=>(p[0]<x)===(p[1]<y)?'nwse-resize':'nesw-resize';if(T.phEdit){const q=phBox();if(q&&corners(q).some(c=>Math.hypot(c[0]-p[0],c[1]-p[1])*T.s<26))return dia(q[0]+q[2]/2,q[1]+q[3]/2);if(inBox(p,q))return 'grab'}
    const t=T.tool.t,q=T.selBox();if(q&&(T.stEdit||(t==='lasso'&&!T.locked))){if(mode==='size'||stCor(p))return dia((q[0]+q[2])/2,(q[1]+q[3])/2);if(p[0]>q[0]&&p[0]<q[2]&&p[1]>q[1]&&p[1]<q[3])return 'grab';if(T.stEdit)return 'crosshair'}
    if(o.tapping?.())return '';if(space)return 'grab';if(o.picks&&!T.locked&&Ink.pickAt(T.pg,p))return 'pointer';if(T.locked||o.readonly)return hitS(p)||(o.stampEdit&&Ink.inkAt(T.strokes,p,14/T.s+4))?'pointer':'';return t==='hand'?'grab':t==='eraser'?ring(er()*T.s):'crosshair'};
  const setCur=()=>{const c=hv?curAt([(hv[0]-T.x)/T.s,(hv[1]-T.y)/T.s]):'';if(c!==cs){cs=c;B.style.cursor=c}};
  B.addEventListener('pointermove',e=>{if(e.pointerType==='pen')penAt=performance.now();if(e.pointerType==='touch')return;const r=pid===null?el.getBoundingClientRect():rect;hv=[e.clientX-r.left,e.clientY-r.top];setCur()});B.addEventListener('pointerleave',()=>{if(pid===null)hv=null});
  const pos=e=>[(e.clientX-rect.left-T.x)/T.s,(e.clientY-rect.top-T.y)/T.s,e.pointerType==='pen'?e.pressure:-1];
  /* 필압: 닿는 순간의 값은 기기마다 튀므로 버리고, 처음 몇 점은 같은 굵기로 맞춘 뒤 부드럽게 따라감 */
  const pmap=q=>Math.max(.06,Math.min(1,.5+(q-.3)*1.4*(T.tool.pr??50)/100));
  const add=p=>{const l=cur.pts.at(-1),k=1-.8*(T.tool.sm??0)/100;cur.end=p;const x=l[0]+(p[0]-l[0])*k,y=l[1]+(p[1]-l[1])*k;let w=.5;
    if(p[2]>=0){const q=p[2]>0?p[2]:cur.q??.3;cur.n=(cur.n||0)+1;const early=cur.n<=6||performance.now()-cur.t0<50;cur.q=early||cur.q==null?q:cur.q+(q-cur.q)*.25;w=Math.round(pmap(cur.q)*89)/89;if(early)for(const a of cur.pts)a[2]=w}
    if(Math.hypot(x-l[0],y-l[1])*T.s>=1.1)cur.pts.push(Ink.snap(lim([x,y,w])))};
  const lim=p=>[Math.max(0,Math.min(PAGE.w,p[0])),Math.max(0,Math.min(PH(),p[1])),p[2]];
  const finger=()=>T.tool.finger==='on'||(T.tool.finger==='auto'&&!penSeen);
  B.addEventListener('pointerdown',e=>{e.preventDefault();rect=el.getBoundingClientRect();
    /* 앞선 터치가 끝난 신호를 못 받았으면 남은 흔적을 지움 */
    if(e.pointerId===pid||(e.pointerType==='touch'&&e.isPrimary&&pid!==null&&!wasPen))T.cancel();if(e.pointerType==='touch'&&e.isPrimary){touches.clear();pinch=null}const shut=o.onTouch?.();
    if(e.pointerType==='pen'){/* 손바닥이 먼저 닿아 있었으면 그 동작은 없던 일로 하고 펜을 따름 */if(pid!==null&&!wasPen){T.cancel();ask(3)}penAt=performance.now();penSeen=true;wasPen=1;touches.clear();pinch=null}
    if(e.pointerType==='touch'){if(pid!==null&&wasPen)return;touches.set(e.pointerId,[e.clientX,e.clientY]);B.setPointerCapture(e.pointerId);
      if(touches.size===2){T.cancel();ask(3);const [p,q]=[...touches.values()];pinch={d:Math.hypot(p[0]-q[0],p[1]-q[1])||1,s:T.s,z:false,c:[(p[0]+q[0])/2,(p[1]+q[1])/2]};return}
      if(touches.size>2)return}
    if(pid!==null)return;gl=null;B.setPointerCapture(e.pointerId);pid=e.pointerId;wasPen=e.pointerType==='pen';const p=pos(e);let t=T.tool.t;clearTimeout(hold);
    if(wiping()&&e.button===0){T.editStamp(null);T.pasteAt=null;mode='wipe';wp={S:new Set(Ink.wipe(T.strokes,p,p,Ink.WR/T.s)),p,x:e.clientX,y:e.clientY,mv:false};ask(3);return}
    if(o.stampEdit&&e.button===0){const on=T.stEdit&&T.selBox(),grabS=()=>{mode='move';drag={sx:p[0],sy:p[1],dx:0,dy:0};ask(3)},k=Ink.holdAt(T.strokes,p,14/T.s+4,hands());
      if(on){if(stCor(p)){const s=stW();mode='size';drag={dx:0,dy:0,w:s.w,w0:s.w,d0:Math.hypot(p[0]-s.x,p[1]-s.y)||1};ask(3);return}if(p[0]>on[0]&&p[0]<on[2]&&p[1]>on[1]&&p[1]<on[3])return grabS();T.editStamp(null);if(k){T.editStamp(k);return grabS()}mode='pan';last=[e.clientX,e.clientY];return}
      if(hands()&&T.pasteAt){T.pasteAt=null;ask(2);o.onChange?.();mode='pan';last=[e.clientX,e.clientY];return}
      const paste=!k&&hands()&&Board.clip?.length&&p[0]>0&&p[0]<PAGE.w&&p[1]>0&&p[1]<PH();
      if(k||paste){const id=pid;holdAt=[e.clientX,e.clientY];hold=setTimeout(()=>{if(pid!==id||touches.size>1)return;T.cancel();navigator.vibrate?.(15);if(paste){T.pasteAt=[p[0],p[1]];ask(2);o.onChange?.();return}pid=id;if(T.editStamp(k))grabS()},paste?600:450)}}
    if(o.tapping?.()){mode='pan';last=[e.clientX,e.clientY];tapP=[p,e.clientX,e.clientY];return}
    if(o.picks&&!T.locked&&e.button===0&&!T.phEdit){const k=Ink.pickAt(T.pg,p);if(k){mode='pick';pk=[k,e.clientX,e.clientY];return}}
    if(T.phEdit){const q=phBox();if(corners(q).some(c=>Math.hypot(c[0]-p[0],c[1]-p[1])*T.s<26)||inBox(p,q)){grab(p);ask(2);return}T.editPhoto(false);mode='';return}
    if(T.pasteAt){T.pasteAt=null;ask(2);o.onChange?.()}
    if(!wasPen&&!o.readonly&&!T.locked&&e.button===0&&inBox(p,phBox())){const X=e.clientX,Y=e.clientY,id=pid;holdAt=[X,Y];hold=setTimeout(()=>{if(pid!==id||touches.size>1)return;T.cancel();pid=id;T.editPhoto(true);grab(p,true);navigator.vibrate?.(15)},480)}if(e.pointerType==='pen'&&(e.buttons&32))t='eraser';
    if(e.pointerType==='touch'&&!finger()&&T.tool.fe==='on'&&!o.readonly&&!T.locked&&t!=='hand'&&!space&&p[0]>=0&&p[1]>=0&&p[0]<=PAGE.w&&p[1]<=PH()){
      /* 손바닥(넓게 닿음)이나 펜을 막 뗀 직후의 접촉은 무시 */if(Math.max(e.width||0,e.height||0)>56||performance.now()-penAt<250){pid=null;clearTimeout(hold);return}
      if(!penSeen&&!inBox(p,phBox()))o.onFinger?.();mode='erase';soft=true;work=new Map(T.strokes);T.sel=null;softQ=[p];softT=setTimeout(softGo,80);return}
    if(o.readonly||T.locked||t==='hand'||space||e.button===1||e.button===2||(e.pointerType==='touch'&&!finger())){if(e.pointerType==='touch'&&!penSeen&&!o.readonly&&!T.locked&&t!=='hand'&&!inBox(p,phBox()))o.onFinger?.();mode='pan';last=[e.clientX,e.clientY];return}
    if(t==='eraser'){mode='erase';work=new Map(T.strokes);last=p;T.sel=null;eraseSeg(p,p);ask(2);return}
    if(t==='lasso'){const q=T.selBox();if(q&&p[0]>q[0]&&p[0]<q[2]&&p[1]>q[1]&&p[1]<q[3]){mode='move';drag={sx:p[0],sy:p[1],dx:0,dy:0};ask(3);return}T.sel=null;mode='lasso';lasso=[p];o.onChange?.();ask(2);return}
    if(p[0]<0||p[1]<0||p[0]>PAGE.w||p[1]>PH()){mode='pan';last=[e.clientX,e.clientY];return}
    T.sel=null;mode='draw';lt=performance.now()-60;cur={id:Ink.id(),t0:performance.now(),shut,t:t==='hi'?'h'+(T.tool.ho||32):'p',c:T.tool.c,s:t==='hi'?T.tool.hs:T.tool.s,pts:[Ink.snap([p[0],p[1],.5])]};ask(2)});
  B.addEventListener('pointermove',e=>{if(touches.has(e.pointerId)){touches.set(e.pointerId,[e.clientX,e.clientY]);
      if(pinch&&touches.size>=2){const [p,q]=[...touches.values()],c=[(p[0]+q[0])/2,(p[1]+q[1])/2];T.x+=c[0]-pinch.c[0];T.y+=c[1]-pinch.c[1];pinch.c=c;o.onUser?.();/* 나란히 끄는 동안에는 배율이 흔들리지 않게, 7% 넘게 벌리거나 오므릴 때부터 확대 */const d=Math.hypot(p[0]-q[0],p[1]-q[1])||1;if(!pinch.z){if(Math.abs(d/pinch.d-1)<.07){clamp();ask(3);return}pinch.z=true;pinch.d=d}T.zoomAt(pinch.s*d/pinch.d,c[0]-rect.left,c[1]-rect.top);return}}
    if(e.pointerId!==pid)return;e.preventDefault();if(holdAt&&Math.hypot(e.clientX-holdAt[0],e.clientY-holdAt[1])>8){clearTimeout(hold);holdAt=null}
    if(mode==='wipe'){const q=pos(e);if(Math.hypot(e.clientX-wp.x,e.clientY-wp.y)>5)wp.mv=true;if(wp.mv){const n=wp.S.size;Ink.wipe(T.strokes,wp.p,q,Ink.WR/T.s).forEach(i=>wp.S.add(i));wp.p=q;if(wp.S.size>n)ask(3)}return}
    if(mode==='pick'){if(e.pointerType!=='pen'&&Math.hypot(e.clientX-pk[1],e.clientY-pk[2])>12){mode='pan';last=[e.clientX,e.clientY]}return}
    if(mode==='photo'){const p=pos(e),{q,i}=ps,dx=p[0]-ps.p[0],dy=p[1]-ps.p[1];if(Math.hypot(dx,dy)*T.s<4&&!T.phTmp)return;if(i<0)place(q[0]+dx,q[1]+dy,q[2]);else{const L=i%2===0,U=i<2,r=q[3]/q[2],fx=L?q[0]+q[2]:q[0],fy=U?q[1]+q[3]:q[1],w=Math.max(90,Math.min(L?fx:PAGE.w-fx,(U?fy:PH()-fy)/r,Math.max(q[2]+(L?-dx:dx),(q[3]+(U?-dy:dy))/r)));place(L?fx-w:fx,U?fy-w*r:fy,w)}return}
    if(mode==='pan'){T.x+=e.clientX-last[0];T.y+=e.clientY-last[1];last=[e.clientX,e.clientY];clamp();ask(3);o.onUser?.();return}
    const ev=e.getCoalescedEvents?.()||[];for(const k of ev.length?ev:[e]){const p=pos(k);
      if(mode==='draw'){add(p);if(cur.pts.length>2500)return up(e)}
      else if(mode==='erase'){if(softQ)softQ.push(p);else{eraseSeg(last,p);last=p}}
      else if(mode==='lasso')lasso.push(p);
      else if(mode==='size'){const s=stW();if(s)drag.w=Math.round(Math.max(60,Math.min(Ink.maxW(s),drag.w0*Math.hypot(p[0]-s.x,p[1]-s.y)/drag.d0)))}
      else if(mode==='move'){drag.dx=p[0]-drag.sx;drag.dy=p[1]-drag.sy}}
    if(mode==='draw')emit();ask(2)});
  function up(e){touches.delete(e.pointerId);if(e.pointerId===pid||touches.size)clearTimeout(hold);if(pinch){const L=[...touches];if(L.length>1){const [[,p],[,q]]=L;pinch={d:Math.hypot(p[0]-q[0],p[1]-q[1])||1,s:T.s,z:pinch.z,c:[(p[0]+q[0])/2,(p[1]+q[1])/2]}}else{pinch=null;pid=null;
      /* 두 손가락으로 움직이다 하나를 떼면, 남은 손가락으로 이어서 움직임 (지우개로 바뀌지 않음) */
      if(L.length){pid=L[0][0];wasPen=0;mode='pan';last=[...L[0][1]]}}return}if(e.pointerId!==pid)return;if(softQ&&e.type==='pointerup')softGo();pid=null;const m=mode,sf=soft;mode='';soft=false;if(m==='wipe'){const w=wp;wp=null;if(!w.mv&&!w.S.size&&e.type==='pointerup'){const i=Ink.stampAt(T.strokes,w.p);if(i)w.S.add(i);else o.onMiss?.()}if(w.S.size&&e.type==='pointerup')apply(Object.fromEntries([...w.S].map(i=>[i,null])));ask(3);return}if(tapP){const q=tapP;tapP=null;if(e.type==='pointerup'&&Math.hypot(e.clientX-q[1],e.clientY-q[2])<8&&q[0][0]>=0&&q[0][0]<=PAGE.w&&q[0][1]>=0&&q[0][1]<=PH())o.onTap(q[0]);ask(3);return}if(m==='pick'){if(e.type==='pointerup'&&Math.hypot(e.clientX-pk[1],e.clientY-pk[2])<22)apply({_mc:T.pg.pick===pk[0]?null:'M|'+pk[0]});return}if(m==='photo'){ps=null;const v=T.phTmp;if(v)apply({_photo:v});ask(3);o.onChange?.();return}
    if(e.type==='pointercancel'&&(m!=='erase'||sf)){T.cancel();ask(3);return}
    if(m==='draw'){const s=cur;cur=null;s.pts=tail(s);if(s.pts.length===1&&s.shut){ask(3);return}if(s.pts.length===1)s.pts.push([s.pts[0][0]+.5,s.pts[0][1],s.pts[0][2]]);apply({[s.id]:Ink.enc(s)})}
    else if(m==='erase'){const ch={};for(const id of T.strokes.keys())if(!work.has(id))ch[id]=null;for(const [id,s] of work)if(!T.strokes.has(id))ch[id]=s.v;work=null;last=null;apply(ch)}
    else if(m==='lasso'){const P=lasso;lasso=null;const S=new Set();if(P.length>4)for(const [id,s] of T.strokes){const n=s.pts.filter(p=>inPoly(p[0],p[1],P)).length;if(n>s.pts.length*.5)S.add(id)}T.sel=S.size?S:null;if(!T.sel&&Board.clip?.length&&P.every(p=>Math.hypot(p[0]-P[0][0],p[1]-P[0][1])*T.s<8))T.pasteAt=[P[0][0],P[0][1]];o.onChange?.()}
    else if(m==='size'){const w=drag.w,s=stW();drag=null;if(s&&w!==s.w)apply({[[...T.sel][0]]:mod(s,()=>({w}))});o.onChange?.()}
    else if(m==='move'){const {dx,dy}=drag;drag=null;if(Math.hypot(dx,dy)>1){const ch={};for(const i of T.sel){const s=T.strokes.get(i);s&&(ch[i]=mod(s,s=>({pts:s.pts.map(p=>[p[0]+dx,p[1]+dy,p[2]])})))}apply(ch)}o.onChange?.()}
    ask(3)}
  B.addEventListener('pointerup',up);B.addEventListener('pointercancel',up);
  B.addEventListener('contextmenu',e=>e.preventDefault());
  for(const n of ['touchstart','touchmove'])el.addEventListener(n,e=>e.target===B&&e.preventDefault(),{passive:false});
  el.addEventListener('wheel',e=>{e.preventDefault();gl=null;o.onUser?.();const r=el.getBoundingClientRect();if(e.ctrlKey||e.metaKey)T.zoomAt(T.s*Math.exp(-e.deltaY*.0022),e.clientX-r.left,e.clientY-r.top);else{T.x-=e.shiftKey?e.deltaY:e.deltaX;T.y-=e.shiftKey?0:e.deltaY;clamp();ask(3)}},{passive:false});
  const typing=e=>/INPUT|TEXTAREA|SELECT/.test(e.target.tagName);
  const kd=e=>{if(typing(e)||!el.offsetParent||(o.active&&!o.active()))return;const c=e.ctrlKey||e.metaKey,k=keyOf(e);
    if(e.key===' '&&e.target===document.body){space=true;e.preventDefault()}if(T.stEdit&&(k==='delete'||k==='backspace')){e.preventDefault();return T.dropStamp()}if(o.readonly||(T.locked&&!o.stampEdit))return;
    if(c&&(k==='z'||k==='y')){if(o.ext)return;e.preventDefault();k==='y'||e.shiftKey?T.redo():T.undo()}
    else if(c&&k==='c'&&T.sel){e.preventDefault();T.copy()}else if(c&&k==='x'&&T.sel){e.preventDefault();T.cut();if(T.locked)T.editStamp(null)}else if(c&&k==='v'){e.preventDefault();T.paste()}
    else if(T.locked)return;
    else if((k==='delete'||k==='backspace')&&T.phEdit){e.preventDefault();T.dropPhoto()}else if(k==='escape'&&T.phEdit)T.editPhoto(false);
    else if((k==='delete'||k==='backspace')&&T.sel){e.preventDefault();T.del()}
    else if(!c){const t={p:'pen',h:'hi',e:'eraser',l:'lasso',m:'hand'}[k];t&&o.onKey?.(t)}};
  const ku=e=>{if(e.key===' ')space=false},ub=()=>space=false;
  window.addEventListener('keydown',kd);window.addEventListener('keyup',ku);window.addEventListener('blur',ub);
}
/* 한글 자판 상태에서도 단축키가 먹도록 글자 자리로 판단 */
const keyOf=e=>/^Key[A-Z]$/.test(e.code||'')?e.code[3].toLowerCase():e.key.toLowerCase();
/* 긋는 중인 획: '문제~획id~내용' */
const liveDec=v=>{if(!v)return null;const [key,id,...r]=v.split('~'),s=Ink.dec(r.join('~'));return s?Object.assign(s,{key,id}):null};
