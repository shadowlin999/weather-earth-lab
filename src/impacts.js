/* ===== 氣候變遷的影響（擬真場景）與雨量等級（生活化） ===== */
// IPCC 第六次評估報告（2021）決策者摘要的概略值，W＝比工業革命前（1850–1900）升溫幾度
const IPCC={
  heat:[[0,1],[1,2.8],[1.5,4.1],[2,5.6],[4,9.4]],      // 以前 10 年一次的極端高溫，10 年內會出現幾次
  rain:[[0,1],[1,1.3],[1.5,1.5],[2,1.7],[4,2.7]],      // 以前 10 年一次的極端降雨
  rainI:[[0,0],[1,6.7],[1.5,10.5],[2,14],[4,30]],     // 那場雨變大幾 %
  drought:[[0,1],[1,1.7],[1.5,2.0],[2,2.4],[4,4.1]],   // 以前 10 年一次的乾旱（乾燥地區）
  ty:[[0,0],[1,5],[1.5,10],[2,13],[4,30]],            // 強烈颱風所占比例增加 %
  slr:[[0,0.02],[1.2,0.30],[1.5,0.40],[2.7,0.60],[4.4,0.80]] // 到 2100 年海平面比現在再上升（公尺，概略中間值）
};
function interp(tab,x){if(x<=tab[0][0])return tab[0][1];for(let i=0;i<tab.length-1;i++){const[a,b]=[tab[i],tab[i+1]];if(x<=b[0])return a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]);}const[a,b]=[tab[tab.length-2],tab[tab.length-1]];return b[1]+(b[1]-a[1])*(x-b[0])/(b[0]-a[0]);}
const Impacts=(()=>{
  let t=0,W=1.2;
  const cvs=()=>[1,2,3,4,5,6].map(i=>$('#kI'+i));
  function prep(cv,w=320,h=190){fitCanvas(cv);const c=cv.getContext('2d');c.setTransform(cv.width/w,0,0,cv.height/h,0,0);c.clearRect(0,0,w,h);return c;}
  const rr=(c,x,y,w,h,r)=>{roundRect(c,x,y,w,h,r);};
  function label(c,x,y,txt,bg='rgba(0,0,0,.6)',fg='#fff',fs=13){c.font=`bold ${fs}px sans-serif`;const w=c.measureText(txt).width+12;c.fillStyle=bg;rr(c,x,y-fs,w,fs+8,6);c.fill();c.fillStyle=fg;c.fillText(txt,x+6,y+1);}
  // 10 格＝10 年，畫出事件次數
  function years(c,x,y,n,icon,col){const cw=28;for(let i=0;i<10;i++){c.fillStyle='rgba(255,255,255,.85)';rr(c,x+i*cw,y,cw-4,26,5);c.fill();}
    let left=n;for(let i=0;i<10&&left>0;i++){const f=Math.min(1,left);c.save();c.globalAlpha=0.35+0.65*f;c.font='17px sans-serif';c.fillText(icon,x+i*cw+2,y+20);c.restore();left-=1;}
    c.fillStyle='#333';c.font='11px sans-serif';c.fillText('← 每一格代表 1 年，共 10 年 →',x+40,y+40);}
  // 1 北極海冰（由上往下看）
  function arctic(c){const area=Math.max(0.3,7.2-2.4*W);const g=c.createRadialGradient(160,95,10,160,95,140);g.addColorStop(0,'#0b3b66');g.addColorStop(1,'#061b33');c.fillStyle=g;c.fillRect(0,0,320,190);
    c.fillStyle='#5b6b4a';[[40,20,50,30],[270,30,60,40],[30,160,70,40],[250,170,80,30],[95,40,28,40]].forEach(([x,y,a,b])=>{c.beginPath();c.ellipse(x,y,a,b,0.4,0,7);c.fill();});
    c.fillStyle='#e9f1f5';c.beginPath();c.ellipse(95,40,26,36,0.4,0,7);c.fill(); // 格陵蘭冰層
    const R0=Math.sqrt(7.2)*26,R=Math.sqrt(area)*26;c.save();c.setLineDash([5,4]);c.strokeStyle='rgba(255,255,255,.6)';c.lineWidth=1.5;c.beginPath();c.arc(170,98,R0,0,7);c.stroke();c.restore();
    c.fillStyle='#f4f9fc';c.beginPath();for(let a=0;a<=6.3;a+=0.2){const r=R*(0.86+0.14*Math.sin(a*5+1)+0.06*Math.sin(a*11));const x=170+Math.cos(a)*r,y=98+Math.sin(a)*r*0.85;a?c.lineTo(x,y):c.moveTo(x,y);}c.fill();
    for(let k=0;k<8;k++){const a=k*0.8,r=R*1.05+6;c.beginPath();c.arc(170+Math.cos(a)*r,98+Math.sin(a)*r*0.85,2+k%3,0,7);c.fill();} // 碎冰
    c.fillStyle='rgba(255,255,255,.8)';c.font='11px sans-serif';c.fillText('虛線：1980 年左右 9 月的海冰範圍',8,184);
    label(c,8,20,`9 月海冰約 ${area.toFixed(1)} 百萬平方公里`);
    return `北極海冰每年 9 月最少。1980 年左右約 7 百萬平方公里，現在只剩約 4 百多萬。暖化越多，冰越少；升溫約 2℃ 以上時，夏天北極海可能幾乎沒有冰，北極熊找不到冰面獵食。`;}
  // 2 海平面（海邊城鎮側面）
  function sea(c){const add=Math.max(0,interp(IPCC.slr,W));const px=add*80; // 放大畫出
    const g=c.createLinearGradient(0,0,0,190);g.addColorStop(0,'#9fd0f3');g.addColorStop(1,'#dff1ff');c.fillStyle=g;c.fillRect(0,0,320,190);
    c.fillStyle='#d9c79e';c.beginPath();c.moveTo(0,190);c.lineTo(0,150);c.lineTo(120,140);c.lineTo(320,118);c.lineTo(320,190);c.fill();
    const hs=[[150,138,26,30,'#e57373'],[190,133,30,36,'#fff3e0'],[232,128,26,40,'#90caf9'],[268,122,30,34,'#fff59d']];
    hs.forEach(([x,y,w,h,col])=>{c.fillStyle=col;c.fillRect(x,y-h,w,h);c.fillStyle='#8d4b3c';c.beginPath();c.moveTo(x-3,y-h);c.lineTo(x+w/2,y-h-12);c.lineTo(x+w+3,y-h);c.fill();c.fillStyle='#5d4037';c.fillRect(x+w/2-4,y-12,8,12);});
    const base=150;const lvl=base-px;c.fillStyle='rgba(30,120,200,.62)';c.beginPath();c.moveTo(0,190);c.lineTo(0,lvl);for(let x=0;x<=320;x+=8)c.lineTo(x,lvl+Math.sin(x*0.08+t*2)*2);c.lineTo(320,190);c.fill();
    c.strokeStyle='rgba(255,255,255,.9)';c.setLineDash([4,3]);c.beginPath();c.moveTo(0,base);c.lineTo(110,base);c.stroke();c.setLineDash([]);c.fillStyle='#fff';c.font='11px sans-serif';c.fillText('現在的海平面',6,base-4);
    label(c,8,20,`到 2100 年約再上升 ${Math.round(add*100)} 公分`);c.fillStyle='#333';c.font='11px sans-serif';c.fillText('（畫面把高度放大了）',200,184);
    return `從 1900 年到現在，海平面已經上升約 20 公分。暖化越多，冰川融化、海水受熱膨脹越多，到 2100 年還會再上升；臺灣西南沿海地勢低，海水倒灌和淹水的風險會增加。`;}
  // 3 熱浪
  function heat(c){const n=interp(IPCC.heat,W);const g=c.createLinearGradient(0,0,0,190);const k=clamp(W/3,0,1);g.addColorStop(0,`rgb(${Math.round(150+100*k)},${Math.round(200-80*k)},${Math.round(240-160*k)})`);g.addColorStop(1,'#fff2d6');c.fillStyle=g;c.fillRect(0,0,320,190);
    c.fillStyle='#ffcc33';c.beginPath();c.arc(270,38,22+6*k,0,7);c.fill();c.strokeStyle='#ffcc33';c.lineWidth=3;for(let a=0;a<6.3;a+=0.63){c.beginPath();c.moveTo(270+Math.cos(a+t)*30,38+Math.sin(a+t)*30);c.lineTo(270+Math.cos(a+t)*40,38+Math.sin(a+t)*40);c.stroke();}
    c.fillStyle='#78909c';[[20,70,40,60],[65,50,35,80],[105,80,45,50]].forEach(([x,y,w,h])=>{c.fillRect(x,y,w,h);});c.fillStyle='#555';c.fillRect(0,130,320,10);
    c.strokeStyle=`rgba(255,120,60,${0.3+0.5*k})`;c.lineWidth=2;for(let i=0;i<5;i++){c.beginPath();for(let y=125;y>70;y-=4)c.lineTo(170+i*22+Math.sin(y*0.2+t*4+i)*4,y);c.stroke();}
    label(c,8,20,`10 年內約出現 ${n.toFixed(1)} 次`,'rgba(200,40,20,.85)');years(c,15,146,n,'☀️');
    return `以前（工業革命前）<b>平均 10 年才遇到 1 次</b>的極端高溫，現在 10 年大約會遇到 ${interp(IPCC.heat,1.2).toFixed(1)} 次；依你設定的暖化程度，10 年會遇到約 <b>${n.toFixed(1)} 次</b>，而且更熱。`;}
  // 4 極端降雨
  function rain(c){const n=interp(IPCC.rain,W),pct=interp(IPCC.rainI,W);c.fillStyle='#5b6d80';c.fillRect(0,0,320,190);
    c.fillStyle='#37474f';for(let i=0;i<6;i++){c.beginPath();c.arc(30+i*55,22,34,0,7);c.fill();}
    const dens=40+pct*4;c.strokeStyle='rgba(180,220,255,.8)';c.lineWidth=1.5;for(let i=0;i<dens;i++){const x=(i*37+t*120)%330,y=(i*53+t*300)%120+30;c.beginPath();c.moveTo(x,y);c.lineTo(x-3,y+10);c.stroke();}
    c.fillStyle='#8d6e63';c.fillRect(0,128,320,12);const depth=6+pct*0.9;c.fillStyle='rgba(120,90,50,.8)';c.fillRect(0,140-depth*0.6,320,depth*0.6);
    c.fillStyle='#e53935';c.fillRect(250,95,22,32);c.fillStyle='#fff';c.fillRect(256,101,10,8);
    label(c,8,62,`雨量增加約 ${Math.round(pct)}%`,'rgba(20,60,120,.85)');years(c,15,146,n,'🌧️');
    return `以前 10 年才下 1 次的<b>超大雨</b>，現在 10 年約 ${interp(IPCC.rain,1.2).toFixed(1)} 次；依你設定的暖化程度，會變成約 <b>${n.toFixed(1)} 次</b>，而且每次雨量多約 <b>${Math.round(pct)}%</b>。空氣越暖能裝越多水蒸氣，一下雨就更大。`;}
  // 5 乾旱與水庫
  function drought(c){const n=interp(IPCC.drought,W);const lvl=clamp(0.85-(W-0.0)*0.18,0.05,0.85);
    c.fillStyle='#bfe3ff';c.fillRect(0,0,320,190);c.fillStyle='#8d7b5f';c.beginPath();c.moveTo(0,40);c.lineTo(60,140);c.lineTo(260,140);c.lineTo(320,40);c.lineTo(320,190);c.lineTo(0,190);c.fill();
    const y=140-lvl*100;c.fillStyle='#2f86c9';c.beginPath();const lx=60-(140-y)*0.6,rx=260+(140-y)*0.6;c.moveTo(lx,y);c.lineTo(rx,y);c.lineTo(260,140);c.lineTo(60,140);c.fill();
    c.strokeStyle='#5d4a33';c.lineWidth=1.2;for(let i=0;i<14;i++){const x=20+i*21;if(x>lx-10&&x<rx+10)continue;c.beginPath();c.moveTo(x,60+(i%3)*18);c.lineTo(x+6,70+(i%3)*18);c.lineTo(x+2,80+(i%3)*18);c.stroke();}
    c.fillStyle='#fff';c.font='bold 13px sans-serif';c.fillText(`蓄水約 ${Math.round(lvl*100)}%`,130,y+18);
    label(c,8,20,`10 年內約 ${n.toFixed(1)} 次乾旱`,'rgba(140,90,20,.9)');years(c,15,146,n,'🏜️');
    return `容易乾燥的地方，以前 10 年 1 次的<b>嚴重乾旱</b>，依你設定的暖化程度會變成約 <b>${n.toFixed(1)} 次</b>。臺灣雖然雨多，但雨下得越來越不平均：2021 年百年大旱時，南化水庫蓄水量不到 1%。`;}
  // 6 強烈颱風
  function ty(c){const inc=interp(IPCC.ty,W);c.fillStyle='#0d2f52';c.fillRect(0,0,320,190);
    const n=10,strong=Math.round(clamp(3*(1+inc/100),0,10));for(let i=0;i<n;i++){const x=34+(i%5)*62,y=62+Math.floor(i/5)*62;c.fillStyle='rgba(255,255,255,.9)';c.beginPath();c.arc(x,y,24,0,7);c.fill();drawTySym(c,x,y,17,i<strong?'sty':'ty');}
    label(c,8,20,`強烈颱風的比例增加約 ${Math.round(inc)}%`,'rgba(200,30,30,.85)');c.fillStyle='#fff';c.font='11px sans-serif';c.fillText(`10 個颱風裡，紅色是強烈颱風：以前約 3 個，現在設定約 ${(3*(1+inc/100)).toFixed(1)} 個（示意）`,8,180);
    return `颱風的<b>總數不一定變多</b>，但海水越暖，<b>強烈颱風所占的比例會增加</b>，雨量也更大。依你設定的暖化程度，強烈颱風的比例約增加 <b>${Math.round(inc)}%</b>。`;}
  // 冰河（依課本秘魯奎爾卡亞冰帽的冰河）
  function glacier(cv){const c=prep(cv,1000,380);
    const sky=c.createLinearGradient(0,0,0,380);sky.addColorStop(0,'#6fa7d6');sky.addColorStop(1,'#d8ecfa');c.fillStyle=sky;c.fillRect(0,0,1000,380);
    c.fillStyle='#98a4b6';c.beginPath();c.moveTo(0,190);[[90,110],[200,150],[300,80],[400,140],[500,105],[610,150],[720,95],[830,140],[930,100],[1000,130]].forEach(([x,y])=>c.lineTo(x,y));c.lineTo(1000,380);c.lineTo(0,380);c.fill();
    c.fillStyle='#eef4fa';[[300,80],[720,95],[930,100]].forEach(([x,y])=>{c.beginPath();c.moveTo(x-28,y+22);c.lineTo(x,y);c.lineTo(x+30,y+24);c.lineTo(x+12,y+18);c.lineTo(x,y+26);c.lineTo(x-12,y+18);c.fill();});
    // 山谷地面：由左上往右下，中間有一個被冰河挖深的凹地
    const gs=x=>150+x*0.14+30*Math.exp(-(((x-740)/100)**2))-26*Math.exp(-(((x-905)/35)**2)); // 最後是冰河推出來的碎石堤
    // 山谷兩側的岩壁（後方）
    c.fillStyle='#7c6c5b';c.beginPath();c.moveTo(0,140);c.lineTo(0,120);c.bezierCurveTo(300,130,600,200,1000,230);c.lineTo(1000,300);c.lineTo(0,300);c.fill();
    // 冰河前端位置（1978 年約升溫 0.5℃、2011 年約 1.0℃）
    const W2x=w=>clamp(930-w*330,300,930);const endX=W2x(W);
    // 地面
    const rock=c.createLinearGradient(0,150,0,380);rock.addColorStop(0,'#8a7663');rock.addColorStop(1,'#4e4033');c.fillStyle=rock;c.beginPath();c.moveTo(0,380);for(let x=0;x<=1000;x+=10)c.lineTo(x,gs(x));c.lineTo(1000,380);c.fill();
    // 冰河退去後留下的碎石（冰磧）
    c.fillStyle='rgba(60,50,40,.55)';for(let x=endX+10;x<W2x(0);x+=17){c.beginPath();c.arc(x,gs(x)-2,3+(x%5),0,7);c.fill();}
    // 融冰湖：凹地裡、冰河已經退走的地方
    const lake=gs(885);c.fillStyle='#3f8cc6';c.beginPath();let on=false;for(let x=560;x<=900;x+=4){const fy=gs(x);if(fy>lake&&x>endX+4){if(!on){c.moveTo(x,lake);on=true;}c.lineTo(x,fy);}}if(on){for(let x=900;x>=560;x-=4){const fy=gs(x);if(fy>lake&&x>endX+4)c.lineTo(x,lake);}c.closePath();c.fill();c.fillStyle='rgba(255,255,255,.55)';c.fillRect(Math.max(endX+10,650),lake+2,120,2);}
    // 冰河本體：貼著地面，有厚度
    const top=x=>{const k=clamp((x-40)/(endX-40),0,1);return gs(x)-(8+62*Math.sqrt(Math.max(0,1-k*k)));};
    const gl=c.createLinearGradient(0,120,0,300);gl.addColorStop(0,'#ffffff');gl.addColorStop(1,'#b5d4ea');c.fillStyle=gl;c.beginPath();c.moveTo(0,gs(0));for(let x=0;x<=endX;x+=8)c.lineTo(x,top(x)+Math.sin(x*0.05)*1.5);c.lineTo(endX+6,gs(endX)-3);for(let x=endX;x>=0;x-=8)c.lineTo(x,gs(x));c.closePath();c.fill();
    c.strokeStyle='rgba(110,150,185,.6)';c.lineWidth=1.5;for(let x=70;x<endX-20;x+=30){c.beginPath();c.moveTo(x,top(x)+5);c.lineTo(x+14,gs(x)-4);c.stroke();}
    c.fillStyle='#8fb4d1';c.beginPath();c.moveTo(endX-10,top(endX-10));c.lineTo(endX+6,gs(endX)-3);c.lineTo(endX-10,gs(endX-10));c.fill();
    // 融水
    c.strokeStyle='#5aa9e6';c.lineWidth=2;c.beginPath();for(let x=endX+6;x<Math.min(990,endX+300);x+=6)c.lineTo(x,gs(x)-1+Math.sin(x*0.3+t*4)*0.8);c.stroke();
    const ref=(w,tx)=>{const x=W2x(w);c.strokeStyle='rgba(255,255,255,.95)';c.setLineDash([6,5]);c.lineWidth=2;c.beginPath();c.moveTo(x,gs(x)-80);c.lineTo(x,gs(x));c.stroke();c.setLineDash([]);c.fillStyle='rgba(0,0,0,.6)';rr(c,x-50,gs(x)-104,100,22,6);c.fill();c.fillStyle='#fff';c.font='bold 13px sans-serif';c.fillText(tx,x-44,gs(x)-88);};
    ref(0.5,'1978 年的前端');ref(1.0,'2011 年的前端');
    c.fillStyle='#d12a2a';c.beginPath();c.moveTo(endX,gs(endX)-78);c.lineTo(endX-9,gs(endX)-94);c.lineTo(endX+9,gs(endX)-94);c.fill();
    label(c,20,40,`現在的設定（升溫約 ${W.toFixed(1)}℃）：紅色箭頭是冰河前端的位置`,'rgba(0,0,0,.6)','#fff',16);
    if(endX<880){c.fillStyle='#fff';c.font='bold 14px sans-serif';c.fillText('融冰湖',Math.max(endX+30,660),lake-8);}
    c.fillStyle='rgba(255,255,255,.9)';c.font='13px sans-serif';c.fillText('冰河退去後留下碎石',Math.min(endX+40,560),gs(Math.min(endX+40,560))+34);
    return `冰河是山上長年不化的冰，像一條很慢很慢往下流的「冰的河」。暖化時，融掉的冰比山上新下的雪還多，冰河就<b>往後退、變薄</b>，前端留下融冰湖和碎石。課本中秘魯的冰河，從 1978 年到 2011 年退了很長一段。全世界的山岳冰河，到 2100 年大約會再失去 1/4 到 1/3 的冰，靠冰河融水生活的地方會缺水。`;}
  // vis＝true 時（每一格的動畫）只重畫在畫面上的圖；調整二氧化碳時全部重畫
  function update(vis){W=G.temp-13.8;const fn=[arctic,sea,heat,rain,drought,ty];cvs().forEach((cv,i)=>{if(!cv||(vis===true&&!OnScreen(cv)))return;const c=prep(cv);const txt=fn[i](c);const p=$('#kT'+(i+1));if(p&&p.dataset.w!==W.toFixed(2)+i){p.innerHTML=txt;p.dataset.w=W.toFixed(2)+i;}});
    const g=$('#kGlacier');if(g&&!(vis===true&&!OnScreen(g))){const txt=glacier(g);const p=$('#kTG');if(p.dataset.w!==W.toFixed(2)){p.innerHTML=txt;p.dataset.w=W.toFixed(2);}}
    const h=$('#kImpHead');if(h&&h.dataset.w!==W.toFixed(2)){h.dataset.w=W.toFixed(2);h.innerHTML=`目前設定：二氧化碳 <b>${Math.round(G.co2)} ppm</b> → 全球平均比工業革命前升溫約 <b style="color:#d12a2a">${W.toFixed(1)}℃</b>（2024 年實際約 1.5℃，近十年平均約 1.2℃）。把上面的二氧化碳調高或調低，看看每一張圖怎麼變。`;}}
  function frame(dt){t+=dt;update(true);}
  // ===== 雨量等級：生活化的比喻 =====
  let rv=120,rt=0;
  const CAT=v=>v>=500?['超大豪雨','#6a1b9a','大範圍淹水，山區可能發生土石流，一定要聽從撤離指示']:v>=350?['大豪雨','#c62828','低窪地區淹水，河水暴漲，不要靠近河邊和山坡']:v>=200?['豪雨','#ef6c00','路面積水、水溝滿出來，可能停班停課']:v>=80?['大雨','#f9a825','撐傘也會淋溼褲子和鞋子，路上有積水']:v>=10?['一般的雨','#43a047','撐傘就可以正常出門']:['毛毛雨或沒下雨','#78909c','幾乎不會影響生活'];
  function setRain(v){rv=v;const[c,col,life]=CAT(v);const o=$('#kRainv2');if(o)o.textContent=v+' 毫米';const L=v; // 1 毫米＝每平方公尺 1 公升
    $('#kRainv').innerHTML=`24 小時累積 <b>${v}</b> 毫米 → <b style="color:${col}">${c}</b>`;
    $('#kRainLife').innerHTML=`<b>如果雨水都不流走：</b>地上會積 <b>${(v/10).toFixed(1)} 公分</b>深的水（上圖以六年級學生約 150 公分的身高對照）。實際上雨水會流進水溝、河川或滲進地下，但下得太快、太多時就會淹水。<br><b>生活中會怎樣：</b>${life}`;
    $('#kRainBottle').innerHTML=`<b>一塊 1 公尺×1 公尺的地面</b>（大約兩張課桌大），24 小時會接到 <b>${L} 公升</b>的雨水，等於 <b>${Math.round(L/2)} 瓶</b> 2 公升的大寶特瓶！<br><b>整間教室</b>（約 8 公尺×9 公尺）會接到約 <b>${(L*72/1000).toFixed(1)} 公噸</b>的水，大約是 <b>${Math.round(L*72/200)} 個</b>裝滿水的浴缸。`;}
  function drawRain(dt){rt+=dt;const cv=$('#kRainCv');if(!cv||!OnScreen(cv))return;fitCanvas(cv);const c=cv.getContext('2d');c.setTransform(cv.width/760,0,0,cv.height/330,0,0);c.clearRect(0,0,760,330);
    const[cat,col]=CAT(rv);
    // 左：雨勢
    const sky=c.createLinearGradient(0,0,0,330);const d=clamp(rv/500,0,1);sky.addColorStop(0,`rgb(${Math.round(170-100*d)},${Math.round(200-110*d)},${Math.round(230-110*d)})`);sky.addColorStop(1,'#cfd8dc');c.fillStyle=sky;c.fillRect(0,0,760,330);
    const n=Math.round(rv*0.9);c.strokeStyle='rgba(255,255,255,.85)';c.lineWidth=1.3;for(let i=0;i<n;i++){const x=(i*47.3+rt*60)%460,y=(i*91.7+rt*(420+rv))%300;c.beginPath();c.moveTo(x,y);c.lineTo(x-3,y+9+rv/60);c.stroke();}
    // 地面與積水
    const ground=300;c.fillStyle='#6d6d6d';c.fillRect(0,ground,760,30);
    const cmPx=2.6; // 1 公分＝2.6 像素（小朋友約 150 公分）
    const water=rv/10; // 公分：雨水完全不流走時的深度
    // 小朋友（身高 150 公分）
    const kx=210,feet=ground;const H=175; // 縮到畫面內
    const s=H/150;c.save();c.translate(kx,feet);
    c.fillStyle='#ffcc80';c.beginPath();c.arc(0,-150*s+14*s,14*s,0,7);c.fill(); // 頭
    c.fillStyle='#1e88e5';c.fillRect(-16*s,-125*s,32*s,48*s); // 上衣
    c.fillStyle='#37474f';c.fillRect(-15*s,-78*s,13*s,70*s);c.fillRect(2*s,-78*s,13*s,70*s); // 褲子
    c.fillStyle='#212121';c.fillRect(-17*s,-8*s,16*s,8*s);c.fillRect(1*s,-8*s,16*s,8*s); // 鞋
    c.fillStyle='#ffcc80';c.fillRect(-24*s,-120*s,8*s,40*s);c.fillRect(16*s,-120*s,8*s,40*s);
    // 傘
    c.fillStyle='#e53935';c.beginPath();c.arc(0,-165*s,34*s,Math.PI,0);c.fill();c.strokeStyle='#333';c.lineWidth=2;c.beginPath();c.moveTo(0,-165*s);c.lineTo(0,-110*s);c.stroke();
    c.restore();
    // 身體刻度
    const marks=[[8,'腳踝'],[25,'小腿'],[45,'膝蓋'],[75,'大腿'],[100,'腰']];c.font='12px sans-serif';marks.forEach(([cm,n])=>{const y=feet-cm*s;c.strokeStyle='rgba(0,0,0,.35)';c.setLineDash([3,3]);c.beginPath();c.moveTo(kx-60,y);c.lineTo(kx+60,y);c.stroke();c.setLineDash([]);c.fillStyle='#222';c.fillText(`${n} ${cm} 公分`,kx+64,y+4);});
    const wy=feet-Math.min(water,110)*s;c.fillStyle='rgba(40,110,190,.55)';c.fillRect(0,wy,460,ground-wy);c.strokeStyle='rgba(255,255,255,.8)';c.beginPath();for(let x=0;x<=460;x+=10)c.lineTo(x,wy+Math.sin(x*0.1+rt*3)*1.5);c.stroke();
    c.fillStyle='rgba(0,0,0,.6)';roundRect(c,10,10,190,30,8);c.fill();c.fillStyle='#fff';c.font='bold 15px sans-serif';c.fillText(`積水約 ${water.toFixed(1)} 公分深`,20,31);
    // 右：寶特瓶
    c.fillStyle='#fff';roundRect(c,470,10,280,310,12);c.fill();c.fillStyle='#333';c.font='bold 15px sans-serif';c.fillText('1 平方公尺地面接到的雨水',490,34);c.font='12px sans-serif';c.fillText('（每個瓶子＝2 公升，最多畫 300 瓶）',490,52);
    const bottles=Math.round(rv/2);const per=Math.min(bottles,300);for(let i=0;i<per;i++){const bx=486+(i%20)*12.5,by=66+Math.floor(i/20)*16;c.fillStyle='#90caf9';c.fillRect(bx,by+3,8,11);c.fillStyle='#1565c0';c.fillRect(bx+2,by,4,3);}
    c.fillStyle=col;c.font='bold 22px sans-serif';c.fillText(`${bottles} 瓶`,490,312);c.font='bold 16px sans-serif';c.fillText(cat,600,312);}
  return {update,frame,setRain,drawRain};
})();
