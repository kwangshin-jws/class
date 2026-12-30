/* 저장소: Firebase 실시간 DB와 체험용 메모리 DB를 같은 방식으로 다룹니다 */
const TS={'.sv':'timestamp'};
class MemDB{
  constructor(){this.t={};this.L=new Set()}
  user(uid){const d=this;return {uid,now:()=>Date.now(),get:p=>Promise.resolve(d.at(p)),update:m=>d.update(m),value:(p,f)=>d.listen({p,f}),kids:(p,h)=>d.listen({p,h}),bye:()=>{},conn:f=>{f(true);return()=>{}}}}
  at(p){let n=this.t;for(const k of p.split('/')){if(n==null||typeof n!=='object')return null;n=n[k]}return n??null}
  update(m){for(const p in m){let v=m[p];const fx=v=>v&&typeof v==='object'?(v['.sv']?Date.now():Object.fromEntries(Object.entries(v).filter(e=>e[1]!=null).map(([k,x])=>[k,fx(x)]))):v;v=fx(v);
      const ks=p.split('/'),l=ks.pop();const go=(n,i)=>{const o={...(n&&typeof n==='object'?n:{})};if(i===ks.length){if(v==null)delete o[l];else o[l]=v}else{const c=go(o[ks[i]],i+1);if(c==null)delete o[ks[i]];else o[ks[i]]=c}return Object.keys(o).length?o:null};this.t=go(this.t,0)||{}}
    const ps=Object.keys(m);for(const L of this.L)if(ps.some(p=>p===L.p||p.startsWith(L.p+'/')||L.p.startsWith(p+'/')))this.fire(L);return Promise.resolve()}
  fire(L){if(L.q)return;L.q=1;queueMicrotask(()=>{L.q=0;if(!this.L.has(L))return;const v=this.at(L.p);if(L.f)return L.f(v);const n=v||{};for(const k in L.k)if(!(k in n)){L.h.del(k)}for(const k in n)if(L.k[k]!==n[k])L.h.set(k,n[k]);L.k=n;if(!L.r){L.r=1;L.h.ready?.()}})}
  listen(L){L.k={};this.L.add(L);this.fire(L);return()=>this.L.delete(L)}
}
function FireDB(cfg,name){const F=V.fb,app=F.initializeApp(cfg,name),auth=F.getAuth(app),db=F.getDatabase(app);let off=0;F.onValue(F.ref(db,'.info/serverTimeOffset'),s=>off=s.val()||0);
  const r=p=>F.ref(db,p);
  return {auth,get uid(){return auth.currentUser?.uid},now:()=>Date.now()+off,
    ready:()=>new Promise(ok=>{const u=F.onAuthStateChanged(auth,x=>{u();ok(x)})}),
    anon:async()=>auth.currentUser||(await F.signInAnonymously(auth)).user,
    google:()=>{const p=new F.GoogleAuthProvider();p.setCustomParameters({prompt:'select_account'});return F.signInWithPopup(auth,p)},out:()=>F.signOut(auth),
    get:async p=>(await F.get(r(p))).val(),update:m=>F.update(r('/'),m),
    value:(p,f,e)=>F.onValue(r(p),s=>f(s.val()),e||(()=>{})),
    kids:(p,h)=>{const q=r(p),no=()=>{};const u=[F.onChildAdded(q,s=>h.set(s.key,s.val()),no),F.onChildChanged(q,s=>h.set(s.key,s.val()),no),F.onChildRemoved(q,s=>h.del(s.key),no),F.onValue(q,()=>h.ready?.(),no,{onlyOnce:true})];return()=>u.forEach(f=>f())},
    bye:(p,v)=>F.onDisconnect(r(p)).set(v).catch(()=>{}),conn:f=>F.onValue(r('.info/connected'),s=>f(!!s.val()))}}

/* 문제 파일(PDF·이미지)을 여백을 잘라 이미지로 바꿉니다 */
const Files={
  lib:null,
  pdf(){return Files.lib||(Files.lib=new Promise((ok,no)=>{const s=document.createElement('script');s.src='pdf-lib.js';s.onload=()=>ok(PDFJS);s.onerror=()=>{Files.lib=null;no(Error('PDF 도구를 불러오지 못했어요'))};document.head.append(s)}))},
  async doc(file){const P=await Files.pdf(),task=P.getDocument({data:new Uint8Array(await file.arrayBuffer()),cMapUrl:'https://cdn.jsdelivr.net/npm/pdfjs-dist@6.5.438/cmaps/',cMapPacked:true,standardFontDataUrl:'https://cdn.jsdelivr.net/npm/pdfjs-dist@6.5.438/standard_fonts/',wasmUrl:'https://cdn.jsdelivr.net/npm/pdfjs-dist@6.5.438/wasm/'});return {task,doc:await task.promise}},
  canvas(w,h){const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c},
  bbox(c){const x=c.getContext('2d',{willReadFrequently:true}),{width:w,height:h}=c,d=x.getImageData(0,0,w,h).data;let a=w,b=h,e=-1,f=-1;for(let j=0;j<h;j++)for(let i=0;i<w;i++){const k=(j*w+i)*4;if(d[k]+d[k+1]+d[k+2]<690){if(i<a)a=i;if(i>e)e=i;if(j<b)b=j;if(j>f)f=j}}return e<0?null:[a/w,b/h,(e+1)/w,(f+1)/h]},
  /* 단 구분선·머리말을 뺀 실제 문제 부분 */
  async body(pg,v0){try{const s=1000/v0.width,c=Files.canvas(1000,v0.height*s),x=c.getContext('2d',{willReadFrequently:true});x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);await pg.render({canvas:c,canvasContext:x,viewport:pg.getViewport({scale:s})}).promise;const B=Auto.detect({low:c,mm:s*72/25.4,texts:[]},{gap:60,gut:3,cols:'auto',num:false}).filter(b=>b.on).map(b=>b.b);if(!B.length)return null;return [Math.min(...B.map(b=>b[0])),Math.min(...B.map(b=>b[1])),Math.max(...B.map(b=>b[2])),Math.max(...B.map(b=>b[3]))]}catch{return null}},
  async out(c,cap=650000){let q=.88,u=c.toDataURL('image/webp',q);const t=u.startsWith('data:image/webp')?'image/webp':'image/jpeg';for(;;){u=c.toDataURL(t,q);if(u.length<cap||q<.4)return u;q-=.12}},
  async read(file){const isPdf=/\.pdf$/i.test(file.name)||file.type==='application/pdf';
    if(!isPdf){if(!/^image\//.test(file.type))throw Error('PDF나 이미지 파일만 올릴 수 있어요');const u=URL.createObjectURL(file);try{const im=await loadImg(u);const k=Math.min(1,1200/im.width,2400/im.height),c=Files.canvas(im.width*k,im.height*k),x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);const r=[await Files.out(c)];r.size=[im.width];r.unit='px';return r}catch{throw Error('이 이미지 형식은 열 수 없어요. JPG나 PNG로 바꿔 주세요')}finally{URL.revokeObjectURL(u)}}
    const {task,doc}=await Files.doc(file),res=[];res.size=[];res.unit='mm';
    for(let n=1;n<=Math.min(doc.numPages,30);n++){const pg=await doc.getPage(n),v0=pg.getViewport({scale:1}),draw=async(s,ox,oy,w,h)=>{const c=Files.canvas(w,h),x=c.getContext('2d',{willReadFrequently:true});x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);await pg.render({canvas:c,canvasContext:x,viewport:pg.getViewport({scale:s,offsetX:ox,offsetY:oy})}).promise;return c};
      const s0=700/v0.width,B0=await Files.body(pg,v0),b=B0||Files.bbox(await draw(s0,0,0,700,v0.height*s0));if(!b)continue;
      const m=B0?0:.008,B=[Math.max(0,b[0]-m),Math.max(0,b[1]-m),Math.min(1,b[2]+m),Math.min(1,b[3]+m)],bw=(B[2]-B[0])*v0.width,bh=(B[3]-B[1])*v0.height,s=Math.min(1200/bw,2800/bh,5);
      res.size.push(bw*25.4/72);res.push(await Files.out(await draw(s,-B[0]*v0.width*s,-B[1]*v0.height*s,bw*s,bh*s)))}
    await task.destroy();if(!res.length)throw Error('빈 PDF예요');return res}
};
const loadImg=u=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(Error('이미지를 열 수 없어요'));i.src=u});
