/* ===== 預報與防災：降雨機率、閃電距離、防災設計、空氣品質 ===== */

/* ---- 降雨機率 70% 是什麼意思？ ---- */
const RainProb=(()=>{
  let cv,ctx,p=70,cells=[],shown=0,run=false,acc=0;const W=800,H=230;
  function init(c){cv=c;ctx=c.getContext('2d');setP(70);}
  function setP(v){p=v;$('#rpP').value=v;$('#rpPv').textContent=v+'%';cells=[];shown=0;run=false;say();}
  function go(){// 每一天各自擲骰子，下雨的天數會在預報值附近
    cells=Array.from({length:100},()=>Math.random()*100<p);shown=0;run=true;acc=0;say();}
  function say(){const r=cells.slice(0,shown).filter(x=>x).length;$('#rpSay').innerHTML=!cells.length?`意思是：<b>和今天很像的天氣，如果出現 100 次，大約有 ${p} 次會下雨</b>（在預報的 12 小時裡，下了 0.1 毫米以上）。按「模擬 100 天」看看。`
      :`已經過了 ${shown} 天：下雨 <b>${r}</b> 天、沒下雨 <b>${shown-r}</b> 天。`+(shown===100?` 和預報的 ${p}% 很接近，但不會剛好一樣；就算是 ${p}%，也${p>=50?'有幾天不會下雨':'還是有幾天會下雨'}。`:'');}
  function frame(t,dt){if(!cv||!OnScreen(cv))return;fitCanvas(cv);if(run){acc+=dt;while(acc>0.035&&shown<100){acc-=0.035;shown++;}if(shown>=100)run=false;say();}
    const c=ctx;c.save();c.scale(cv.width/W,cv.height/H);c.clearRect(0,0,W,H);const cw=W/20,ch=H/5;
    for(let i=0;i<100;i++){const x=(i%20)*cw,y=Math.floor(i/20)*ch;c.fillStyle=i<shown?(cells[i]?'#1e88e5':'#ffca28'):'rgba(128,128,128,.15)';roundRect(c,x+3,y+3,cw-6,ch-6,8);c.fill();
      if(i<shown){c.font='22px sans-serif';c.textAlign='center';c.fillText(cells[i]?'🌧️':'☀️',x+cw/2,y+ch/2+8);}}
    c.restore();}
  return {init,frame,setP,go};
})();

/* ---- 閃電離我多遠？ ---- */
const Thunder=(()=>{
  let cv,ctx,st='idle',d=5,tf=0,tw=0,flash=0,boom=0,mine=null,actx=null;const W=800,H=260;
  function init(c){cv=c;ctx=c.getContext('2d');say();}
  function now(){return performance.now()/1000;}
  function start(){d=+(1.5+Math.random()*10).toFixed(1);st='wait';tw=now()+1+Math.random()*2;mine=null;say();
    try{actx=actx||new (window.AudioContext||window.webkitAudioContext)();actx.resume();}catch(e){actx=null;}}
  function rumble(){if(!actx)return;try{const n=actx.sampleRate*2.2,b=actx.createBuffer(1,n,actx.sampleRate),a=b.getChannelData(0);let l=0;for(let i=0;i<n;i++){l=l*0.97+(Math.random()*2-1)*0.03;a[i]=l*8*Math.min(1,i/2000)*Math.pow(1-i/n,1.6);}
    const s=actx.createBufferSource();s.buffer=b;const g=actx.createGain();g.gain.value=clamp(1.4-d/12,0.3,1.2);s.connect(g).connect(actx.destination);s.start();}catch(e){}}
  function heard(){if(st!=='count'&&st!=='boom')return;mine=now()-tf;st='done';say();}
  function say(){const b=$('#thSay');
    if(st==='idle')b.innerHTML='按「⚡ 開始」，看到閃電後開始數秒，<b>聽到（看到）雷聲</b>時馬上按「🔊 聽到雷聲了」。';
    else if(st==='wait')b.innerHTML='👀 注意看遠方的雲…';
    else if(st==='count'||st==='boom')b.innerHTML='⏱️ 看到閃電了！開始數：1、2、3…';
    else{const real=d/0.34,est=mine*0.34;b.innerHTML=`你數了 <b>${mine.toFixed(1)} 秒</b> → 閃電大約在 ${mine.toFixed(1)} × 340 公尺 ≈ <b>${est.toFixed(1)} 公里</b>外（實際 ${d} 公里，聲音要走 ${real.toFixed(1)} 秒）。<br>`+
      // 依學生自己數到的秒數提醒；只要聽得到雷聲，就都要進室內
      (mine<30?'⚠️ <b>不到 30 秒就聽到雷聲：雷雨很近，馬上進到室內！</b>':'⚠️ <b>聽得到雷聲，就表示你在閃電打得到的範圍內，要馬上進到室內。</b>')+'最後一次雷聲過後 30 分鐘再出來。';}}
  function frame(t,dt){if(!cv||!OnScreen(cv))return;fitCanvas(cv);const nar=cv.clientWidth<560,n=now();
    if(st==='wait'&&n>=tw){st='count';tf=n;flash=1;}
    if(st==='count'&&n>=tf+d/0.34){st='boom';boom=1;rumble();}
    if(st==='boom'&&n>=tf+d/0.34+4){mine=d/0.34;st='done';say();}
    flash=Math.max(0,flash-dt*2.5);boom=Math.max(0,boom-dt*0.6);
    const c=ctx;c.save();c.scale(cv.width/W,cv.height/H);c.fillStyle=`rgb(${20+flash*120|0},${28+flash*120|0},${48+flash*120|0})`;c.fillRect(0,0,W,H);c.fillStyle='#1d3320';c.fillRect(0,210,W,50);
    const sx=clamp(560-d*42,90,520),sz=clamp(1.4-d/14,0.5,1.3);for(let i=0;i<4;i++)crPuff(c,sx+(i-1.5)*40*sz,90+(i%2)*10,36*sz,'#3c4658');
    if(flash>0.3){c.strokeStyle='#fff8b0';c.lineWidth=4*sz;c.beginPath();c.moveTo(sx,110);c.lineTo(sx-14*sz,150);c.lineTo(sx+6*sz,158);c.lineTo(sx-10*sz,210);c.stroke();}
    c.font='40px sans-serif';c.textAlign='center';c.fillText('🧍',700,206);c.fillText('🏠',610,206);
    if(boom>0){crPill(c,'轟隆隆～',700,120,'#fff',`rgba(232,89,12,${boom})`,nar?24:20);}
    const el2=st==='count'||st==='boom'?n-tf:st==='done'?mine:0;crPill(c,`⏱️ ${el2.toFixed(1)} 秒`,110,40,'#14304f','#ffe58a',nar?24:18);
    if(!nar&&st!=='idle'){c.fillStyle='rgba(255,255,255,.7)';c.font='14px sans-serif';c.fillText(st==='done'?`閃電在 ${d} 公里外`:'閃電在多遠？',sx,40);}
    c.restore();}
  return {init,frame,start,heard};
})();

/* ---- 防災小設計師 ---- */
const Shield=(()=>{
  let cv,ctx,on={rod:false,roof:false,gate:false,drain:false,pond:false},t=-1,done=false,tiles=[];const W=800,H=380,GY=300;
  const D={rod:['⚡','避雷針','把閃電的電安全導進地下'],roof:['🔩','加固屋頂、收好盆栽招牌','強風吹不走東西'],gate:['🚪','防水閘門、沙包','擋住水進到屋子裡'],drain:['🧹','清理水溝','雨水排得比較快'],pond:['🏞️','公園滯洪池','大雨時先把水存起來']};
  function init(c){cv=c;ctx=c.getContext('2d');const box=$('#shOpts');Object.entries(D).forEach(([k,[i,n,w]])=>{const b=el('button',{class:'chip','data-k':k,title:w},`${i} ${n}`);b.onclick=()=>{on[k]=!on[k];b.classList.toggle('on',on[k]);reset();};box.appendChild(b);});reset();}
  function reset(){t=-1;done=false;tiles=[];$('#shSay').innerHTML=`選好防災設計（已選 ${Object.values(on).filter(x=>x).length} 個），再按「🌀 颱風來了！」。`;}
  function go(){t=0;done=false;tiles=[];}
  function flood(){return 70-(on.drain?18:0)-(on.pond?28:0);}
  function result(){const fl=flood(),r=[[on.rod,'⚡ 閃電','打在避雷針上，電流導進地下，房子沒事','打到屋頂，可能引起火災或電器損壞'],[on.roof,'💨 強風','屋頂和盆栽、招牌都固定好了','屋瓦、盆栽、招牌被吹飛，可能打傷人'],
      [on.gate||fl<30,'🏠 屋子淹水',on.gate?'防水閘門和沙包把水擋在外面':'街上的水不深，沒有淹進屋子','水從門口淹進屋子，家具都泡水了'],[fl<30,'🛣️ 街道積水','水溝和滯洪池讓街上的積水很快退掉',`街上積水約 ${Math.round(fl/2)} 公分，很難走路、車子拋錨`]];
    const ok=r.filter(x=>x[0]).length;$('#shSay').innerHTML=`<b>保護了 ${ok}／4 種危險</b><ul>${r.map(([g,n,a,b])=>`<li>${g?'✅':'❌'} <b>${n}</b>：${g?a:b}</li>`).join('')}</ul>${ok===4?'🎉 全部擋住了！想一想：哪一個設計花的錢最少、最有用？':'試試再加上別的設計，比較看看哪一個最有用。'}`;}
  function frame(tt,dt){if(!cv||!OnScreen(cv))return;fitCanvas(cv);const nar=cv.clientWidth<560;if(t>=0&&!done){t+=dt;if(t>6){done=true;result();}}
    const T=t<0?0:Math.min(t,6),storm=t<0?0:clamp(T/1.5,0,1)*(done?0.6:1);const c=ctx;c.save();c.scale(cv.width/W,cv.height/H);
    c.fillStyle=`rgb(${lerp(110,50,storm)|0},${lerp(170,60,storm)|0},${lerp(225,80,storm)|0})`;c.fillRect(0,0,W,H);c.fillStyle='#777';c.fillRect(0,GY,W,H-GY);
    if(on.pond){c.fillStyle='#4a8a3a';c.fillRect(30,GY,180,H-GY);c.fillStyle='#3f7fc0';c.fillRect(50,GY+12,140,36+storm*14);if(!nar){c.fillStyle='#fff';c.font='bold 13px sans-serif';c.textAlign='center';c.fillText('滯洪池',120,GY+70);}}
    // 房子
    const hx=420;c.fillStyle='#e9dcc3';c.fillRect(hx-110,GY-130,220,130);c.fillStyle='#b5523b';c.beginPath();c.moveTo(hx-130,GY-128);c.lineTo(hx,GY-200);c.lineTo(hx+130,GY-128);c.fill();
    c.fillStyle='#7a5230';c.fillRect(hx-20,GY-70,40,70);c.fillStyle='#9ec9e8';c.fillRect(hx-90,GY-100,45,35);c.fillRect(hx+45,GY-100,45,35);
    if(on.rod){c.strokeStyle='#999';c.lineWidth=3;c.beginPath();c.moveTo(hx,GY-200);c.lineTo(hx,GY-245);c.stroke();c.beginPath();c.moveTo(hx+5,GY-200);c.lineTo(hx+125,GY-130);c.lineTo(hx+125,GY);c.stroke();}
    if(on.gate){c.fillStyle='#c9a46a';for(let i=0;i<4;i++){roundRect(c,hx-36+i*18,GY-16,20,14,5);c.fill();}c.fillStyle='#607d8b';c.fillRect(hx-30,GY-34,60,18);}
    // 盆栽、招牌
    const fly=!on.roof&&T>2;c.font='28px sans-serif';c.textAlign='center';c.fillText('🪴',fly?hx+150+(T-2)*90:hx+160,fly?GY-10-(T-2)*40:GY-4);c.fillText('🪧',fly?hx-160+(T-2)*110:hx-160,fly?GY-60-(T-2)*30:GY-30);
    if(!on.roof&&T>1.5){c.fillStyle='#b5523b';if(tiles.length<14&&Math.random()<dt*8)tiles.push({x:hx-60+Math.random()*120,y:GY-170,v:120+Math.random()*80});for(const tl of tiles){tl.x+=tl.v*dt;tl.y+=(Math.random()-.6)*60*dt;c.fillRect(tl.x,tl.y,14,6);}}
    // 雨、風、閃電
    if(storm>0){c.strokeStyle='rgba(180,210,255,.7)';c.lineWidth=2;for(let i=0;i<70;i++){const ph=(tt*1.8+i*0.137)%1,x=(i*53)%W+ph*60,y=ph*GY;c.beginPath();c.moveTo(x,y);c.lineTo(x+10,y+16);c.stroke();}}
    for(const tz of [2.4,4.3])if(T>tz&&T<tz+0.35){c.strokeStyle='#fff8b0';c.lineWidth=5;c.beginPath();const tx=on.rod?hx:hx-60;c.moveTo(tx-40,0);c.lineTo(tx+10,70);c.lineTo(tx-15,90);c.lineTo(tx,on.rod?GY-245:GY-150);c.stroke();
      if(!on.rod){c.font='34px sans-serif';c.fillText('🔥',hx-60,GY-140);}}
    // 積水
    const lvl=t<0?0:clamp((T-1)/4,0,1)*flood();if(lvl>0){c.fillStyle='rgba(70,120,190,.75)';c.fillRect(0,GY-lvl+20,on.pond?30:0,lvl);c.fillRect(on.pond?210:0,GY-lvl+20,W,lvl);
      if(!on.gate&&lvl>30){c.fillStyle='rgba(70,120,190,.6)';c.fillRect(hx-108,GY-lvl+20,216,lvl-20);}}
    if(t<0)crPill(c,'選防災設計，再讓颱風來',W/2,40,'#fff','rgba(10,30,60,.75)',nar?22:16);else if(!done)crPill(c,'🌀 颱風來了！',W/2,40,'#fff','rgba(211,47,47,.85)',nar?24:18);
    c.restore();}
  return {init,frame,go};
})();

/* ---- 空氣品質：風把髒空氣帶到哪裡？ ---- */
const AQ_LV=[[50,'良好','#00a651'],[100,'普通','#e6c300'],[150,'對敏感族群不健康','#ff7e00'],[200,'對所有族群不健康','#e53935'],[300,'非常不健康','#8f3f97'],[500,'危害','#7e0023']];
const aqLv=v=>AQ_LV.find(x=>v<=x[0])||AQ_LV[5];
const AirQ=(()=>{
  let cv,ctx,sc='ne';const parts=[];const W=800,H=520,LO0=113,LO1=127,LA0=21,LA1=30;
  const X=lon=>(lon-LO0)/(LO1-LO0)*W,Y=lat=>(LA1-lat)/(LA1-LA0)*H;
  const REG={北部:[121.45,25.05],中部:[120.65,24.15],南部:[120.35,22.75],東部:[121.45,23.5]};
  const SC={ne:{n:'❄️ 冬天：東北季風',v:[-0.25,1],sp:1,aq:{北部:60,中部:85,南部:110,東部:30},src:['ind'],say:'東北季風把中國東部工業區的<b>境外污染</b>沿著海峽吹過來，北部先受到影響；中南部在中央山脈的<b>背風面</b>，風變弱，本地的污染也容易累積。'},
    weak:{n:'😶 東北季風減弱：風很小',v:[-0.25,0.3],sp:0.3,aq:{北部:70,中部:135,南部:155,東部:40},src:['local'],say:'風很小、空氣不流動，工廠、汽機車排出的污染散不出去，像蓋了一層蓋子，<b>中南部最嚴重</b>，遠方的山看起來霧霧的（霾）。'},
    sw:{n:'☀️ 夏天：西南風',v:[0.8,-0.8],sp:0.9,aq:{北部:40,中部:35,南部:30,東部:25},src:[],say:'夏天吹來海上乾淨的空氣，午後雷陣雨又把空氣中的懸浮微粒<b>洗掉</b>，所以夏天的空氣品質通常最好。'},
    dust:{n:'🏜️ 春天：沙塵暴',v:[0.7,1],sp:1.2,aq:{北部:140,中部:125,南部:110,東部:85},src:['dust'],say:'中國北方、蒙古的沙漠颳起沙塵暴，強風把沙塵帶到幾千公里外，連東部都受到影響。韓國的課本也特別教春天的「黃沙」。'}};
  function init(c){cv=c;ctx=c.getContext('2d');const box=$('#aqScen');Object.entries(SC).forEach(([k,s])=>{const b=el('button',{class:'chip','data-k':k},s.n);b.onclick=()=>set(k);box.appendChild(b);});
    $('#aqLegend').innerHTML=AQ_LV.map(([m,n,col],i)=>`<span class="lg"><i style="background:${col};width:18px;height:18px;border-radius:4px"></i>${i?AQ_LV[i-1][0]+1:0}～${m} ${n}</span>`).join('');set('ne');}
  function set(k){sc=k;parts.length=0;$$('#aqScen .chip').forEach(b=>b.classList.toggle('on',b.dataset.k===k));const S=SC[k];
    $('#aqSay').innerHTML=`<p>${S.say}</p><div class="data">${Object.entries(S.aq).map(([r,v])=>{const L=aqLv(v);return `<div><span>${r}</span><b style="color:${L[2]}">${v} ${L[1]}</b></div>`;}).join('')}</div>`;}
  function frame(t,dt){if(!cv||!OnScreen(cv))return;fitCanvas(cv);const nar=cv.clientWidth<560;const S=SC[sc];const c=ctx;c.save();c.scale(cv.width/W,cv.height/H);
    c.fillStyle='#9cc8ea';c.fillRect(0,0,W,H);c.beginPath();for(const r of EA_RINGS){r.forEach(([x,y],i)=>i?c.lineTo(X(x),Y(y)):c.moveTo(X(x),Y(y)));c.closePath();}c.fillStyle='#d9d2b8';c.fill('evenodd');
    // 粒子
    const spawn=()=>{const k=S.src.length?S.src[Math.floor(Math.random()*S.src.length)]:'clean';
      if(k==='ind')return {x:X(121.3+Math.random()*1.7),y:Y(29.5+Math.random()*0.5),k};if(k==='dust')return {x:X(114+Math.random()*4),y:Y(30),k};
      if(k==='local'){const [lo,la]=[[120.3,22.7],[120.6,24.1],[121.2,25]][Math.floor(Math.random()*3)];return {x:X(lo-0.3+Math.random()*0.5),y:Y(la-0.3+Math.random()*0.6),k};}
      return {x:X(113+Math.random()*2),y:Y(21.5+Math.random()*2),k};};
    while(parts.length<(S.src.includes('local')?160:120)){const q={...spawn(),a:Math.random()*20};if(q.k!=='local'){const d=Math.random()*H;q.x+=S.v[0]*d;q.y+=S.v[1]*d;}parts.push(q);}
    for(const p of parts){p.a+=dt;if(p.k==='local'){p.x+=Math.sin(t+p.a)*6*dt+S.v[0]*8*dt;p.y+=Math.cos(t*0.7+p.a)*6*dt+S.v[1]*8*dt;if(p.a>14)Object.assign(p,spawn(),{a:0});}
      else{p.x+=S.v[0]*70*S.sp*dt;p.y+=S.v[1]*70*S.sp*dt;if(p.x<-20||p.x>W+20||p.y<-20||p.y>H+20)Object.assign(p,spawn(),{a:0});}
      const col=p.k==='dust'?'rgba(200,150,60,.75)':p.k==='clean'?'rgba(255,255,255,.7)':p.k==='local'?'rgba(110,100,110,.35)':'rgba(90,80,90,.6)';c.fillStyle=col;c.beginPath();c.arc(p.x,p.y,p.k==='local'?9:4,0,7);c.fill();}
    // 風向箭頭
    const [vx,vy]=S.v,m=Math.hypot(vx,vy)||1;crArrow(c,690-vx/m*40,90-vy/m*40,690+vx/m*40,90+vy/m*40,'#14304f',5);if(!nar){c.fillStyle='#14304f';c.font='bold 13px sans-serif';c.textAlign='center';c.fillText('風往這裡吹',690,150);}
    for(const [r,[lo,la]] of Object.entries(REG)){const v=S.aq[r],L=aqLv(v);c.fillStyle=L[2];c.strokeStyle='#fff';c.lineWidth=3;c.beginPath();c.arc(X(lo),Y(la),14,0,7);c.fill();c.stroke();
      c.font=`bold ${nar?18:13}px sans-serif`;c.textAlign='left';c.fillStyle='#14304f';c.fillText(r,X(lo)+18,Y(la)+5);}
    if(!nar){c.fillStyle='#5b4a2a';c.font='bold 13px sans-serif';c.textAlign='left';if(S.src.includes('ind'))c.fillText('中國東部工業區',X(119.5),Y(29.4));if(S.src.includes('dust'))c.fillText('⬅ 從北方沙漠吹來的沙塵',X(113.2),Y(29.6));}
    crPill(c,S.n,nar?200:150,H-24,'#fff','rgba(10,30,60,.8)',nar?22:16);c.restore();}
  return {init,frame,set};
})();
