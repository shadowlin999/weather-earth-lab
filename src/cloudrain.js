/* ===== 雲和雨：空氣的水杯、寶特瓶做雲、臺灣的三種雨 ===== */
const esatH=T=>6.112*Math.exp(17.62*T/(243.12+T));            // 飽和水氣壓（百帕）
const rhoSat=T=>216.7*esatH(T)/(T+273.15);                      // 每立方公尺空氣最多能裝的水蒸氣（公克）
function dewPt(v){let a=-40,b=50;for(let i=0;i<40;i++){const m=(a+b)/2;if(rhoSat(m)<v)a=m;else b=m;}return (a+b)/2;}
function crPuff(c,x,y,r,col){c.fillStyle=col;c.beginPath();for(const[dx,dy,k] of [[0,0,1],[-.9,.35,.7],[.9,.35,.75],[.2,-.55,.75]]){c.moveTo(x+dx*r+k*r,y+dy*r);c.arc(x+dx*r,y+dy*r,k*r,0,7);}c.fill();}
function crArrow(c,x1,y1,x2,y2,col,w){c.strokeStyle=c.fillStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();const a=Math.atan2(y2-y1,x2-x1),s=w*3.2;
  c.beginPath();c.moveTo(x2+Math.cos(a)*s*.4,y2+Math.sin(a)*s*.4);c.lineTo(x2-s*Math.cos(a-0.5),y2-s*Math.sin(a-0.5));c.lineTo(x2-s*Math.cos(a+0.5),y2-s*Math.sin(a+0.5));c.fill();}
function crPill(c,t,x,y,fg='#fff',bg='rgba(10,30,60,.72)',fs=15){c.font=`bold ${fs}px sans-serif`;const w=c.measureText(t).width+16,h=fs+9;c.fillStyle=bg;roundRect(c,x-w/2,y-h+5,w,h,8);c.fill();c.fillStyle=fg;c.textAlign='center';c.fillText(t,x,y);}

/* ---- 空氣的水杯：氣溫越低，空氣能裝的水蒸氣越少 ---- */
const AirCup=(()=>{
  let cv,ctx,chain,T=26,V=18,goal=null,wait=0,scen='free',shown=false;const dots=[],drops=[];
  const SC={free:{i:'🧪',n:'自由實驗',see:'拖動下面的兩個滑桿試試看。'},
    cup:{i:'🥤',n:'冰飲料杯',T0:30,T1:8,v:20,see:'杯子旁邊的空氣被冰杯子冷卻，裝不下的水蒸氣在杯子外面凝結成<b>小水珠</b>（和露的形成一樣）。',w:'杯子外面的水珠'},
    dew:{i:'🌿',n:'清晨的露水',T0:28,T1:19,v:18,see:'晚上草葉比空氣冷得快，貼著草葉的空氣變冷，水蒸氣凝結在草葉上，就是<b>露</b>。',w:'草葉上的露'},
    fog:{i:'🌫️',n:'冬天清晨的霧',T0:18,T1:9,v:10,see:'晴朗的夜晚地面散熱，靠近地面的空氣變冷，小水滴飄在空中，就是<b>霧</b>。霧其實就是貼著地面的雲。',w:'飄在地面附近的霧'},
    mirror:{i:'🪞',n:'浴室鏡子起霧',T0:35,T1:22,v:28,see:'洗熱水澡時空氣裡的水蒸氣很多，碰到比較冷的鏡子，馬上凝結成一層小水滴，鏡子就霧霧的。',w:'鏡子上的小水滴'},
    mountain:{i:'⛰️',n:'空氣爬上山',T0:30,T1:12,v:18,see:'空氣被山擋住往上爬，越高越冷（大約每升高 100 公尺冷 0.6～1℃），裝不下的水蒸氣凝結成<b>雲</b>，再多就下雨。這就是「臺灣的三種雨」裡的地形雨！',w:'山上的雲'}};
  const W=800,H=480,CX=330,CB=420,K=6.4; // 杯子中心、杯底、每公克的高度
  function init(c,ch){cv=c;ctx=c.getContext('2d');chain=ch;for(let i=0;i<160;i++)dots.push({u:Math.random(),v:Math.random(),p:Math.random()*7});upd();}
  function setT(v){T=v;goal=null;upd();}
  function setV(v){V=v;upd();}
  function setScen(k){scen=k;shown=false;const s=SC[k];$$('#cdScen .chip').forEach(b=>b.classList.toggle('on',b.dataset.k===k));
    if(s.T0!=null){T=s.T0;V=s.v;goal=s.T1;wait=1.2;}else goal=null;upd();
    if(s.T0!=null)chain.show([{i:s.i,t:s.n},{i:'🌡️',t:'空氣變冷',d:'down'}],'看看會發生什麼');}
  function upd(){const cap=rhoSat(T),liq=Math.max(0,V-cap),rh=Math.min(100,V/cap*100),dp=dewPt(V);
    $('#cdT').value=Math.round(T);$('#cdTv').textContent=`${T.toFixed(0)}℃`;$('#cdV').value=V;$('#cdVv').textContent=`${V} 公克`;
    $('#cdCap').textContent=`${cap.toFixed(1)} 公克`;$('#cdRH').textContent=`${rh.toFixed(0)} %`;$('#cdDP').textContent=`${dp.toFixed(0)}℃`;$('#cdLiq').textContent=liq>0.05?`${liq.toFixed(1)} 公克`:'沒有';
    const s=SC[scen];$('#cdSee').innerHTML=`<b>${s.i} ${s.n}</b>：${s.see}`+(liq>0.05&&!s.w?'<br>👀 現在空氣裝不下了，多出來的水蒸氣變成<b>小水滴</b>（雲、霧或露）。':'');
    if(liq>0.05&&!shown){shown=true;chain.show([{i:'🌡️',t:'氣溫下降',d:'down'},{i:'🥛',t:'空氣能裝的水蒸氣變少',d:'down'},{i:'💧',t:'裝不下了，凝結成小水滴'},{i:s.i==='🧪'?'☁️':s.i,t:s.w||'雲、霧、露'}],'凝結了！');}
    if(liq<=0.05)shown=false;}
  function frame(t,dt){if(!cv||!OnScreen(cv))return;fitCanvas(cv);const nar=cv.clientWidth<560;
    if(goal!=null){if(wait>0)wait-=dt;else{const d=goal-T;T+=Math.sign(d)*Math.min(Math.abs(d),dt*3.2);if(Math.abs(goal-T)<0.01){T=goal;goal=null;}upd();}}
    const c=ctx;c.save();c.scale(cv.width/W,cv.height/H);
    const warm=clamp((T+5)/43,0,1);const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,`rgb(${lerp(70,240,warm)|0},${lerp(110,170,warm)|0},${lerp(170,120,warm)|0})`);g.addColorStop(1,'#0e1a2b');c.fillStyle=g;c.fillRect(0,0,W,H);
    // 溫度計
    const tx=70,tb=420,tt=70,ty=v=>tb-30-(v+5)/43*(tb-30-tt-10);c.fillStyle='rgba(255,255,255,.9)';roundRect(c,tx-11,tt,22,tb-tt,11);c.fill();c.beginPath();c.arc(tx,tb,22,0,7);c.fill();
    c.fillStyle='#e53935';c.beginPath();c.arc(tx,tb,16,0,7);c.fill();c.fillRect(tx-5,ty(T),10,tb-ty(T));
    c.font='bold 14px sans-serif';c.textAlign='left';c.fillStyle='#fff';for(const v of [0,10,20,30]){c.fillRect(tx+11,ty(v)-1,8,2);if(!nar)c.fillText(v+'℃',tx+22,ty(v)+5);}
    crPill(c,`${T.toFixed(0)}℃`,tx,tt-12,'#fff','rgba(229,57,53,.9)',18);
    // 杯子：高度＝空氣最多能裝的水蒸氣
    const cap=rhoSat(T),vap=Math.min(V,cap),liq=Math.max(0,V-cap),cw=230,ch=cap*K,top=CB-ch;
    c.fillStyle='rgba(120,190,255,.35)';const fh=vap*K;c.fillRect(CX-cw/2,CB-fh,cw,fh);
    const n=Math.round(vap*3.2);for(let i=0;i<Math.min(n,dots.length);i++){const d=dots[i];d.p+=dt*2;const x=CX-cw/2+8+d.u*(cw-16)+Math.sin(d.p)*3,y=CB-6-d.v*(fh-10)+Math.cos(d.p*1.3)*3;c.fillStyle='rgba(225,245,255,.85)';c.beginPath();c.arc(x,y,3,0,7);c.fill();}
    c.strokeStyle='#fff';c.lineWidth=4;c.beginPath();c.moveTo(CX-cw/2-6,top);c.lineTo(CX-cw/2,CB);c.lineTo(CX+cw/2,CB);c.lineTo(CX+cw/2+6,top);c.stroke();
    c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=1;c.font='12px sans-serif';c.fillStyle='rgba(255,255,255,.7)';c.textAlign='right';for(let v=10;v<cap;v+=10){const y=CB-v*K;c.beginPath();c.moveTo(CX-cw/2,y);c.lineTo(CX-cw/2+14,y);c.stroke();if(!nar)c.fillText(v+'g',CX-cw/2-8,y+4);}
    crPill(c,nar?`最多 ${cap.toFixed(0)} 公克`:`這個溫度最多能裝 ${cap.toFixed(1)} 公克水蒸氣`,CX,CB+34,'#ffe58a','rgba(10,30,60,.8)',nar?20:15);
    c.fillStyle='#fff';c.textAlign='center';c.font='bold 15px sans-serif';if(fh>40)c.fillText(nar?'水蒸氣':'水蒸氣（看不見）',CX,CB-fh/2+5);
    // 裝不下的水 → 小水滴、雲
    const want=Math.round(liq*4);while(drops.length<want)drops.push({x:CX+(Math.random()-.5)*cw*0.9,y:top-Math.random()*40,vx:(Math.random()-.5)*20,vy:-20-Math.random()*30,a:0});
    if(drops.length>want)drops.length=want;
    if(liq>0.05){const r=clamp(18+liq*3.2,18,70);const cy=Math.max(r+20,top-46-r*0.4);crPuff(c,CX,cy,r,`rgba(255,255,255,${clamp(0.35+liq/14,0.35,0.95)})`);if(!nar||r>40){c.fillStyle='#244';c.font=`bold ${nar?18:15}px sans-serif`;c.fillText('小水滴',CX,cy+6);}}
    for(const d of drops){d.a=Math.min(1,d.a+dt*2);d.x+=d.vx*dt;d.y+=d.vy*dt;if(d.y<top-90||Math.abs(d.x-CX)>cw*0.7){d.x=CX+(Math.random()-.5)*cw*0.9;d.y=top;d.a=0;}
      c.fillStyle=`rgba(80,170,255,${d.a})`;c.beginPath();c.moveTo(d.x,d.y-6);c.quadraticCurveTo(d.x+5,d.y+2,d.x,d.y+4);c.quadraticCurveTo(d.x-5,d.y+2,d.x,d.y-6);c.fill();}
    // 右側：相對溼度
    const rx=nar?600:640,rh=Math.min(100,V/cap*100);c.textAlign='center';c.fillStyle='#fff';c.font=`bold ${nar?20:16}px sans-serif`;c.fillText('相對溼度',rx,90);
    c.fillStyle='rgba(255,255,255,.2)';roundRect(c,rx-30,110,60,250,12);c.fill();const hh=rh/100*246;c.fillStyle=rh>=99.5?'#4fc3f7':'#81d4fa';roundRect(c,rx-28,358-hh,56,hh,10);c.fill();
    c.font=`bold ${nar?28:24}px sans-serif`;c.fillStyle=rh>=99.5?'#ffe58a':'#fff';c.fillText(rh.toFixed(0)+'%',rx,395);
    if(!nar){c.font='14px sans-serif';c.fillStyle='rgba(255,255,255,.85)';c.fillText(rh>=99.5?'100%：裝滿了！':'裝了幾成滿',rx,420);}
    c.font='44px sans-serif';c.fillText(SC[scen].i,nar?W-60:W-50,60);
    c.restore();}
  return {init,frame,setT,setV,setScen};
})();

/* ---- 寶特瓶做雲 ---- */
const Bottle=(()=>{
  let cv,ctx,pumps=0,open=false,smoke=true,T=25,Tg=25,fog=0,fogG=0,hiss=0,msg='';const motes=[];
  const W=800,H=380,BX=360,BY=60,BW=150,BH=280;
  function init(c){cv=c;ctx=c.getContext('2d');for(let i=0;i<70;i++)motes.push({x:Math.random(),y:Math.random(),p:Math.random()*7});say();}
  function say(){let m;
    if(open)m=fog>0.4||fogG>0.4?'☁️ <b>瓶子裡變白了！</b>瓶蓋一打開，被壓緊的空氣一下子<b>膨脹</b>，溫度跟著<b>下降</b>，裝不下的水蒸氣附在煙的小顆粒上凝結成小水滴，就是一朵小小的雲。'
      :pumps===0&&hiss<=0?'瓶蓋開著。先按「🖐️ 打氣」把空氣壓進去。':!smoke?'🤔 打開了，可是<b>幾乎看不到雲</b>。水蒸氣需要小顆粒（灰塵、煙、鹽粒）當作「核心」才容易凝結。試試加一點線香的煙。':'瓶子裡的雲慢慢消失了，因為溫度又回升。';
    else if(pumps===0)m='瓶子裡有一點水，所以空氣很溼。按「🖐️ 打氣」把空氣壓進去。';
    else if(fog>0.1)m='再打氣把空氣壓緊，溫度上升，<b>雲又不見了</b>：小水滴又變回水蒸氣。';
    else m=`已經打了 ${pumps} 次氣，瓶子變硬了，裡面的空氣被壓緊、<b>溫度微微上升</b>。打 3 次以上，再按「🔓 打開瓶蓋」。`;
    msg=m;$('#btMsg').innerHTML=m;$('#btSmoke').classList.toggle('on',smoke);}
  function pump(){if(open){open=false;}if(pumps>=6){return;}pumps++;Tg=25+pumps*1.1;fogG=0;say();}
  function release(){if(open||pumps===0){say();return;}open=true;hiss=1;const drop=pumps*1.6;T=25+pumps*1.1-drop;Tg=25;fogG=smoke&&pumps>=3?clamp(pumps/5,0.6,1):pumps>=3?0.12:0.05;fog=fogG;pumps=0;say();}
  function toggleSmoke(){smoke=!smoke;say();}
  function reset(){pumps=0;open=false;T=Tg=25;fog=fogG=0;hiss=0;say();}
  function frame(t,dt){if(!cv||!OnScreen(cv))return;fitCanvas(cv);const nar=cv.clientWidth<560;
    T+=(Tg-T)*Math.min(1,dt*(open?0.35:2));if(open){fogG=Math.max(0,fogG-dt*0.06);}fog+=(fogG-fog)*Math.min(1,dt*3);if(hiss>0){hiss-=dt;if(hiss<=0)say();}
    if(open&&fog<0.4&&fogG<0.4&&msg.includes('變白'))say();
    const c=ctx;c.save();c.scale(cv.width/W,cv.height/H);c.fillStyle='#14263d';c.fillRect(0,0,W,H);c.fillStyle='#2b3f57';c.fillRect(0,H-30,W,30);
    const sq=pumps*1.2; // 打氣後瓶身變硬
    c.save();c.beginPath();roundRect(c,BX-BW/2-sq,BY+40,BW+sq*2,BH-40,30);c.moveTo(BX-28,BY+40);c.rect(BX-28,BY,56,44);c.clip();
    c.fillStyle='rgba(180,220,255,.12)';c.fillRect(0,0,W,H);c.fillStyle='rgba(60,140,230,.75)';c.fillRect(BX-BW/2-sq,BY+BH-36,BW+sq*2,40);
    if(smoke){for(const m of motes){m.p+=dt;c.fillStyle='rgba(200,200,200,.45)';c.beginPath();c.arc(BX-BW/2+10+m.x*(BW-20)+Math.sin(m.p)*4,BY+50+m.y*(BH-100),1.6,0,7);c.fill();}}
    if(fog>0.01){const fg=c.createLinearGradient(0,BY,0,BY+BH);fg.addColorStop(0,`rgba(245,248,252,${fog*0.95})`);fg.addColorStop(1,`rgba(235,242,250,${fog*0.7})`);c.fillStyle=fg;c.fillRect(BX-BW,BY,BW*2,BH);}
    c.restore();
    c.strokeStyle='rgba(220,240,255,.9)';c.lineWidth=3;roundRect(c,BX-BW/2-sq,BY+40,BW+sq*2,BH-40,30);c.stroke();c.strokeRect(BX-28,BY+8,56,36);
    // 打氣瓶蓋
    if(!open){c.fillStyle='#e8590c';roundRect(c,BX-34,BY-24,68,34,8);c.fill();c.fillStyle='#ffb74d';c.fillRect(BX-12,BY-60,24,38);c.fillStyle='#fff';c.font='bold 13px sans-serif';c.textAlign='center';c.fillText('打氣蓋',BX,BY-3);}
    else{c.fillStyle='#e8590c';c.save();c.translate(BX+90,BY-20);c.rotate(0.5);roundRect(c,-34,-12,68,34,8);c.fill();c.restore();
      if(hiss>0){c.strokeStyle=`rgba(255,255,255,${hiss})`;c.lineWidth=2;for(let i=0;i<5;i++){const a=-Math.PI/2+(i-2)*0.3,r=30+(1-hiss)*60;c.beginPath();c.moveTo(BX+Math.cos(a)*20,BY+Math.sin(a)*20);c.lineTo(BX+Math.cos(a)*r,BY+Math.sin(a)*r);c.stroke();}
        crPill(c,'噗咻～',BX,BY-40,'#fff','rgba(232,89,12,.85)',16);}}
    // 溫度與壓力
    const lx=nar?120:130;crPill(c,`瓶內 ${T.toFixed(1)}℃`,lx,90,'#fff',T<24.5?'rgba(30,136,229,.9)':T>25.5?'rgba(229,57,53,.9)':'rgba(10,30,60,.8)',nar?22:18);
    c.fillStyle='#fff';c.font=`bold ${nar?20:15}px sans-serif`;c.textAlign='center';c.fillText('空氣被壓緊的程度',lx,150);
    for(let i=0;i<6;i++){c.fillStyle=i<pumps?'#ffb74d':'rgba(255,255,255,.2)';roundRect(c,lx-75+i*25,165,20,30,5);c.fill();}
    if(!nar){c.font='14px sans-serif';c.fillStyle='rgba(255,255,255,.8)';c.fillText(open?'瓶蓋打開：空氣膨脹':'壓縮：溫度上升',lx,220);}
    const rx=nar?650:640;c.font='bold 16px sans-serif';c.fillStyle='#fff';
    if(fog>0.35){crPill(c,'☁️ 出現雲了！',rx,110,'#14263d','#ffe58a',nar?22:18);if(!nar){c.fillStyle='#fff';c.font='15px sans-serif';c.fillText('膨脹 → 變冷 → 凝結',rx,150);}}
    else if(open&&!smoke){crPill(c,'幾乎看不到雲',rx,110,'#fff','rgba(10,30,60,.8)',nar?22:18);}
    if(!nar){c.fillStyle='rgba(255,255,255,.75)';c.font='14px sans-serif';c.fillText('瓶底有一點水 💧',BX,H-8);c.fillText(smoke?'🌫️ 加了線香的煙':'沒有煙',rx,H-60);}
    c.restore();}
  return {init,frame,pump,release,toggleSmoke,reset};
})();

/* ---- 臺灣的三種雨 ---- */
const Rain3=(()=>{
  let cv,ctx,chain,mode='conv',t=0;const parts=[];
  const W=800,H=440,GY=390;
  const INFO={conv:{n:'對流雨',i:'☀️',who:'太陽把地面曬熱',tw:'夏天的<b>午後雷陣雨</b>：早上晴朗炎熱，下午突然烏雲密布、打雷下大雨，傍晚又放晴。',
      look:'雨又急又大、常打雷，但範圍小、時間短（一兩個小時）。',
      steps:[{i:'☀️',t:'太陽曬熱地面'},{i:'🎈',t:'熱空氣往上升'},{i:'🥶',t:'越高越冷',d:'down'},{i:'☁️',t:'凝結成積雨雲'},{i:'⛈️',t:'午後雷陣雨'}]},
    oro:{n:'地形雨',i:'⛰️',who:'山把風擋住，空氣只好往上爬',tw:'冬天吹<b>東北季風</b>，基隆、宜蘭在山的<b>迎風面</b>，常常陰雨綿綿；翻過山的臺中、高雄在<b>背風面</b>，多半是晴天。夏天吹西南季風時，換成南部山區多雨。',
      look:'迎風面雨下得久，背風面乾燥晴朗；翻過山往下吹的乾熱空氣，就是焚風。',
      steps:[{i:'🌬️',t:'溼溼的風吹向山'},{i:'⛰️',t:'被山擋住往上爬'},{i:'🥶',t:'越高越冷',d:'down'},{i:'🌧️',t:'迎風面下雨'},{i:'🌤️',t:'背風面晴朗乾燥'}]},
    front:{n:'鋒面雨',i:'🌬️',who:'冷空氣鑽到暖空氣下面，把暖空氣抬上去',tw:'每年 5、6 月的<b>梅雨</b>：冷暖空氣勢均力敵，<b>滯留鋒</b>停在臺灣附近好幾天，常常一連下好幾天雨。冬天冷鋒通過時也會下雨。',
      look:'雲帶很長、下雨範圍很大，可能連續下好幾天。',
      steps:[{i:'🥶',t:'冷空氣比較重，鑽到下面'},{i:'🌡️',t:'暖溼空氣被抬上去'},{i:'☁️',t:'沿著鋒面形成長長的雲帶'},{i:'🌧️',t:'大範圍下雨'}]}};
  function hOro(x){return 260*Math.exp(-(((x-440)/150)**2));} // 山的高度
  function init(c,ch){cv=c;ctx=c.getContext('2d');chain=ch;set('conv');}
  function set(m){mode=m;t=0;parts.length=0;$$('#rnModes .chip').forEach(b=>b.classList.toggle('on',b.dataset.m===m));const I=INFO[m];
    $('#rnInfo').innerHTML=`<h4>${I.i} ${I.n}</h4><p><b>誰把空氣抬上去？</b>${I.who}。</p><p><b>📍 臺灣什麼時候看得到？</b>${I.tw}</p><p><b>🌧️ 雨的樣子：</b>${I.look}</p>`;
    chain.show(I.steps,I.n);}
  function sky(c,dark){const g=c.createLinearGradient(0,0,0,GY);g.addColorStop(0,dark?'#4b5d73':'#4f9be0');g.addColorStop(1,dark?'#8696a8':'#bfe1fb');c.fillStyle=g;c.fillRect(0,0,W,GY);}
  function rain(c,x0,x1,y0,y1,n,a){c.strokeStyle=`rgba(80,150,230,${a})`;c.lineWidth=2;for(let i=0;i<n;i++){const x=x0+(i*97.3)%(x1-x0),ph=((t*1.6+i*0.137)%1);const y=y0+ph*(y1-y0);c.beginPath();c.moveTo(x,y);c.lineTo(x-3,y+12);c.stroke();}}
  function height(c,nar){if(nar)return;c.fillStyle='rgba(255,255,255,.85)';c.font='13px sans-serif';c.textAlign='left';[[0,'地面'],[1,'1 公里'],[2,'2 公里'],[3,'3 公里']].forEach(([k,s])=>{const y=GY-k*95;c.fillRect(0,y,8,2);c.fillText(s,10,y+(k?5:-4));});}
  function conv(c,dt,nar){const P=(t%14)/14;const hr=8+P*10;const dark=clamp((P-0.5)*5,0,1)*(1-clamp((P-0.88)*8,0,1));
    sky(c,dark>0.5);if(dark>0){c.fillStyle=`rgba(60,70,85,${dark*0.5})`;c.fillRect(0,0,W,GY);}
    const sa=Math.PI*(1-P*0.9);c.font='40px sans-serif';c.textAlign='center';if(dark<0.6)c.fillText('☀️',400+Math.cos(sa)*330,250-Math.sin(sa)*210);
    const heat=clamp(P*2.2,0,1)*(1-dark);c.fillStyle=`rgb(${lerp(110,170,heat)|0},${lerp(150,120,heat)|0},${lerp(80,70,heat)|0})`;c.fillRect(0,GY,W,H-GY);
    c.font='26px sans-serif';for(const x of [90,160,640,720])c.fillText('🏠',x,GY+4);c.fillText('🌳',230,GY+4);c.fillText('🌳',570,GY+4);
    // 熱空氣泡泡
    if(P>0.08&&P<0.62&&Math.random()<dt*3)parts.push({x:300+Math.random()*200,y:GY-10,r:12});
    for(const p of parts){p.y-=dt*55;p.r+=dt*2;}while(parts.length&&parts[0].y<GY-100)parts.shift();
    for(const p of parts){const k=(GY-p.y)/100;c.strokeStyle=`rgba(255,${lerp(120,220,k)|0},${lerp(80,240,k)|0},.9)`;c.lineWidth=2.5;c.beginPath();c.arc(p.x,p.y,p.r,0,7);c.stroke();}
    // 積雲 → 積雨雲
    const gr=clamp((P-0.25)/0.35,0,1)*(1-clamp((P-0.86)/0.12,0,1));
    if(gr>0){const base=GY-110,top=base-gr*215,col=dark>0.3?'#e8ecf2':'#fff';
      for(let y=base;y>top;y-=24){const k=(base-y)/215;crPuff(c,400+Math.sin(y*0.1)*8,y,30+gr*22-k*8,col);}
      if(gr>0.85){c.fillStyle=col;c.beginPath();c.ellipse(420,top+5,130*(gr-0.6)*2.5,22,0,0,7);c.fill();}
      c.fillStyle=`rgba(90,100,115,${dark*0.8})`;c.beginPath();c.ellipse(400,base+14,90,20,0,0,7);c.fill();
      if(!nar&&gr<0.8&&gr>0.1){c.fillStyle='#14304f';c.font='bold 14px sans-serif';c.fillText('積雲',400,base-gr*100);}
      if(gr>0.8)crPill(c,'積雨雲',600,top+40,'#fff','rgba(20,40,70,.8)',nar?20:15);}
    if(dark>0.5){rain(c,320,500,GY-90,GY,60,0.85);if(Math.sin(t*7.3)>0.97){c.strokeStyle='#fff8b0';c.lineWidth=4;c.beginPath();c.moveTo(380,GY-95);c.lineTo(360,GY-60);c.lineTo(385,GY-50);c.lineTo(350,GY-5);c.stroke();}}
    height(c,nar);
    if(!nar&&P<0.62){c.fillStyle='#fff';c.font='bold 14px sans-serif';c.textAlign='left';c.fillText(`地面 ${(26+heat*8).toFixed(0)}℃`,560,GY-20);c.fillText(`1 公里高 約 ${(20+heat*6).toFixed(0)}℃：裝不下水蒸氣 → 凝結`,520,GY-110);}
    crPill(c,`🕐 ${Math.floor(hr)}:${String(Math.floor((hr%1)*60)).padStart(2,'0')}`,W-70,36,'#fff','rgba(10,30,60,.75)',nar?22:17);}
  function oro(c,dt,nar){sky(c,false);
    // 背風面晴、迎風面陰
    c.fillStyle='rgba(80,90,105,.45)';c.fillRect(0,0,440,GY);
    rain(c,250,410,GY-170,GY,50,0.85);
    const g=c.createLinearGradient(0,GY-270,0,GY);g.addColorStop(0,'#7a8b60');g.addColorStop(1,'#4f7a3a');c.fillStyle=g;c.beginPath();c.moveTo(150,GY);for(let x=150;x<=800;x+=5)c.lineTo(x,GY-hOro(x));c.lineTo(800,H);c.lineTo(150,H);c.fill();
    c.fillStyle='#2f6fa8';c.fillRect(0,GY,150,H-GY);c.fillStyle='#4f7a3a';
    // 風的粒子：沿著山坡流動
    if(Math.random()<dt*14)parts.push({x:-10,l:Math.random()});
    for(const p of parts)p.x+=dt*(90+p.l*40);while(parts.length&&parts[0].x>W+10)parts.shift();
    const yOf=(x,l)=>GY-12-l*150-hOro(x)*(1-l*0.55);
    for(const p of parts){const y=yOf(p.x,p.l),y2=yOf(p.x-26,p.l);const up=y2-y>0.4,down=y-y2>0.4;
      c.strokeStyle=p.x>440?'rgba(255,170,90,.9)':up?'rgba(255,255,255,.95)':'rgba(170,215,255,.95)';c.lineWidth=3;c.lineCap='round';c.beginPath();c.moveTo(p.x-26,y2);c.lineTo(p.x,y);c.stroke();}
    // 迎風面的雲和雨
    for(let x=250;x<=420;x+=28){const y=yOf(x,0.3)-6;crPuff(c,x+Math.sin(t+x)*3,y,22,'rgba(238,242,247,.95)');}
    c.font='26px sans-serif';c.textAlign='center';c.fillText('☀️',700,60);
    height(c,nar);
    crPill(c,'東北季風 ➜',90,60,'#fff','rgba(20,60,110,.8)',nar?20:16);
    crPill(c,nar?'迎風面：下雨':'迎風面（基隆、宜蘭）：下雨',nar?250:270,GY+30,'#fff','rgba(30,90,180,.85)',nar?20:15);
    crPill(c,nar?'背風面：晴':'背風面（臺中）：晴朗乾燥',nar?640:650,GY+30,'#fff','rgba(200,90,20,.85)',nar?20:15);
    if(!nar){c.fillStyle='#fff';c.font='bold 14px sans-serif';c.textAlign='center';c.fillText('雪山山脈',520,GY-110);c.fillText('往上爬、變冷 → 凝結成雲',250,95);c.fillText('往下吹、變熱變乾',620,GY-150);}}
  function front(c,dt,nar){sky(c,true);c.fillStyle='#4f7a3a';c.fillRect(0,GY,W,H-GY);
    const sw=Math.sin(t*0.6)*12,fx=560+sw,fy=GY,slope=0.42,FY=x=>GY-(fx-x)*slope; // 鋒面（冷空氣的上緣）
    c.fillStyle='rgba(60,130,230,.45)';c.beginPath();c.moveTo(0,FY(0));c.lineTo(fx,GY);c.lineTo(0,GY);c.fill();
    c.fillStyle='rgba(255,140,60,.18)';c.beginPath();c.moveTo(0,0);c.lineTo(W,0);c.lineTo(W,GY);c.lineTo(fx,GY);c.lineTo(0,FY(0));c.fill();
    c.strokeStyle='#d0e4ff';c.lineWidth=3;c.setLineDash([10,7]);c.beginPath();c.moveTo(0,FY(0));c.lineTo(fx,GY);c.stroke();c.setLineDash([]);
    // 暖空氣從右邊來，沿著鋒面爬上去
    if(Math.random()<dt*10)parts.push({x:W+10,l:Math.random()});
    for(const p of parts)p.x-=dt*(80+p.l*30);while(parts.length&&parts[0].x<-30)parts.shift();
    for(const p of parts){const yy=x=>Math.min(GY-15-p.l*110,(x<fx?FY(x):GY)-15-p.l*110);const y=yy(p.x),y2=yy(p.x+24);c.strokeStyle=y<y2-0.3?'rgba(255,255,255,.95)':'rgba(255,190,120,.95)';c.lineWidth=3;c.beginPath();c.moveTo(p.x+24,y2);c.lineTo(p.x,y);c.stroke();}
    for(let x=60;x<fx-10;x+=40){const y=FY(x)-40-((x*37)%30);crPuff(c,x+Math.sin(t*0.8+x)*3,y,30,'rgba(230,235,242,.95)');}
    rain(c,40,fx-30,FY(fx-200),GY,80,0.8);
    height(c,nar);
    crPill(c,nar?'冷空氣':'冷空氣（比較重，鑽到下面）',nar?110:150,GY-28,'#fff','rgba(30,90,180,.9)',nar?20:15);
    crPill(c,nar?'暖溼空氣':'⬅ 暖溼空氣被抬上去',nar?690:670,GY-60,'#fff','rgba(200,90,20,.9)',nar?20:15);
    crPill(c,'鋒面',fx-60,GY-40,'#14304f','#d0e4ff',nar?20:15);
    if(!nar){c.fillStyle='#fff';c.font='bold 14px sans-serif';c.textAlign='center';c.fillText('沿著鋒面形成長長的雲帶，大範圍下雨',300,40);}}
  function frame(tt,dt){if(!cv||!OnScreen(cv))return;fitCanvas(cv);t+=dt;const nar=cv.clientWidth<560;const c=ctx;c.save();c.scale(cv.width/W,cv.height/H);c.clearRect(0,0,W,H);
    if(mode==='conv')conv(c,dt,nar);else if(mode==='oro')oro(c,dt,nar);else front(c,dt,nar);c.restore();}
  return {init,frame,set};
})();
