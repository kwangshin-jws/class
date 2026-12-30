/* PDF·ZIP 만들기. 문제는 이미지로, 필기는 벡터로 담아 확대해도 선명함 */
const Paper={
  async deflate(s){if(!window.CompressionStream)return null;try{return new Uint8Array(await new Response(new Blob([s]).stream().pipeThrough(new CompressionStream('deflate'))).arrayBuffer())}catch{return null}},
  async jpg(m){const c=Files.canvas(m.width,m.height),x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(m,0,0);const b=new Uint8Array(await (await new Promise(r=>c.toBlob(r,'image/jpeg',.82))).arrayBuffer());return {b,w:c.width,h:c.height}},
  strokes(map){return Ink.sorted(new Map(Object.entries(map||{}).map(([i,v])=>[i,Ink.dec(v)]).filter(e=>e[1]))).map(e=>e[1])},
  async pdf(pages,title,step){const enc=new TextEncoder(),parts=[],off=[];let len=0;const put=x=>{const b=typeof x==='string'?enc.encode(x):x;parts.push(b);len+=b.length},obj=(n,...x)=>{off[n]=len;put(n+' 0 obj\n');x.forEach(put);put('\nendobj\n')};
    put('%PDF-1.4\n%');put(new Uint8Array([226,227,207,211,10]));const W=595.28,K=W/PAGE.w,f=v=>+v.toFixed(1);let n=4;const kids=[];
    const c=document.createElement('canvas'),x=c.getContext('2d');
    for(const [i,p] of pages.entries()){step?.(`${i+1} / ${pages.length}쪽 만드는 중`);const L=p.raw?[]:[...Paper.strokes(p.ink),...Paper.strokes(p.mark)],st=L.filter(k=>k.t==='S'),flat=!!(p.photo&&st.length),sc=flat?2.4:1.5,sol=p.sol&&L.some(k=>k.bb[3]>PAGE.h+4)?p.sol:null,hh=sol?Ink.pageH(p):PAGE.h,H=hh*K;
      c.width=Math.round(PAGE.w*sc);c.height=Math.round(hh*sc);if(p.raw)x.drawImage(p.raw,0,0,c.width,c.height);else{x.setTransform(sc,0,0,sc,0,0);Ink.page(x,{...p,sol,photo:flat?p.photo:null});for(const k of st)Stamp.draw(x,k)}
      const ph=!flat&&p.photo&&await Paper.jpg(p.photo),j=new Uint8Array(await (await new Promise(r=>c.toBlob(r,'image/jpeg',p.raw?.92:.86))).arrayBuffer());
      const al=new Set();let s=`q ${W} 0 0 ${H} 0 0 cm /I Do Q\nq ${K.toFixed(5)} 0 0 ${(-K).toFixed(5)} 0 ${H} cm 0 0 ${PAGE.w} ${hh} re W n\n`;if(ph){const q=Ink.photoBox(p.photo,p.phv);s+=`q ${q[2].toFixed(1)} 0 0 ${(-q[3]).toFixed(1)} ${q[0].toFixed(1)} ${(q[1]+q[3]).toFixed(1)} cm /P Do Q\n`}const out=[s];
      out.push('1 J 1 j\n');for(const k of L){if(k.t==='S')continue;const a=Math.round(Ink.alpha(k)*100);al.add(a);const t=[`/G${a} gs ${[1,3,5].map(i=>(parseInt(k.c.slice(i,i+2),16)/255).toFixed(3)).join(' ')} RG`];
        for(const r of Ink.runs(k)){let q=r.d[0];t.push(`${r.w.toFixed(2)} w ${f(q[0])} ${f(q[1])} m`);for(let i=1;i<r.d.length;i++){const [u,v,x1,y1]=r.d[i];t.push(`${f(q[0]+(u-q[0])*2/3)} ${f(q[1]+(v-q[1])*2/3)} ${f(x1+(u-x1)*2/3)} ${f(y1+(v-y1)*2/3)} ${f(x1)} ${f(y1)} c`);q=[x1,y1]}t.push('S')}out.push(t.join('\n')+'\n')}
      out.push('Q');s=out.join('');const z=await Paper.deflate(s),d=z||enc.encode(s),im=n++,ct=n++,pg=n++,pi=ph?n++:0;if(ph)obj(pi,`<</Type/XObject/Subtype/Image/Width ${ph.w}/Height ${ph.h}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${ph.b.length}>>stream\n`,ph.b,'\nendstream');
      obj(im,`<</Type/XObject/Subtype/Image/Width ${c.width}/Height ${c.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${j.length}>>stream\n`,j,'\nendstream');
      obj(ct,`<</Length ${d.length}${z?'/Filter/FlateDecode':''}>>stream\n`,d,'\nendstream');
      obj(pg,`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${W} ${H}]/Contents ${ct} 0 R/Resources<</XObject<</I ${im} 0 R${ph?`/P ${pi} 0 R`:''}>>/ExtGState<<${[...al].map(a=>`/G${a}<</CA ${a/100}>>`).join('')}>>>>>>`);kids.push(pg)}
    c.width=0;obj(1,'<</Type/Catalog/Pages 2 0 R>>');obj(2,`<</Type/Pages/Count ${kids.length}/Kids[${kids.map(k=>k+' 0 R').join(' ')}]>>`);obj(3,`<</Title<FEFF${[...Array(title.length).keys()].map(i=>title.charCodeAt(i).toString(16).padStart(4,'0')).join('')}>>>`);
    const xr=len;put(`xref\n0 ${n}\n0000000000 65535 f \n`);for(let i=1;i<n;i++)put(String(off[i]).padStart(10,'0')+' 00000 n \n');put(`trailer\n<</Size ${n}/Root 1 0 R/Info 3 0 R>>\nstartxref\n${xr}\n%%EOF`);return new Blob(parts,{type:'application/pdf'})},
  /* 해설 모음: TEST_01.pdf 같은 2단 양식. 왼쪽 위 → 왼쪽 아래 → 오른쪽 위 → 오른쪽 아래 */
  sheet(items,mode){const out=[],X=[54,786],CW=660,T=129,B=1962,HALF=(B-T)/2;let c,x,col=2,y=T;const F='Pretendard,"Apple SD Gothic Neo","Malgun Gothic","Noto Sans CJK KR",sans-serif';
    const page=()=>{c=Files.canvas(1500,2121);x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,1500,2121);x.fillStyle='#9aa29e';x.fillRect(749,T,2,B-T);out.push(c);col=0;y=T},next=()=>{if(++col>1)page();else y=T};page();
    for(const it of items){const head=58;let w=Math.min(CW-28,it.img.width),h=w*it.img.height/it.img.width;const full=B-T-head-24;if(h>full){w*=full/h;h=full}const need=h+head+24;
      if(mode==='flow'){if(y>T&&y+need>B)next()}else if(need>HALF-14){if(y>T)next()}else if(y+need>B)next();
      x.strokeStyle='#17211d';x.lineWidth=2;x.strokeRect(X[col],y+8,CW,need-14);x.fillStyle='#17211d';x.font='800 27px '+F;x.textAlign='left';x.fillText(`[문제${it.no}] 해설`,X[col]+14,y+46);x.imageSmoothingQuality='high';x.drawImage(it.img,X[col]+14,y+head,w,h);
      if(mode==='flow')y+=need+16;else if(need>HALF-14)y=B;else y=y<T+10?T+HALF:B}
    out.forEach((c,i)=>{const x=c.getContext('2d');x.fillStyle='#5b6762';x.font='500 22px '+F;x.textAlign='center';x.fillText(`${i+1} / ${out.length}`,750,2030)});return out},
  /* 브라우저 인쇄 창으로 바로 보내기 */
  async print(pages){document.getElementById('print')?.remove();const d=document.createElement('div');d.id='print';for(const c of pages){const m=new Image();m.src=c.toDataURL('image/jpeg',.92);d.append(m);await m.decode().catch(()=>{})}document.body.append(d);window.print();setTimeout(()=>d.remove(),120000)},
  crc:(()=>{const T=new Uint32Array(256).map((_,i)=>{for(let k=0;k<8;k++)i=i&1?0xEDB88320^i>>>1:i>>>1;return i});return b=>{let c=-1;for(let i=0;i<b.length;i++)c=T[(c^b[i])&255]^c>>>8;return ~c>>>0}})(),
  async zip(files){const P=[],C=[];let o=0;const d=new Date(),dt=(d.getFullYear()-1980<<9|d.getMonth()+1<<5|d.getDate()),tm=(d.getHours()<<11|d.getMinutes()<<5|d.getSeconds()>>1);
    const rec=(sig,L)=>{const b=new DataView(new ArrayBuffer(4+L.reduce((a,[,n])=>a+n,0)));b.setUint32(0,sig,true);let p=4;for(const [v,n] of L){n===2?b.setUint16(p,v,true):b.setUint32(p,v,true);p+=n}return new Uint8Array(b.buffer)};
    for(const [name,blob] of files){const b=new Uint8Array(await blob.arrayBuffer()),n=new TextEncoder().encode(name),c=Paper.crc(b),h=[[20,2],[0x800,2],[0,2],[tm,2],[dt,2],[c,4],[b.length,4],[b.length,4],[n.length,2],[0,2]];const a=rec(0x04034b50,h);P.push(a,n,b);C.push(rec(0x02014b50,[[20,2],...h,[0,2],[0,2],[0,2],[0,4],[o,4]]),n);o+=a.length+n.length+b.length}
    const cs=C.reduce((a,b)=>a+b.length,0);return new Blob([...P,...C,rec(0x06054b50,[[0,2],[0,2],[files.length,2],[files.length,2],[cs,4],[o,4],[0,2]])],{type:'application/zip'})}
};
