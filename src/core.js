/* ===== 共用工具 ===== */
const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const lerp=(a,b,t)=>a+(b-a)*t;
const smooth=t=>t*t*(3-2*t);
// 把文字放進 innerHTML 前先跳脫，避免存檔或輸入內容被當成網頁標籤
const escHTML=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function el(tag,attrs={},html=''){const e=document.createElement(tag);for(const k in attrs){if(k==='class')e.className=attrs[k];else if(k.startsWith('on'))e.addEventListener(k.slice(2),attrs[k]);else e.setAttribute(k,attrs[k]);}if(html)e.innerHTML=html;return e;}
const TOUCH=matchMedia('(hover:none),(pointer:coarse)').matches;
function fitCanvas(cv){const r=cv.getBoundingClientRect();const d=Math.min(window.devicePixelRatio||1,2);const w=Math.max(10,Math.round(r.width*d)),h=Math.max(10,Math.round(r.height*d));
  cv._minFont=r.width>=200&&(r.width<640||TOUCH)?12*d:0; // 手機、平板：圖上的字至少 12px；有滑鼠的電腦維持原樣
  if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;return true;}return false;}
(()=>{const P=CanvasRenderingContext2D.prototype,D=Object.getOwnPropertyDescriptor(P,'font');if(!D||!D.set)return;
  Object.defineProperty(P,'font',{get:D.get,set(v){let m=this.canvas&&this.canvas._minFont;if(m){const t=this.getTransform();m/=Math.hypot(t.a,t.b)||1; /* 換算成目前座標縮放下的大小，畫面上才會剛好是 12px */v=String(v).replace(/([\d.]+)px/,(a,n)=>Math.max(+n,m)+'px');}D.set.call(this,v);},configurable:true});})();
// 觸控兩指開合縮放：回傳的物件 active 為 true 時代表正在縮放（拖曳旋轉要暫停）
function addPinch(el,cb){const pts=new Map(),st={active:false};let d0=0;const dist=()=>{const[a,b]=[...pts.values()];return Math.hypot(a[0]-b[0],a[1]-b[1]);};
  el.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch')return;pts.set(e.pointerId,[e.clientX,e.clientY]);if(pts.size===2){st.active=true;d0=dist();}});
  el.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;pts.set(e.pointerId,[e.clientX,e.clientY]);if(st.active&&pts.size>=2){const d=dist();if(d0>0&&d>0)cb(d0/d);d0=d;}});
  const up=e=>{pts.delete(e.pointerId);if(pts.size<2)st.active=false;};el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
  return st;}
function decodeRings(enc,q){return enc.map(a=>{const r=[];let x=0,y=0;for(let i=0;i<a.length;i+=2){x+=a[i];y+=a[i+1];r.push([x/q,y/q]);}return r;});}
// 跨過 180° 經線的陸地（俄羅斯東端等）：把經度接成連續的，平面地圖才不會畫出橫跨整張圖的橫線
function unwrapRings(rings){return rings.map(r=>{let px=null,sh=0;return r.map(([x,y])=>{if(px!==null){if(x+sh-px>180)sh-=360;else if(x+sh-px<-180)sh+=360;}px=x+sh;return [px,y];});});}
// 捲到畫面外的動畫畫布不必每一格都重畫（一頁有很多動畫時，手機、舊電腦才不會卡）
const OnScreen=(()=>{const m=new WeakMap();const io=typeof IntersectionObserver==='undefined'?null:new IntersectionObserver(es=>es.forEach(e=>m.set(e.target,e.isIntersecting)),{rootMargin:'150px'});
  return e=>{if(!io)return true;if(!m.has(e)){m.set(e,true);io.observe(e);}return m.get(e);};})();

/* ===== 小主題：分頁裡的 .sub 一次只顯示一個，上方是小主題列、下方是上一個／下一個 ===== */
const Subs=(()=>{
  function build(sec){const subs=$$(':scope>.sub',sec);if(!subs.length)return;
    const nav=el('div',{class:'subnav'});
    subs.forEach((s,i)=>{const b=el('button',{type:'button'},`<b>${i+1}</b>${s.dataset.sub}`);b.onclick=()=>open(s,true);nav.appendChild(b);s._btn=b;});
    subs.forEach((s,i)=>{const pv=subs[i-1],nx=subs[i+1],pg=el('div',{class:'subpager'});
      if(pv)pg.appendChild(el('button',{class:'btn ghost',type:'button',onclick:()=>open(pv,true)},`◀ ${pv.dataset.sub}`));else pg.appendChild(el('span'));
      if(nx)pg.appendChild(el('button',{class:'btn',type:'button',onclick:()=>open(nx,true)},`下一個：${nx.dataset.sub} ▶`));
      s.appendChild(pg);
      $$('[data-subgo]',s).forEach(b=>b.onclick=()=>open(subs[i+(b.dataset.subgo==='next'?1:-1)]||s,true));});
    subs[0].before(nav);sec.classList.add('hassub');open(subs[0]);}
  function open(s,toTop){const sec=s.parentElement;
    $$(':scope>.sub',sec).forEach(x=>{x.classList.toggle('on',x===s);x._btn.classList.toggle('on',x===s);});
    const nav=s._btn.parentElement,b=s._btn;if(nav.scrollWidth>nav.clientWidth)nav.scrollLeft=b.offsetLeft-(nav.clientWidth-b.offsetWidth)/2;
    if(toTop)window.scrollTo({top:0});
    setTimeout(()=>window.dispatchEvent(new Event('resize')),30);} // 剛顯示出來的畫布重新量尺寸
  // 跳到某個元素：先打開它所在的小主題
  function reveal(e,block='start'){const s=e.closest('.sub');if(s&&!s.classList.contains('on'))open(s);setTimeout(()=>e.scrollIntoView({behavior:'smooth',block}),80);}
  return {build,open,reveal};})();

/* ===== 雜訊（產生雲） ===== */
const Noise=(()=>{const p=new Uint8Array(512);let s=1234567;const rnd=()=>{s=(s*16807)%2147483647;return s/2147483647};const perm=[...Array(256).keys()];for(let i=255;i>0;i--){const j=Math.floor(rnd()*(i+1));[perm[i],perm[j]]=[perm[j],perm[i]];}for(let i=0;i<512;i++)p[i]=perm[i&255];
 const g=(h,x,y)=>{switch(h&7){case 0:return x+y;case 1:return -x+y;case 2:return x-y;case 3:return -x-y;case 4:return x;case 5:return -x;case 6:return y;default:return -y;}};
 const f=t=>t*t*t*(t*(t*6-15)+10);
 function n2(x,y){const X=Math.floor(x)&255,Y=Math.floor(y)&255;x-=Math.floor(x);y-=Math.floor(y);const u=f(x),v=f(y);const a=p[X]+Y,b=p[X+1]+Y;return lerp(lerp(g(p[a],x,y),g(p[b],x-1,y),u),lerp(g(p[a+1],x,y-1),g(p[b+1],x-1,y-1),u),v)*0.7;}
 function fbm(x,y,o=4){let s=0,a=0.5,fq=1;for(let i=0;i<o;i++){s+=a*n2(x*fq,y*fq);fq*=2.03;a*=0.5;}return s;}
 return {n2,fbm};})();

/* ===== 全球狀態：二氧化碳濃度影響其他單元（連環影響） ===== */
const G={co2:420,listeners:[],
 // 簡化模型：全球平均氣溫。係數 2.5 讓 420 ppm 約比工業革命前高 1.46℃，和旁邊的觀測圖表、2024 年約 1.5℃ 對得上
 get temp(){return 13.8+2.5*Math.log2(this.co2/280);},
 get dT(){return this.temp-(13.8+2.5*Math.log2(420/280));},       // 相對今天（420ppm）的變化
 set(v){this.co2=v;this.listeners.forEach(f=>f());},
 on(f){this.listeners.push(f);}};

/* ===== 連鎖反應條 ===== */
function makeChain(box){
  box.classList.add('chain');
  let timer=[];
  return {show(steps,title='連鎖反應'){
    timer.forEach(clearTimeout);timer=[];
    box.innerHTML=`<div class="chain-title">🔗 ${title}</div><div class="chain-row"></div>`;
    const row=$('.chain-row',box);
    steps.forEach((s,i)=>{
      if(i>0)row.appendChild(el('span',{class:'chain-arrow'},'➜'));
      const n=el('span',{class:'chain-node '+(s.d==='up'?'up':s.d==='down'?'down':'')},`${s.i||''} ${s.t}${s.d==='up'?' <b>↑</b>':s.d==='down'?' <b>↓</b>':''}`);
      row.appendChild(n);
      timer.push(setTimeout(()=>n.classList.add('on'),200+i*450));
    });
  }};
}

/* ===== 小測驗 ===== */
const QuizScore={};
const tabletLayout = matchMedia('(max-width:1100px)');
function syncQuiz(box) {
  const expanded = box.dataset.expanded === undefined
    ? !tabletLayout.matches : box.dataset.expanded === 'true';
  const toggle = box.querySelector('.qtoggle');
  box.classList.toggle('qopen', expanded);
  toggle.setAttribute('aria-expanded', String(expanded));
  toggle.textContent = (expanded ? '▴ 收起' : '▶ 開始') + toggle.dataset.title;
}
// 舊版 Safari（14 以前）的 MediaQueryList 沒有 addEventListener，改用舊的 addListener
function onMedia(mq,fn){if(mq.addEventListener)mq.addEventListener('change',fn);else if(mq.addListener)mq.addListener(fn);}
onMedia(tabletLayout, () => $$('.quiz').forEach(syncQuiz));
function makeQuiz(box,id,qs,title='✏️ 小測驗'){
  const outer=box;
  box.classList.add('quiz');
  box.innerHTML='';
  const tg=el('button',{class:'btn qtoggle','aria-controls':id+'-body'});
  const body=el('div',{class:'qbody',id:id+'-body'});
  box.append(tg,body);
  tg.dataset.title=title.replace(/^✏️\s*/,'　');
  tg.onclick=()=>{
    outer.dataset.expanded=String(!outer.classList.contains('qopen'));
    syncQuiz(outer);
  };
  syncQuiz(outer);
  box=body;
  QuizScore[id]={n:qs.length,ok:0,done:0};
  qs.forEach((q,qi)=>{
    const card=el('div',{class:'q'});
    card.innerHTML=`<div class="qt">${qi+1}. ${q.q}</div>`;
    const opts=el('div',{class:'opts'});
    const fb=el('div',{class:'fb'});
    q.o.forEach((o,oi)=>{
      const b=el('button',{class:'opt'},o);
      b.onclick=()=>{
        if(card.dataset.done)return;card.dataset.done=1;
        const ok=oi===q.a;
        b.classList.add(ok?'right':'wrong');
        if(!ok)opts.children[q.a].classList.add('right');
        fb.innerHTML=(ok?'<b class="okc">答對了！</b> ':'<b class="noc">再想想：</b> ')+q.w;
        QuizScore[id].done++;if(ok)QuizScore[id].ok++;
        updateScore();
      };
      opts.appendChild(b);
    });
    card.append(opts,fb);box.appendChild(card);
  });
  const rs=el('button',{class:'btn small ghost'},'重新作答');
  rs.onclick=()=>{makeQuiz(outer,id,qs,title);updateScore();};
  box.appendChild(rs);
}
function updateScore(){let n=0,ok=0,d=0;for(const k in QuizScore){n+=QuizScore[k].n;ok+=QuizScore[k].ok;d+=QuizScore[k].done;}
  const s=$('#scoreBadge');if(s)s.textContent=`已開啟的測驗：答對 ${ok} ／ 已答 ${d} ／ ${n ? "共 "+n+" 題" : "尚未開啟"}`;}

/* ===== 東亞地圖引擎（衛星雲圖／地面天氣圖） ===== */
const EA_RINGS=decodeRings(GEO_EA,100);
const CITIES={臺北:[121.51,25.04],臺中:[120.68,24.15],高雄:[120.30,22.63],宜蘭:[121.75,24.76],花蓮:[121.60,23.98],臺東:[121.15,22.75]};
function mercY(lat){return Math.log(Math.tan(Math.PI/4+lat*Math.PI/360));}
class WeatherMap{
  constructor(canvas,opt={}){
    this.cv=canvas;this.ctx=canvas.getContext('2d');
    this.box=opt.box||[100,150,5,42]; // 經度西、東，緯度南、北
    this.mode='sat';this.blend=0;
    this.state={highs:[],lows:[],fronts:[],typhoon:null,extraCloud:null,cityMarks:true};
    this.t=0;this.hover=null;this.overlays=[];
    this.landMask=null;this.baseSat=null;this.baseChart=null;
    this.cloudCv=document.createElement('canvas');
    canvas.addEventListener('mousemove',e=>{const r=canvas.getBoundingClientRect();this.hover=[(e.clientX-r.left)/r.width*canvas.width,(e.clientY-r.top)/r.height*canvas.height];});
    canvas.addEventListener('mouseleave',()=>this.hover=null);
    // 平板：手指點一下顯示該位置的氣壓與雲量，3 秒後自動消失
    canvas.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch')return;const r=canvas.getBoundingClientRect();this.hover=[(e.clientX-r.left)/r.width*canvas.width,(e.clientY-r.top)/r.height*canvas.height];clearTimeout(this._hoverT);this._hoverT=setTimeout(()=>this.hover=null,3000);});
    this.resize();
  }
  resize(){
    fitCanvas(this.cv);const W=this.cv.width,H=this.cv.height;
    const[x0,x1,y0,y1]=this.box;const my0=mercY(y0),my1=mercY(y1);
    // 維持比例：以寬為準計算緯度範圍
    this.W=W;this.H=H;
    this.px=lon=>(lon-x0)/(x1-x0)*W;
    this.py=lat=>(my1-mercY(lat))/(my1-my0)*H;
    this.lon=x=>x0+x/W*(x1-x0);
    this.lat=y=>{const m=my1-y/H*(my1-my0);return (2*Math.atan(Math.exp(m))-Math.PI/2)*180/Math.PI;};
    this.scale=W/(x1-x0); // 每一經度幾像素
    this.buildBases();
  }
  pathLand(ctx){ctx.beginPath();for(const r of EA_RINGS){r.forEach(([x,y],i)=>{const X=this.px(x),Y=this.py(y);i?ctx.lineTo(X,Y):ctx.moveTo(X,Y);});ctx.closePath();}}
  buildBases(){
    const W=this.W,H=this.H;
    // 衛星底圖
    const s=document.createElement('canvas');s.width=W;s.height=H;const c=s.getContext('2d');
    const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#0b1422');g.addColorStop(1,'#0d1c2e');c.fillStyle=g;c.fillRect(0,0,W,H);
    this.pathLand(c);c.fillStyle='#4a5345';c.fill('evenodd');c.strokeStyle='rgba(200,220,200,.35)';c.lineWidth=Math.max(1,W/900);c.stroke();
    this.drawGrid(c,'rgba(255,255,255,.08)');
    this.baseSat=s;
    // 天氣圖底圖
    const t=document.createElement('canvas');t.width=W;t.height=H;const d=t.getContext('2d');
    d.fillStyle='#f4f8fb';d.fillRect(0,0,W,H);this.pathLand(d);d.fillStyle='#e6e1cf';d.fill('evenodd');d.strokeStyle='#8a8570';d.lineWidth=Math.max(1,W/800);d.stroke();
    this.drawGrid(d,'rgba(0,60,120,.12)');
    this.baseChart=t;
    // 陸地遮罩
    const m=document.createElement('canvas');m.width=W;m.height=H;const mc=m.getContext('2d');this.pathLand(mc);mc.fillStyle='#fff';mc.fill('evenodd');
    this.landMask=mc.getImageData(0,0,W,H).data;
    this.cloudCv.width=Math.ceil(W/4);this.cloudCv.height=Math.ceil(H/4);
  }
  isLand(lon,lat){const x=Math.round(this.px(lon)),y=Math.round(this.py(lat));if(x<0||y<0||x>=this.W||y>=this.H)return false;return this.landMask[(y*this.W+x)*4]>128;}
  drawGrid(c,col){c.strokeStyle=col;c.lineWidth=1;c.font=`${Math.max(10,this.W/80)}px sans-serif`;c.fillStyle=col.replace(/[\d.]+\)$/,'.5)');
    const[bx0,bx1,by0,by1]=this.box;const st=bx1-bx0>20?10:2;
    for(let lo=Math.ceil(bx0/st)*st;lo<=bx1;lo+=st){const x=this.px(lo);c.beginPath();c.moveTo(x,0);c.lineTo(x,this.H);c.stroke();c.fillText(lo+'°E',x+3,this.H-6);}
    for(let la=Math.ceil(by0/st)*st;la<=by1;la+=st){const y=this.py(la);c.beginPath();c.moveTo(0,y);c.lineTo(this.W,y);c.stroke();c.fillText(la+'°N',4,y-4);}}
  // 氣壓場（百帕）
  pressure(lon,lat){const s=this.state;let p=1010;
    for(const h of s.highs){const d2=((lon-h.lon)**2+(lat-h.lat)**2)/(h.r*h.r);p+=(h.p-1010)*Math.exp(-d2);}
    for(const l of s.lows){const d2=((lon-l.lon)**2+(lat-l.lat)**2)/(l.r*l.r);p+=(l.p-1010)*Math.exp(-d2);}
    const ty=s.typhoon;if(ty&&ty.show!==false){const d=Math.hypot(lon-ty.lon,lat-ty.lat);p+=(ty.p-1008)/(1+(d/ty.r)**2)*Math.exp(-d*d/40);}
    for(const f of s.fronts){const d=distToLine(lon,lat,f.pts);p-=1.2*Math.exp(-(d*d)/3);}
    return p;}
  // 雲量 0~1
  cloud(lon,lat,t){const s=this.state;let c=0;
    for(const f of s.fronts){const d=distToLine(lon,lat,f.pts);const w=f.width||1.6;c+=Math.exp(-(d*d)/(w*w))*clamp(0.6+1.4*Noise.fbm(lon*0.55+t*0.05,lat*0.55,4),0.1,1.3);}
    for(const l of s.lows){const d=Math.hypot(lon-l.lon,lat-l.lat);c+=0.7*Math.exp(-(d*d)/(l.r*l.r*0.5))*(0.6+Noise.fbm(lon*0.4-t*.03,lat*0.4,3));}
    for(const h of s.highs){const d=Math.hypot(lon-h.lon,lat-h.lat);c-=0.5*Math.exp(-(d*d)/(h.r*h.r));}
    const ty=s.typhoon;if(ty&&ty.show!==false&&ty.v>8){const dx=lon-ty.lon,dy=lat-ty.lat;const d=Math.hypot(dx,dy);const R=ty.cloudR||4.5;const a=Math.atan2(dy,dx);
      const k=clamp((ty.v-8)/40,0.2,1);
      const spiral=0.5+0.5*Math.sin(a*2 + Math.log(d+0.3)*4.5 - t*0.6);
      let v=Math.exp(-(d*d)/(R*R))*(0.55+0.6*spiral)*(1.1*k+0.3);
      v+=Math.exp(-(d*d)/(R*R*0.18))*0.9*k;
      if(ty.v>30)v*=smooth(clamp((d-0.18)/0.25,0,1)); // 颱風眼
      c+=v*(0.8+0.4*Noise.fbm(lon*0.8,lat*0.8,3));}
    if(s.extraCloud)c+=s.extraCloud(lon,lat,t);
    // 零星對流雲
    c+=Math.max(0,Noise.fbm(lon*0.3+t*0.02+50,lat*0.3+10,4)-0.02)*3*(s.scatter??0.9);
    c*=0.7+0.6*(0.5+Noise.fbm(lon*1.6+t*0.03,lat*1.6,3));
    return clamp(c,0,1.2);}
  // 雲圖每個點都要算好幾層雜訊，很花時間：同一張地圖、相同狀態時最多每 0.1 秒重算一次，並重複使用同一塊影像資料
  renderClouds(t){const cw=this.cloudCv.width,ch=this.cloudCv.height;if(this._cImg&&this._cImg.width===cw&&this._cImg.height===ch&&this._cSt===this.state&&t>=this._cT&&t-this._cT<0.1)return;
    this._cT=t;this._cSt=this.state;const c=this.cloudCv.getContext('2d');if(!this._cImg||this._cImg.width!==cw||this._cImg.height!==ch)this._cImg=c.createImageData(cw,ch);const img=this._cImg;const D=img.data;
    for(let j=0;j<ch;j++){const lat=this.lat(j*4+2);for(let i=0;i<cw;i++){const lon=this.lon(i*4+2);const v=clamp(this.cloud(lon,lat,t),0,1);const k=(j*cw+i)*4;const a=smooth(clamp((v-0.12)/0.7,0,1));const b=235+20*v;D[k]=b;D[k+1]=b;D[k+2]=b;D[k+3]=a*255;}}
    c.putImageData(img,0,0);}
  drawSat(ctx,t){ctx.drawImage(this.baseSat,0,0);this.renderClouds(t);ctx.imageSmoothingEnabled=true;ctx.drawImage(this.cloudCv,0,0,this.W,this.H);}
  drawChart(ctx){ctx.drawImage(this.baseChart,0,0);this.drawIsobars(ctx);this.drawFronts(ctx);this.drawCenters(ctx);}
  drawIsobars(ctx){const nx=90,ny=Math.round(90*this.H/this.W);const P=new Float32Array((nx+1)*(ny+1));
    for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++)P[j*(nx+1)+i]=this.pressure(this.lon(i/nx*this.W),this.lat(j/ny*this.H));
    let mn=1e9,mx=-1e9;for(const v of P){mn=Math.min(mn,v);mx=Math.max(mx,v);}
    ctx.lineWidth=Math.max(1.2,this.W/700);ctx.strokeStyle='rgba(40,70,140,.75)';ctx.fillStyle='rgba(40,70,140,.9)';ctx.font=`${Math.max(10,this.W/85)}px sans-serif`;
    const sx=this.W/nx,sy=this.H/ny;
    for(let lv=Math.ceil(mn/4)*4;lv<=mx;lv+=4){ctx.beginPath();let lab=null;
      for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=P[j*(nx+1)+i],b=P[j*(nx+1)+i+1],c=P[(j+1)*(nx+1)+i+1],d=P[(j+1)*(nx+1)+i];
        const pts=[];const e=(p,q,x1,y1,x2,y2)=>{if((p<lv)!==(q<lv)){const t=(lv-p)/(q-p);pts.push([(x1+(x2-x1)*t)*sx,(y1+(y2-y1)*t)*sy]);}};
        e(a,b,i,j,i+1,j);e(b,c,i+1,j,i+1,j+1);e(d,c,i,j+1,i+1,j+1);e(a,d,i,j,i,j+1);
        if(pts.length>=2){ctx.moveTo(pts[0][0],pts[0][1]);ctx.lineTo(pts[1][0],pts[1][1]);if(pts.length===4){ctx.moveTo(pts[2][0],pts[2][1]);ctx.lineTo(pts[3][0],pts[3][1]);}
          if(!lab&&i>nx*0.08&&(i*7+j*13)%37===0)lab=pts[0];}}
      ctx.stroke();if(lab){ctx.fillText(lv,lab[0]+2,lab[1]-2);}}}
  drawCenters(ctx){const s=this.state;const fs=Math.max(18,this.W/30);ctx.textAlign='center';ctx.textBaseline='middle';
    for(const h of s.highs){if(h.hideLabel)continue;const x=this.px(h.lon),y=this.py(h.lat);ctx.font=`bold ${fs}px sans-serif`;ctx.fillStyle='#1a56c4';ctx.fillText('H',x,y);ctx.font=`${fs*0.5}px sans-serif`;ctx.fillText(Math.round(h.p),x,y+fs*0.8);}
    for(const l of s.lows){if(l.hideLabel)continue;const x=this.px(l.lon),y=this.py(l.lat);ctx.font=`bold ${fs}px sans-serif`;ctx.fillStyle='#d12a2a';ctx.fillText('L',x,y);ctx.font=`${fs*0.5}px sans-serif`;ctx.fillText(Math.round(this.pressure(l.lon,l.lat)),x,y+fs*0.8);}
    const ty=s.typhoon;if(ty&&ty.show!==false&&ty.v>=17.2){const x=this.px(ty.lon),y=this.py(ty.lat);const cc=tyClass(ty.v);drawTySym(ctx,x,y,fs*0.6,cc.k);ctx.font=`bold ${fs*0.5}px sans-serif`;ctx.fillStyle=cc.col;ctx.fillText(Math.round(ty.p),x,y+fs*1.0);}
    else if(ty&&ty.show!==false){const x=this.px(ty.lon),y=this.py(ty.lat);ctx.font=`bold ${fs*.8}px sans-serif`;ctx.fillStyle='#d12a2a';ctx.fillText('L',x,y);}
    ctx.textAlign='left';ctx.textBaseline='alphabetic';}
  drawFronts(ctx){for(const f of this.state.fronts)if(f.type!=='__hidden')drawFront(ctx,f.pts.map(([lo,la])=>[this.px(lo),this.py(la)]),f.type,Math.max(9,this.W/55),f.flip);}
  drawCities(ctx,light){if(!this.state.cityMarks)return;ctx.font=`${Math.max(11,this.W/75)}px sans-serif`;
    for(const k of (this.cityList||['臺北','臺中','高雄'])){const[lo,la]=CITIES[k];const x=this.px(lo),y=this.py(la);ctx.fillStyle=light?'#fff':'#222';ctx.beginPath();ctx.arc(x,y,3,0,7);ctx.fill();
      ctx.save();if(light){ctx.shadowColor='rgba(0,0,0,.9)';ctx.shadowBlur=4;}ctx.fillStyle=light?'#fff':'#222';ctx.font=`bold ${Math.max(12,this.W/(this.box[1]-this.box[0]>20?75:55))}px sans-serif`;const dx=(k==='臺北'||k==='宜蘭'||k==='花蓮'||k==='臺東')?6:-6;ctx.textAlign=dx>0?'left':'right';ctx.fillText(k,x+dx,y+4);ctx.restore();}
    ctx.textAlign='left';}
  draw(t){if(!OnScreen(this.cv))return;const ctx=this.ctx;this.t=t;
    if(this.mode==='sat'){this.drawSat(ctx,t);this.drawCities(ctx,true);}
    else if(this.mode==='chart'){this.drawChart(ctx);this.drawCities(ctx,false);}
    else {this.drawSat(ctx,t);ctx.globalAlpha=this.blend;this.drawChart(ctx);ctx.globalAlpha=1;this.drawCities(ctx,this.blend<0.5);}
    for(const o of this.overlays)o(ctx,this);
    if(this.hover&&this.showProbe!==false){const[hx,hy]=this.hover;const lo=this.lon(hx),la=this.lat(hy);const p=this.pressure(lo,la),c=this.cloud(lo,la,t);
      const txt=[`經度 ${lo.toFixed(1)}°E　緯度 ${la.toFixed(1)}°N`,`氣壓 約 ${Math.round(p)} 百帕`,c>0.55?'雲多，可能下雨 🌧️':c>0.3?'有些雲 ⛅':'雲少，晴朗 ☀️'];
      const fs=Math.max(12,this.W/70);ctx.font=`${fs}px sans-serif`;const w=Math.max(...txt.map(s=>ctx.measureText(s).width))+16;let bx=hx+14,by=hy+14;if(bx+w>this.W)bx=hx-w-14;if(by+fs*4>this.H)by=hy-fs*4-14;
      ctx.fillStyle='rgba(20,30,50,.85)';roundRect(ctx,bx,by,w,fs*3.9,8);ctx.fill();ctx.fillStyle='#fff';txt.forEach((s,i)=>ctx.fillText(s,bx+8,by+fs*1.2+i*fs*1.25));}
  }
}
function roundRect(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();}
function distToLine(x,y,pts){let m=1e9;for(let i=0;i<pts.length-1;i++){const[ax,ay]=pts[i],[bx,by]=pts[i+1];const dx=bx-ax,dy=by-ay;const t=clamp(((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy||1),0,1);m=Math.min(m,Math.hypot(x-ax-t*dx,y-ay-t*dy));}return m;}
// 鋒面符號：pts 為螢幕座標；冷鋒三角形、暖鋒半圓，畫在 flip 決定的一側（前進方向）
function drawFront(ctx,pts,type,sz,flip){
  // 重新取樣
  const seg=[];let L=0;for(let i=0;i<pts.length-1;i++){const l=Math.hypot(pts[i+1][0]-pts[i][0],pts[i+1][1]-pts[i][1]);seg.push(l);L+=l;}
  const at=d=>{for(let i=0;i<seg.length;i++){if(d<=seg[i]){const t=d/seg[i];return[pts[i][0]+(pts[i+1][0]-pts[i][0])*t,pts[i][1]+(pts[i+1][1]-pts[i][1])*t,Math.atan2(pts[i+1][1]-pts[i][1],pts[i+1][0]-pts[i][0])];}d-=seg[i];}const n=pts.length-1;return[pts[n][0],pts[n][1],0];};
  const blue='#1f5fd6',red='#d8262b';
  const step=sz*3.2;let k=0;
  ctx.lineWidth=Math.max(2.5,sz/3);
  for(let d=0;d<L;d+=step,k++){
    const col=type==='occluded'?'#8e24aa':type==='cold'?blue:type==='warm'?red:(k%2?red:blue);
    const a=at(d),b=at(Math.min(L,d+step));
    ctx.strokeStyle=col;ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke();
    const m=at(d+step*0.5);const ang=m[2];const side=flip?1:-1; // -1:左側（畫面上方）
    const nx=-Math.sin(ang)*side,ny=Math.cos(ang)*side;
    const tx=Math.cos(ang),ty=Math.sin(ang);
    let shape=type==='cold'?'tri':type==='warm'?'semi':(k%2?'semi':'tri'); // 囚錮鋒：三角形與半圓交錯、在同一側
    let s2=(type==='stationary'&&shape==='semi')?-1:1; // 滯留鋒：半圓畫另一側
    ctx.fillStyle=col;ctx.beginPath();
    if(shape==='tri'){ctx.moveTo(m[0]-tx*sz*0.6,m[1]-ty*sz*0.6);ctx.lineTo(m[0]+nx*sz*s2,m[1]+ny*sz*s2);ctx.lineTo(m[0]+tx*sz*0.6,m[1]+ty*sz*0.6);}
    else{const base=Math.atan2(ny*s2,nx*s2);ctx.arc(m[0],m[1],sz*0.6,base-Math.PI/2,base+Math.PI/2);}
    ctx.closePath();ctx.fill();
  }
}
// 颱風符號（與課本、中央氣象署相同的造型）：style='filled' 實心、'hollow' 空心
function drawTyphoonSymbol(ctx,x,y,r,col,style='filled'){ctx.save();ctx.strokeStyle=col;ctx.fillStyle=col;ctx.lineCap='round';
  const c=r*0.42,fill=style!=='hollow';
  const tail=(sg)=>{ctx.beginPath();ctx.moveTo(x-sg*c,y);ctx.bezierCurveTo(x-sg*c,y-sg*c*1.9,x+sg*r*0.25,y-sg*r*1.25,x+sg*r*0.75,y-sg*r*1.15);
    if(fill){ctx.bezierCurveTo(x+sg*r*0.1,y-sg*r*0.85,x+sg*c*0.1,y-sg*c*0.9,x+sg*c*0.3,y-sg*c*0.95);ctx.closePath();ctx.fill();}else{ctx.lineWidth=Math.max(1.5,r*0.16);ctx.stroke();}};
  tail(1);tail(-1);
  ctx.beginPath();ctx.arc(x,y,c,0,7);if(fill)ctx.fill();else{ctx.lineWidth=Math.max(1.5,r*0.16);ctx.stroke();}
  ctx.restore();}
// 颱風強度分級（顏色與課本一致）
const TY_CLS=[{k:'td',n:'熱帶性低氣壓',col:'#8e24aa',min:0},{k:'ts',n:'輕度颱風',col:'#1e5bd6',min:17.2},{k:'ty',n:'中度颱風',col:'#1b9e3e',min:32.7},{k:'sty',n:'強烈颱風',col:'#e0262b',min:51}];
function tyClass(v){let c=TY_CLS[0];for(const t of TY_CLS)if(v>=t.min)c=t;return c;}
function tyCat(v){const c=tyClass(v);return [c.n,c.col,c.k];}
function drawTySym(ctx,x,y,r,k){const c=TY_CLS.find(t=>t.k===k)||TY_CLS[3];ctx.save();
  if(k==='td'){ctx.strokeStyle=c.col;ctx.lineWidth=Math.max(1.5,r*0.16);ctx.beginPath();ctx.arc(x,y,r*0.55,0,7);ctx.stroke();const d=r*0.38;ctx.beginPath();ctx.moveTo(x-d,y-d);ctx.lineTo(x+d,y+d);ctx.moveTo(x+d,y-d);ctx.lineTo(x-d,y+d);ctx.stroke();}
  else drawTyphoonSymbol(ctx,x,y,r,c.col,k==='ts'?'hollow':'filled');ctx.restore();}
// 把符號畫成小圖片（給小測驗用）
const _symCache={};
function symImg(k,w=120,h=60){const key=k+w+'x'+h;if(_symCache[key])return _symCache[key];const cv=document.createElement('canvas');cv.width=w*2;cv.height=h*2;const x=cv.getContext('2d');x.scale(2,2);x.fillStyle='#fff';x.fillRect(0,0,w,h);x.lineWidth=3;
  if(k==='H'||k==='L'){x.font=`bold ${h*0.72}px sans-serif`;x.fillStyle=k==='H'?'#1a56c4':'#d12a2a';x.textAlign='center';x.textBaseline='middle';x.fillText(k,w/2,h/2+2);}
  else if(k==='iso'){x.strokeStyle='#28468c';x.lineWidth=2;for(let i=0;i<3;i++){x.beginPath();x.ellipse(w/2,h/2,12+i*13,7+i*7,0,0,7);x.stroke();}x.fillStyle='#28468c';x.font='10px sans-serif';x.fillText('1008',w/2+30,10);}
  else if(k==='cold'||k==='warm'||k==='stationary')drawFront(x,[[6,h*0.62],[w-6,h*0.62]],k,11,k!=='warm');
  else if(k==='occ'){x.strokeStyle='#8e24aa';x.fillStyle='#8e24aa';x.beginPath();x.moveTo(6,h*0.62);x.lineTo(w-6,h*0.62);x.stroke();for(let i=0;i<4;i++){const cx=18+i*(w-30)/3.2;x.beginPath();if(i%2===0){x.moveTo(cx-8,h*0.62);x.lineTo(cx,h*0.62-12);x.lineTo(cx+8,h*0.62);}else x.arc(cx,h*0.62,8,Math.PI,0);x.fill();}}
  else if(k==='typhoon'){drawTyphoonSymbol(x,w/2,h/2,h*0.36,'#d12a2a');}
  else if(['td','ts','ty','sty'].includes(k))drawTySym(x,w/2,h/2,h*0.36,k);
  return _symCache[key]=cv.toDataURL();}
// 依「冷暖場」決定鋒面符號朝向：phi(x,y)>0 為冷空氣一側
function drawFrontField(ctx,pts,type,sz,phi){
  const seg=[];let L=0;for(let i=0;i<pts.length-1;i++){const l=Math.hypot(pts[i+1][0]-pts[i][0],pts[i+1][1]-pts[i][1]);seg.push(l);L+=l;}
  const at=d=>{for(let i=0;i<seg.length;i++){if(d<=seg[i]){const t=seg[i]?d/seg[i]:0;return[pts[i][0]+(pts[i+1][0]-pts[i][0])*t,pts[i][1]+(pts[i+1][1]-pts[i][1])*t,Math.atan2(pts[i+1][1]-pts[i][1],pts[i+1][0]-pts[i][0])];}d-=seg[i];}const n=pts.length-1;return[pts[n][0],pts[n][1],0];};
  const blue='#1f5fd6',red='#d8262b',step=sz*3.2;ctx.lineWidth=Math.max(2.5,sz/3);ctx.lineJoin='round';
  let k=0;for(let d=0;d<L;d+=step,k++){
    const shape=type==='cold'?'tri':type==='warm'?'semi':(k%2?'semi':'tri');const col=shape==='tri'?blue:red;
    const a=at(d),b=at(Math.min(L,d+step));ctx.strokeStyle=type==='stationary'?col:(type==='cold'?blue:red);ctx.beginPath();ctx.moveTo(a[0],a[1]);
    for(let e=d+step/6;e<Math.min(L,d+step);e+=step/6){const q=at(e);ctx.lineTo(q[0],q[1]);}ctx.lineTo(b[0],b[1]);ctx.stroke();
    const m=at(d+step*0.5);const tx=Math.cos(m[2]),ty=Math.sin(m[2]);let nx=-ty,ny=tx;
    const warmDir=phi(m[0]+nx*sz,m[1]+ny*sz)<phi(m[0]-nx*sz,m[1]-ny*sz)?1:-1; // +1：法線方向指向暖空氣
    const toward=shape==='tri'?warmDir:-warmDir; nx*=toward;ny*=toward;
    ctx.fillStyle=col;ctx.beginPath();
    if(shape==='tri'){ctx.moveTo(m[0]-tx*sz*0.6,m[1]-ty*sz*0.6);ctx.lineTo(m[0]+nx*sz,m[1]+ny*sz);ctx.lineTo(m[0]+tx*sz*0.6,m[1]+ty*sz*0.6);}
    else{const base=Math.atan2(ny,nx);ctx.arc(m[0],m[1],sz*0.6,base-Math.PI/2,base+Math.PI/2);}
    ctx.closePath();ctx.fill();}}

/* ===== 簡易折線圖 ===== */
function lineChart(cv,cfg){fitCanvas(cv);const c=cv.getContext('2d');const W=cv.width,H=cv.height;const d=Math.min(window.devicePixelRatio||1,2);
  const pad={l:56*d,r:(cfg.y2?60:18)*d,t:22*d,b:36*d};c.clearRect(0,0,W,H);
  const X=v=>pad.l+(v-cfg.x0)/(cfg.x1-cfg.x0)*(W-pad.l-pad.r);
  const Y=(v,ax)=>{const a=ax||cfg.y;return H-pad.b-(v-a.min)/(a.max-a.min)*(H-pad.t-pad.b);};
  const css=getComputedStyle(document.body);const ink=css.getPropertyValue('--ink2')||'#555';
  c.font=`${12*d}px sans-serif`;c.strokeStyle='rgba(128,128,128,.25)';c.fillStyle=ink;c.lineWidth=1;
  for(let v=cfg.y.min;v<=cfg.y.max+1e-9;v+=cfg.y.step){const y=Y(v);c.beginPath();c.moveTo(pad.l,y);c.lineTo(W-pad.r,y);c.stroke();c.textAlign='right';c.fillStyle=cfg.y.color||ink;c.fillText(+v.toFixed(2),pad.l-6*d,y+4*d);}
  if(cfg.y2){for(let v=cfg.y2.min;v<=cfg.y2.max+1e-9;v+=cfg.y2.step){const y=Y(v,cfg.y2);c.textAlign='left';c.fillStyle=cfg.y2.color;c.fillText(v,W-pad.r+6*d,y+4*d);}}
  c.textAlign='center';c.fillStyle=ink;for(let v=Math.ceil(cfg.x0/cfg.xstep)*cfg.xstep;v<=cfg.x1;v+=cfg.xstep){c.fillText(v,X(v),H-pad.b+18*d);}
  c.save();c.translate(14*d,(H)/2);c.rotate(-Math.PI/2);c.fillStyle=cfg.y.color||ink;c.fillText(cfg.y.label,0,0);c.restore();
  if(cfg.y2){c.save();c.translate(W-10*d,H/2);c.rotate(Math.PI/2);c.fillStyle=cfg.y2.color;c.fillText(cfg.y2.label,0,0);c.restore();}
  for(const s of cfg.series){c.strokeStyle=s.color;c.lineWidth=(s.w||2)*d;c.setLineDash(s.dash?s.dash.map(v=>v*d):[]);c.beginPath();s.data.forEach(([x,y],i)=>{const px=X(x),py=Y(y,s.axis===2?cfg.y2:null);i?c.lineTo(px,py):c.moveTo(px,py);});c.stroke();c.setLineDash([]);
    if(s.dots){c.fillStyle=s.color;s.data.forEach(([x,y])=>{c.beginPath();c.arc(X(x),Y(y,s.axis===2?cfg.y2:null),2.2*d,0,7);c.fill();});}}
  if(cfg.marks)for(const m of cfg.marks){const x=X(m.x),y=Y(m.y);c.fillStyle=m.color||'#d12a2a';c.beginPath();c.arc(x,y,5*d,0,7);c.fill();c.font=`bold ${12*d}px sans-serif`;c.textAlign=m.align||'right';c.fillText(m.t,x+(m.align==='left'?8:-8)*d,y+(m.dy||-8)*d);}
  if(cfg.hoverX!=null){const x=X(cfg.hoverX);c.strokeStyle='rgba(128,128,128,.8)';c.beginPath();c.moveTo(x,pad.t);c.lineTo(x,H-pad.b);c.stroke();}
  return {X,Y,pad,W,H,d};}
