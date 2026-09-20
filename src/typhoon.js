/* ===== 單元 4：颱風 ===== */
const TY_PODUL=[ // 楊柳颱風（2025）簡化路徑：[時間, 緯度, 經度, 近中心最大風速(公尺/秒)]，依公開資料整理之約略值
 ['8/07 20時',18.6,147.8,13],['8/08 08時',19.4,145.6,18],['8/08 20時',19.8,143.9,20],['8/09 08時',20.3,142.0,23],['8/09 20時',20.6,140.0,25],
 ['8/10 08時',20.8,137.9,27],['8/10 20時',20.9,135.8,28],['8/11 08時',21.1,133.4,30],['8/11 20時',21.4,131.0,32],['8/12 08時',21.7,128.4,34],
 ['8/12 20時',22.1,125.6,38],['8/13 08時',22.4,122.6,43],['8/13 13時',22.6,121.0,40],['8/13 20時',23.1,119.9,28],['8/14 08時',24.0,117.9,21],
 ['8/14 20時',25.0,116.0,15],['8/15 08時',26.0,114.0,11]];
function tyFeel(v){return v<10.8?'風不太大':v<17.2?'大樹搖晃，走路吃力':v<32.7?'像高速公路上汽車的速度，樹枝折斷':v<51?'比高速公路汽車還快，大樹倒、屋頂被掀':'比汽車快很多，非常危險';}
function tyP(v){return Math.round(1008-0.034*v*v);}
const Typhoon=(()=>{
  let map,chain,info,mode='replay',idx=0,play=false,sst=29,high=6,ty=null,track=[],running=false,acc=0,summary=null,lastSST=29,lastHigh=6;
  function init(cv,cb,ib){map=new WeatherMap(cv,{box:[105,155,5,40]});map.cityList=['臺北','高雄','臺東'];chain=cb;info=ib;
    map.cv.addEventListener('click',e=>{if(mode!=='lab')return;const r=map.cv.getBoundingClientRect();const x=(e.clientX-r.left)/r.width*map.cv.width,y=(e.clientY-r.top)/r.height*map.cv.height;const lo=map.lon(x),la=map.lat(y);
      if(map.isLand(lo,lo>0?la:la)){info.innerHTML='<h4>颱風不會在陸地上生成</h4><p>颱風需要<b>溫暖的海水</b>提供水蒸氣和能量，請點選海面。</p>';return;}start(lo,la);});
    setMode('replay');}
  function setMode(m){mode=m;play=false;running=false;$$('#tMode .chip').forEach(b=>b.classList.toggle('on',b.dataset.m===m));$('#tReplay').style.display=m==='replay'?'':'none';$('#tLab').style.display=m==='lab'?'':'none';
    if(m==='replay'){idx=0;$('#tIdx').max=(TY_PODUL.length-1)*6;$('#tIdx').value=0;setIdx(0);
      info.innerHTML='<h4>楊柳颱風（2025 年 8 月）</h4><p>從颱風行進路線圖可以看出：颱風在<b>哪裡生成</b>、<b>往哪裡走</b>、<b>強度怎麼變化</b>、在<b>哪裡消散</b>。拖動時間滑桿或按播放。</p><p>課本問題：楊柳颱風通過臺灣南部時，強度是什麼？（答案在播放到 8/13 時揭曉）</p><p class="src">路徑為依公開報導整理的簡化示意，實際資料請查中央氣象署「颱風資料庫」。</p>';
      chain.show([{i:'🌊',t:'在關島附近的溫暖海面生成'},{i:'⬅️',t:'往西移動、逐漸增強',d:'up'},{i:'⛰️',t:'登陸臺東，受中央山脈破壞',d:'down'},{i:'🏞️',t:'進入陸地後減弱消散',d:'down'}],'楊柳颱風的一生');}
    else{ty=null;track=[];summary=null;map.state={highs:[],lows:[],fronts:[],typhoon:null,scatter:0.35,cityMarks:true};setHigh();
      info.innerHTML='<h4>🌀 颱風實驗室</h4><p>1. 調整<b>海水溫度</b>和<b>太平洋高氣壓</b>的勢力。<br>2. 在地圖的<b>海面上點一下</b>，讓颱風生成。<br>3. 觀察颱風怎麼走、強度怎麼變。</p>';
      chain.show([{i:'🌡️',t:'海水溫度'},{i:'💨',t:'水蒸氣多寡'},{i:'🌀',t:'颱風強弱'}],'試試看');}
  }
  function interp(k){const i=Math.floor(k/6),f=(k%6)/6;const a=TY_PODUL[i],b=TY_PODUL[Math.min(i+1,TY_PODUL.length-1)];return{lat:lerp(a[1],b[1],f),lon:lerp(a[2],b[2],f),v:lerp(a[3],b[3],f),t:f<0.5?a[0]:b[0],i};}
  function setIdx(k){idx=k;const s=interp(k);const tyS={lon:s.lon,lat:s.lat,v:s.v,p:tyP(s.v),r:0.9,cloudR:2.6+s.v/22};
    map.state={highs:[{lon:147,lat:30,p:1016,r:11},{lon:112,lat:36,p:1008,r:7,hideLabel:true}],lows:[],fronts:[],typhoon:tyS,scatter:0.3,cityMarks:true};
    const[c,col]=tyCat(s.v);$('#tData').innerHTML=`<div><span>時間</span><b>${s.t}</b></div><div><span>中心氣壓</span><b>${tyP(s.v)} 百帕</b></div><div><span>近中心最大風速</span><b>${s.v.toFixed(0)} 公尺／秒</b></div><div><span>強度</span><b style="color:${col}">${c}</b></div><div style="grid-column:1/-1"><span>風有多強？</span><b style="font-size:16px">${tyFeel(s.v)}</b></div>`;
    if(s.t.startsWith('8/13')&&s.i===12)chain.show([{i:'📍',t:'8/13 登陸臺東太麻里'},{i:'🌀',t:'通過臺灣南部時是「中度颱風」'},{i:'⛰️',t:'被中央山脈破壞後減弱',d:'down'}],'課本問題的答案');}
  function drawTrack(ctx,m){const pts=mode==='replay'?TY_PODUL.slice(0,Math.floor(idx/6)+1).map(p=>({lat:p[1],lon:p[2],v:p[3]})):track;
    if(mode==='replay'){ctx.setLineDash([6,6]);ctx.strokeStyle='rgba(120,120,120,.6)';ctx.lineWidth=2;ctx.beginPath();TY_PODUL.forEach((p,i)=>{const x=m.px(p[2]),y=m.py(p[1]);i?ctx.lineTo(x,y):ctx.moveTo(x,y);});ctx.stroke();ctx.setLineDash([]);}
    for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i];ctx.strokeStyle=tyCat(b.v)[1];ctx.lineWidth=Math.max(4,m.W/200);ctx.beginPath();ctx.moveTo(m.px(a.lon),m.py(a.lat));ctx.lineTo(m.px(b.lon),m.py(b.lat));ctx.stroke();}
    const step=mode==='replay'?1:6;ctx.font=`${Math.max(11,m.W/85)}px sans-serif`;
    pts.forEach((p,i)=>{if(i%step)return;const x=m.px(p.lon),y=m.py(p.lat);ctx.save();ctx.fillStyle='rgba(255,255,255,.75)';ctx.beginPath();ctx.arc(x,y,Math.max(6,m.W/110),0,7);ctx.fill();ctx.restore();drawTySym(ctx,x,y,Math.max(7,m.W/95),tyCat(p.v)[2]);
      if(mode==='replay'&&i%2===1){ctx.fillStyle=m.mode==='chart'?'#333':'#fff';ctx.fillText(TY_PODUL[i][0].split(' ')[0],x+6,y-8);}});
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
  function frame(t,dt){if(fitCanvas(map.cv))map.resize();
    if(mode==='replay'&&play){acc+=dt;if(acc>0.08){acc=0;idx++;if(idx>(TY_PODUL.length-1)*6){idx=(TY_PODUL.length-1)*6;play=false;$('#tPlay').textContent='▶ 播放';}$('#tIdx').value=idx;setIdx(idx);}}
    if(mode==='lab'&&running){acc+=dt;while(acc>0.05){acc-=0.05;stepLab();if(!running)break;}}
    map.mode=$('#tView').dataset.v||'sat';map.overlays=[drawLabOverlay,drawTrack];map.draw(t);}
  return {init,setMode,frame,setIdx,togglePlay(){play=!play;if(play&&idx>=(TY_PODUL.length-1)*6)idx=0;$('#tPlay').textContent=play?'⏸ 暫停':'▶ 播放';},
    set sst(v){const up=v>lastSST;sst=v;lastSST=v;chain.show(up?[{i:'🌡️',t:'海水溫度',d:'up'},{i:'💨',t:'蒸發旺盛、水蒸氣多',d:'up'},{i:'🌀',t:'颱風能量多、更強',d:'up'}]:[{i:'🌡️',t:'海水溫度',d:'down'},{i:'💨',t:'水蒸氣少',d:'down'},{i:'🌀',t:'颱風不易增強',d:'down'}],'你改變了海水溫度');},
    set high(v){high=v;setHigh();chain.show(v>=6?[{i:'🅷',t:'太平洋高氣壓強、往西伸',d:'up'},{i:'⬅️',t:'颱風被推著往西走'},{i:'🏝️',t:'較可能侵襲臺灣',d:'up'}]:[{i:'🅷',t:'太平洋高氣壓弱、往東退',d:'down'},{i:'↗️',t:'颱風容易往北轉向'},{i:'🗾',t:'較可能往日本方向',d:''}],'你改變了太平洋高氣壓');},
    get sstEff(){return effSST()},quick(){start(146,15);},set showSST(v){showSST=v;},set showHigh(v){showHigh=v;}};
})();
