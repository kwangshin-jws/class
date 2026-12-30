/* 자동 인식: 문제집 한 페이지를 여백으로 나눠 문제별 이미지로 만듭니다 */
const Auto={
  pref:Object.assign({on:false,gap:9,gut:4,cols:'auto',num:true},store0('auto')),
  save(){try{localStorage.setItem('pg:auto',JSON.stringify(Auto.pref))}catch{}},
  /* 낮은 해상도 페이지에서 문제 상자 찾기. 좌표는 0~1 */
  detect(pg,o){const {width:w,height:H}=pg.low,mm=pg.mm,d=pg.low.getContext('2d',{willReadFrequently:true}).getImageData(0,0,w,H).data,K=new Uint8Array(w*H);
    for(let i=0;i<w*H;i++)K[i]=d[i*4]+d[i*4+1]+d[i*4+2]<620?1:0;
    /* 단 가운데 세로줄은 여백으로 취급 */
    const kill=[];for(let x=6;x<w-6;x++){let s=-1,g=0;for(let y=0;y<=H;y++){const v=y<H&&(K[y*w+x]||K[y*w+x-1]||K[y*w+x+1]);if(v){if(s<0)s=y;g=0}else if(s>=0&&(++g>3||y===H)){if(y-g-s>H*.35)kill.push([x,s,y]);s=-1;g=0}}}
    for(const [x,a,b] of kill)for(let y=a;y<b;y++)for(let i=-2;i<=2;i++)if(!K[y*w+x-6]&&!K[y*w+x+6])K[y*w+x+i]=0;
    const rowInk=(a,b)=>{const r=new Uint16Array(H);for(let y=0;y<H;y++){let n=0;for(let x=a;x<b;x++)n+=K[y*w+x];r[y]=n}return r};
    const tight=(a,b,t,e)=>{let x0=b,x1=a,y0=e,y1=t;for(let y=t;y<e;y++)for(let x=a;x<b;x++)if(K[y*w+x]){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}return x1<x0?null:[x0,y0,x1+1,y1+1]};
    const all=rowInk(0,w),inkRows=all.reduce((a,v)=>a+(v>1),0);if(!inkRows)return [];
    /* 두 단 사이의 빈 세로 띠 찾기 */
    let split=null;const g=Math.max(3,Math.round(o.gut*mm));if(o.cols!=='1'){const lo=Math.round(w*(o.cols==='2'?.35:.38)),hi=Math.round(w*(o.cols==='2'?.65:.62)),C=new Uint16Array(w);const run=[];
      for(let y=0;y<H;y++){let last=lo-1;for(let x=lo;x<hi;x++)if(K[y*w+x]){for(let k=Math.max(lo,x-g+1);k<=x;k++)if(k>last){C[k]++;last=k}}}
      let best=1e9;for(let k=lo;k+g<=hi;k++)best=Math.min(best,C[k]);let a=-1,m=null;for(let k=lo;k+g<=hi+1;k++){const ok=k+g<=hi&&C[k]<=best;if(ok&&a<0)a=k;if(!ok&&a>=0){if(!m||k-a>m[1]-m[0])m=[a,k];a=-1}}
      if(m){const x=Math.round((m[0]+m[1]-1+g)/2),half=(a,b)=>rowInk(a,b).reduce((s,v)=>s+(v>1),0);if(o.cols==='2'||(best<inkRows*.12&&half(0,x)>H*.04&&half(x,w)>H*.04))split=x}}
    const out=[],G=Math.max(2,o.gap*mm),blocks=(a,b,t,e,col,sec)=>{const r=rowInk(a,b);let s=-1,l=-1;const end=()=>{if(s>=0){const q=tight(a,b,s,l+1);q&&out.push({q,col,sec})}};for(let y=t;y<e;y++)if(r[y]>0){if(s<0)s=y;else if(y-l>G){end();s=y}l=y}end()};
    if(split==null)blocks(0,w,0,H,0,0);
    else{const c=rowInk(split-(g>>1),split+(g>>1)+1),B=[];for(let y=0;y<H;y++)if(c[y]){const p=B.at(-1);if(p&&y-p[1]<3*mm)p[1]=y+1;else B.push([y,y+1])}
      let t=0,sec=0;for(const [a,b] of [...B,[H,H]]){blocks(0,split,t,a,0,sec);blocks(split,w,t,a,1,sec);sec++;if(b>a){const q=tight(0,w,a,b);q&&out.push({q,col:0,sec:sec++,band:1})}t=b}}
    /* 머리말·꼬리말·제목 줄은 빼 두기 */
    for(const b of out){const [x0,y0,x1,y1]=b.q,h=(y1-y0)/mm;b.on=!(h<2.5||(b.band&&h<14)||(h<9&&(y0<H*.09||y1>H*.93)))}
    /* 문제 번호로 시작하지 않는 덩어리는 바로 위 문제에 붙이기 */
    if(o.num&&pg.texts?.length){const re=/^\s*(?:\[?(?:문제|예제|유제|유형|필수|대표)\]?\s*)?\d{1,3}\s*(?:[.．)번\]]|\s|$)/;for(const b of out){const [x0,y0,x1]=b.q,T=pg.texts.filter(t=>t.x>=x0-2*mm&&t.x<x1&&t.y>=y0-mm&&t.y<=y0+14*mm&&t.s.trim());const top=T.length?Math.min(...T.map(t=>t.y)):0;const L=T.filter(t=>t.y<top+3*mm).sort((a,b)=>a.x-b.x);b.n=re.test(L.map(t=>t.s).join('').trim())&&L[0].x<x0+9*mm}
      const on=out.filter(b=>b.on);if(on.filter(b=>b.n).length>=2){let p=null;for(const b of on){if(b.n)p=b;else if(p&&p.col===b.col&&p.sec===b.sec){p.q=[Math.min(p.q[0],b.q[0]),p.q[1],Math.max(p.q[2],b.q[2]),b.q[3]];b.del=1}else p=null}}}
    const pad=1.5*mm,side=(q,g)=>{const e=g<0?q[0]:q[2]-1;let v=g<0?q[0]-pad:q[2]+pad;for(let i=2;i<=pad+1;i++){const x=Math.round(e+g*i);if(x<0||x>=w)break;let n=0;for(let y=q[1];y<q[3];y++){const k=(y*w+x)*4;if(d[k]+d[k+1]+d[k+2]<752)n++}if(n>(q[3]-q[1])*.6){v=g<0?x+2:x-1;break}}return v};return out.filter(b=>!b.del&&(b.on||(b.q[3]-b.q[1])>2*mm)).map(b=>({b:[Math.max(0,side(b.q,-1)/w),Math.max(0,(b.q[1]-pad)/H),Math.min(1,side(b.q,1)/w),Math.min(1,(b.q[3]+pad)/H)],on:b.on}))},
  async open(f){const mk=(w,h)=>{const c=Files.canvas(w,h),x=c.getContext('2d',{willReadFrequently:true});x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);return [c,x]};
    if(f.canvas||/^image\//.test(f.type||'')){let im=f.canvas;if(!im){const u=URL.createObjectURL(f);try{im=await loadImg(u)}catch{throw Error('이 이미지 형식은 열 수 없어요. JPG나 PNG로 바꿔 주세요')}finally{URL.revokeObjectURL(u)}}
      const k=1000/im.width,[low,x]=mk(1000,im.height*k);x.drawImage(im,0,0,low.width,low.height);return {close(){},pages:[{low,mm:1000/210,texts:f.canvas?.texts,crop:async b=>{const sw=(b[2]-b[0])*im.width,sh=(b[3]-b[1])*im.height,s=Math.min(1200/sw,2800/sh,2),[c,y]=mk(sw*s,sh*s);y.drawImage(im,b[0]*im.width,b[1]*im.height,sw,sh,0,0,c.width,c.height);return Files.out(c)}}]}}
    if(!/\.pdf$/i.test(f.name)&&f.type!=='application/pdf')throw Error('PDF나 이미지 파일만 올릴 수 있어요');
    const {task,doc}=await Files.doc(f),pages=[];for(let n=1;n<=Math.min(doc.numPages,40);n++){const p=await doc.getPage(n),v0=p.getViewport({scale:1}),s0=1000/v0.width,draw=async(s,ox,oy,w,h)=>{const [c,x]=mk(w,h);await p.render({canvas:c,canvasContext:x,viewport:p.getViewport({scale:s,offsetX:ox,offsetY:oy})}).promise;return c};
      const v=p.getViewport({scale:s0});let texts=[];try{texts=(await p.getTextContent()).items.filter(t=>t.str).map(t=>{const [x,y]=v.convertToViewportPoint(t.transform[4],t.transform[5]);return {x,y,s:t.str}})}catch{}
      pages.push({low:await draw(s0,0,0,1000,v0.height*s0),mm:1000/(v0.width*25.4/72),texts,crop:async b=>{const bw=(b[2]-b[0])*v0.width,bh=(b[3]-b[1])*v0.height,s=Math.min(1200/bw,2800/bh,5);return Files.out(await draw(s,-b[0]*v0.width*s,-b[1]*v0.height*s,bw*s,bh*s))}})}
    return {pages,over:doc.numPages>40,close:()=>task.destroy()}},
  /* 나눈 결과를 보여 주고 고치게 한 뒤, 고른 문제만 돌려줌 */
  async review(root,files,word='문제 넣기'){const src=[],pages=[];for(const f of files){toast(root,f.name+' 읽는 중');try{const s=await Auto.open(f);src.push(s);s.pages.forEach((p,i)=>pages.push(Object.assign(p,{name:f.name.replace(/\.[^.]+$/,''),n:i+1,many:s.pages.length>1})));if(s.over)await dialog(root,f.name,h('p',{},'앞의 40페이지까지만 읽었어요. 나머지는 PDF를 나눠서 올려 주세요.'),[['확인',0,'.g']])}catch(e){console.warn(e);await dialog(root,f.name,h('p',{},e?.name==='PasswordException'?'암호가 걸린 PDF는 열 수 없어요.':/[가-힣]/.test(e?.message)?e.message:'파일을 열지 못했어요.'),[['확인',0,'.g']])}}
    if(!pages.length)return [];const o=Auto.pref,run=p=>p.boxes=Auto.detect(p,o);pages.forEach(run);
    const res=await new Promise(ok=>{let i=0,busy=false;const stage=h('div.stage'),info=h('b'),go=h('button.btn.y',{css:'color:var(--ink)',onclick:async()=>{if(busy||!total())return;busy=true;go.disabled=true;const L=[];try{for(const p of pages){let k=0;for(const x of p.boxes)if(x.on){go.textContent=`${L.length+1} / ${total()} 자르는 중`;L.push({title:`${p.name}${p.many?` ${p.n}쪽`:''} (${++k})`,url:await p.crop(x.b),size:(x.b[2]-x.b[0])*1000/p.mm,unit:'mm'})}}end(L)}catch(e){console.warn(e);busy=false;toast(root,'자르는 중에 문제가 생겼어요. 다시 눌러 주세요');draw()}}}),
        nav=h('div.nav',{},icb('l','이전 페이지',()=>{if(i){i--;draw()}}),info,icb('r','다음 페이지',()=>{if(i<pages.length-1){i++;draw()}}));
      const total=()=>pages.reduce((a,p)=>a+p.boxes.filter(b=>b.on).length,0),end=v=>{ro.disconnect();removeEventListener('keydown',esc,true);w.remove();ok(v)};
      const sl=(l,k,a,b,unit)=>{const n=h('i',{css:'font-style:normal'},o[k]+unit);return h('label',{},h('span',{},l,n),h('input',{type:'range',min:a,max:b,step:.5,value:o[k],oninput:e=>{o[k]=+e.target.value;n.textContent=o[k]+unit;again()}}))};let tm=0;const again=()=>{Auto.save();clearTimeout(tm);tm=setTimeout(()=>{pages.forEach(p=>p.boxes=null);run(pages[i]);pages.forEach(p=>p.boxes||run(p));draw()},60)};
      const seg=h('div.seg'),ds=()=>seg.replaceChildren(...[['auto','자동'],['1','1단'],['2','2단']].map(([v,l])=>h('button'+(o.cols===v?'.on':''),{onclick:()=>{o.cols=v;ds();again()}},l)));ds();
      const w=h('div.auto',{},h('div.top',{},icb('x','취소',()=>busy||end([])),h('h1',{},'자동 인식 확인'),h('span.grow'),nav,go),h('div.bd',{},stage,h('div.side',{},sl('문제 사이 여백','gap',2,50,'mm'),h('p.mut',{css:'font-size:14px'},'이보다 넓은 빈칸이 나오면 다음 문제로 나눠요. 한 문제가 쪼개지면 올리고, 두 문제가 붙으면 내려 주세요.'),seg,sl('좌우 단 사이 여백','gut',1,20,'mm'),sw('문제 번호도 참고',o.num,v=>{o.num=v;again()}),h('p.mut',{css:'font-size:14px'},'상자를 누르면 빼거나 다시 넣어요. 모서리를 끌면 크기가 바뀌고, 빈 곳이나 상자 위를 끌면 새 상자가 생겨요. 여백 값을 바꾸면 직접 고친 상자는 처음부터 다시 나눠요.'))));
      const esc=e=>{if(e.key==='Escape'&&!busy&&!root.querySelector('.ov')){e.stopPropagation();end([])}};addEventListener('keydown',esc,true);
      const draw=()=>{const p=pages[i],W=stage.clientWidth-24,H=stage.clientHeight-24;nav.style.display=pages.length>1?'':'none';info.textContent=`${i+1} / ${pages.length}쪽`;if(!busy){go.textContent=`${total()}${word}`;go.disabled=!total()}if(W<50||H<50)return;const s=Math.min(W/p.low.width,H/p.low.height),v=h('div.pgv',{css:`width:${p.low.width*s}px;height:${p.low.height*s}px;left:${12+(W-p.low.width*s)/2}px;top:${12+(H-p.low.height*s)/2}px`},p.low);
        let n=pages.slice(0,i).reduce((a,q)=>a+q.boxes.filter(b=>b.on).length,0);const pos=(e,b)=>e.style.cssText=`left:${b[0]*100}%;top:${b[1]*100}%;width:${(b[2]-b[0])*100}%;height:${(b[3]-b[1])*100}%`;
        for(const x of p.boxes){const e=h('div.bx'+(x.on?'':'.off'),{},h('b',{},x.on?++n:'제외'),...[[0,1],[2,1],[0,3],[2,3]].map(([a,b])=>{const u=h('u',{css:`left:${a?100:0}%;top:${b===3?100:0}%;cursor:${(a===0)===(b===1)?'nwse':'nesw'}-resize`});u._h=[a,b];return u}));pos(e,x.b);e._x=x;v.append(e)}
        v.onpointerdown=e=>{if(busy)return;e.preventDefault();v.setPointerCapture(e.pointerId);const r=v.getBoundingClientRect(),at=e=>[Math.max(0,Math.min(1,(e.clientX-r.left)/r.width)),Math.max(0,Math.min(1,(e.clientY-r.top)/r.height))],a=at(e),hd=e.target._h,el=e.target.closest('.bx'),x=el?._x;let nb=null,ne=null,mv=false;
          v.onpointermove=e=>{const c=at(e);if(!mv&&Math.hypot((c[0]-a[0])*r.width,(c[1]-a[1])*r.height)<7)return;mv=true;if(hd){x.b[hd[0]]=c[0];x.b[hd[1]]=c[1];pos(el,[Math.min(x.b[0],x.b[2]),Math.min(x.b[1],x.b[3]),Math.max(x.b[0],x.b[2]),Math.max(x.b[1],x.b[3])])}else{nb=[Math.min(a[0],c[0]),Math.min(a[1],c[1]),Math.max(a[0],c[0]),Math.max(a[1],c[1])];if(!ne){ne=h('div.bx');v.append(ne)}pos(ne,nb)}};
          v.onpointerup=v.onpointercancel=e=>{v.onpointermove=v.onpointerup=v.onpointercancel=null;if(!mv){if(x&&e.type==='pointerup')x.on=!x.on}else if(hd){const b=x.b;x.b=[Math.min(b[0],b[2]),Math.min(b[1],b[3]),Math.max(b[0],b[2]),Math.max(b[1],b[3])];if(x.b[2]-x.b[0]<.02||x.b[3]-x.b[1]<.01)p.boxes=p.boxes.filter(q=>q!==x)}
            else if(nb&&nb[2]-nb[0]>.03&&nb[3]-nb[1]>.012){p.boxes=p.boxes.filter(q=>{const cx=(q.b[0]+q.b[2])/2,cy=(q.b[1]+q.b[3])/2;return !(cx>nb[0]&&cx<nb[2]&&cy>nb[1]&&cy<nb[3])});const key=q=>(q.b[2]-q.b[0]<.62&&(q.b[0]+q.b[2])/2>.5?10:0)+q.b[1];const N={b:nb,on:true},k=p.boxes.findIndex(q=>key(q)>key(N));k<0?p.boxes.push(N):p.boxes.splice(k,0,N)}draw()}};
        stage.replaceChildren(v)};
      const ro=new ResizeObserver(draw);root.querySelector(':scope>.toast')?.remove();root.append(w);ro.observe(stage);draw()});
    src.forEach(s=>s.close());return res},
  /* 체험용 문제집 한 페이지 */
  sample(){const c=Files.canvas(1240,1754),x=c.getContext('2d'),F='"Noto Serif KR","AppleMyungjo","Batang","Noto Serif CJK KR",serif';x.fillStyle='#fff';x.fillRect(0,0,1240,1754);x.fillStyle='#17211d';const T=(s,X,Y,z=25)=>{x.font=z+'px '+F;x.fillText(s,X,Y);c.texts.push({x:X*1000/1240,y:Y*1000/1240,s})};c.texts=[];
    T('Ⅱ. 이차방정식과 함수',90,110,32);x.fillRect(90,130,1060,3);x.fillRect(619,170,1.5,1460);T('- 24 -',590,1690,22);
    const Q=(X,Y,n,L,fig)=>{T(n+'.',X,Y,28);L.forEach((l,i)=>T(l,X+44,Y+i*42));let y=Y+L.length*42;if(fig){x.strokeStyle='#17211d';x.lineWidth=2;x.beginPath();x.moveTo(X+70,y+130);x.lineTo(X+400,y+130);x.moveTo(X+220,y+10);x.lineTo(X+220,y+170);x.stroke();x.beginPath();for(let t=-1.3;t<=1.3;t+=.05){const px=X+235+t*100,py=y+140-(t*t)*70;t===-1.3?x.moveTo(px,py):x.lineTo(px,py)}x.stroke();y+=215}T('① 1    ② 2    ③ 3    ④ 4    ⑤ 5',X+44,y+14,23)};
    Q(90,215,1,['이차방정식 x² - 4x + k = 0 이 중근을','가질 때, 실수 k 의 값은?']);Q(90,640,2,['함수 y = x² + 1 의 그래프와 직선','y = 2x 가 만나는 점의 개수는?'],1);Q(90,1240,3,['두 근의 합이 3 이고 곱이 2 인','이차방정식의 큰 근은?']);
    Q(660,215,4,['x² - 6x + 8 = 0 의 두 근의 차는?']);Q(660,640,5,['이차함수 y = (x - 1)² + 3 의','최솟값은?']);Q(660,1160,6,['x² + ax + 4 = 0 이 서로 다른 두 실근을','갖도록 하는 자연수 a 의 최솟값은?']);return c}
};
function store0(k){try{return JSON.parse(localStorage.getItem('pg:'+k))||{}}catch{return {}}}
