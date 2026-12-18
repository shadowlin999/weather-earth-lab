/* ===== 單元 4：颱風 ===== */
const TY_PODUL=[ // 楊柳颱風（2025）簡化路徑：[時間, 緯度, 經度, 近中心最大風速(公尺/秒)]，依公開資料整理之約略值
 ['8/07 20時',18.6,147.8,13],['8/08 08時',19.4,145.6,18],['8/08 20時',19.8,143.9,20],['8/09 08時',20.3,142.0,23],['8/09 20時',20.6,140.0,25],
 ['8/10 08時',20.8,137.9,27],['8/10 20時',20.9,135.8,28],['8/11 08時',21.1,133.4,30],['8/11 20時',21.4,131.0,32],['8/12 08時',21.7,128.4,34],
 ['8/12 20時',22.1,125.6,38],['8/13 08時',22.4,122.6,43],['8/13 13時',22.6,121.0,40],['8/13 20時',23.1,119.9,28],['8/14 08時',24.0,117.9,21],
 ['8/14 20時',25.0,116.0,15],['8/15 08時',26.0,114.0,11]];
const TY_CHAMPI=[ // 薔琵颱風（2026）簡化路徑：[臺灣時間, 緯度, 經度, 近中心最大風速(公尺/秒)]
 // 10/16～10/24 08時依美國聯合颱風警報中心（JTWC）定位、風速約略換算；宜蘭外海繞圈一段依新聞報導（午夜到宜蘭沿海、凌晨 1～2 時掠過南方澳再往東）補畫，皆為約略值
 ['10/16 08時',11.3,154.0,20],['10/16 20時',11.4,151.4,28],['10/17 08時',12.4,148.6,39],['10/17 20時',12.6,146.1,55],['10/18 08時',13.1,143.4,59],
 ['10/18 20時',13.5,141.4,55],['10/19 08時',14.0,139.2,61],['10/19 20時',14.8,137.6,63],['10/20 08時',15.9,135.6,59],['10/20 20時',17.0,133.0,71],
 ['10/21 08時',18.1,130.1,71],['10/21 20時',19.3,127.9,65],['10/22 08時',20.3,126.0,51],['10/22 20時',21.2,124.9,45],['10/23 08時',22.7,123.8,41],
 ['10/23 14時',23.7,123.4,43],['10/23 20時',24.9,122.8,42],['10/23 23時',24.8,122.2,40],['10/24 01時',24.6,121.9,38],['10/24 03時',24.35,122.05,36],
 ['10/24 05時',24.35,122.55,34],['10/24 08時',24.8,123.1,32],['10/24 11時',25.6,123.3,30],['10/24 14時',26.8,123.3,28]];
const tyHr=s=>{const m=s.match(/(\d+)\/(\d+) (\d+)時/);return Date.UTC(2026,+m[1]-1,+m[2],+m[3])/3600000;}; // 換成小時，方便依真實時間內插
const tyFmt=h=>{const d=new Date(Math.round(h)*3600000);return `${d.getUTCMonth()+1}/${d.getUTCDate()} ${String(d.getUTCHours()).padStart(2,'0')}時`;};
const CHAMPI_LEE=[121.75,23.35],CHAMPI_SPOTS={成功:[121.37,23.10],南方澳:[121.87,24.58]};
function tyFeel(v){return v<10.8?'風不太大':v<17.2?'大樹搖晃，走路吃力':v<32.7?'像高速公路上汽車的速度，樹枝折斷':v<51?'比高速公路汽車還快，大樹倒、屋頂被掀':'比汽車快很多，非常危險';}
// 中心氣壓：風速越大氣壓越低，但設下限 880 百帕，不會低於有紀錄以來最低的約 870 百帕
function tyP(v){return Math.round(Math.max(880,1008-0.034*v*v));}
const Typhoon=(()=>{
  let map,mapEA,mapTW,zoomUser=null,showYL=false,chPhase=-1,chain,info,mode='replay',idx=0,play=false,sst=29,high=6,ty=null,track=[],running=false,acc=0,summary=null,lastSST=29,lastHigh=6;
  const STORM={replay:TY_PODUL,champi:TY_CHAMPI};
  const H0=k=>tyHr(STORM[k][0][0]),HT=k=>tyHr(STORM[k][STORM[k].length-1][0])-H0(k); // 起點、總時數
  function init(cv,cb,ib){mapEA=map=new WeatherMap(cv,{box:[105,155,5,40]});map.cityList=['臺北','高雄','臺東'];
    mapTW=new WeatherMap(cv,{box:[118.6,126.4,21.0,27.4]});mapTW.cityList=['臺北','宜蘭','花蓮','高雄'];chain=cb;info=ib;
    map.cv.addEventListener('click',e=>{if(mode!=='lab')return;const r=map.cv.getBoundingClientRect();const x=(e.clientX-r.left)/r.width*map.cv.width,y=(e.clientY-r.top)/r.height*map.cv.height;const lo=map.lon(x),la=map.lat(y);
      if(map.isLand(lo,lo>0?la:la)){info.innerHTML='<h4>颱風不會在陸地上生成</h4><p>颱風需要<b>溫暖的海水</b>提供水蒸氣和能量，請點選海面。</p>';return;}start(lo,la);});
    setMode('replay');}
  function setMode(m){mode=m;play=false;running=false;$('#tPlay').textContent='▶ 播放';$$('#tMode .chip').forEach(b=>b.classList.toggle('on',b.dataset.m===m));$('#tReplay').style.display=m!=='lab'?'':'none';$('#tLab').style.display=m==='lab'?'':'none';
    $('#tChampi').style.display=m==='champi'?'':'none';map=mapEA;zoomUser=null;chPhase=-1;
    if(m!=='lab'){idx=0;$('#tIdx').max=HT(m);$('#tIdx').step=0.5;$('#tIdx').value=0;}
    if(m==='champi'){setIdx(0);LeeExplain.step(1);return;}
    if(m==='replay'){setIdx(0);
      info.innerHTML='<h4>楊柳颱風（2025 年 8 月）</h4><p>從颱風行進路線圖可以看出：颱風在<b>哪裡生成</b>、<b>往哪裡走</b>、<b>強度怎麼變化</b>、在<b>哪裡消散</b>。拖動時間滑桿或按播放。</p><p>課本問題：楊柳颱風通過臺灣南部時，強度是什麼？（答案在播放到 8/13 時揭曉）</p><p class="src">路徑為依公開報導整理的簡化示意，實際資料請查中央氣象署「颱風資料庫」。</p>';
      chain.show([{i:'🌊',t:'在關島附近的溫暖海面生成'},{i:'⬅️',t:'往西移動、逐漸增強',d:'up'},{i:'⛰️',t:'登陸臺東，受中央山脈破壞',d:'down'},{i:'🏞️',t:'進入陸地後減弱消散',d:'down'}],'楊柳颱風的一生');}
    else{ty=null;track=[];summary=null;map.state={highs:[],lows:[],fronts:[],typhoon:null,scatter:0.35,cityMarks:true};setHigh();
      info.innerHTML='<h4>🌀 颱風實驗室</h4><p>1. 調整<b>海水溫度</b>和<b>太平洋高氣壓</b>的勢力。<br>2. 在地圖的<b>海面上點一下</b>，讓颱風生成。<br>3. 觀察颱風怎麼走、強度怎麼變。</p>';
      chain.show([{i:'🌡️',t:'海水溫度'},{i:'💨',t:'水蒸氣多寡'},{i:'🌀',t:'颱風強弱'}],'試試看');}
  }
  // k＝從第一個點起算的小時數；依真實時間內插，所以颱風走得慢時，畫面上也會走得慢
  function interp(k){const P=STORM[mode],h=H0(mode)+k;let i=0;while(i<P.length-2&&tyHr(P[i+1][0])<=h)i++;const a=P[i],b=P[i+1];
    const f=clamp((h-tyHr(a[0]))/(tyHr(b[0])-tyHr(a[0])),0,1);return{lat:lerp(a[1],b[1],f),lon:lerp(a[2],b[2],f),v:lerp(a[3],b[3],f),t:tyFmt(h),i:f>=1?i+1:i,h};}
  function setIdx(k){idx=k;const s=interp(k);const tyS={lon:s.lon,lat:s.lat,v:s.v,p:tyP(s.v),r:0.9,cloudR:2.6+s.v/22};
    if(mode==='champi'){setChampi(s,tyS);return;}
    map.state={highs:[{lon:147,lat:30,p:1016,r:11},{lon:112,lat:36,p:1008,r:7,hideLabel:true}],lows:[],fronts:[],typhoon:tyS,scatter:0.3,cityMarks:true};
    const[c,col]=tyCat(s.v);$('#tData').innerHTML=`<div><span>時間</span><b>${s.t}</b></div><div><span>中心氣壓</span><b>${tyP(s.v)} 百帕</b></div><div><span>近中心最大風速</span><b>${s.v.toFixed(0)} 公尺／秒</b></div><div><span>強度</span><b style="color:${col}">${c}</b></div><div style="grid-column:1/-1"><span>風有多強？</span><b style="font-size:16px">${tyFeel(s.v)}</b></div>`;
    if(s.t.startsWith('8/13')&&s.i===12&&!setIdx.ans){setIdx.ans=1;chain.show([{i:'📍',t:'8/13 登陸臺東太麻里'},{i:'🌀',t:'通過臺灣南部時是「中度颱風」'},{i:'⛰️',t:'被中央山脈破壞後減弱',d:'down'}],'課本問題的答案');}
    if(s.i<12)setIdx.ans=0;}
  // ---- 薔琵：推力（太平洋高氣壓的引導氣流）與拉力（花東背風低壓） ----
  const ramp=(h,a,b)=>clamp((h-tyHr(a))/(tyHr(b)-tyHr(a)),0,1);
  function champiForces(h){const push=0.25+0.75*(1-ramp(h,'10/22 20時','10/23 20時'))+0.75*ramp(h,'10/24 05時','10/24 11時');
    const pull=ramp(h,'10/23 14時','10/23 23時')*(1-ramp(h,'10/24 03時','10/24 08時'));
    const pd=h<tyHr('10/24 05時')?[-0.6,0.8]:[0.15,1];return{push:clamp(push,0,1),pull,pd,foehn:ramp(h,'10/23 19時','10/23 23時')*(1-ramp(h,'10/24 05時','10/24 09時'))};}
  const CH_PH=[
    {until:'10/21 20時',zoom:false,h:'① 太平洋高氣壓推著走',p:'薔琵在溫暖的海面上生成，很快增強成<b>強烈颱風</b>。太平洋高氣壓像一位<b>推手</b>，用它南邊的風（白色箭頭＝推力）把颱風穩穩地推向西北方。',
      ch:[{i:'🌊',t:'溫暖海面生成'},{i:'🌀',t:'增強為強烈颱風',d:'up'},{i:'🅷',t:'高氣壓推向西北'}]},
    {until:'10/23 14時',zoom:true,h:'② 推手變弱、越走越慢',p:'越接近臺灣，高氣壓的推力<b>越來越弱</b>（白色箭頭變短），薔琵移動變慢，路徑也一直往西偏（氣象署說「路徑不斷西修」）。颱風太大，北邊的<b>共伴雲帶</b>卡在宜蘭、蘇花一帶，雨下得又久又多。',
      ch:[{i:'🅷',t:'推力變弱',d:'down'},{i:'🐢',t:'移動變慢',d:'down'},{i:'⬅️',t:'路徑往西偏、靠近臺灣'}]},
    {until:'10/24 05時',zoom:true,h:'③ 被地形拉住、原地繞一圈',p:'颱風的風吹過中央山脈，在<b>花東的背風面</b>形成一個<b>背風低壓</b>（橘色 L），把颱風往西南<b>拉</b>（橘色箭頭＝拉力）。推力太弱，拉力就占上風 → 薔琵在宜蘭外海<b>逆時針繞了一圈</b>，凌晨 1～2 時掠過南方澳（氣象署認定<b>沒有登陸</b>）。同一時間，臺東成功在半夜飆到 <b>39.3℃</b>（焚風）！看下方「背風低壓是怎麼來的？」<br><small>⚠️ 小提醒：颱風的風「逆時針轉」和路徑「繞一圈」是兩件不同的事。颱風自己轉，不會讓它繞圈；逆時針的風決定臺灣吹西風、背風低壓出現在花東。看下方「颱風的風為什麼是逆時鐘轉？」</small>',
      ch:[{i:'⛰️',t:'風翻過中央山脈'},{i:'🔥',t:'花東焚風、背風低壓'},{i:'🧲',t:'低壓把颱風拉過來'},{i:'🔄',t:'宜蘭外海繞一圈'}]},
    {until:null,zoom:true,h:'④ 西風把它帶走',p:'颱風離開臺灣附近，背風低壓跟著消失。到了比較北邊的地方，<b>西風帶</b>接手當推手，把薔琵往北、往東北推走，移動<b>變快</b>，強度也逐漸減弱。',
      ch:[{i:'↗️',t:'西風帶推向東北'},{i:'💨',t:'移動加快',d:'up'},{i:'🌀',t:'逐漸減弱',d:'down'}]}];
  function setChampi(s,tyS){const F=champiForces(s.h);let ph=CH_PH.findIndex(p=>!p.until||s.h<tyHr(p.until));
    if(ph!==chPhase){chPhase=ph;const P=CH_PH[ph];info.innerHTML=`<h4>🌀 薔琵颱風（2026 年 10 月）　${P.h}</h4><p>${P.p}</p><p class="src">路徑依美國聯合颱風警報中心（JTWC）定位與新聞報導整理的簡化示意，風速為約略值；正式資料請查中央氣象署「颱風資料庫」。</p>`;chain.show(P.ch,'薔琵的一生');}
    map=(zoomUser??CH_PH[ph].zoom)?mapTW:mapEA;$$('#tZoom .chip').forEach(b=>b.classList.toggle('on',(b.dataset.z==='tw')===(map===mapTW)));
    const lows=F.pull>0.05?[{lon:CHAMPI_LEE[0],lat:CHAMPI_LEE[1],p:1008-6*F.pull,r:0.55,hideLabel:true}]:[];
    for(const m of [mapEA,mapTW])m.state={highs:[{lon:136+6*ramp(s.h,'10/23 08時','10/24 08時'),lat:29,p:1016,r:9}],lows,fronts:[],typhoon:m===mapTW?{...tyS,cloudR:1.1+s.v/45}:tyS,scatter:m===mapTW?0.1:0.3,cityMarks:true}; // 放大圖的雲縮小，才看得到臺灣和路徑
    const[c,col]=tyCat(s.v);const bar=(v,cl)=>`<span style="display:block;height:12px;border-radius:6px;background:var(--chip);margin-top:4px"><span style="display:block;height:100%;width:${Math.round(v*100)}%;background:${cl};border-radius:6px"></span></span>`;
    $('#tData').innerHTML=`<div><span>時間（臺灣時間）</span><b>${s.t}</b></div><div><span>強度</span><b style="color:${col}">${c}</b></div><div><span>近中心最大風速</span><b>${s.v.toFixed(0)} 公尺／秒</b></div><div><span>中心氣壓</span><b>${tyP(s.v)} 百帕</b></div>`+
      `<div><span>🅷 高氣壓的推力</span>${bar(F.push,'#9fb3c8')}</div><div><span>🧲 背風低壓的拉力</span>${bar(F.pull,'#f08a24')}</div>`;}
  function drawChampi(ctx,m){if(mode!=='champi')return;const s=interp(idx),F=champiForces(s.h);const fs=Math.max(12,m.W/62);const k=m===mapTW?1:0.45;
    const arrow=(x,y,dx,dy,len,col,txt)=>{if(len<4)return;const L=Math.hypot(dx,dy),ux=dx/L,uy=dy/L,ex=x+ux*len,ey=y+uy*len,hw=Math.max(7,fs*0.55);ctx.save();ctx.strokeStyle=col;ctx.fillStyle=col;ctx.lineWidth=Math.max(5,fs*0.4);ctx.lineCap='round';ctx.shadowColor='rgba(0,0,0,.6)';ctx.shadowBlur=4;
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(ex-ux*hw,ey-uy*hw);ctx.stroke();ctx.beginPath();ctx.moveTo(ex+ux*hw*0.4,ey+uy*hw*0.4);ctx.lineTo(ex-ux*hw*1.4-uy*hw,ey-uy*hw*1.4+ux*hw);ctx.lineTo(ex-ux*hw*1.4+uy*hw,ey-uy*hw*1.4-ux*hw);ctx.fill();
      if(txt){ctx.font=`bold ${fs}px sans-serif`;ctx.fillStyle='#fff';ctx.textAlign=ux<0?'right':'left';ctx.fillText(txt,ex+(ux<0?-8:8),ey+(uy>0?fs:-6));}ctx.restore();};
    const x=m.px(s.lon),y=m.py(s.lat),R=Math.min(m.W,m.H)*0.2;
    arrow(x,y,F.pd[0],-F.pd[1],R*F.push,'rgba(255,255,255,.95)','推力');
    if(F.pull>0.05){const lx=m.px(CHAMPI_LEE[0]),ly=m.py(CHAMPI_LEE[1]);const pul=0.5+0.5*Math.sin(m.t*5);
      ctx.save();ctx.font=`bold ${fs*1.6*k+fs*0.6}px sans-serif`;ctx.textAlign='center';ctx.fillStyle=`rgba(240,138,36,${0.5+0.5*F.pull})`;ctx.shadowColor='#000';ctx.shadowBlur=6;ctx.fillText('L',lx,ly+fs*0.5);
      ctx.font=`bold ${fs*0.85}px sans-serif`;ctx.fillText('背風低壓',lx-fs*0.3,ly+fs*1.8);ctx.restore();
      ctx.save();ctx.strokeStyle=`rgba(240,138,36,${0.4*pul*F.pull})`;ctx.lineWidth=3;ctx.beginPath();ctx.arc(lx,ly,fs*(1.2+pul),0,7);ctx.stroke();ctx.restore();
      arrow(x,y,lx-x,ly-y,R*0.9*F.pull,'#f08a24','拉力');}
    if(m===mapTW){ctx.save();ctx.font=`bold ${fs*0.9}px sans-serif`;ctx.shadowColor='#000';ctx.shadowBlur=4;
      for(const[n,[lo,la]]of Object.entries(CHAMPI_SPOTS)){const sx=m.px(lo),sy=m.py(la);ctx.fillStyle='#ffe14d';ctx.beginPath();ctx.arc(sx,sy,4,0,7);ctx.fill();
        const hot=n==='成功'&&F.foehn>0.05;ctx.fillStyle=hot?`rgb(255,${Math.round(200-150*F.foehn)},80)`:'#ffe14d';ctx.textAlign='right';ctx.fillText(hot?`成功 ${(30+9.3*F.foehn).toFixed(1)}℃ 🔥焚風`:n,sx-7,sy+(n==='南方澳'?-6:fs*0.4));}
      ctx.restore();}
    if(showYL){ctx.save();ctx.setLineDash([3,6]);ctx.strokeStyle='rgba(255,105,180,.95)';ctx.lineWidth=3;ctx.beginPath();TY_PODUL.forEach((p,i)=>{const X=m.px(p[2]),Y=m.py(p[1]);i?ctx.lineTo(X,Y):ctx.moveTo(X,Y);});ctx.stroke();ctx.setLineDash([]);
      const q=TY_PODUL[m===mapTW?11:6];ctx.font=`bold ${fs*0.9}px sans-serif`;ctx.fillStyle='#ff69b4';ctx.shadowColor='#000';ctx.shadowBlur=4;ctx.textAlign='center';ctx.fillText('楊柳：推力強，幾乎走直線',m.px(q[2]),m.py(q[1])+fs*1.6);ctx.restore();}}
  function drawTrack(ctx,m){const P=STORM[mode],rp=mode!=='lab';let pts=track;
    if(rp){const s=interp(idx);pts=P.slice(0,s.i+1).map(p=>({lat:p[1],lon:p[2],v:p[3]}));if(s.i<P.length-1)pts.push({lat:s.lat,lon:s.lon,v:s.v,now:1});}
    if(rp){ctx.setLineDash([6,6]);ctx.strokeStyle='rgba(160,160,160,.7)';ctx.lineWidth=2;ctx.beginPath();P.forEach((p,i)=>{const x=m.px(p[2]),y=m.py(p[1]);i?ctx.lineTo(x,y):ctx.moveTo(x,y);});ctx.stroke();ctx.setLineDash([]);}
    for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i];ctx.strokeStyle=tyCat(b.v)[1];ctx.lineWidth=Math.max(4,m.W/200);ctx.beginPath();ctx.moveTo(m.px(a.lon),m.py(a.lat));ctx.lineTo(m.px(b.lon),m.py(b.lat));ctx.stroke();}
    const step=rp?1:6;ctx.font=`${Math.max(11,m.W/85)}px sans-serif`;
    pts.forEach((p,i)=>{if(i%step||p.now)return;if(rp&&m.px(p.lon)<-20)return;const x=m.px(p.lon),y=m.py(p.lat);ctx.save();ctx.fillStyle='rgba(255,255,255,.75)';ctx.beginPath();ctx.arc(x,y,Math.max(6,m.W/110),0,7);ctx.fill();ctx.restore();drawTySym(ctx,x,y,Math.max(7,m.W/95),tyCat(p.v)[2]);
      const lab=mode==='replay'?i%2===1:m===mapTW?/(08|20)時/.test(P[i][0])&&tyHr(P[i][0])>=tyHr('10/22 20時'):i%4===0;
      if(rp&&lab){ctx.fillStyle=m.mode==='chart'?'#333':'#fff';ctx.fillText(m===mapTW&&mode==='champi'?P[i][0]:P[i][0].split(' ')[0],x+6,y-8);}});
    // 圖例
    const fs=Math.max(11,m.W/80);ctx.font=`${fs}px sans-serif`;let lx=10;const ly=m.H-fs*1.2;ctx.fillStyle='rgba(0,0,0,.5)';roundRect(ctx,6,ly-fs*1.35,fs*28,fs*2,6);ctx.fill();
    TY_CLS.forEach(c=>{ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(lx+fs*0.8,ly-fs*0.35,fs*0.62,0,7);ctx.fill();drawTySym(ctx,lx+fs*0.8,ly-fs*0.35,fs*0.62,c.k);ctx.fillStyle='#fff';ctx.fillText(c.n,lx+fs*1.6,ly);lx+=ctx.measureText(c.n).width+fs*2.4;});}
  function setHigh(){const h=high/10;if(mode!=='lab')return;const st=map.state;st.highs=[{lon:152-h*14,lat:26+h*4,p:1008+high*1.4,r:9+h*8}];}

  let showSST=true,showHigh=true,sstCv=null,sstKey='';
  function sstAt(lo,la){return effSST()-Math.max(0,la-22)*0.45;}
  function sstColor(v){const st=[[25,[70,110,200]],[26.5,[120,190,230]],[26.51,[255,235,120]],[27.5,[255,190,70]],[28.5,[245,120,40]],[30,[210,40,30]]];if(v<=st[0][0])return st[0][1];for(let i=0;i<st.length-1;i++)if(v<=st[i+1][0]){const t=(v-st[i][0])/(st[i+1][0]-st[i][0]);return st[i][1].map((c,k)=>c+(st[i+1][1][k]-c)*t);}return st[st.length-1][1];}
  function drawLabOverlay(ctx,m){if(mode!=='lab')return;
    if(showSST){const key=effSST().toFixed(2)+m.W;if(key!==sstKey||!sstCv){sstKey=key;sstCv=document.createElement('canvas');const cw=Math.ceil(m.W/8),ch=Math.ceil(m.H/8);sstCv.width=cw;sstCv.height=ch;const c=sstCv.getContext('2d');const img=c.createImageData(cw,ch);
        for(let j=0;j<ch;j++){const la=m.lat(j*8+4);for(let i=0;i<cw;i++){const lo=m.lon(i*8+4);const k=(j*cw+i)*4;if(m.isLand(lo,la)){img.data[k+3]=0;continue;}const col=sstColor(sstAt(lo,la));img.data[k]=col[0];img.data[k+1]=col[1];img.data[k+2]=col[2];img.data[k+3]=85;}}c.putImageData(img,0,0);}
      ctx.save();ctx.imageSmoothingEnabled=true;ctx.drawImage(sstCv,0,0,m.W,m.H);
      // 26.5℃ 與 28.5℃ 等溫線（隨緯度變化，所以是一條緯線）
      const fs=Math.max(12,m.W/70);ctx.font=`bold ${fs}px sans-serif`;
      for(const [T,col,txt] of [[26.5,'#1d4ed8','26.5℃：颱風能長大的最低海水溫度（往北更冷）'],[28.5,'#b91c1c','28.5℃ 以上：颱風很容易變強']]){const la=22+(effSST()-T)/0.45;if(la<m.box[2]||la>m.box[3])continue;const y=m.py(la);ctx.strokeStyle=col;ctx.lineWidth=3;ctx.setLineDash([10,6]);ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(m.W,y);ctx.stroke();ctx.setLineDash([]);
        const w=ctx.measureText(txt).width+14;ctx.fillStyle='rgba(255,255,255,.88)';roundRect(ctx,m.W-w-8,y-fs*1.6,w,fs*1.4,6);ctx.fill();ctx.fillStyle=col;ctx.fillText(txt,m.W-w-1,y-fs*0.5);}
      // 色階
      const bx=10,by=10,bw=Math.max(180,m.W/4.5),bh=fs*1.1;const lg=ctx.createLinearGradient(bx,0,bx+bw,0);[25,26.5,26.51,27.5,28.5,30].forEach(v=>{const c=sstColor(v);lg.addColorStop((v-25)/5,`rgb(${c.join(',')})`);});
      ctx.fillStyle='rgba(0,0,0,.55)';roundRect(ctx,bx-6,by-6,bw+12,bh+fs*2.4,8);ctx.fill();ctx.fillStyle=lg;ctx.fillRect(bx,by+fs*1.3,bw,bh);ctx.fillStyle='#fff';ctx.font=`${fs*0.9}px sans-serif`;ctx.fillText('海水溫度',bx,by+fs*0.9);ctx.fillText('25℃',bx,by+fs*3.3);ctx.textAlign='right';ctx.fillText('30℃',bx+bw,by+fs*3.3);ctx.textAlign='left';
      ctx.restore();}
    if(showHigh){const h=high/10;const cx=m.px(152-h*14),cy=m.py(26+h*4);const rx=(8+h*14)*m.scale,ry=(5+h*3.5)*m.scale;
      ctx.save();const g=ctx.createRadialGradient(cx,cy,5,cx,cy,rx);g.addColorStop(0,'rgba(255,255,255,.35)');g.addColorStop(1,'rgba(255,255,255,.05)');ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(cx,cy,rx,ry,0,0,7);ctx.fill();
      ctx.strokeStyle='rgba(255,255,255,.95)';ctx.lineWidth=3;ctx.setLineDash([12,8]);ctx.stroke();ctx.setLineDash([]);
      const fs=Math.max(13,m.W/60);ctx.font=`bold ${fs*1.8}px sans-serif`;ctx.fillStyle='#1a56c4';ctx.textAlign='center';ctx.fillText('H',cx,cy+fs*0.6);ctx.font=`bold ${fs}px sans-serif`;ctx.fillStyle='#fff';ctx.shadowColor='#000';ctx.shadowBlur=4;ctx.fillText('太平洋高氣壓的範圍',cx,cy-ry-fs*0.5);ctx.textAlign='left';ctx.shadowBlur=0;
      // 引導氣流：颱風會被這些箭頭推著走
      ctx.strokeStyle='rgba(255,255,255,.85)';ctx.fillStyle='rgba(255,255,255,.85)';ctx.lineWidth=2;
      for(let lo=108;lo<=154;lo+=4)for(let la=8;la<=38;la+=3.5){if(m.isLand(lo,la))continue;const[u,v]=steer(lo,la);const L=Math.hypot(u,v);if(L<1e-4)continue;const x=m.px(lo),y=m.py(la);const dx=u/L,dy=-v/L;const len=Math.min(1,L/0.25)*m.scale*2.2+6;
        ctx.beginPath();ctx.moveTo(x-dx*len/2,y-dy*len/2);ctx.lineTo(x+dx*len/2,y+dy*len/2);ctx.stroke();ctx.beginPath();ctx.moveTo(x+dx*len/2,y+dy*len/2);ctx.lineTo(x+dx*len/2-dx*6-dy*4,y+dy*len/2-dy*6+dx*4);ctx.lineTo(x+dx*len/2-dx*6+dy*4,y+dy*len/2-dy*6-dx*4);ctx.fill();}
      ctx.restore();}}
  function steer(lo,la){const h=high/10;const wst=smooth(clamp((la-(24+h*8))/6,0,1));
    let u=-(0.10+0.12*h),v=0.02+0.12*Math.pow(1-h,1.5);
    u=u*(1-wst)+wst*0.22;v=v*(1-wst)+wst*0.14; // 到了高緯度，被西風帶往東北吹
    return[u,v];}
  function effSST(){return sst+G.dT*0.8;}
  function start(lo,la){ty={lon:lo,lat:la,v:12,p:tyP(12),r:0.9,cloudR:3,max:12,maxAt:null,landfall:null,born:[lo,la]};track=[{lon:lo,lat:la,v:12}];running=true;summary=null;map.state.typhoon=ty;setHigh();$('#tSum').innerHTML='';}
  function stepLab(){if(!running||!ty)return;const[u,v]=steer(ty.lon,ty.lat);ty.lon+=u*1.6;ty.lat+=v*1.6;
    const land=map.isLand(ty.lon,ty.lat);const tw=ty.lon>119.5&&ty.lon<122.2&&ty.lat>21.8&&ty.lat<25.4;
    const s=effSST()-Math.max(0,ty.lat-22)*0.45;
    if(land){ty.v-=tw?(0.09*ty.v+0.8):(0.05*ty.v+0.4);if(!ty.landfall)ty.landfall=tw?'臺灣':'陸地';}
    else{if(s>26.5){const vm=20*(s-26.5)+15;ty.v+=0.9*(s-26.5)*(1-ty.v/vm)*0.6;}else ty.v+=0.35*(s-26.5);}
    ty.v=clamp(ty.v,0,75);ty.p=tyP(ty.v);ty.cloudR=2.4+ty.v/20;if(ty.v>ty.max){ty.max=ty.v;ty.maxAt=[ty.lon,ty.lat];}
    track.push({lon:ty.lon,lat:ty.lat,v:ty.v});
    const[c,col]=tyCat(ty.v);$('#tData').innerHTML=`<div><span>中心氣壓</span><b>${ty.p} 百帕</b></div><div><span>近中心最大風速</span><b>${ty.v.toFixed(0)} 公尺／秒</b></div><div><span>強度</span><b style="color:${col}">${c}</b></div><div><span>腳下海水溫度</span><b>${land?'（在陸地上）':s.toFixed(1)+'℃'}</b></div><div style="grid-column:1/-1"><span>風有多強？</span><b style="font-size:16px">${tyFeel(ty.v)}</b></div>`;
    if(ty.v<10||ty.lon<105||ty.lon>156||ty.lat>40||ty.lat<4||track.length>600){running=false;finish();}}
  function finish(){const[mc]=tyCat(ty.max);const msgs=[];
    if(ty.max<17.2)msgs.push('海水溫度不夠高，水蒸氣和能量不足，<b>沒能長成颱風</b>就消散了。');else msgs.push(`最強時是 <b>${mc}</b>（中心氣壓約 ${tyP(ty.max)} 百帕）。`);
    if(ty.landfall==='臺灣')msgs.push('颱風<b>侵襲臺灣</b>！碰到中央山脈後結構被破壞，強度明顯減弱。');else if(ty.landfall)msgs.push('颱風登陸陸地後，失去海水供應的水蒸氣，逐漸減弱消散。');
    if(ty.lat>30&&!ty.landfall)msgs.push('颱風往北轉向，到了較冷的海面後減弱。');
    $('#tSum').innerHTML='<h4>實驗結果</h4><p>'+msgs.join('<br>')+'</p>';
    const hi=high>=6;chain.show([{i:'🌡️',t:`海水 ${effSST().toFixed(1)}℃`,d:effSST()>=28.5?'up':effSST()<27?'down':''},{i:'💨',t:'水蒸氣與能量',d:effSST()>=28.5?'up':effSST()<27?'down':''},{i:'🌀',t:`最強：${mc}`},{i:'🧭',t:hi?'高氣壓強 → 往西走':'高氣壓弱 → 往北轉'},{i:'🏝️',t:ty.landfall==='臺灣'?'侵襲臺灣':'沒有直接侵襲臺灣'}],'實驗結果的連鎖反應');}
  function frame(t,dt){if(fitCanvas(map.cv)){mapEA.resize();mapTW.resize();}
    if(mode!=='lab'&&play){let sp=24;if(mode==='champi'){const h=H0(mode)+idx;sp=h>=tyHr('10/23 14時')&&h<tyHr('10/24 08時')?3:h>=tyHr('10/22 08時')?10:30;} // 每秒走幾小時；繞圈時放慢
      idx+=dt*sp;if(idx>=HT(mode)){idx=HT(mode);play=false;$('#tPlay').textContent='▶ 播放';}$('#tIdx').value=idx;setIdx(idx);}
    if(mode==='lab'&&running){acc+=dt;while(acc>0.05){acc-=0.05;stepLab();if(!running)break;}}
    map.mode=$('#tView').dataset.v||'sat';map.overlays=[drawLabOverlay,drawTrack,drawChampi];if(map.W!==map.cv.width)map.resize();map.draw(t);LeeExplain.frame(dt);SpinExplain.frame(dt);}
  return {init,setMode,frame,setIdx,togglePlay(){play=!play;if(play&&idx>=HT(mode))idx=0;$('#tPlay').textContent=play?'⏸ 暫停':'▶ 播放';},
    set sst(v){const up=v>lastSST;sst=v;lastSST=v;chain.show(up?[{i:'🌡️',t:'海水溫度',d:'up'},{i:'💨',t:'蒸發旺盛、水蒸氣多',d:'up'},{i:'🌀',t:'颱風能量多、更強',d:'up'}]:[{i:'🌡️',t:'海水溫度',d:'down'},{i:'💨',t:'水蒸氣少',d:'down'},{i:'🌀',t:'颱風不易增強',d:'down'}],'你改變了海水溫度');},
    set high(v){high=v;setHigh();chain.show(v>=6?[{i:'🅷',t:'太平洋高氣壓強、往西伸',d:'up'},{i:'⬅️',t:'颱風被推著往西走'},{i:'🏝️',t:'較可能侵襲臺灣',d:'up'}]:[{i:'🅷',t:'太平洋高氣壓弱、往東退',d:'down'},{i:'↗️',t:'颱風容易往北轉向'},{i:'🗾',t:'較可能往日本方向',d:''}],'你改變了太平洋高氣壓');},
    get sstEff(){return effSST()},quick(){start(146,15);},set showSST(v){showSST=v;},set showYL(v){showYL=v;},zoom(z){zoomUser=z==='tw';setIdx(idx);},set showHigh(v){showHigh=v;}};
})();

/* ---- 背風低壓與焚風：分步驟動畫（配合薔琵） ---- */
const LeeExplain=(()=>{
  let cv,ctx,st=1,T=0,auto=false,autoT=0;
  const TXT={
    1:['① 颱風的風從西邊吹過臺灣','薔琵在臺灣<b>東北方</b>的海上，颱風的風是<b>逆時針</b>旋轉的。這時候吹到臺灣的是<b>從西邊來的風</b>，風必須翻過高高的<b>中央山脈</b>，才能到達花蓮、臺東。'],
    2:['② 爬山：越高越冷，水氣變成雨','空氣沿著山坡往上爬，<b>越高越冷</b>（每升高 100 公尺約冷 0.6℃）。空氣裡的水蒸氣遇冷凝結成雲，在山的<b>西邊</b>下雨，空氣裡的水分就<b>變少</b>了。<br><small>（圖上小圓點的顏色：藍＝冷、紅＝熱）</small>'],
    3:['③ 下山：越往下越熱，變成焚風','翻過山頂後，空氣往下沉時會被壓縮、變熱（還記得寶特瓶打氣會變熱嗎？）。<b>乾燥</b>的空氣沿著山坡往下衝，每下降 100 公尺約<b>熱 1℃</b>，比爬山時變冷得還多。所以到了東部山腳，就變成<b>又熱又乾的焚風</b>。薔琵經過時，臺東成功在<b>半夜</b>測到 <b>39.3℃</b>！<br><small>（圖上小圓點的顏色：藍＝冷、紅＝熱）</small>'],
    4:['④ 背風低壓把颱風拉過來','下山的空氣<b>又熱又輕</b>，花東沿海的氣壓就變低，形成一個小小的<b>背風低壓</b>（L）。它像<b>吸塵器</b>一樣把颱風中心往西南拉。這時太平洋高氣壓的<b>推力剛好很弱</b>，颱風就被拉過來，在宜蘭外海<b>繞了一圈</b>才離開。2024 年的凱米颱風也發生過類似的打轉。']};
  const CH={1:[{i:'🌀',t:'颱風在東北方、逆時針轉'},{i:'➡️',t:'臺灣吹西風'},{i:'⛰️',t:'風要翻過中央山脈'}],
    2:[{i:'⬆️',t:'空氣爬山'},{i:'🥶',t:'越高越冷',d:'down'},{i:'🌧️',t:'西邊下雨、水分變少',d:'down'}],
    3:[{i:'⬇️',t:'空氣下山'},{i:'🔥',t:'越往下越熱',d:'up'},{i:'🏜️',t:'東部又熱又乾（焚風）'}],
    4:[{i:'🔥',t:'花東空氣變熱變輕'},{i:'🅻',t:'形成背風低壓',d:'down'},{i:'🧲',t:'把颱風拉過來'},{i:'🔄',t:'推力弱 → 原地打轉'}]};
  let chainBox=null;
  function init(c,cb){cv=c;ctx=cv.getContext('2d');chainBox=cb;}
  function step(n){st=n;T=0;$$('#tLeeSteps .chip').forEach(b=>b.classList.toggle('on',+b.dataset.s===n));const[h,p]=TXT[n];$('#tLeeTxt').innerHTML=`<h4>${h}</h4><p>${p}</p>`;if(chainBox)chainBox.show(CH[n],'背風低壓是怎麼來的？');}
  function setAuto(v){auto=v;autoT=0;$('#tLeeAuto').textContent=auto?'⏸ 停止自動播放':'▶ 自動播放四個步驟';}
  // 俯視圖（臺灣附近）
  const TB=[115.8,127.8,21.6,25.75]; // 寬高比接近真實比例
  const tx=lo=>(lo-TB[0])/(TB[1]-TB[0])*800,ty=la=>(TB[3]-la)/(TB[3]-TB[2])*300;
  function arrowP(x,y,ang,len,col,w=4){const ex=x+Math.cos(ang)*len,ey=y+Math.sin(ang)*len;ctx.strokeStyle=col;ctx.fillStyle=col;ctx.lineWidth=w;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(ex,ey);ctx.stroke();
    ctx.beginPath();ctx.moveTo(ex+Math.cos(ang)*8,ey+Math.sin(ang)*8);ctx.lineTo(ex+Math.cos(ang+2.4)*10,ey+Math.sin(ang+2.4)*10);ctx.lineTo(ex+Math.cos(ang-2.4)*10,ey+Math.sin(ang-2.4)*10);ctx.fill();}
  function label(x,y,t,col='#10324f',bg='rgba(255,255,255,.9)',fs=16){ctx.font=`bold ${fs}px sans-serif`;const w=ctx.measureText(t).width+14;ctx.fillStyle=bg;roundRect(ctx,x-w/2,y-fs,w,fs*1.55,7);ctx.fill();ctx.fillStyle=col;ctx.textAlign='center';ctx.fillText(t,x,y+fs*0.3);ctx.textAlign='left';}
  function topView(){ctx.fillStyle='#2f6fa8';ctx.fillRect(0,0,800,300);
    ctx.beginPath();for(const r of EA_RINGS){r.forEach(([x,y],i)=>i?ctx.lineTo(tx(x),ty(y)):ctx.moveTo(tx(x),ty(y)));ctx.closePath();}ctx.fillStyle='#7da35a';ctx.fill('evenodd');
    // 中央山脈
    ctx.strokeStyle='#8b6b43';ctx.lineWidth=7;ctx.lineCap='round';ctx.beginPath();for(let la=22.2;la<=24.9;la+=0.1){const x=tx(ridgeLon(la)),y=ty(la);la<22.25?ctx.moveTo(x,y):ctx.lineTo(x,y);}ctx.stroke();
    ctx.fillStyle='#fff';ctx.font='bold 13px sans-serif';ctx.fillText('中央山脈',tx(120.55),ty(23.75));
    // 颱風
    let cx=122.6,cy=25.0;if(st===4){const a=T*0.9;cx=122.35+0.35*Math.cos(a);cy=24.75+0.3*Math.sin(a);}
    const X=tx(cx),Y=ty(cy);for(let r=1;r<=3;r++){ctx.strokeStyle=`rgba(255,255,255,${0.75-r*0.17})`;ctx.lineWidth=3;const R=r*26;const a0=-T*1.5+r;ctx.beginPath();ctx.arc(X,Y,R,a0,a0-4.2,true);ctx.stroke();
      const ae=a0-4.2;ctx.save();ctx.translate(X+Math.cos(ae)*R,Y+Math.sin(ae)*R);ctx.rotate(ae);ctx.fillStyle=ctx.strokeStyle;ctx.beginPath();ctx.moveTo(0,-9);ctx.lineTo(-6,2);ctx.lineTo(6,2);ctx.fill();ctx.restore();} // 逆時針（畫布上看是逆時針）
    drawTySym(ctx,X,Y,13,'ty');
    if(st===1){label(X+175,Y+70,'颱風（逆時針旋轉）');
      for(let k=0;k<5;k++){const la=22.4+k*0.55,f=(T*0.5+k*0.2)%1;const x0=tx(119.0),x1=tx(122.0);const x=lerp(x0,x1,f);arrowP(x-40,ty(la),0,40,'rgba(255,255,255,.95)',4);}
      label(tx(118.6),ty(22.05),'吹西風 ➜ 要翻過山','#b24a00');}
    if(st===4){const lx=tx(CHAMPI_LEE[0]),ly=ty(CHAMPI_LEE[1]);const pul=0.5+0.5*Math.sin(T*5);
      ctx.fillStyle='rgba(240,138,36,.35)';ctx.beginPath();ctx.arc(lx,ly,24+10*pul,0,7);ctx.fill();ctx.font='bold 34px sans-serif';ctx.fillStyle='#f08a24';ctx.textAlign='center';ctx.fillText('L',lx,ly+12);ctx.textAlign='left';
      label(lx+30,ly+52,'背風低壓（熱、輕、氣壓低）','#b24a00');
      const ang=Math.atan2(ly-Y,lx-X);arrowP(X,Y,ang,Math.hypot(lx-X,ly-Y)*0.55,'#f08a24',6);
      arrowP(X,Y,-Math.PI/2-0.4,26,'rgba(255,255,255,.95)',5);label(X+90,Y-60,'推力很弱 ↑','#10324f');
      ctx.strokeStyle='rgba(255,225,77,.9)';ctx.setLineDash([5,5]);ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(tx(122.35),ty(24.75),0.35/(TB[1]-TB[0])*800,0.3/(TB[3]-TB[2])*300,0,0,7);ctx.stroke();ctx.setLineDash([]);
      label(tx(124.4),ty(23.9),'颱風被拉住、繞一圈','#7a5a00');}}
  // 側面圖（西 → 東切過中央山脈到臺東成功）
  const HT=2500,G=x=>HT*Math.exp(-(((x-430)/120)**2))+(x>110&&x<700?60:0); // 地形高度（公尺），山頂在中間
  const sx=x=>x,sy=h=>235-h/HT*150;
  function tAt(x){const top=29-0.6*HT/100;if(x<=430)return 29-0.6*G(x)/100;return top+1.0*(HT-G(x))/100;}
  function tCol(t){const a=clamp((t-14)/(39-14),0,1);return `rgb(${Math.round(60+195*a)},${Math.round(130+20*(1-Math.abs(a-0.5)*2))},${Math.round(230-200*a)})`;}
  function sideView(){const g=ctx.createLinearGradient(0,0,0,300);g.addColorStop(0,'#bfe0f7');g.addColorStop(1,'#eaf6ff');ctx.fillStyle=g;ctx.fillRect(0,0,800,300);
    ctx.fillStyle='#2f6fa8';ctx.fillRect(0,235,110,65);ctx.fillRect(700,235,100,65);
    ctx.beginPath();ctx.moveTo(110,235);for(let x=110;x<=700;x+=4)ctx.lineTo(sx(x),sy(G(x)));ctx.lineTo(700,235);ctx.lineTo(700,300);ctx.lineTo(110,300);ctx.closePath();
    const tg=ctx.createLinearGradient(0,80,0,235);tg.addColorStop(0,'#bdb6a8');tg.addColorStop(0.5,'#7b8a4f');tg.addColorStop(1,'#5e9a45');ctx.fillStyle=tg;ctx.fill();
    ctx.fillStyle='#fff';ctx.font='13px sans-serif';ctx.fillText('西',8,258);ctx.textAlign='right';ctx.fillText('東（成功）',794,258);ctx.textAlign='left';
    // 雲和雨（西坡）
    const cA=st===2?1:0.6;ctx.fillStyle=`rgba(95,105,125,${0.85*cA})`;for(let i=0;i<7;i++){ctx.beginPath();ctx.arc(250+i*24,sy(G(250+i*24))-55+(i%2)*10,22,0,7);ctx.fill();}
    ctx.strokeStyle=`rgba(70,150,255,${cA})`;ctx.lineWidth=2;for(let x=240;x<410;x+=11){const o=(T*120+x*7)%26;ctx.beginPath();ctx.moveTo(x,sy(G(x))-35+o);ctx.lineTo(x-3,sy(G(x))-25+o);ctx.stroke();}
    // 氣流粒子
    const N=26;for(let k=0;k<N;k++){const f=((T*0.12+k/N)%1);const x=40+f*740;if(st===2&&x>440)continue;const h=G(clamp(x,110,700));const y=sy(h)-24-6*Math.sin(k);const t=tAt(x);
      ctx.fillStyle=tCol(t);ctx.beginPath();ctx.arc(x,y,7,0,7);ctx.fill();ctx.strokeStyle='rgba(255,255,255,.8)';ctx.lineWidth=1.5;ctx.stroke();}
    ctx.strokeStyle='rgba(255,255,255,.85)';ctx.lineWidth=3;ctx.setLineDash([10,7]);ctx.lineDashOffset=-T*40;ctx.beginPath();for(let x=40;x<=(st===2?440:780);x+=6){const y=sy(G(clamp(x,110,700)))-24;x===40?ctx.moveTo(x,y):ctx.lineTo(x,y);}ctx.stroke();ctx.setLineDash([]);
    label(95,sy(G(110))-60,`山腳 約 ${Math.round(tAt(110))}℃`,'#1f5fd6');label(430,sy(HT)-55,`山頂 約 ${Math.round(tAt(430))}℃`,'#1f5fd6');
    label(330,128,'爬山變冷 → 下雨','#1f5fd6');
    if(st===3){label(705,sy(G(700))-62,'成功 39.3℃ 🔥','#d12a2a');label(585,130,'下山變熱、又乾','#d12a2a');
      ctx.fillStyle='rgba(255,90,40,.18)';ctx.beginPath();ctx.ellipse(690,200,90,50,0,0,7);ctx.fill();}
    ctx.fillStyle='#fff';ctx.font='bold 14px sans-serif';ctx.textAlign='center';ctx.fillText(st===2?'每升高 100 公尺約冷 0.6℃（水氣凝結成雲雨）':'每下降 100 公尺約熱 1℃（空氣已經變乾）',400,284);ctx.textAlign='left';}
  function frame(dt){if(!cv||!OnScreen(cv))return;T+=dt;if(auto){autoT+=dt;if(autoT>9){autoT=0;step(st%4+1);}}
    fitCanvas(cv);ctx.save();ctx.scale(cv.width/800,cv.height/300);ctx.clearRect(0,0,800,300);if(st===1||st===4)topView();else sideView();ctx.restore();}
  return {init,step,frame,setAuto,get auto(){return auto}};
})();

/* ---- 颱風的風為什麼逆時鐘轉？步驟動畫、旋轉圓盤丟球、拖動颱風看臺灣的風 ---- */
const SpinExplain=(()=>{
  let cv,ctx,chainBox,tab='b1',hemi=1,spinOn=true,T=0,W=800,H=400,parts=[],cKey='';
  const disk={a:0,balls:[]},OMEGA=0.5,BALL_V=0.75; // 圓盤每秒轉幾弧度、球速（圓盤半徑＝1）
  let tyPos=[124.9,25.9],press=null;
  const TXT={
    b1:()=>['① 低氣壓：四周的空氣往中心擠','颱風的中心是一個<b>很強的低氣壓</b>（L），四周的氣壓比較高。空氣會從氣壓<b>高</b>的地方往氣壓<b>低</b>的地方跑，所以四面八方的空氣都<b>直直往中心擠</b>。<br><small>如果地球不會轉，故事到這裡就結束了：風會直直吹進中心，不會繞圈圈。</small>'],
    b2:()=>hemi>0?['② 地球在轉：移動的空氣會往右偏','地球一直在<b>自轉</b>，從北極上空往下看，地球是<b>逆時鐘</b>轉的。在轉動的地球上，走很遠的空氣會慢慢<b>往右偏</b>（科學家叫它「<b>科氏力</b>」）。<br>虛線是「地球不轉」時的路線，實線是真正的路線。想親手試試看，按上面的「🎠 旋轉圓盤丟球」。']
      :['② 南半球：移動的空氣往左偏','從南極上空往下看，地球是<b>順時鐘</b>轉的，所以在南半球，走很遠的空氣會慢慢<b>往左偏</b>，跟北半球相反。'],
    b3:()=>hemi>0?['③ 往中心擠＋往右偏＝逆時鐘漩渦','每一股往中心跑的風都<b>往右偏</b>一點，結果就沒辦法直直衝進中心，只好<b>繞著中心轉、慢慢轉進去</b>。從上面看，就是一個<b>逆時鐘</b>的大漩渦，這就是北半球的颱風！<br>按「切換：南半球」看看：南半球的風往<b>左</b>偏，所以南半球的颱風是<b>順時鐘</b>轉。<br><small>🚽 迷思破解：洗手台、馬桶的小漩渦太小、時間太短，地球自轉影響不到，往哪邊轉都有可能。</small>']
      :['③ 南半球：往中心擠＋往左偏＝順時鐘漩渦','南半球的風往<b>左</b>偏，繞著中心轉進去的方向就反過來，所以澳洲附近的颱風（他們叫<b>氣旋</b>）是<b>順時鐘</b>轉的。'],
    a:()=>['🎠 旋轉圓盤丟球',`左邊是<b>從太空看</b>：球其實直直飛，是底下的圓盤在轉。右邊是<b>站在圓盤上看</b>：圓盤好像沒動，球卻<b>往${hemi>0?'右':'左'}彎</b>了！我們住在轉動的地球上，看到的就是右邊這樣，所以風也會${hemi>0?'往右偏':'往左偏'}。<br><span class="m-only">🖱️ 在圓盤上<b>點一下</b>，球會往中心飛；<b>按住拖曳再放開</b>，可以自己決定方向。</span><span class="t-only">👆 在圓盤上<b>點一下</b>，球會往中心飛；<b>按住拖曳再放開</b>，可以自己決定方向。</span>`],
    c:()=>['🧭 颱風在哪裡，臺灣就吹什麼風','<span class="m-only">🖱️ 用滑鼠</span><span class="t-only">👆 用手指</span><b>拖動颱風</b>到臺灣四周，看看臺灣吹什麼風。颱風的風是逆時鐘轉的，所以颱風在不同的位置，吹到臺灣的風向就不一樣。風翻過<b>中央山脈</b>以後，山的另一邊（<b>背風面</b>）會變熱、氣壓變低，形成<b>背風低壓</b>。<br>⚠️ <b>注意</b>：颱風「自己逆時鐘轉」，<b>不會</b>讓它繞圈圈。颱風往哪裡走，是被外面的風<b>推</b>（太平洋高氣壓），或被背風低壓<b>拉</b>。逆時鐘轉決定的是：<b>臺灣吹什麼風、背風低壓出現在哪一邊</b>。']};
  const CH={b1:[{i:'🅻',t:'颱風中心氣壓很低',d:'down'},{i:'💨',t:'四周的空氣往中心擠'},{i:'⬇️',t:'地球不轉：直直吹進去'}],
    b2:[{i:'🌍',t:'地球自轉'},{i:'↪️',t:'北半球：走遠的空氣往右偏'},{i:'↩️',t:'南半球：往左偏'}],
    b3:[{i:'💨',t:'往中心擠'},{i:'↪️',t:'一路往右偏'},{i:'🌀',t:'北半球颱風逆時鐘轉'}],
    a:[{i:'⚾',t:'球直直飛'},{i:'🎠',t:'圓盤在底下轉'},{i:'↪️',t:'站在圓盤上看：球往右彎'}]};
  const TITLE='颱風為什麼逆時鐘轉？';
  function init(c,cb){cv=c;ctx=cv.getContext('2d');chainBox=cb;
    cv.addEventListener('pointerdown',down);cv.addEventListener('pointermove',move);cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',()=>press=null);
    setTab('b1');}
  function setTab(t){tab=t;T=0;parts=[];cKey='';$$('#tSpinTabs .chip').forEach(b=>b.classList.toggle('on',b.dataset.t===t));
    $$('#tSpinCard [data-for]').forEach(e=>e.style.display=e.dataset.for.split(' ').includes(t)?'':'none');
    cv.style.touchAction=t==='a'||t==='c'?'none':'';cv.style.cursor=t==='a'||t==='c'?'pointer':'';
    const[h,p]=TXT[t]();$('#tSpinTxt').innerHTML=`<h4>${h}</h4><p>${p}</p>`;$('#tSpinStat').innerHTML='';
    if(t==='c')updC(true);else chainBox.show(hemi<0&&t==='b3'?[{i:'💨',t:'往中心擠'},{i:'↩️',t:'一路往左偏'},{i:'🌀',t:'南半球颱風順時鐘轉'}]:hemi<0&&t==='a'?[{i:'⚾',t:'球直直飛'},{i:'🎠',t:'圓盤在底下順時鐘轉'},{i:'↩️',t:'站在圓盤上看：球往左彎'}]:CH[t],TITLE);}
  function setHemi(h){hemi=h;$('#tSpinHemi').textContent=h>0?'🌏 切換：南半球':'🌍 切換：北半球';disk.balls=[];setTab(tab);}
  // ---- 共用小工具 ----
  function arrow(x,y,ang,len,col,w=3){const ex=x+Math.cos(ang)*len,ey=y+Math.sin(ang)*len;ctx.strokeStyle=col;ctx.fillStyle=col;ctx.lineWidth=w;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(ex,ey);ctx.stroke();
    const hs=4+w*1.6;ctx.beginPath();ctx.moveTo(ex+Math.cos(ang)*hs*0.8,ey+Math.sin(ang)*hs*0.8);ctx.lineTo(ex+Math.cos(ang+2.4)*hs,ey+Math.sin(ang+2.4)*hs);ctx.lineTo(ex+Math.cos(ang-2.4)*hs,ey+Math.sin(ang-2.4)*hs);ctx.fill();}
  function label(x,y,t,col='#10324f',fs=15,bg='rgba(255,255,255,.92)'){ctx.font=`bold ${fs}px sans-serif`;const m=ctx.measureText(t).width+12,f=parseFloat(ctx.font)||fs;x=clamp(x,m/2+2,W-m/2-2);y=clamp(y,f+2,H-f*0.5-2);
    ctx.fillStyle=bg;roundRect(ctx,x-m/2,y-f,m,f*1.5,6);ctx.fill();ctx.fillStyle=col;ctx.textAlign='center';ctx.fillText(t,x,y+f*0.28);ctx.textAlign='left';}
  // 畫面上逆時鐘轉 a 弧度（畫布的 y 軸朝下）
  const rot=([x,y],a)=>[x*Math.cos(a)+y*Math.sin(a),-x*Math.sin(a)+y*Math.cos(a)];
  function swirl(X,Y,R,dir,t,alpha=0.8){for(let r=1;r<=3;r++){const RR=R*r/3,a0=-dir*t*1.5+r;ctx.strokeStyle=`rgba(255,255,255,${alpha-r*0.15})`;ctx.lineWidth=3;ctx.beginPath();ctx.arc(X,Y,RR,a0,a0-dir*4.2,dir>0);ctx.stroke();
      const ae=a0-dir*4.2;ctx.save();ctx.translate(X+Math.cos(ae)*RR,Y+Math.sin(ae)*RR);ctx.rotate(ae+(dir>0?0:Math.PI));ctx.fillStyle=ctx.strokeStyle;ctx.beginPath();ctx.moveTo(0,-9);ctx.lineTo(-6,2);ctx.lineTo(6,2);ctx.fill();ctx.restore();}}
  // ---- B：三步驟動畫 ----
  function drawLow(cx,cy,R){const g=ctx.createRadialGradient(cx,cy,10,cx,cy,R*1.25);g.addColorStop(0,'#1d4f86');g.addColorStop(1,'#3d84c6');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
    ctx.strokeStyle='rgba(255,255,255,.35)';ctx.lineWidth=1.5;for(let i=1;i<=4;i++){ctx.beginPath();ctx.arc(cx,cy,R*i/4,0,7);ctx.stroke();}
    ctx.font='bold 40px sans-serif';ctx.fillStyle='#ff6b6b';ctx.textAlign='center';ctx.fillText('L',cx,cy+14);ctx.textAlign='left';
    label(cx,cy+46,'低氣壓（颱風中心）','#d12a2a',14);}
  function stepB(dt,cx,cy,R){const nh=hemi;
    if(tab==='b1'){if(parts.length<16&&Math.random()<dt*10){const a=Math.random()*7;parts.push({a,r:R*(0.95+Math.random()*0.1)});}
      parts.forEach(p=>p.r-=dt*65);parts=parts.filter(p=>p.r>32);
      parts.forEach(p=>{const x=cx+Math.cos(p.a)*p.r,y=cy+Math.sin(p.a)*p.r;arrow(x,y,p.a+Math.PI,22,'rgba(255,255,255,.95)',3);});
      for(let k=0;k<4;k++){const a=k*Math.PI/2+Math.PI/4;label(cx+Math.cos(a)*R*1.05,cy+Math.sin(a)*R*1.05*0.9+6,'氣壓較高','#1a56c4',13);}
      label(W/2,22,'空氣從四面八方「直直」往中心擠','#10324f',15);return;}
    if(tab==='b2'){if(!parts.length||T>3.4){T=0;parts=[0,1,2,3].map(k=>{const a=k*Math.PI/2+0.4;return{x:cx+Math.cos(a)*R,y:cy+Math.sin(a)*R,h:a+Math.PI,tr:[],x0:cx+Math.cos(a)*R,y0:cy+Math.sin(a)*R};});}
      parts.forEach(p=>{if(Math.hypot(p.x-cx,p.y-cy)>30){p.h+=nh*0.42*dt;p.x+=Math.cos(p.h)*85*dt;p.y+=Math.sin(p.h)*85*dt;p.tr.push([p.x,p.y]);}
        ctx.setLineDash([6,6]);ctx.strokeStyle='rgba(255,255,255,.55)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(p.x0,p.y0);ctx.lineTo(cx,cy);ctx.stroke();ctx.setLineDash([]);
        ctx.strokeStyle='#ffd54f';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(p.x0,p.y0);p.tr.forEach(([x,y])=>ctx.lineTo(x,y));ctx.stroke();
        arrow(p.x,p.y,p.h,1,'#ffd54f',4);
        if(p.tr.length>40){const[x,y]=p.tr[Math.floor(p.tr.length*0.6)];label(x+Math.cos(p.h+nh*Math.PI/2)*28,y+Math.sin(p.h+nh*Math.PI/2)*28,nh>0?'往右偏':'往左偏','#b24a00',13);}});
      label(W/2,22,nh>0?'虛線：地球不轉　黃線：北半球真正的路線（往右偏）':'虛線：地球不轉　黃線：南半球真正的路線（往左偏）','#10324f',14);return;}
    // b3：繞著轉進去的漩渦
    while(parts.length<34){parts.push({a:Math.random()*7,r:R*(0.7+Math.random()*0.35),tr:[]});}
    parts.forEach(p=>{const vt=95*Math.sqrt(R/Math.max(p.r,30));p.a-=nh*vt/p.r*dt;p.r-=32*dt;const x=cx+Math.cos(p.a)*p.r,y=cy+Math.sin(p.a)*p.r;p.tr.push([x,y]);if(p.tr.length>22)p.tr.shift();});
    parts=parts.filter(p=>p.r>34);
    parts.forEach(p=>{const n=p.tr.length;if(n<2)return;for(let i=1;i<n;i++){ctx.strokeStyle=`rgba(255,255,255,${i/n*0.9})`;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(...p.tr[i-1]);ctx.lineTo(...p.tr[i]);ctx.stroke();}
      const[a,b]=[p.tr[n-2],p.tr[n-1]];arrow(b[0],b[1],Math.atan2(b[1]-a[1],b[0]-a[0]),1,'#fff',3);});
    // 大箭頭：逆時鐘（南半球順時鐘）
    const a0=-nh*T*0.6;ctx.strokeStyle='#ffd54f';ctx.lineWidth=6;ctx.beginPath();ctx.arc(cx,cy,R*1.08,a0,a0-nh*4.6,nh>0);ctx.stroke();
    const ae=a0-nh*4.6;arrow(cx+Math.cos(ae)*R*1.08,cy+Math.sin(ae)*R*1.08,ae-nh*Math.PI/2,1,'#ffd54f',6);
    label(W/2,22,nh>0?'北半球：逆時鐘轉進中心 🌀':'南半球：順時鐘轉進中心','#10324f',15);}
  // ---- A：旋轉圓盤 ----
  const dGeo=()=>{const R=Math.min(W*0.22,H/2-40);return{R,L:[W*0.26,H/2+14],Rt:[W*0.74,H/2+14]};};
  function drawDisk(c,R,ang,view){const[X,Y]=c,cols=['#5aa0d8','#f2c14e','#7cc47c','#e8835a','#a98bd6','#4fc1c1'];
    for(let i=0;i<6;i++){const a=i*Math.PI/3;ctx.fillStyle=cols[i];ctx.beginPath();ctx.moveTo(X,Y);
      const p0=rot([Math.cos(a),Math.sin(a)],ang);ctx.arc(X,Y,R,Math.atan2(p0[1],p0[0]),Math.atan2(p0[1],p0[0])+Math.PI/3);ctx.closePath();ctx.fill();}
    ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.beginPath();ctx.arc(X,Y,R,0,7);ctx.stroke();
    const hp=rot([0,-0.82],ang);ctx.font='22px sans-serif';ctx.textAlign='center';ctx.fillText('🏠',X+hp[0]*R,Y+hp[1]*R+8);
    ctx.fillStyle='#10324f';ctx.font='bold 14px sans-serif';ctx.fillText(hemi>0?'北極':'南極',X,Y+5);ctx.textAlign='left';
    if(view==='space'&&spinOn){const r=R+12,a0=-hemi*T*OMEGA;ctx.strokeStyle='#ffd54f';ctx.lineWidth=4;ctx.beginPath();ctx.arc(X,Y,r,a0-0.2,a0-hemi*1.6-0.2,hemi>0);ctx.stroke();const ae=a0-hemi*1.6-0.2;arrow(X+Math.cos(ae)*r,Y+Math.sin(ae)*r,ae-hemi*Math.PI/2,1,'#ffd54f',4);}}
  function stepA(dt){const{R,L,Rt}=dGeo();ctx.fillStyle='#14263d';ctx.fillRect(0,0,W,H);
    if(spinOn)disk.a+=hemi*OMEGA*dt;
    disk.balls.forEach(b=>{if(!b.on)return;b.p[0]+=b.v[0]*dt;b.p[1]+=b.v[1]*dt;b.tr.push(rot(b.p,-disk.a));b.ti.push([...b.p]);if(Math.hypot(...b.p)>1.02||b.tr.length>600)b.on=false;});
    drawDisk(L,R,disk.a,'space');drawDisk(Rt,R,0,'disk');
    const col=i=>['#ff4d4d','#ffffff','#1e3a8a','#ff9f1c','#2ec4b6','#e040fb','#222','#9be15d'][i%8];
    disk.balls.forEach((b,i)=>{ctx.lineWidth=4;ctx.strokeStyle=col(i);
      // 左圖（從太空看）畫球在太空中的真實位置，所以是一條直線；右圖畫球在圓盤上留下的痕跡
      ctx.beginPath();b.ti.forEach((p,j)=>{const x=L[0]+p[0]*R,y=L[1]+p[1]*R;j?ctx.lineTo(x,y):ctx.moveTo(x,y);});ctx.stroke();
      ctx.beginPath();b.tr.forEach((q,j)=>{const x=Rt[0]+q[0]*R,y=Rt[1]+q[1]*R;j?ctx.lineTo(x,y):ctx.moveTo(x,y);});ctx.stroke();
      if(b.on){const q=rot(b.p,-disk.a);[[L[0]+b.p[0]*R,L[1]+b.p[1]*R],[Rt[0]+q[0]*R,Rt[1]+q[1]*R]].forEach(([x,y])=>{ctx.fillStyle=col(i);ctx.beginPath();ctx.arc(x,y,8,0,7);ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.stroke();});}});
    if(press&&press.cur){const[x0,y0]=press.scr,[x1,y1]=press.cur;if(Math.hypot(x1-x0,y1-y0)>10)arrow(x0,y0,Math.atan2(y1-y0,x1-x0),Math.hypot(x1-x0,y1-y0),'rgba(255,255,255,.8)',3);}
    label(L[0],24,'🛰️ 從太空看：球直直飛','#10324f',14);label(Rt[0],24,`🧍 站在圓盤上看：球往${spinOn?(hemi>0?'右':'左'):'前直直'}${spinOn?'彎':'走'}`,'#b24a00',14);
    if(!disk.balls.length)label(W/2,H-12,TOUCH?'👆 點一下圓盤丟球':'🖱️ 點一下圓盤丟球','#10324f',14);}
  function throwBall(p,v){const n=Math.hypot(...v)||1;disk.balls.push({p:[...p],v:[v[0]/n*BALL_V,v[1]/n*BALL_V],tr:[],ti:[],on:true});if(disk.balls.length>8)disk.balls.shift();}
  function four(){for(let k=0;k<4;k++){const q=[Math.cos(k*Math.PI/2+0.3)*0.95,Math.sin(k*Math.PI/2+0.3)*0.95],p=rot(q,disk.a);throwBall(p,[-p[0],-p[1]]);}}
  // ---- C：拖動颱風 ----
  let LON0=114,LONS=16;const LATC=23.7,TWC=[120.95,23.7];
  const sxk=()=>W/LONS,syk=()=>W/LONS/0.92,px=lo=>(lo-LON0)*sxk(),py=la=>H/2-(la-LATC)*syk(),lonAt=x=>LON0+x/sxk(),latAt=y=>LATC-(y-H/2)/syk();
  const DIR8=['北','東北','東','東南','南','西南','西','西北'];
  const dir8=(e,n)=>DIR8[Math.round(((Math.atan2(e,n)*180/Math.PI)+360)%360/45)%8];
  // 颱風在 C 點，算 P 點的風（往哪裡吹的向量，東、北），逆時鐘旋轉＋一點往中心吹
  function windAt(P,C){const dx=(P[0]-C[0])*0.92,dy=P[1]-C[1],d=Math.hypot(dx,dy)||1e-6;const s=d<0.9?d/0.9:Math.pow(0.9/d,0.7);
    return{e:(-dy/d-0.35*dx/d)*s,n:(dx/d-0.35*dy/d)*s,d};}
  function cState(){const w=windAt(TWC,tyPos),sp=Math.hypot(w.e,w.n);const pos=dir8((tyPos[0]-TWC[0])*0.92,tyPos[1]-TWC[1]),from=dir8(-w.e,-w.n);
    if(w.d<0.8)return{k:'center',pos,from};if(w.d>7.5)return{k:'far',pos,from};
    const cross=Math.abs(w.e)/sp;if(cross<0.45)return{k:'along',pos,from};return{k:w.e>0?'east':'west',pos,from};}
  function updC(force){const s=cState(),key=s.k+s.pos+s.from;if(!force&&key===cKey)return;cKey=key;
    const champi=s.k==='east'&&(s.pos==='東北'||s.pos==='北');
    const msg={center:`颱風中心就在臺灣附近，四面八方的風向一直在變。`,far:`颱風在臺灣的<b>${s.pos}方</b>，可是離得太遠，颱風的風吹不太到臺灣。`,
      along:`颱風在臺灣的<b>${s.pos}方</b>，臺灣吹<b>${s.from}風</b>。風大致<b>沿著中央山脈</b>吹，沒有翻過山，背風低壓不明顯。`,
      east:`颱風在臺灣的<b>${s.pos}方</b>，臺灣吹<b>${s.from}風</b>，風從西邊翻過中央山脈，<b>背風面在花東</b>。花東變熱、氣壓變低，出現<b>背風低壓</b>（橘色 L），會把颱風往花東這邊拉。`,
      west:`颱風在臺灣的<b>${s.pos}方</b>，臺灣吹<b>${s.from}風</b>，風從東邊翻過中央山脈，<b>背風面換到西部</b>。這時候西部可能變得比較熱，背風低壓出現在西部（橘色 L）。`}[s.k];
    $('#tSpinStat').innerHTML=`<p class="spinstat">📍 ${msg}${champi?'<br>👉 這就是<b>薔琵</b> 10/23 晚上的情形！剛好太平洋高氣壓的推力很弱，背風低壓的拉力占上風，薔琵就在宜蘭外海<b>繞了一圈</b>。':''}</p>`;
    const steps=s.k==='far'?[{i:'🌀',t:'颱風逆時鐘轉'},{i:'📏',t:'離臺灣太遠'},{i:'😌',t:'臺灣的風不太受影響'}]:s.k==='center'?[{i:'🌀',t:'颱風中心在臺灣附近'},{i:'🔀',t:'風向一直變'}]:
      s.k==='along'?[{i:'🌀',t:'颱風逆時鐘轉'},{i:'💨',t:`臺灣吹${s.from}風`},{i:'↕️',t:'沿著山脈吹'},{i:'❔',t:'背風低壓不明顯'}]:
      [{i:'🌀',t:'颱風逆時鐘轉'},{i:'💨',t:`臺灣吹${s.from}風`},{i:'⛰️',t:'翻過中央山脈'},{i:'🅻',t:`背風低壓在${s.k==='east'?'花東':'西部'}`,d:'down'},{i:'🧲',t:'把颱風往那邊拉'}];
    chainBox.show(steps,'逆時鐘的風 ➜ 背風低壓');}
  function stepC(){ctx.fillStyle='#2f6fa8';ctx.fillRect(0,0,W,H);
    ctx.beginPath();for(const r of EA_RINGS){r.forEach(([x,y],i)=>i?ctx.lineTo(px(x),py(y)):ctx.moveTo(px(x),py(y)));ctx.closePath();}ctx.fillStyle='#7da35a';ctx.fill('evenodd');
    ctx.strokeStyle='#8b6b43';ctx.lineWidth=5;ctx.lineCap='round';ctx.beginPath();for(let la=22.2;la<=24.9;la+=0.1){const x=px(ridgeLon(la)),y=py(la);la<22.25?ctx.moveTo(x,y):ctx.lineTo(x,y);}ctx.stroke();
    // 薔琵路徑（淡淡的）
    ctx.strokeStyle='rgba(255,225,77,.55)';ctx.lineWidth=2;ctx.setLineDash([5,5]);ctx.beginPath();TY_CHAMPI.forEach(([,la,lo],i)=>i?ctx.lineTo(px(lo),py(la)):ctx.moveTo(px(lo),py(la)));ctx.stroke();ctx.setLineDash([]);
    ctx.fillStyle='rgba(255,225,77,.9)';ctx.font='12px sans-serif';ctx.fillText('薔琵路徑（簡化）',px(123.6),py(21.6));
    // 風場：颱風四周的逆時鐘風
    const step=W/16;for(let x=step/2;x<W;x+=step)for(let y=step/2;y<H;y+=step){const w=windAt([lonAt(x),latAt(y)],tyPos);const sp=Math.hypot(w.e,w.n);if(sp<0.12||w.d<0.35)continue;
      const L=8+18*sp,ang=Math.atan2(-w.n,w.e);const f=(T*0.8+(x+y)*0.01)%1;ctx.globalAlpha=0.35+0.4*sp;arrow(x-Math.cos(ang)*L/2+Math.cos(ang)*f*6,y-Math.sin(ang)*L/2+Math.sin(ang)*f*6,ang,L,'#fff',2);ctx.globalAlpha=1;}
    // 臺灣上空的風（大箭頭）
    const s=cState(),w=windAt(TWC,tyPos),sp=Math.hypot(w.e,w.n);
    if(s.k!=='far'&&s.k!=='center'){const ang=Math.atan2(-w.n,w.e);for(let k=-1;k<=1;k++){const la=23.7+k*0.8,x0=px(TWC[0])+Math.cos(ang)*(-34),y0=py(la)+Math.sin(ang)*(-34);arrow(x0,y0,ang,48,'#ffd54f',5);}
      label(px(TWC[0])-120,py(25.9),`臺灣吹${s.from}風`,'#b24a00',15);}
    if(s.k==='east'||s.k==='west'){const Lp=s.k==='east'?CHAMPI_LEE:[120.25,23.0];const lx=px(Lp[0]),ly=py(Lp[1]),pul=0.5+0.5*Math.sin(T*5);
      ctx.fillStyle='rgba(240,138,36,.4)';ctx.beginPath();ctx.arc(lx,ly,14+7*pul,0,7);ctx.fill();ctx.font='bold 28px sans-serif';ctx.fillStyle='#f08a24';ctx.textAlign='center';ctx.fillText('L',lx,ly+10);ctx.textAlign='left';
      const X=px(tyPos[0]),Y=py(tyPos[1]),dd=Math.hypot(lx-X,ly-Y);if(dd>40)arrow(X,Y,Math.atan2(ly-Y,lx-X),Math.min(dd*0.45,90),'#f08a24',5);
      label(lx+(s.k==='east'?70:-70),ly+44,'背風低壓','#b24a00',14);}
    const X=px(tyPos[0]),Y=py(tyPos[1]);swirl(X,Y,58,1,T);drawTySym(ctx,X,Y,13,'ty');
    if(!press)label(X,Y-72,TOUCH?'👆 拖我':'🖱️ 拖我','#10324f',13);}
  // ---- 觸控與滑鼠 ----
  function xy(e){const r=cv.getBoundingClientRect();return[(e.clientX-r.left)/r.width*W,(e.clientY-r.top)/r.height*H];}
  function down(e){if(tab!=='a'&&tab!=='c')return;const[x,y]=xy(e);
    if(tab==='c'){press={c:true};cv.setPointerCapture(e.pointerId);tyPos=[clamp(lonAt(x),LON0+0.5,LON0+LONS-0.5),clamp(latAt(y),latAt(H-10),latAt(10))];updC();return;}
    const{R,L,Rt}=dGeo();for(const[c,v]of[[L,'space'],[Rt,'disk']]){let u=[(x-c[0])/R,(y-c[1])/R];const d=Math.hypot(...u);if(d>1.15)continue;if(d>0.95)u=[u[0]/d*0.95,u[1]/d*0.95];
      press={v,p:v==='disk'?rot(u,disk.a):u,scr:[c[0]+u[0]*R,c[1]+u[1]*R],cur:null};cv.setPointerCapture(e.pointerId);e.preventDefault();return;}}
  function move(e){if(!press)return;const[x,y]=xy(e);if(press.c){tyPos=[clamp(lonAt(x),LON0+0.5,LON0+LONS-0.5),clamp(latAt(y),latAt(H-10),latAt(10))];updC();return;}press.cur=[x,y];}
  function up(e){if(!press)return;const P=press;press=null;if(P.c)return;const[x,y]=xy(e);const dx=x-P.scr[0],dy=y-P.scr[1];
    let v=Math.hypot(dx,dy)<14?[-P.p[0],-P.p[1]]:[dx,dy];if(Math.hypot(dx,dy)>=14&&P.v==='disk')v=rot(v,disk.a);if(Math.hypot(...v)<0.05)v=[0,-1];throwBall(P.p,v);}
  function frame(dt){if(!cv)return;const r=cv.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight||!r.width)return;dt=Math.min(dt,0.1);T+=dt;
    fitCanvas(cv);W=800;H=W*cv.height/cv.width;LONS=H>W*0.6?11:16;LON0=122-LONS/2;ctx.save(); // 手機畫面比較高，地圖放大一點
    ctx.scale(cv.width/W,cv.height/H);ctx.clearRect(0,0,W,H);
    if(tab==='a')stepA(dt);else if(tab==='c')stepC();else{const R=Math.min(H/2-40,250),cx=W/2,cy=H/2+14;drawLow(cx,cy,R);stepB(dt,cx,cy,R);}ctx.restore();}
  return{init,setTab,setHemi,frame,four,champi(){tyPos=[122.8,24.9];updC();},get hemi(){return hemi},set spin(v){spinOn=v;disk.balls=[];setTab(tab);}};
})();
