/* ===== 單元 5：氣候變遷 ===== */
const Climate=(()=>{
  let gcv,twcv,ghcv,ghctx,chain,hoverY=null,phot=[],lastCo2=420;
  function init(g,tw,gh,cb){gcv=g;twcv=tw;ghcv=gh;ghctx=gh.getContext('2d');chain=cb;
    gcv.addEventListener('mousemove',e=>{const r=gcv.getBoundingClientRect();const d=Math.min(devicePixelRatio||1,2);const x=(e.clientX-r.left)*d;const pl=56*d,pr=60*d;const yr=Math.round(1880+(x-pl)/(gcv.width-pl-pr)*(2025-1880));hoverY=clamp(yr,1880,2025);drawGlobal();});
    gcv.addEventListener('mouseleave',()=>{hoverY=null;drawGlobal();});
    G.on(()=>{updImpacts();});}
  function drawGlobal(){const D=DATA_GLOBAL;const showT=$('#kT').checked,showC=$('#kC').checked;
    const series=[];if(showT)series.push({data:D.temp.map((v,i)=>[D.y0+i,v]),color:'#e0452b',w:2});if(showC)series.push({data:D.co2.map((v,i)=>[D.y0+i,v]),color:'#2c6bd8',w:2.5,axis:2});
    lineChart(gcv,{x0:1880,x1:2025,xstep:20,y:{min:13.4,max:15.4,step:0.4,label:'全球平均氣溫（℃）',color:'#e0452b'},y2:{min:280,max:440,step:40,label:'二氧化碳濃度（ppm）',color:'#2c6bd8'},series,hoverX:hoverY});
    const o=$('#kRead');if(hoverY){const i=hoverY-D.y0;o.innerHTML=`西元 <b>${hoverY}</b> 年：全球平均氣溫約 <b style="color:#e0452b">${D.temp[i].toFixed(2)}℃</b>，二氧化碳濃度約 <b style="color:#2c6bd8">${D.co2[i].toFixed(0)} ppm</b>`;}
    else o.innerHTML=(matchMedia('(hover:none),(pointer:coarse)').matches?'用手指點一下圖':'把滑鼠移到圖上')+'，看看每一年的數值。<b>ppm</b> 是「百萬分之一」：420 ppm 表示每一百萬個空氣分子中，約有 420 個是二氧化碳。';}
  function drawTaiwan(){ // 趨勢示意＋氣象署公布的兩個紀錄值
    const tr=[];for(let y=1965;y<=2025;y++){const k=(y-1965)/60;tr.push([y,23.35+1.45*(0.55*k+0.45*k*k)]);}
    lineChart(twcv,{x0:1965,x1:2025,xstep:10,y:{min:23,max:25.2,step:0.4,label:'全臺年平均氣溫（℃）'},series:[{data:tr,color:'#e0452b',w:3,dash:[8,5]},{data:[[1965,23.31],[2025,23.31]],color:'#888',w:1.5,dash:[3,4]}],
      marks:[{x:2020,y:24.91,t:'2020 年 24.91℃',color:'#c62828',dy:20},{x:2024,y:24.97,t:'2024 年 24.97℃（最熱）',color:'#b71c1c',align:'right'}]});}
  const IMP=[['🧊','北極海冰、冰河融化'],['🌊','海平面上升'],['🌧️','極端降雨、淹水'],['🏜️','久旱不雨、水庫乾涸'],['🌀','強烈颱風'],['🔥','熱浪、高溫日數']];
  function level(w,k){const x=w*(k===1?0.8:k===4?0.9:1);return x<0.6?0:x<1.2?1:x<1.8?2:x<2.6?3:4;}
  function updImpacts(){const warm=G.temp-13.8;
    $('#kCo2v').textContent=`${Math.round(G.co2)} ppm`;$('#kTv').textContent=`${G.temp.toFixed(2)}℃`;$('#kWv').textContent=`${warm>=0?'+':''}${warm.toFixed(2)}℃`;
    if(typeof Impacts!=='undefined')Impacts.update();
    $('#kLink').innerHTML=`連動到其他單元：水循環頁地面氣溫 ${G.dT>=0?'+':''}${G.dT.toFixed(1)}℃、颱風頁海水溫度 ${G.dT>=0?'+':''}${(G.dT*0.8).toFixed(1)}℃、地球頁北極海冰${G.dT>0.2?'變少':G.dT<-0.2?'變多':'和今天差不多'}。`;}
  function setCo2(v,why){const up=v>lastCo2+1,down=v<lastCo2-1;lastCo2=v;G.set(v);$('#kCo2').value=v;
    if(up)chain.show([{i:'🏭',t:why||'二氧化碳',d:'up'},{i:'🌫️',t:'溫室效應增強',d:'up'},{i:'🌡️',t:'全球氣溫',d:'up'},{i:'🧊',t:'冰融化、海平面',d:'up'},{i:'🌊',t:'海水變暖 → 颱風更強',d:'up'},{i:'🌧️',t:'極端降雨與乾旱',d:'up'}],'二氧化碳增加的連環影響');
    else if(down)chain.show([{i:'🌳',t:why||'二氧化碳',d:'down'},{i:'🌫️',t:'溫室效應減弱',d:'down'},{i:'🌡️',t:'全球氣溫上升趨緩',d:'down'},{i:'🌍',t:'極端天氣風險降低',d:'down'}],'減少二氧化碳的效果');}
  function drawGlacier(cv,warm){fitCanvas(cv);const c=cv.getContext('2d'),W=cv.width,H=cv.height;const s=W/300;c.save();c.scale(s,H/140);c.clearRect(0,0,300,140);
    c.fillStyle='#bcd7ef';c.fillRect(0,0,300,140);c.fillStyle='#7d6e5d';c.beginPath();c.moveTo(0,140);c.lineTo(60,40);c.lineTo(110,70);c.lineTo(160,20);c.lineTo(230,65);c.lineTo(300,45);c.lineTo(300,140);c.fill();
    const k=clamp(1-warm/3.2,0.05,1);c.fillStyle='#f5fbff';c.beginPath();c.moveTo(160,20);c.lineTo(160-60*k,20+50*k);c.quadraticCurveTo(150,30+80*k,170,20+95*k);c.lineTo(160+55*k,20+45*k);c.closePath();c.fill();
    c.fillStyle='#3d7fb8';c.fillRect(100,122,130*(1-k)+20,10);c.fillStyle='#333';c.font='12px sans-serif';c.fillText('冰河（示意）',6,14);c.restore();}
  // 溫室效應動畫
  function drawGH(t,dt){fitCanvas(ghcv);const W=ghcv.width,H=ghcv.height,c=ghctx;const s=W/600;c.save();c.scale(s,H/300);
    const g=c.createLinearGradient(0,0,0,300);g.addColorStop(0,'#081a33');g.addColorStop(0.55,'#1d4f86');g.addColorStop(1,'#3d7cc0');c.fillStyle=g;c.fillRect(0,0,600,300);
    c.fillStyle='rgba(160,200,255,.15)';c.fillRect(0,70,600,170);c.fillStyle='rgba(255,255,255,.7)';c.font='13px sans-serif';c.fillText('大氣層',8,86);
    c.fillStyle='#3f7d3a';c.beginPath();c.ellipse(300,420,520,190,0,0,7);c.fill();
    const sunG=c.createRadialGradient(540,25,4,540,25,50);sunG.addColorStop(0,'#fff6b0');sunG.addColorStop(1,'rgba(255,210,80,0)');c.fillStyle=sunG;c.beginPath();c.arc(540,25,50,0,7);c.fill();
    // 溫室氣體分子
    const n=Math.round((G.co2-200)/18);for(let i=0;i<n;i++){const x=(i*97+t*6*(i%2?1:-1))%600,y=90+(i*53)%140;const X=x<0?x+600:x;c.fillStyle='#555';c.beginPath();c.arc(X,y,4,0,7);c.fill();c.fillStyle='#e53935';c.beginPath();c.arc(X-6,y,3,0,7);c.arc(X+6,y,3,0,7);c.fill();}
    // 光子
    if(Math.random()<dt*8)phot.push({x:520-Math.random()*200,y:10,vx:-60,vy:140,k:'sun'});
    const trap=clamp((G.co2-180)/900,0.05,0.8);
    for(const p of phot){p.x+=p.vx*dt;p.y+=p.vy*dt;
      if(p.k==='sun'&&p.y>250){p.k='ir';p.vy=-110;p.vx=(Math.random()-.5)*60;}
      if(p.k==='ir'&&p.y<160&&!p.tested){p.tested=1;if(Math.random()<trap){p.vy=110;p.k='back';}}
      if(p.k==='back'&&p.y>250){p.dead=1;}
      if(p.y<-10)p.dead=1;}
    phot=phot.filter(p=>!p.dead&&p.x>-20&&p.x<620);
    for(const p of phot){c.strokeStyle=p.k==='sun'?'#ffd54f':'#ff7043';c.lineWidth=2.5;c.beginPath();if(p.k==='sun'){c.moveTo(p.x,p.y);c.lineTo(p.x+6,p.y-14);}else{for(let k=0;k<5;k++){c.lineTo(p.x+Math.sin(k*1.6+t*10)*3,p.y+k*4*(p.vy>0?-1:1));}}c.stroke();}
    // 溫度計
    const tp=G.temp;c.fillStyle='#fff';roundRect(c,560,90,22,150,11);c.fill();const h=clamp((tp-12.5)/5,0,1)*140;c.fillStyle='#e53935';c.fillRect(565,236-h,12,h);c.beginPath();c.arc(571,244,14,0,7);c.fill();
    c.fillStyle='#fff';c.font='bold 16px sans-serif';c.fillText(`${tp.toFixed(1)}℃`,500,270);
    c.font='13px sans-serif';c.fillStyle='#ffd54f';c.fillText('━ 陽光',10,285);c.fillStyle='#ff7043';c.fillText('～ 地面放出的熱',70,285);c.fillStyle='#fff';c.fillText('● 二氧化碳等溫室氣體（紅灰分子）',190,285);
    c.restore();}
  function rainGauge(v){if(typeof Impacts!=='undefined'){Impacts.setRain(v);return;}const cat=v>=500?['超大豪雨','#6a1b9a']:v>=350?['大豪雨','#c62828']:v>=200?['豪雨','#ef6c00']:v>=80?['大雨','#f9a825']:['一般降雨','#43a047'];
    $('#kRainv').innerHTML=`24 小時累積 <b>${v}</b> 毫米 → <b style="color:${cat[1]}">${cat[0]}</b>`;$('#kRainFill').style.height=clamp(v/600*100,0,100)+'%';$('#kRainFill').style.background=cat[1];}
  return {init,drawGlobal,drawTaiwan,updImpacts,setCo2,drawGH,rainGauge};
})();
