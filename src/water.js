/* ===== 單元 1：水循環 ===== */
const Water=(()=>{
  let cloudA=1,mag={mode:null,mol:[],drops:[],ice:[]},cv,ctx,S=1,W=1000,H=600,T=24,sunK=1,wind=1,mode=null,chain,parts=[],clouds=[],snow=0,land=0,ground=0,t0=0,fogK=0,dewK=0,hailK=0,lastChainT=24,infoBox;
  const surf=[[380,425],[430,405],[520,360],[610,260],[690,175],[730,165],[780,200],[860,290],[940,350],[1000,370]];
  const SEA=425,CLOUD_Y=175;
  function groundY(x){if(x<380)return SEA;for(let i=0;i<surf.length-1;i++){const[a,b]=[surf[i],surf[i+1]];if(x>=a[0]&&x<=b[0])return lerp(a[1],b[1],(x-a[0])/(b[0]-a[0]));}return 370;}
  const Ta=y=>T+G.dT-(SEA-y)*0.035; // 高度越高越冷（每上升一段距離下降）
  function init(c,cb,ib){cv=c;ctx=cv.getContext('2d');chain=cb;infoBox=ib;for(let i=0;i<4;i++)clouds.push({x:100+i*220,y:CLOUD_Y-10+Math.random()*20,w:8+Math.random()*6});}
  function setT(v){const old=T;T=v;const eff=T+G.dT;
    if(v>old+0.5||v<old-0.5){}
    if(Math.abs(v-lastChainT)>=4){ // 氣溫改變時顯示連鎖反應
      if(v>lastChainT)chain.show([{i:'🌡️',t:'氣溫',d:'up'},{i:'💨',t:'水蒸發變快',d:'up'},{i:'☁️',t:'雲變多',d:'up'},{i:'🌧️',t:'降雨機會',d:'up'}],'你把氣溫調高了');
      else if(eff<=0)chain.show([{i:'🌡️',t:'氣溫降到 0℃ 以下',d:'down'},{i:'❄️',t:'雲中冰晶掉落時不融化'},{i:'🌨️',t:'下雪'},{i:'🥶',t:'地面物體低於 0℃ → 結霜'}],'你把氣溫調低了');
      else chain.show([{i:'🌡️',t:'氣溫',d:'down'},{i:'💨',t:'水蒸發變慢',d:'down'},{i:'☁️',t:'雲變少',d:'down'},{i:'💧',t:'夜晚易結露'}],'你把氣溫調低了');
      lastChainT=v;}
  }
  function spawnVapor(x,y,src){parts.push({k:'v',x,y,vx:(Math.random()-.5)*6,vy:-(34+Math.random()*16),src});}
  function step(dt){
    const eff=T+G.dT;
    const evap=clamp((eff+5)/35,0,1.6)*sunK; // 蒸發率
    // 海面蒸發
    for(let q=0;q<3;q++)if(Math.random()<evap*dt*9)spawnVapor(Math.random()*370,SEA-2,'sea');
    // 植物蒸散
    if(eff>2&&Math.random()<evap*dt*2.5){const x=440+Math.random()*120;spawnVapor(x,groundY(x)-30,'tree');}
    // 湖泊、河川、陸地水蒸發
    if(land>2&&Math.random()<evap*dt*1.5){const x=400+Math.random()*560;spawnVapor(x,groundY(x)-2,'land');land-=0.5;}
    // 雲移動
    for(const c of clouds){c.x+=wind*dt*14;const gy=groundY(c.x);const lift=gy<300?(300-gy)*0.35:0;c.ty=CLOUD_Y-lift*0.4;c.y+=((c.ty||CLOUD_Y)-c.y)*dt*0.5;
      if(c.x>1080){c.x=-80;c.w*=0.6;}
      // 地形抬升 → 更容易降水
      const calm=mode==='dew'||mode==='frost'||mode==='fog'; // 晴朗無風的夜晚或清晨：不會下雨下雪
      if(calm){c.w-=dt*1.5;}
      const heavy=!calm&&c.w>(gy<300?9:14);
      if(heavy&&Math.random()<dt*(c.w-8)*0.5){const tg=Ta(gy);const cy=c.y+14;
        const kind=hailK>0.5?'h':(tg<=0.5?'s':'r');
        parts.push({k:kind,x:c.x+(Math.random()-.5)*c.w*6,y:cy,vx:wind*6,vy:kind==='s'?35:kind==='h'?160:120});c.w-=0.25;}
      c.w=Math.max(3,c.w);
    }
    if(!(mode==='dew'||mode==='frost'||mode==='fog')&&clouds.length<7&&Math.random()<dt*0.2)clouds.push({x:-60,y:CLOUD_Y,w:3});
    // 粒子
    for(const p of parts){
      if(p.k==='v'){p.x+=(p.vx+wind*10)*dt;p.y+=p.vy*dt;p.vx+=(Math.random()-.5)*20*dt;
        const cb=CLOUD_Y+20+(T+G.dT)*0.8; // 凝結高度
        if(p.y<cb){let best=null,bd=1e9;for(const c of clouds){const d=Math.abs(c.x-p.x);if(d<bd){bd=d;best=c;}}
          if(!(mode==='dew'||mode==='frost'||mode==='fog')){if(best&&bd<120)best.w+=0.35;else clouds.push({x:p.x,y:p.y,w:3});}p.dead=1;}}
      else if(p.k==='r'||p.k==='s'||p.k==='h'){p.x+=p.vx*dt+(p.k==='s'?Math.sin(p.y*0.05)*20*dt:0);p.y+=p.vy*dt;
        const gy=groundY(p.x);
        if(p.k==='h'&&p.y>CLOUD_Y+40&&p.up!==1&&Math.random()<dt*hailK*0.8&&(p.bounce||0)<3){p.vy=-120;p.up=1;p.bounce=(p.bounce||0)+1;p.size=(p.size||2)+1;}
        if(p.up===1&&p.y<CLOUD_Y+5){p.up=0;p.vy=160;}
        if(p.y>=gy){p.dead=1;if(p.x<380){}else if(p.k==='s'&&Ta(gy)<=0.5){snow+=1;}else{if(Math.random()<0.35)parts.push({k:'g',x:p.x,y:gy+20+Math.random()*60});else parts.push({k:'f',x:p.x,y:gy});land+=0.2;}}}
      else if(p.k==='f'){ // 地表逕流：沿坡往大海流
        const dir=p.x>730?1:-1;if(p.x>730){p.x+=45*dt;}else p.x-=45*dt;p.y=groundY(p.x)-2;
        if(p.x<380||p.x>1000){p.dead=1;land=Math.max(0,land-0.2);} }
      else if(p.k==='g'){p.x-=12*dt;p.y+=(Math.max(groundY(p.x)+60,480)-p.y)*dt*0.3;if(p.x<380){p.dead=1;land=Math.max(0,land-0.2);}}
    }
    parts=parts.filter(p=>!p.dead&&p.y>-50&&p.x>-100&&p.x<1100);
    // 雪融化
    if(T+G.dT-(SEA-200)*0.035>1&&snow>0){const m=Math.min(snow,dt*3);snow-=m;if(Math.random()<m)parts.push({k:'f',x:700+(Math.random()-.5)*80,y:200});}
    const goalFog=mode==='fog'?1:0;fogK+=(goalFog-fogK)*dt*0.8;
    const goalDew=(mode==='dew'||mode==='frost')?1:0;dewK+=(goalDew-dewK)*dt*0.5;
    hailK+=((mode==='hail'?1:0)-hailK)*dt;
    const calmNow=mode==='dew'||mode==='frost'||mode==='fog';cloudA+=((calmNow?0:1)-cloudA)*dt*2.5;if(calmNow)stepMag(dt);
  }
  function draw(time){
    if(fitCanvas(cv)){}S=cv.width/W;ctx.setTransform(S,0,0,S,0,(cv.height-H*S)/2);
    const eff=T+G.dT;const night=(mode==='dew'||mode==='frost')?0.75:(mode==='fog'?0.35:0);
    // 天空
    const g=ctx.createLinearGradient(0,0,0,SEA);
    const c1=eff<0?[150,175,205]:[70,140,215],c2=eff<0?[215,225,235]:[175,215,245];
    const mix=(a,b,k)=>`rgb(${a.map((v,i)=>Math.round(lerp(v,b[i],k))).join(',')})`;
    g.addColorStop(0,mix(c1,[12,20,48],night));g.addColorStop(1,mix(c2,[40,50,90],night));ctx.fillStyle=g;ctx.fillRect(0,0,W,SEA+200);
    // 太陽／月亮
    if(night<0.5){ctx.save();ctx.globalAlpha=0.5+0.5*sunK/1.5;const r=38+sunK*6;const sg=ctx.createRadialGradient(90,70,5,90,70,r*2.2);sg.addColorStop(0,'rgba(255,240,150,1)');sg.addColorStop(0.35,'rgba(255,210,80,.9)');sg.addColorStop(1,'rgba(255,210,80,0)');ctx.fillStyle=sg;ctx.beginPath();ctx.arc(90,70,r*2.2,0,7);ctx.fill();ctx.restore();}
    else{ctx.fillStyle='#f3f0d8';ctx.beginPath();ctx.arc(90,70,22,0,7);ctx.fill();ctx.fillStyle=mix(c1,[12,20,48],night);ctx.beginPath();ctx.arc(100,64,20,0,7);ctx.fill();}
    // 海
    const sg2=ctx.createLinearGradient(0,SEA,0,H);sg2.addColorStop(0,'#2b7fc4');sg2.addColorStop(1,'#0d3b66');ctx.fillStyle=sg2;ctx.fillRect(0,SEA,400,H-SEA);
    ctx.strokeStyle='rgba(255,255,255,.35)';ctx.lineWidth=2;for(let i=0;i<6;i++){const y=SEA+12+i*22;ctx.beginPath();for(let x=0;x<380;x+=10)ctx.lineTo(x,y+Math.sin(x*0.05+time*1.5+i)*2);ctx.stroke();}
    // 陸地
    ctx.beginPath();ctx.moveTo(380,H);surf.forEach(([x,y])=>ctx.lineTo(x,y));ctx.lineTo(1000,H);ctx.closePath();
    const lg=ctx.createLinearGradient(0,160,0,H);lg.addColorStop(0,'#6d7f4e');lg.addColorStop(0.35,'#5d8a3a');lg.addColorStop(0.6,'#7a5a3a');lg.addColorStop(1,'#4d3826');ctx.fillStyle=lg;ctx.fill();
    // 地下水層
    ctx.fillStyle=`rgba(60,140,220,${0.18+Math.min(0.3,ground*0.01)})`;ctx.beginPath();ctx.moveTo(380,470);ctx.bezierCurveTo(600,480,800,520,1000,520);ctx.lineTo(1000,570);ctx.bezierCurveTo(800,570,600,560,380,540);ctx.closePath();ctx.fill();
    ctx.fillStyle='rgba(255,255,255,.8)';ctx.font='15px sans-serif';ctx.fillText('地下水',820,550);
    // 雪
    const snowLine=clamp(170+snow*2.2,170,330);if(snow>0.5||Ta(200)<0){const sl=Ta(200)<0?Math.max(snowLine,230):snowLine;ctx.save();ctx.beginPath();surf.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.lineTo(1000,H);ctx.lineTo(380,H);ctx.clip();ctx.fillStyle='rgba(250,252,255,.95)';ctx.fillRect(380,0,620,sl);ctx.restore();}
    // 河流
    ctx.strokeStyle='#3d8fd6';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(700,190);ctx.bezierCurveTo(640,280,560,330,470,392);ctx.lineTo(380,424);ctx.stroke();
    // 樹
    for(let i=0;i<7;i++){const x=440+i*18,y=groundY(x);ctx.fillStyle='#5a3d22';ctx.fillRect(x-2,y-14,4,14);ctx.fillStyle=eff<0?'#6f8a78':'#2e7d32';ctx.beginPath();ctx.moveTo(x,y-44);ctx.lineTo(x-12,y-10);ctx.lineTo(x+12,y-10);ctx.fill();}
    // 前景草地（露、霜）
    ctx.fillStyle='#467a2e';ctx.fillRect(880,560,120,40);
    for(let i=0;i<14;i++){const x=886+i*8;ctx.strokeStyle='#3f8f2a';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x,600);ctx.quadraticCurveTo(x+3,580,x+1,560);ctx.stroke();
      if(dewK>0.1){ctx.globalAlpha=dewK;if(eff<=0||mode==='frost'){ctx.fillStyle='#fff';ctx.fillRect(x-2,560+(i%3)*6,4,3);ctx.fillRect(x,566+(i%2)*9,3,2);}else{ctx.fillStyle='#bfe6ff';ctx.beginPath();ctx.arc(x+1,562+(i%3)*8,2.4,0,7);ctx.fill();}ctx.globalAlpha=1;}}
    // 雲
    ctx.save();ctx.globalAlpha=cloudA;for(const c of clouds){const dark=clamp((c.w-8)/10,0,1);const big=c.w*5.5;ctx.fillStyle=`rgba(${255-dark*120},${255-dark*115},${255-dark*100},.95)`;
      for(let i=0;i<5;i++){const ox=(i-2)*big*0.45,oy=-Math.sin(i/4*Math.PI)*big*0.35;ctx.beginPath();ctx.arc(c.x+ox,c.y+oy,big*0.42,0,7);ctx.fill();}
      if(hailK>0.3&&c.w>8){ctx.fillStyle=`rgba(90,100,120,${hailK*0.8})`;ctx.beginPath();ctx.moveTo(c.x-big,c.y+10);ctx.lineTo(c.x-big*0.4,c.y-big*1.8);ctx.lineTo(c.x+big*1.2,c.y-big*2);ctx.lineTo(c.x+big*0.6,c.y-big*1.6);ctx.lineTo(c.x+big,c.y+10);ctx.fill();}}
    ctx.restore();
    // 粒子
    for(const p of parts){if(p.k==='v'){ctx.fillStyle='rgba(255,255,255,.75)';ctx.beginPath();ctx.arc(p.x,p.y,2.2,0,7);ctx.fill();}
      else if(p.k==='r'){ctx.strokeStyle='#5fb0ff';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.x-p.vx*0.03,p.y-9);ctx.stroke();}
      else if(p.k==='s'){ctx.fillStyle='#fff';ctx.font='12px sans-serif';ctx.fillText('❄',p.x-5,p.y);}
      else if(p.k==='h'){ctx.fillStyle='#e8f4ff';ctx.strokeStyle='#8fb3d9';ctx.beginPath();ctx.arc(p.x,p.y,(p.size||2)+1,0,7);ctx.fill();ctx.stroke();}
      else if(p.k==='f'){ctx.fillStyle='#4aa3ff';ctx.beginPath();ctx.arc(p.x,p.y,2.5,0,7);ctx.fill();}
      else if(p.k==='g'){ctx.fillStyle='rgba(120,190,255,.8)';ctx.beginPath();ctx.arc(p.x,p.y,2,0,7);ctx.fill();}}
    // 霧
    if(fogK>0.02){for(let i=0;i<6;i++){const fx=((i*190+time*8)%1200)-100;const fg=ctx.createRadialGradient(fx,groundY(fx)-10,10,fx,groundY(fx)-10,160);fg.addColorStop(0,`rgba(235,240,245,${0.75*fogK})`);fg.addColorStop(1,'rgba(235,240,245,0)');ctx.fillStyle=fg;ctx.fillRect(fx-160,groundY(fx)-170,320,260);}}
    // 過程標籤
    ctx.font='bold 17px sans-serif';const tag=(x,y,t,c='#fff')=>{ctx.fillStyle='rgba(0,0,0,.45)';const w=ctx.measureText(t).width+14;roundRect(ctx,x-4,y-18,w,26,8);ctx.fill();ctx.fillStyle=c;ctx.fillText(t,x+3,y+1);};
    tag(150,375,'⬆ 蒸發');tag(470,300,'⬆ 蒸散（植物）');tag(40,CLOUD_Y+60,'凝結或凝華 → 雲');if(!(mode==='dew'||mode==='frost'||mode==='fog'))tag(830,150,eff-(SEA-200)*0.035<=0.5?'⬇ 降雪':'⬇ 降雨');else tag(700,120,mode==='fog'?'清晨：地面附近變冷':'晴朗的夜晚：沒有雲，地面散熱快');tag(560,440,'⬅ 流回大海');tag(620,520,'滲入地下');
    // 溫度計
    ctx.fillStyle='rgba(0,0,0,.45)';roundRect(ctx,880,20,110,56,10);ctx.fill();ctx.fillStyle='#fff';ctx.font='bold 22px sans-serif';ctx.fillText(`${eff.toFixed(1)}℃`,892,55);ctx.font='12px sans-serif';ctx.fillText('地面氣溫',893,72);
    drawMag();
    ctx.setTransform(1,0,0,1,0,0);
    // 水量統計
    const vap=parts.filter(p=>p.k==='v').length,cl=clouds.reduce((s,c)=>s+c.w,0),drop=parts.filter(p=>'rsh'.includes(p.k)).length;
    const gw=parts.filter(p=>p.k==='g'||p.k==='f').length;ground=gw;
    // 水量長條：第一次建立，之後每格只改寬度和數字，不再每格重建整段 HTML
    const bars=$('#wBars');if(bars){const B=[['空氣中的水蒸氣',vap,60,'#9fd3ff'],['雲裡的小水滴、冰晶',cl,120,'#ffffff'],['正在降落的雨雪',drop,60,'#5fb0ff'],['地表水與地下水',gw+Math.round(snow),60,'#3d8fd6']];
      if(bars.children.length!==B.length)bars.innerHTML=B.map(([n,v,m,c])=>`<div class="bar"><span>${n}</span><i style="background:${c}"></i><b></b></div>`).join('');
      B.forEach(([n,v,m],k)=>{const row=bars.children[k],w=clamp(v/m*100,2,100).toFixed(1)+'%',t=String(Math.round(v));if(row.children[1].style.width!==w)row.children[1].style.width=w;if(row.children[2].textContent!==t)row.children[2].textContent=t;});}
  }

  // ===== 放大鏡：看水蒸氣怎麼變成露、霜、霧 =====
  function resetMag(){mag={mode,mol:[],drops:[],ice:[],t:0};for(let i=0;i<46;i++)mag.mol.push(newMol());}
  function newMol(top){return{x:-100+Math.random()*200,y:top?-110:-100+Math.random()*150,vx:(Math.random()-.5)*40,vy:(Math.random()-.2)*30};}
  function stepMag(dt){if(mag.mode!==mode)resetMag();mag.t+=dt;const surf=mode==='fog'?999:62; // 葉面在放大鏡中的位置
    for(const m of mag.mol){m.vx+=(Math.random()-.5)*120*dt;m.vy+=(Math.random()-.5)*120*dt+10*dt;m.vx=clamp(m.vx,-50,50);m.vy=clamp(m.vy,-50,50);m.x+=m.vx*dt;m.y+=m.vy*dt;
      if(m.x<-110||m.x>110)m.vx*=-1;if(m.y<-115)m.vy=Math.abs(m.vy);
      if(mode==='fog'){ // 在空氣中互相聚集成小水滴
        if(Math.random()<dt*0.35){let best=null,bd=1e9;for(const d of mag.drops){const q=Math.hypot(d.x-m.x,d.y-m.y);if(q<bd){bd=q;best=d;}}if(best&&bd<40&&best.r<9){best.r+=0.9;}else if(mag.drops.length<14)mag.drops.push({x:m.x,y:m.y,r:2.5,vx:(Math.random()-.5)*8});Object.assign(m,newMol(true));}
        if(m.y>100)m.vy=-Math.abs(m.vy);}
      else if(m.y>surf-4){ // 碰到冷的葉面
        const x=m.x;if(mode==='dew'){let d=mag.drops.find(d=>Math.abs(d.x-x)<d.r+5);if(d)d.r=Math.min(14,d.r+0.55);else mag.drops.push({x,y:surf,r:2.5});}
        else{let c=mag.ice.find(c=>Math.abs(c.x-x)<12);if(c)c.s=Math.min(15,c.s+0.7);else mag.ice.push({x,y:surf,s:3,rot:Math.random()*1});}
        Object.assign(m,newMol(true));}}
    if(mode==='fog')for(const d of mag.drops){d.x+=d.vx*dt;d.y+=Math.sin(mag.t+d.x)*4*dt;if(d.x<-100||d.x>100)d.vx*=-1;}
    if(mag.t>28)resetMag();}
  function drawMag(){const calm=mode==='dew'||mode==='frost'||mode==='fog';if(!calm||mag.mode!==mode)return;
    const cx=790,cy=390,R=128;const surf=62;
    ctx.save();ctx.strokeStyle='rgba(255,255,255,.7)';ctx.lineWidth=3;ctx.setLineDash([6,5]);ctx.beginPath();ctx.moveTo(cx+R*0.7,cy+R*0.7);ctx.lineTo(mode==='fog'?560:930,mode==='fog'?420:575);ctx.stroke();ctx.setLineDash([]);
    ctx.beginPath();ctx.arc(cx,cy,R,0,7);ctx.clip();
    const g=ctx.createLinearGradient(0,cy-R,0,cy+R);g.addColorStop(0,mode==='fog'?'#6f7f95':'#16223f');g.addColorStop(1,mode==='fog'?'#9aa6b5':'#2b3a5e');ctx.fillStyle=g;ctx.fillRect(cx-R,cy-R,2*R,2*R);
    if(mode!=='fog'){ // 放大的葉子
      ctx.fillStyle='#2f7d32';ctx.beginPath();ctx.moveTo(cx-R,cy+surf);ctx.quadraticCurveTo(cx,cy+surf-10,cx+R,cy+surf);ctx.lineTo(cx+R,cy+R);ctx.lineTo(cx-R,cy+R);ctx.fill();
      ctx.strokeStyle='#5aa35d';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(cx-R,cy+surf+14);ctx.lineTo(cx+R,cy+surf+14);ctx.stroke();
      ctx.fillStyle='#fff';ctx.font='bold 14px sans-serif';ctx.fillText(mode==='frost'?'葉面溫度：低於 0℃':'葉面溫度：比空氣冷',cx-72,cy+surf+40);}
    // 水蒸氣分子（看不見的氣體，這裡用小點表示）
    for(const m of mag.mol){ctx.fillStyle='rgba(200,230,255,.9)';ctx.beginPath();ctx.arc(cx+m.x,cy+m.y,2.6,0,7);ctx.fill();}
    for(const d of mag.drops){const x=cx+d.x,y=mode==='fog'?cy+d.y:cy+surf-d.r*0.7;const gg=ctx.createRadialGradient(x-d.r*0.3,y-d.r*0.3,1,x,y,d.r);gg.addColorStop(0,'#e8f6ff');gg.addColorStop(1,'#4aa3e8');ctx.fillStyle=gg;ctx.beginPath();if(mode==='fog')ctx.arc(x,y,d.r*0.8,0,7);else ctx.ellipse(x,y,d.r,d.r*0.72,0,0,7);ctx.fill();}
    for(const c of mag.ice){ctx.save();ctx.translate(cx+c.x,cy+surf-3);ctx.rotate(c.rot);ctx.strokeStyle='#fff';ctx.lineWidth=2;for(let k=0;k<3;k++){ctx.rotate(Math.PI/3);ctx.beginPath();ctx.moveTo(-c.s,0);ctx.lineTo(c.s,0);ctx.moveTo(c.s*0.5,0);ctx.lineTo(c.s*0.75,-c.s*0.25);ctx.moveTo(c.s*0.5,0);ctx.lineTo(c.s*0.75,c.s*0.25);ctx.stroke();}ctx.restore();}
    ctx.restore();
    ctx.strokeStyle='#fff';ctx.lineWidth=5;ctx.beginPath();ctx.arc(cx,cy,R,0,7);ctx.stroke();
    ctx.font='bold 15px sans-serif';const lines={dew:['🔍 放大看：','● 水蒸氣（氣體）碰到冷的葉子','→ 凝結成小水滴（液體）＝露'],frost:['🔍 放大看：','● 水蒸氣（氣體）碰到低於 0℃ 的葉子','→ 直接變成冰晶（固體），沒有變成水＝霜'],fog:['🔍 放大看：','● 水蒸氣（氣體）在冷空氣中','→ 凝結成很多很小的水滴，飄在地面附近＝霧']}[mode];
    ctx.fillStyle='rgba(0,0,0,.6)';roundRect(ctx,cx-R-20,cy-R-78,R*2+40,70,10);ctx.fill();ctx.fillStyle='#fff';lines.forEach((t,i)=>ctx.fillText(t,cx-R-10,cy-R-56+i*21));}
  const INFO={
    cloud:['☁️ 雲','地表的水<b>蒸發</b>成水蒸氣上升到空中，溫度逐漸降低後<b>凝結</b>成小水滴，或直接變成冰晶。它們<b>飄浮在高空</b>，就是雲。'],
    fog:['🌫️ 霧','形成原因和雲很像（水蒸氣遇冷凝結成小水滴），但<b>飄浮在地面附近</b>。清晨氣溫低時最容易出現。'],
    dew:['💧 露','露也不是從天上掉下來的。晴朗的夜晚氣溫變低，地面附近的水蒸氣遇到<b>較冷的草木表面</b>，凝結成小水滴，就是露。'],
    frost:['🧊 霜','霜不是從天上掉下來的！晴朗寒冷的夜晚，氣溫接近或低於 0℃ 時，水蒸氣附著在<b>低於 0℃ 的物體表面</b>，沒有經過液態，<b>直接變成冰晶</b>（凝華），就是霜。'],
    rain:['🌧️ 雨','雲中的小水滴或冰晶聚集變大、變重就往下掉。小水滴直接掉落，或冰晶掉落時<b>融化</b>成水，就是下雨（掉落過程或地面氣溫高於 0℃）。'],
    snow:['🌨️ 雪','雲中的冰晶在掉落過程中<b>沒有融化</b>，直接落到地面，就是下雪（掉落過程或地面氣溫接近或低於 0℃）。'],
    hail:['🧊 雹','通常在<b>積雨雲</b>中形成。雲內空氣上下翻滾很快，冰粒還沒融化又被帶回高空，外面的水再次結冰，越滾越大，最後掉到地面就是雹。']};
  function setMode(m){mode=m;const[t,d]=INFO[m];infoBox.innerHTML=`<h4>${t}</h4><p>${d}</p>`;
    const conf={cloud:[24,1,1],fog:[12,0.4,0.2],dew:[10,0.2,0.2],frost:[-2,0.2,0.2],rain:[27,1.4,1.2],snow:[-4,0.8,1],hail:[30,1.5,0.8]}[m];
    T=conf[0];sunK=conf[1];wind=conf[2];$('#wT').value=T;$('#wSun').value=sunK;$('#wWind').value=wind;updLabels();
    if(m==='rain'){clouds.forEach(c=>c.w+=6);}
    if(m==='hail'){clouds.forEach(c=>c.w+=8);}
    const ch={cloud:[{i:'☀️',t:'太陽加熱'},{i:'💨',t:'水蒸發成水蒸氣'},{i:'⬆️',t:'上升到高空'},{i:'❄️',t:'溫度降低'},{i:'☁️',t:'凝結成雲'}],
      fog:[{i:'🌙',t:'清晨地面變冷'},{i:'💨',t:'地面附近的水蒸氣'},{i:'💧',t:'遇冷凝結'},{i:'🌫️',t:'飄在地面附近成霧'}],
      dew:[{i:'🌙',t:'夜晚氣溫下降'},{i:'🌿',t:'草葉變冷'},{i:'💧',t:'水蒸氣凝結在葉面'},{i:'✨',t:'露珠'}],
      frost:[{i:'🌡️',t:'氣溫低於 0℃',d:'down'},{i:'🌿',t:'草葉低於 0℃'},{i:'❄️',t:'水蒸氣直接變冰晶'},{i:'🧊',t:'霜'}],
      rain:[{i:'☀️',t:'天氣熱，蒸發多',d:'up'},{i:'☁️',t:'雲越來越厚',d:'up'},{i:'💧',t:'水滴聚集變重'},{i:'🌧️',t:'下雨'}],
      snow:[{i:'🌡️',t:'高空與地面都很冷',d:'down'},{i:'❄️',t:'冰晶不會融化'},{i:'🌨️',t:'下雪'}],
      hail:[{i:'🔥',t:'地面很熱，空氣猛烈上升'},{i:'⛈️',t:'積雨雲'},{i:'🔁',t:'冰粒上下翻滾變大'},{i:'🧊',t:'降雹'}]}[m];
    chain.show(ch,INFO[m][0]+' 是怎麼來的？');lastChainT=T;
    $$('#wModes .chip').forEach(b=>b.classList.toggle('on',b.dataset.m===m));}
  function updLabels(){$('#wTv').textContent=`${(+$('#wT').value).toFixed(0)}℃`+(Math.abs(G.dT)>0.05?`（全球暖化 ${G.dT>0?'+':''}${G.dT.toFixed(1)}℃）`:'');$('#wSunv').textContent=['很弱','弱','普通','強','很強'][Math.round(sunK*2.6)]||'普通';$('#wWindv').textContent=['無風','微風','和風','強風'][Math.round(wind)]||'';}
  return {init,step,draw,setMode,updLabels,setT,set sun(v){sunK=v},set wind(v){wind=v},get T(){return T}};
})();

/* 鋼杯實驗：露與霜 */
const Cups=(()=>{let cv,ctx,run=false,t=0,hum='mid',done=false;
  // 三個杯子：甲是對照組（常溫水），乙加冰塊，丙加冰塊和食鹽（鹽讓冰在 0℃ 以下也會融化，融化時吸熱，杯子可以冷到 0℃ 以下）
  const cups=[{n:'甲：常溫水',goal:25},{n:'乙：加冰塊',goal:3},{n:'丙：冰塊＋食鹽',goal:-8}];let temps=[25,25,25];
  const HUM={dry:{n:'乾燥的天氣',rh:40},mid:{n:'普通的天氣',rh:60},wet:{n:'潮溼的天氣',rh:85}},AIR=25;
  const dp=()=>dewPt(rhoSat(AIR)*HUM[hum].rh/100);
  const state=T=>T<=0&&T<dp()?'frost':T<dp()?'dew':'none';
  const SAY={none:'沒有變化',dew:'小水珠（像露）',frost:'白色的霜'};
  function init(c){cv=c;ctx=c.getContext('2d');}
  function start(){run=true;done=false;t=0;temps=[25,25,25];$('#cupRes').innerHTML='<p class="src">⏳ 觀察中……杯子慢慢變冷，注意溫度計上的<b>露點線</b>。</p>';}
  function setHum(k){hum=k;$$('#cupHum .chip').forEach(b=>b.classList.toggle('on',b.dataset.h===k));
    $('#cupDp').innerHTML=`氣溫 ${AIR}℃、相對溼度 ${HUM[k].rh}%：這時空氣的<b>露點約 ${dp().toFixed(0)}℃</b>。杯壁冷到露點以下，貼著杯子的空氣就裝不下水蒸氣了。`;
    if(run)start();}
  function result(){done=true;const pred=$$('#cupPred [data-c]').map(r=>{const on=r.querySelector('.chip.on');return on?on.dataset.v:null;});
    const rows=cups.map((c,i)=>{const r=state(temps[i]),g=pred[i];return `<li><b>${c.n}</b>：${SAY[r]}${g?(g===r?' ✅ 猜對了':` ❌ 你猜「${SAY[g]}」`):''}</li>`;}).join('');
    $('#cupRes').innerHTML=`<ul style="margin:4px 0;padding-left:20px">${rows}</ul><p>甲杯是<b>對照組</b>：杯子和空氣一樣溫暖，什麼都沒有。所以乙、丙杯外面的水，不是從杯子裡滲出來的，而是<b>杯子外面空氣裡的水蒸氣</b>遇冷凝結的。</p>`
      +(hum==='dry'?'<p>空氣很乾燥時露點比較低，杯子要冷很多才會出現水珠。換成「潮溼的天氣」再做一次，比比看。</p>':'');}
  function draw(dt){if(!cv)return;if(run){t+=dt;temps=temps.map((v,i)=>v+(cups[i].goal-v)*dt*0.18);if(!done&&t>14)result();} // 畫布捲到畫面外時實驗照樣進行，只是不重畫
    if(!OnScreen(cv))return;fitCanvas(cv);const W=cv.width,s=W/600;ctx.clearRect(0,0,W,cv.height);ctx.save();ctx.scale(s,s);
    const ink=getComputedStyle(document.body).getPropertyValue('--ink')||'#222',d=dp(),narrow=cv.clientWidth<560; // 手機上字有最小 12px，省略小標籤
    const ty=(y,v)=>y+146-clamp((v+15)/45,0,1)*140;
    cups.forEach((c,i)=>{const x=40+i*190,y=24,T=temps[i],st=state(T);
      ctx.fillStyle='#cfd8dc';ctx.strokeStyle='#78909c';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+120,y);ctx.lineTo(x+108,y+150);ctx.lineTo(x+12,y+150);ctx.closePath();ctx.fill();ctx.stroke();
      ctx.fillStyle='rgba(120,180,230,.6)';ctx.fillRect(x+10,y+30,100,115);
      if(i>0&&run){for(let k=0;k<5;k++){ctx.fillStyle='rgba(230,245,255,.9)';ctx.fillRect(x+20+k*16,y+34+(k%2)*14,12,12);}}
      if(i===2&&run){ctx.fillStyle='#fff';for(let k=0;k<12;k++)ctx.fillRect(x+20+(k*23)%80,y+60+(k*17)%60,2,2);}
      // 杯壁外側：低於露點出現水珠，低於 0℃ 變成霜
      if(st==='dew'){for(let k=0;k<14;k++){ctx.fillStyle='rgba(180,220,255,.95)';ctx.beginPath();ctx.arc(x+4+((k*37)%112),y+20+((k*53)%120),3.5,0,7);ctx.fill();}}
      if(st==='frost'){ctx.fillStyle='rgba(255,255,255,.9)';for(let k=0;k<60;k++){ctx.fillRect(x+4+((k*37)%112),y+10+((k*53)%135),3,3);}}
      // 溫度計＋露點線、0℃ 線
      ctx.fillStyle='#fff';ctx.strokeStyle='#555';ctx.lineWidth=2;roundRect(ctx,x+128,y,16,150,8);ctx.fill();ctx.stroke();
      const h=clamp((T+15)/45,0,1)*140;ctx.fillStyle=T<=0?'#1e88e5':'#e53935';ctx.fillRect(x+132,y+146-h,8,h);
      ctx.setLineDash([4,3]);ctx.lineWidth=2;ctx.strokeStyle='#2e7d32';ctx.beginPath();ctx.moveTo(x+122,ty(y,d));ctx.lineTo(x+152,ty(y,d));ctx.stroke();
      ctx.strokeStyle='#1e88e5';ctx.beginPath();ctx.moveTo(x+122,ty(y,0));ctx.lineTo(x+152,ty(y,0));ctx.stroke();ctx.setLineDash([]);
      if(!narrow){ctx.font='12px sans-serif';ctx.textAlign='left';ctx.fillStyle='#2e7d32';ctx.fillText('露點',x+154,ty(y,d)+4);ctx.fillStyle='#1e88e5';ctx.fillText('0℃',x+154,ty(y,0)+4);}
      ctx.fillStyle=ink;ctx.font='bold 18px sans-serif';ctx.fillText(`${T.toFixed(1)}℃`,x+20,y+176);ctx.font='16px sans-serif';ctx.fillText(c.n,x+5,y+200);
      const res=!run||t<3?'':narrow?{none:'沒變化',dew:'小水珠',frost:'霜'}[st]:'杯外：'+SAY[st];ctx.fillStyle='#e65100';ctx.fillText(res,x-5,y+224);
    });ctx.restore();}
  return {init,start,draw,setHum};})();
